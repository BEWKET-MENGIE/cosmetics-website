import { db } from '@/lib/db';
import { json } from '@/server/http';

export async function GET() {
  const options = await db.paymentOption.findMany({
    where: { isEnabled: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true, accountName: true, accountNumber: true, instructions: true },
  });

  return json({ options }, 200, { 'Cache-Control': 'no-store' });
}
