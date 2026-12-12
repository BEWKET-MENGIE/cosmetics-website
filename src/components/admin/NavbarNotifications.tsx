// src/components/admin/NavbarNotifications.tsx
'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

// Loaded only when needed, so customers never download the bell's code
const NotificationBell = dynamic(() => import('./NotificationBell').then((module) => module.NotificationBell), {
  ssr: false,
});

/** Shows the notification bell in the shop's navigation bar, for admins only. */
export function NavbarNotifications() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const userId = session?.user.id ?? null;
  const [adminId, setAdminId] = useState<string | null>(null);

  // Ask the server once per signed-in person. Signing in or out updates this without a reload.
  useEffect(() => {
    if (!userId) {
      setAdminId(null);
      return;
    }

    let cancelled = false;
    fetch('/api/admin/me', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : { isAdmin: false }))
      .then((data: { isAdmin?: boolean }) => {
        if (!cancelled) setAdminId(data.isAdmin ? userId : null);
      })
      .catch(() => {
        if (!cancelled) setAdminId(null);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // The admin header already has its own bell
  if (!adminId || pathname.startsWith('/admin')) return null;

  return <NotificationBell variant="dark" />;
}