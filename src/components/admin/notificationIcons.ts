// src/components/admin/notificationIcons.ts
import { Bell, CreditCard, MessageSquare, PackageX, ShoppingBag, Star, UserPlus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** One icon per notification type. Unknown types fall back to the bell. */
export const NOTIFICATION_ICONS: Record<string, LucideIcon> = {
  message: MessageSquare,
  order: ShoppingBag,
  payment: CreditCard,
  review: Star,
  subscriber: UserPlus,
  low_stock: PackageX,
};

export const iconFor = (type: string): LucideIcon => NOTIFICATION_ICONS[type] ?? Bell;