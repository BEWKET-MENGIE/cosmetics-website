// src/server/adminAlerts.ts
import { db } from '@/lib/db';
import { formatETB } from '@/lib/format';
import { PAYMENT_METHODS } from '@/lib/orders';
import type { Order } from '@/lib/orders';

export type AlertType = 'message' | 'order' | 'payment' | 'review' | 'subscriber' | 'low_stock';

interface AlertInput {
  type: AlertType;
  title: string;
  body: string;
  href: string;
}

/** One line, trimmed, and cut to a sensible length (visitors can type anything into our forms). */
const clean = (value: string, max: number) => {
  const flat = value.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

/** Saves one notification. Never throws: a failed alert must not break an order or a message. */
export async function createAdminAlert({ type, title, body, href }: AlertInput): Promise<void> {
  try {
    await db.adminNotification.create({
      data: { type, title: clean(title, 120), body: clean(body, 240), href },
    });
  } catch (error) {
    console.error('Could not create admin notification', error);
  }
}

const methodLabel = (order: Order) =>
  PAYMENT_METHODS.find((method) => method.value === order.paymentMethod)?.label ?? order.paymentMethod;

// ---- One function per event, so the wording lives in one place ----

export const alertNewMessage = (data: { name: string; subject: string }) =>
  createAdminAlert({
    type: 'message',
    title: `New message from ${data.name}`,
    body: data.subject,
    href: '/admin/messages?status=new',
  });

export const alertNewOrder = (order: Order) =>
  createAdminAlert({
    type: 'order',
    title: `New order ${order.id}`,
    body: `${order.customer.fullName} · ${formatETB(order.total)} · ${methodLabel(order)}`,
    href: `/admin/orders/${encodeURIComponent(order.id)}`,
  });

export const alertPaymentReceived = (order: Order) =>
  createAdminAlert({
    type: 'payment',
    title: `Payment received for ${order.id}`,
    body: `${formatETB(order.total)} from ${order.customer.fullName}`,
    href: `/admin/orders/${encodeURIComponent(order.id)}`,
  });

export const alertNewReview = (data: { name: string; rating: number }) =>
  createAdminAlert({
    type: 'review',
    title: 'A review is waiting for approval',
    body: `${data.name} gave ${data.rating} out of 5 stars`,
    href: '/admin/testimonials',
  });

export const alertNewSubscriber = (email: string) =>
  createAdminAlert({
    type: 'subscriber',
    title: 'New newsletter subscriber',
    body: email,
    href: '/admin/subscribers',
  });

export const alertLowStock = (item: { id: string; name: string; left: number }) =>
  createAdminAlert({
    type: 'low_stock',
    title: item.left <= 0 ? `${item.name} is out of stock` : `${item.name} is running low`,
    body: item.left <= 0 ? 'No units left. Customers cannot buy it.' : `Only ${item.left} left.`,
    href: `/admin/products/${encodeURIComponent(item.id)}`,
  });