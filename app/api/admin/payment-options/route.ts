import { db } from '@/lib/db';
import { requireAdmin } from '@/server/admin';
import { paymentOptionSchema } from '@/server/adminSchemas';
import { fieldErrors, json, readJson } from '@/server/http';

export async function POST(request: Request) {
  const gate = await requireAdmin(request);
  if (!gate.ok) return gate.response;

  const parsed = paymentOptionSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return json(
      { code: 'validation', error: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) },
      400,
    );
  }

  try {
    const paymentOption = await db.paymentOption.create({ data: parsed.data });
    return json({ paymentOption }, 201);
  } catch (error) {
    console.error('Admin payment option create failed', error);
    return json({ code: 'server', error: 'We could not save the payment method. Please try again.' }, 500);
  }
}
