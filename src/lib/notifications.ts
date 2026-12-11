// src/lib/notifications.ts  (shared by the bell, the page and the API)

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string;
  /** ISO date-time */
  createdAt: string;
  read: boolean;
}

/** Only links inside the admin area are ever followed. */
export const isAdminHref = (href: string) => href.startsWith('/admin');