// app/admin/notifications/page.tsx
import Link from 'next/link';
import { AdminHeading, EmptyState } from '@/components/admin/AdminUi';
import { LocalTime } from '@/components/admin/LocalTime';
import { NotificationPageActions } from '@/components/admin/NotificationPageActions';
import { iconFor } from '@/components/admin/notificationIcons';
import { db } from '@/lib/db';
import { isAdminHref } from '@/lib/notifications';

export default async function AdminNotificationsPage() {
  const [items, unread] = await Promise.all([
    db.adminNotification.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    db.adminNotification.count({ where: { readAt: null } }),
  ]);
  const read = items.filter((item) => item.readAt !== null).length;

  return (
    <div>
      <AdminHeading
        title="Notifications"
        description={unread > 0 ? `${unread} unread` : 'You are all caught up.'}
        actions={<NotificationPageActions unread={unread} read={read} />}
      />

      {items.length === 0 ? (
        <EmptyState>No notifications yet. Orders, messages and reviews will show up here.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const Icon = iconFor(item.type);
            const isRead = item.readAt !== null;
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    isRead ? 'bg-slate-100 text-slate-500' : 'bg-rose-100 text-rose-600'
                  }`}
                >
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${isRead ? 'text-slate-700' : 'font-bold text-slate-900'}`}>
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600">{item.body}</span>
                  <span className="mt-1 block text-xs text-slate-400">
                    <LocalTime iso={item.createdAt.toISOString()} />
                  </span>
                </span>
                {!isRead && <span className="rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-bold uppercase text-white">New</span>}
              </>
            );
            const rowClass = `flex items-start gap-4 rounded-2xl border bg-white p-4 shadow-sm transition-colors ${
              isRead ? 'border-slate-200' : 'border-rose-200'
            }`;

            return (
              <li key={item.id}>
                {isAdminHref(item.href) ? (
                  <Link href={item.href} className={`${rowClass} hover:border-rose-300`}>
                    {content}
                  </Link>
                ) : (
                  <div className={rowClass}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}