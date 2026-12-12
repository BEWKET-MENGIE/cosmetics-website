// app/api/admin/me/route.ts
import { requireAdmin } from '@/server/admin';
import { json } from '@/server/http';

/** Tells the navigation bar whether to show the bell. Always answers 200, so guests produce no console errors. */
export async function GET(request: Request) {
  const gate = await requireAdmin(request);
  return json({ isAdmin: gate.ok }, 200, { 'Cache-Control': 'no-store' });
}