import { db } from '@/lib/db';
import { requireAdmin } from '@/server/admin';
import { paymentOptionSchema } from '@/server/adminSchemas';
import { fieldErrors, json, readJson } from '@/server/http';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const gate = await requireAdmin(request);
  if (!gate.ok) return gate.response;

  const { id } = await params;
  const existing = await db.paymentOption.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return json({ code: 'not_found', error: 'Payment method not found.' }, 404);

  const parsed = paymentOptionSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return json(
      { code: 'validation', error: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) },
      400,
    );
  }

  try {
    const paymentOption = await db.paymentOption.update({ where: { id }, data: parsed.data });
    return json({ paymentOption });
  } catch (error) {
    console.error('Admin payment option update failed', error);
    return json({ code: 'server', error: 'We could not save the payment method. Please try again.' }, 500);
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const gate = await requireAdmin(request);
  if (!gate.ok) return gate.response;

  const { id } = await params;
  const existing = await db.paymentOption.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return json({ code: 'not_found', error: 'Payment method not found.' }, 404);

  try {
    await db.paymentOption.delete({ where: { id } });
    return json({ ok: true });
  } catch (error) {
    console.error('Admin payment option delete failed', error);
    return json({ code: 'server', error: 'We could not remove the payment method. Please try again.' }, 500);
  }
}
