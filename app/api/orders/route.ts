// app/api/orders/route.ts
import { notifyOrderPlaced } from '@/server/email/notify';
import { sendInBackground } from '@/server/email/send';
import { LOW_STOCK_LIMIT } from '@/lib/constants';
import { alertLowStock, alertNewOrder } from '@/server/adminAlerts';
import { runInBackground } from '@/server/background';
import { db } from '@/lib/db';
import { calcShipping, createOrderId } from '@/lib/orders';
import { auth } from '@/lib/auth';
import { toClientOrder } from '@/server/orders';
import { fieldErrors, getClientIp, json, readJson } from '@/server/http';
import { rateLimit } from '@/server/rateLimit';
import { normalizePhone, orderSchema } from '@/server/schemas';
import { startOnlinePayment } from '@/server/payments';

class StockError extends Error {}

const UNAVAILABLE_MESSAGE =
  'Some items in your bag are no longer available. Please clear your bag and add them again.';

export async function POST(request: Request) {
  const limit = rateLimit(`orders:${getClientIp(request)}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return json(
      { code: 'rate_limited', error: 'Too many orders. Please wait a few minutes and try again.' },
      429,
      { 'Retry-After': String(limit.retryAfter) },
    );
  }

  const parsed = orderSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return json(
      { code: 'validation', error: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) },
      400,
    );
  }
  const input = parsed.data;

  // Merge duplicate lines, then load the REAL products from the database
  const quantities = new Map<string, number>();
  for (const item of input.items) {
    quantities.set(item.productId, Math.min((quantities.get(item.productId) ?? 0) + item.quantity, 99));
  }

  const products = await db.product.findMany({
    where: { id: { in: [...quantities.keys()] }, isActive: true },
    select: { id: true, name: true, price: true, image: true, stock: true },
  });
  const byId = new Map(products.map((product) => [product.id, product]));

  const lines: { productId: string; name: string; price: number; image: string; quantity: number; stock: number }[] = [];
  for (const [productId, quantity] of quantities) {
    const product = byId.get(productId);
    if (!product) return json({ code: 'unavailable', error: UNAVAILABLE_MESSAGE }, 409);
    lines.push({ productId, name: product.name, price: product.price, image: product.image, quantity, stock: product.stock });
  }

  const short = lines.find((line) => line.quantity > line.stock);
  if (short) {
    return json(
      {
        code: 'out_of_stock',
        error: short.stock === 0 ? `${short.name} is out of stock.` : `Only ${short.stock} left of ${short.name}.`,
      },
      409,
    );
  }

  // Totals are calculated here, from database prices
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shipping = calcShipping(subtotal);
  const total = subtotal + shipping;
  const email = input.customer.email.toLowerCase();

  const session = await auth.api.getSession({ headers: request.headers });
  const userId = session?.user.id ?? null;
  let paymentOptionId: string | null = null;
  let paymentMethodLabel: string | null = null;
  let paymentAccountName: string | null = null;
  let paymentAccountNumber: string | null = null;
  let paymentInstructions: string | null = null;

  if (input.paymentMethod === 'transfer') {
    const paymentOption = await db.paymentOption.findUnique({
      where: { id: input.paymentOptionId ?? '' },
      select: {
        id: true,
        name: true,
        accountName: true,
        accountNumber: true,
        instructions: true,
        isEnabled: true,
      },
    });
    if (!paymentOption?.isEnabled) {
      return json(
        { code: 'validation', error: 'Choose an available payment method.', fields: { paymentOptionId: 'This payment method is unavailable.' } },
        400,
      );
    }
    paymentOptionId = paymentOption.id;
    paymentMethodLabel = paymentOption.name;
    paymentAccountName = paymentOption.accountName;
    paymentAccountNumber = paymentOption.accountNumber;
    paymentInstructions = paymentOption.instructions;
  }

  try {
    // One all-or-nothing step: take the stock off, then save the order.
    const created = await db.$transaction(async (tx) => {
      for (const line of lines) {
        const result = await tx.product.updateMany({
          where: { id: line.productId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });
        if (result.count !== 1) throw new StockError(line.name);
      }

      return tx.order.create({
        data: {
          number: createOrderId(),
          userId,
          status: 'pending',
          paymentMethod: input.paymentMethod,
          paymentMethodLabel:
            input.paymentMethod === 'chapa' && input.onlinePaymentMethod
              ? `${input.onlinePaymentMethod === 'cbe_birr' ? 'CBE Birr' : input.onlinePaymentMethod === 'telebirr' ? 'Telebirr' : 'Card'} via Chapa`
              : paymentMethodLabel,
          paymentOptionId,
          paymentAccountName,
          paymentAccountNumber,
          paymentInstructions,
          customerPaymentReference: input.paymentReference ?? null,
          paymentStatus: 'unpaid',
          subtotal,
          shipping,
          total,
          fullName: input.customer.fullName,
          phone: normalizePhone(input.customer.phone),
          email: email || null,
          city: input.address.city,
          address: input.address.details,
          notes: input.address.notes || null,
          items: {
            create: lines.map((line) => ({
              productId: line.productId,
              name: line.name,
              price: line.price,
              image: line.image,
              quantity: line.quantity,
            })),
          },
        },
        include: { items: true },
      });
    });

    // Online payment: ask Chapa for a payment page via startOnlinePayment
    let checkoutUrl: string | null = null;
    let paymentError = false;
    if (created.paymentMethod === 'chapa') {
      try {
        checkoutUrl = await startOnlinePayment({
          number: created.number,
          total: created.total,
          fullName: created.fullName,
          phone: created.phone,
          email: created.email ?? '',
          paymentOption: input.onlinePaymentMethod,
        });
      } catch (error) {
        console.error('Could not start payment', error);
        paymentError = true;
      }
    }

    const clientOrder = toClientOrder(created);
    sendInBackground(() => notifyOrderPlaced(clientOrder));

    // Tell the admin: a new order, plus any product that has just run low or sold out
    const justRanLow = lines
      .filter((line) => line.stock > LOW_STOCK_LIMIT && line.stock - line.quantity <= LOW_STOCK_LIMIT)
      .map((line) => ({ id: line.productId, name: line.name, left: line.stock - line.quantity }));

    runInBackground(async () => {
      await alertNewOrder(clientOrder);
      for (const item of justRanLow) await alertLowStock(item);
    });

    return json({ order: clientOrder, checkoutUrl, paymentError }, 201);
  } catch (error) {
    if (error instanceof StockError) {
      return json(
        { code: 'out_of_stock', error: `${error.message} just sold out. Please update your bag.` },
        409,
      );
    }
    console.error('Order failed', error);
    return json({ code: 'server', error: 'We could not place your order. Please try again.' }, 500);
  }
}