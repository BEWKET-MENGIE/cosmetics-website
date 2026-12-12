// src/components/admin/NotificationBell.tsx
'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Bell, BellRing, CheckCheck, X } from 'lucide-react';
import { patchJson } from '@/lib/api';
import { isAdminHref } from '@/lib/notifications';
import type { NotificationItem } from '@/lib/notifications';
import { timeAgo } from '@/lib/timeAgo';
import { iconFor } from './notificationIcons';

const POLL_MS = 30_000;
const TOAST_MS = 7_000;

type Variant = 'light' | 'dark';

const BUTTON_STYLES: Record<Variant, string> = {
  light:
    'h-10 w-10 border border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:text-rose-600 focus-visible:outline-rose-500',
  dark: 'h-9 w-9 border border-transparent text-neutral-100 hover:text-emerald-400 focus-visible:outline-emerald-400',
};

const BADGE_STYLES: Record<Variant, string> = {
  light: '-right-1 -top-1 h-5 min-w-5 bg-rose-500 text-white',
  dark: '-right-0.5 -top-0.5 h-4 min-w-4 bg-emerald-500 text-neutral-950',
};

interface Toast {
  title: string;
  body: string;
  href: string;
}

type Permission = NotificationPermission | 'unsupported';

interface NotificationBellProps {
  /** "light" for the admin header, "dark" for the shop's navigation bar */
  variant?: Variant;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ variant = 'light' }) => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [permission, setPermission] = useState<Permission>('default');
  const [loadFailed, setLoadFailed] = useState(false);

  const known = useRef<Set<string>>(new Set()); // ids we have already seen
  const firstLoad = useRef(true); // do not "announce" everything that was already there
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // A new notification arrived: desktop alert if the tab is hidden, otherwise a corner pop-up
  const announce = useCallback((newest: NotificationItem, count: number) => {
    const alert: Toast =
      count > 1
        ? { title: `${count} new notifications`, body: newest.title, href: '/admin/notifications' }
        : { title: newest.title, body: newest.body, href: newest.href };

    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(alert.title, { body: alert.body, tag: 'lumiere-admin' });
      } catch {
        // Some browsers refuse; the bell still updates
      }
      return;
    }
    setToast(alert);
  }, []);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/notifications?limit=20', { cache: 'no-store' });
      if (!response.ok) {
        setLoadFailed(true);
        return;
      }
      const data = (await response.json()) as { items: NotificationItem[]; unread: number };
      setLoadFailed(false);

      const fresh = data.items.filter((item) => !item.read && !known.current.has(item.id));
      data.items.forEach((item) => known.current.add(item.id));
      if (!firstLoad.current && fresh.length > 0) announce(fresh[0], fresh.length); // newest first
      firstLoad.current = false;

      setItems(data.items);
      setUnread(data.unread);
    } catch {
      setLoadFailed(true);
    }
  }, [announce]);

  // Check now, then every 30 seconds, and again when you come back to the tab
  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), POLL_MS);
    const onFocus = () => void load();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [load]);

  useEffect(() => {
    setPermission('Notification' in window ? Notification.permission : 'unsupported');
  }, []);

  // The corner pop-up disappears by itself
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Close the list on an outside click or Escape
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const markRead = async (ids: string[]) => {
    setItems((prev) => prev.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item)));
    setUnread((count) => Math.max(0, count - ids.length));
    await patchJson('/api/admin/notifications', { ids });
    void load(); // correct the numbers if anything differed
  };

  const markAllRead = async () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    setUnread(0);
    await patchJson('/api/admin/notifications', { all: true });
    void load();
  };

  const askPermission = async () => {
    if (!('Notification' in window)) return;
    setPermission(await Notification.requestPermission());
  };

  const Icon = unread > 0 ? BellRing : Bell;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="notification-panel"
        aria-label={`Notifications, ${unread} unread`}
        className={`relative flex cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${BUTTON_STYLES[variant]}`}
      >
        <Icon size={18} aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className={`absolute flex items-center justify-center rounded-full px-1 text-[10px] font-bold ${BADGE_STYLES[variant]}`}
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id="notification-panel"
          className="absolute right-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="font-serif text-lg font-bold text-slate-900">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
              >
                <CheckCheck size={14} aria-hidden="true" /> Mark all read
              </button>
            )}
          </div>

          {loadFailed && (
            <p role="alert" className="border-b border-rose-100 bg-rose-50 px-4 py-2 text-xs text-rose-700">
              Could not refresh. Showing the last list.
            </p>
          )}

          {items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">Nothing yet. New activity shows up here.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {items.map((item) => {
                const ItemIcon = iconFor(item.type);
                const content = (
                  <>
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        item.read ? 'bg-slate-100 text-slate-500' : 'bg-rose-100 text-rose-600'
                      }`}
                    >
                      <ItemIcon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm ${item.read ? 'text-slate-600' : 'font-bold text-slate-900'}`}>
                        {item.title}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-slate-500">{item.body}</span>
                      <span className="mt-1 block text-[11px] text-slate-400">{timeAgo(item.createdAt)}</span>
                    </span>
                    {!item.read && <span aria-label="Unread" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-rose-500" />}
                  </>
                );
                const rowClass =
                  'flex gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none';

                return (
                  <li key={item.id}>
                    {isAdminHref(item.href) ? (
                      <Link
                        href={item.href}
                        onClick={() => {
                          if (!item.read) void markRead([item.id]);
                          setOpen(false);
                        }}
                        className={rowClass}
                      >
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

          <div className="space-y-2 border-t border-slate-100 bg-slate-50 px-4 py-3 text-xs">
            <Link
              href="/admin/notifications"
              onClick={() => setOpen(false)}
              className="font-semibold text-rose-600 hover:underline"
            >
              See all notifications
            </Link>
            {permission === 'default' && (
              <button
                type="button"
                onClick={askPermission}
                className="block cursor-pointer text-left text-slate-600 underline-offset-4 hover:text-rose-600 hover:underline"
              >
                Turn on desktop alerts for when this tab is in the background
              </button>
            )}
            {permission === 'granted' && <p className="text-slate-500">Desktop alerts are on.</p>}
            {permission === 'denied' && (
              <p className="text-slate-500">Desktop alerts are blocked in your browser settings.</p>
            )}
          </div>
        </div>
      )}

      {/* Spoken to screen reader users when something new arrives */}
      <p role="status" className="sr-only">
        {toast ? `New notification: ${toast.title}` : ''}
      </p>

      {/* Corner pop-up. Drawn on the page body: the navigation bar's blur would otherwise trap it inside the header.
          Sits above the WhatsApp button. */}
      {toast &&
        createPortal(
          <div className="fixed bottom-24 right-4 z-[80] w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-rose-200 bg-white p-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <BellRing className="mt-0.5 shrink-0 text-rose-500" size={20} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">{toast.title}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{toast.body}</p>
                {isAdminHref(toast.href) && (
                  <Link
                    href={toast.href}
                    onClick={() => setToast(null)}
                    className="mt-2 inline-block text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Open
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="cursor-pointer rounded-full p-1 text-slate-400 transition-colors hover:text-slate-700"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};