'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { patchJson, postJson, requestJson } from '@/lib/api';
import { PRIMARY_BUTTON, SECONDARY_BUTTON, StatusBadge } from './AdminUi';

interface PaymentOption {
  id: string;
  name: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  sortOrder: number;
  isEnabled: boolean;
}

type PaymentOptionForm = Omit<PaymentOption, 'id'>;

const EMPTY_FORM: PaymentOptionForm = {
  name: '',
  accountName: '',
  accountNumber: '',
  instructions: '',
  sortOrder: 0,
  isEnabled: false,
};

interface PaymentOptionsManagerProps {
  initialOptions: PaymentOption[];
}

const sorted = (options: PaymentOption[]) =>
  [...options].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

export const PaymentOptionsManager: React.FC<PaymentOptionsManagerProps> = ({ initialOptions }) => {
  const router = useRouter();
  const [options, setOptions] = useState(() => sorted(initialOptions));
  const [form, setForm] = useState<PaymentOptionForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const reset = () => {
    setForm({ ...EMPTY_FORM, sortOrder: options.length * 10 });
    setEditingId(null);
  };

  const edit = (option: PaymentOption) => {
    setForm({
      name: option.name,
      accountName: option.accountName,
      accountNumber: option.accountNumber,
      instructions: option.instructions,
      sortOrder: option.sortOrder,
      isEnabled: option.isEnabled,
    });
    setEditingId(option.id);
    setError('');
    setNotice('');
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    const payload = { ...form, sortOrder: Number(form.sortOrder) };
    const result = editingId
      ? await patchJson<{ paymentOption: PaymentOption }>(
          `/api/admin/payment-options/${encodeURIComponent(editingId)}`,
          payload,
        )
      : await postJson<{ paymentOption: PaymentOption }>('/api/admin/payment-options', payload);

    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    const saved = result.data.paymentOption;
    setOptions((current) =>
      sorted([saved, ...current.filter((option) => option.id !== saved.id)]),
    );
    setNotice(editingId ? 'Payment method updated.' : 'Payment method added.');
    reset();
    router.refresh();
  };

  const remove = async (option: PaymentOption) => {
    if (!window.confirm(`Remove ${option.name}? Existing orders will keep their saved payment details.`)) return;

    setBusy(true);
    setError('');
    setNotice('');
    const result = await requestJson<{ ok: boolean }>(
      'DELETE',
      `/api/admin/payment-options/${encodeURIComponent(option.id)}`,
      null,
    );
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setOptions((current) => current.filter((item) => item.id !== option.id));
    if (editingId === option.id) reset();
    setNotice('Payment method removed.');
    router.refresh();
  };

  const update = <K extends keyof PaymentOptionForm>(key: K, value: PaymentOptionForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-slate-900">Available transfer methods</h2>
        <p className="mt-2 text-sm text-slate-600">
          Enabled account details are shown to customers during checkout. Use public payment details only.
        </p>

        {options.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
            No transfer methods yet. Add CBE, Telebirr, or another bank account to offer manual transfers.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-slate-100">
            {options.map((option) => (
              <li key={option.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{option.name}</p>
                    <StatusBadge status={option.isEnabled ? 'active' : 'hidden'} />
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {option.accountName} · {option.accountNumber}
                  </p>
                  {option.instructions && <p className="mt-1 text-xs text-slate-500">{option.instructions}</p>}
                </div>
                <div className="flex shrink-0 gap-4">
                  <button
                    type="button"
                    onClick={() => edit(option)}
                    disabled={busy}
                    className="cursor-pointer text-sm font-semibold text-rose-600 hover:underline disabled:opacity-60"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(option)}
                    disabled={busy}
                    className="cursor-pointer text-sm font-semibold text-slate-600 hover:text-rose-600 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-slate-900">
          {editingId ? 'Edit payment method' : 'Add payment method'}
        </h2>
        <form onSubmit={save} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Display name
            <input
              required
              maxLength={80}
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Commercial Bank of Ethiopia"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-2 focus:outline-rose-500"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Account holder
            <input
              required
              maxLength={100}
              value={form.accountName}
              onChange={(event) => update('accountName', event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-2 focus:outline-rose-500"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Account number
            <input
              required
              maxLength={100}
              value={form.accountNumber}
              onChange={(event) => update('accountNumber', event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-2 focus:outline-rose-500"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Customer instructions
            <textarea
              rows={3}
              maxLength={500}
              value={form.instructions}
              onChange={(event) => update('instructions', event.target.value)}
              placeholder="Include the order number in the transfer message."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-2 focus:outline-rose-500"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Display order
            <input
              type="number"
              min={0}
              max={10000}
              required
              value={form.sortOrder}
              onChange={(event) => update('sortOrder', Number(event.target.value))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:outline-2 focus:outline-rose-500"
            />
          </label>
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isEnabled}
              onChange={(event) => update('isEnabled', event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-rose-500"
            />
            Show this method at checkout
          </label>

          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={busy} className={PRIMARY_BUTTON}>
              {busy ? 'Saving...' : editingId ? 'Save changes' : 'Add method'}
            </button>
            {editingId && (
              <button type="button" disabled={busy} onClick={reset} className={SECONDARY_BUTTON}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
};
