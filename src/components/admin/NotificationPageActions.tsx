// src/components/admin/NotificationPageActions.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { patchJson, requestJson } from '@/lib/api';
import { SECONDARY_BUTTON } from './AdminUi';

export const NotificationPageActions: React.FC<{ unread: number; read: number }> = ({ unread, read }) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (task: () => Promise<{ ok: boolean; error?: string }>) => {
    setBusy(true);
    setError('');
    const result = await task();
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? 'Something went wrong. Please try again.');
      return;
    }
    router.refresh();
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy || unread === 0}
          onClick={() => run(() => patchJson('/api/admin/notifications', { all: true }))}
          className={SECONDARY_BUTTON}
        >
          Mark all as read
        </button>
        <button
          type="button"
          disabled={busy || read === 0}
          onClick={() => {
            if (window.confirm('Delete every notification you have already read?')) {
              void run(() => requestJson('DELETE', '/api/admin/notifications', {}));
            }
          }}
          className={SECONDARY_BUTTON}
        >
          Clear read
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
};