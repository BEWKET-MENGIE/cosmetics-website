// app/api/admin/notifications/route.ts
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAdmin } from '@/server/admin';
import { json, readJson } from '@/server/http';

const patchSchema = z.union([
  z.object({ all: z.literal(true) }),
  z.object({ ids: z.array(z.string().min(1).max(64)).min(1).max(100) }),
]);

/** The latest notifications and how many are unread. */
export async function GET(request: Request) {
  const gate = await requireAdmin(request);
  if (!gate.ok) return gate.response;

  const requested = Number.parseInt(new URL(request.url).searchParams.get('limit') ?? '20', 10);
  const limit = Math.min(Math.max(Number.isNaN(requested) ? 20 : requested, 1), 100);

  const [rows, unread] = await Promise.all([
    db.adminNotification.findMany({ orderBy: { createdAt: 'desc' }, take: limit }),
    db.adminNotification.count({ where: { readAt: null } }),
  ]);

  return json(
    {
      items: rows.map((row) => ({
        id: row.id,
        type: row.type,
        title: row.title,
        body: row.body,
        href: row.href,
        createdAt: row.createdAt.toISOString(),
        read: row.readAt !== null,
      })),
      unread,
    },
    200,
    { 'Cache-Control': 'no-store' },
  );
}

/** Mark some (or all) notifications as read. */
export async function PATCH(request: Request) {
  const gate = await requireAdmin(request);
  if (!gate.ok) return gate.response;

  const parsed = patchSchema.safeParse(await readJson(request));
  if (!parsed.success) return json({ code: 'validation', error: 'Unknown change.' }, 400);

  const where = 'all' in parsed.data ? { readAt: null } : { id: { in: parsed.data.ids }, readAt: null };
  const result = await db.adminNotification.updateMany({ where, data: { readAt: new Date() } });

  return json({ updated: result.count });
}

/** Delete everything that has already been read. */
export async function DELETE(request: Request) {
  const gate = await requireAdmin(request);
  if (!gate.ok) return gate.response;

  const result = await db.adminNotification.deleteMany({ where: { readAt: { not: null } } });
  return json({ deleted: result.count });
}