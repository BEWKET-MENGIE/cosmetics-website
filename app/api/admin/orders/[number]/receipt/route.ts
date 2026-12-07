import { db } from '@/lib/db';
import { requireAdmin } from '@/server/admin';
import { json } from '@/server/http';
import { getPrivatePaymentReceipt } from '@/server/paymentReceipt';

interface RouteContext {
  params: Promise<{ number: string }>;
}

export async function GET(request: Request, { params }: RouteContext) {
  const gate = await requireAdmin(request);
  if (!gate.ok) return gate.response;

  const { number } = await params;
  const order = await db.order.findUnique({
    where: { number },
    select: { paymentReceiptPath: true, paymentReceiptContentType: true },
  });
  if (!order?.paymentReceiptPath || !order.paymentReceiptContentType) {
    return json({ code: 'not_found', error: 'Payment receipt not found.' }, 404);
  }

  const extension =
    order.paymentReceiptContentType === 'image/jpeg'
      ? 'jpg'
      : order.paymentReceiptContentType === 'image/png'
        ? 'png'
        : order.paymentReceiptContentType === 'application/pdf'
          ? 'pdf'
          : null;
  if (!extension) return json({ code: 'not_found', error: 'Payment receipt not found.' }, 404);

  const blob = await getPrivatePaymentReceipt(order.paymentReceiptPath);
  if (!blob) return json({ code: 'not_found', error: 'Payment receipt not found.' }, 404);

  return new Response(blob.stream, {
    headers: {
      'Content-Type': order.paymentReceiptContentType,
      'Content-Disposition': `attachment; filename="payment-receipt.${extension}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
