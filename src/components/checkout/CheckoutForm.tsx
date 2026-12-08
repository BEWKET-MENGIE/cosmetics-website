// src/components/checkout/CheckoutForm.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/Button';
import { Field, SelectField, TextAreaField } from '@/components/ui/FormField';
import { getJson, postJson } from '@/lib/api';
import { ETHIOPIAN_CITIES } from '@/lib/constants';
import { CHECKOUT_METHODS, calcShipping, getOnlinePaymentLabel, saveLastOrder } from '@/lib/orders';
import type { OnlinePaymentMethod, Order, PaymentMethod } from '@/lib/orders';
import { OrderSummary } from './OrderSummary';

interface Values {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  notes: string;
}

type ErrorKey = 'fullName' | 'phone' | 'email' | 'city' | 'address' | 'paymentOption' | 'terms';
type Errors = Partial<Record<ErrorKey, string>>;

interface TransferPaymentOption {
  id: string;
  name: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
}

const EMPTY: Values = { fullName: '', phone: '', email: '', city: '', address: '', notes: '' };
const FIELD_ORDER: ErrorKey[] = ['fullName', 'phone', 'email', 'city', 'address', 'paymentOption', 'terms'];

// Which form field each server error belongs to
const SERVER_FIELD_MAP: Record<string, ErrorKey> = {
  'customer.fullName': 'fullName',
  'customer.phone': 'phone',
  'customer.email': 'email',
  'address.city': 'city',
  'address.details': 'address',
  paymentOptionId: 'paymentOption',
};

// Ethiopian mobile numbers: 09xxxxxxxx, 07xxxxxxxx, +2519xxxxxxxx, +2517xxxxxxxx
const PHONE_RE = /^(?:\+251|251|0)?[79]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ONLINE_PAYMENT_OPTIONS: { value: OnlinePaymentMethod; description: string }[] = [
  { value: 'telebirr', description: 'Continue securely with Telebirr.' },
  { value: 'cbe_birr', description: 'Continue securely with CBE Birr.' },
  { value: 'card', description: 'Pay with an eligible bank card.' },
];

function validate(
  values: Values,
  agreed: boolean,
  method: PaymentMethod,
  paymentOptionId: string,
): Errors {
  const errors: Errors = {};
  if (values.fullName.trim().length < 2) errors.fullName = 'Please enter your full name.';
  if (!PHONE_RE.test(values.phone.replace(/[\s-]/g, ''))) {
    errors.phone = 'Enter a valid mobile number, for example 0911 234 567.';
  }
  if (!values.email.trim()) {
    if (method === 'chapa') errors.email = 'Email is required to pay online.';
    if (method === 'transfer') errors.email = 'Email is required to receive payment details.';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.city) errors.city = 'Please choose your city.';
  if (values.address.trim().length < 5) errors.address = 'Please enter your delivery address.';
  if (method === 'transfer' && !paymentOptionId) errors.paymentOption = 'Choose a transfer account.';
  if (!agreed) errors.terms = 'Please accept the terms to continue.';
  return errors;
}

function readOrder(data: unknown): Order | null {
  if (typeof data !== 'object' || data === null) return null;
  const order = (data as { order?: unknown }).order;
  if (typeof order !== 'object' || order === null) return null;
  const o = order as Record<string, unknown>;
  return typeof o.id === 'string' && Array.isArray(o.items) && typeof o.total === 'number'
    ? (order as Order)
    : null;
}

function readCheckoutUrl(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) return null;
  const url = (data as { checkoutUrl?: unknown }).checkoutUrl;
  return typeof url === 'string' && /^https?:\/\//.test(url) ? url : null;
}

const Section: React.FC<{ step: number; title: string; children: React.ReactNode }> = ({
  step,
  title,
  children,
}) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <h2 className="mb-6 flex items-center gap-3 font-serif text-xl font-bold text-slate-900">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500 font-sans text-sm font-bold text-white"
      >
        {step}
      </span>
      {title}
    </h2>
    {children}
  </section>
);

export const CheckoutForm: React.FC = () => {
  const router = useRouter();
  const { cart, isHydrated, subtotal, clearCart } = useCart();

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [method, setMethod] = useState<PaymentMethod>('cod');
  const [paymentOptionId, setPaymentOptionId] = useState('');
  const [paymentOptions, setPaymentOptions] = useState<TransferPaymentOption[]>([]);
  const [paymentOptionsLoading, setPaymentOptionsLoading] = useState(true);
  const [paymentOptionsError, setPaymentOptionsError] = useState<string | null>(null);
  const [onlinePaymentMethod, setOnlinePaymentMethod] = useState<OnlinePaymentMethod>('telebirr');
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<{ code: string; message: string } | null>(null);

  // These two are only for showing the summary. The server recalculates everything.
  const shipping = calcShipping(subtotal);
  const total = subtotal + shipping;
  const selectedPaymentOption = paymentOptions.find((option) => option.id === paymentOptionId);

  useEffect(() => {
    let active = true;

    const loadPaymentOptions = async () => {
      const result = await getJson<{ options: TransferPaymentOption[] }>('/api/payment-options');
      if (!active) return;

      setPaymentOptionsLoading(false);
      if (!result.ok) {
        setPaymentOptionsError(result.error);
        return;
      }
      setPaymentOptions(result.data.options);
    };

    void loadPaymentOptions();
    return () => {
      active = false;
    };
  }, []);

  const onChange =
    (key: keyof Values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setValues((prev) => ({ ...prev, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const found = validate(values, agreed, method, paymentOptionId);
    setErrors(found);

    const firstError = FIELD_ORDER.find((key) => found[key]);
    if (firstError) {
      document.getElementById(`checkout-${firstError}`)?.focus();
      return;
    }

    setSubmitting(true);

    const result = await postJson<unknown>('/api/orders', {
      customer: { fullName: values.fullName, phone: values.phone, email: values.email },
      address: { city: values.city, details: values.address, notes: values.notes },
      paymentMethod: method,
      ...(method === 'transfer' ? { paymentOptionId } : {}),
      ...(method === 'chapa' ? { onlinePaymentMethod } : {}),
      items: cart.map((item) => ({ productId: String(item.id), quantity: item.quantity })),
    });

    if (!result.ok) {
      const fromServer: Errors = {};
      for (const [field, message] of Object.entries(result.fields)) {
        const key = SERVER_FIELD_MAP[field];
        if (key) fromServer[key] = message;
      }
      setErrors(fromServer);
      setServerError({ code: result.code, message: result.error });
      setSubmitting(false);
      return;
    }

    const order = readOrder(result.data);
    if (!order) {
      setServerError({ code: 'server', message: 'We could not confirm your order. Please try again.' });
      setSubmitting(false);
      return;
    }

    const checkoutUrl = readCheckoutUrl(result.data);
    saveLastOrder(order);
    clearCart();
    if (order.paymentMethod === 'chapa') {
      // Go to the payment page, or to the return page (which offers "Try again") if it could not start
      if (checkoutUrl) window.location.assign(checkoutUrl);
      else router.push(`/checkout/return?ref=${encodeURIComponent(order.id)}`);
      return;
    }
    router.push('/checkout/success');
  };

  // Wait for the saved cart to load, otherwise "empty" flashes for a moment
  if (!isHydrated) {
    return <div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-slate-200/70" />;
  }

  if (cart.length === 0 && !submitting) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50">
          <ShoppingBag className="text-rose-500" size={32} aria-hidden="true" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-slate-900">Your bag is empty</h2>
        <p className="mt-3 text-slate-600">Add a few products before checking out.</p>
        <div className="mt-8 flex justify-center">
          <Button href="/shop">Go to Shop</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-8">
        <Section step={1} title="Contact">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field
                id="checkout-fullName"
                label="Full name"
                autoComplete="name"
                required
                value={values.fullName}
                onChange={onChange('fullName')}
                error={errors.fullName}
              />
            </div>
            <Field
              id="checkout-phone"
              label="Phone number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0911 234 567"
              required
              value={values.phone}
              onChange={onChange('phone')}
              error={errors.phone}
              hint="We call this number to confirm your order."
            />
            <Field
              id="checkout-email"
              label={
                method === 'transfer'
                  ? 'Email for payment details'
                  : method === 'chapa'
                    ? 'Email'
                    : 'Email (optional)'
              }
              required={method === 'chapa' || method === 'transfer'}
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={onChange('email')}
              error={errors.email}
              hint={method === 'transfer' ? 'We will send the account details to this address after you place your order.' : undefined}
            />
          </div>
        </Section>

        <Section step={2} title="Delivery">
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              id="checkout-city"
              label="City"
              required
              value={values.city}
              onChange={onChange('city')}
              error={errors.city}
            >
              <option value="">Select your city</option>
              {ETHIOPIAN_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </SelectField>
            <Field
              id="checkout-address"
              label="Address"
              autoComplete="street-address"
              placeholder="Sub-city, neighborhood, street, house number"
              required
              value={values.address}
              onChange={onChange('address')}
              error={errors.address}
            />
            <div className="sm:col-span-2">
              <TextAreaField
                id="checkout-notes"
                label="Delivery notes (optional)"
                rows={3}
                placeholder="Landmarks, preferred delivery time..."
                value={values.notes}
                onChange={onChange('notes')}
              />
            </div>
          </div>
        </Section>

        <Section step={3} title="Payment">
          <fieldset
            id="checkout-paymentOption"
            tabIndex={-1}
            aria-invalid={errors.paymentOption ? true : undefined}
            aria-describedby={errors.paymentOption ? 'checkout-paymentOption-error' : undefined}
          >
            <legend className="sr-only">Payment method</legend>
            <div className="space-y-3">
              {CHECKOUT_METHODS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-start gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:border-rose-300 has-[:checked]:border-rose-500 has-[:checked]:bg-rose-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose-500"
                >
                  <input
                    type="radio"
                    name="payment"
                    value={option.value}
                    checked={method === option.value}
                    onChange={() => setMethod(option.value)}
                    className="mt-1 h-4 w-4 accent-rose-500"
                  />
                  <span>
                    <span className="block text-sm font-bold text-slate-900">{option.label}</span>
                    <span className="mt-0.5 block text-xs text-slate-600">{option.description}</span>
                  </span>
                </label>
              ))}
              {paymentOptions.map((option) => {
                const selected = method === 'transfer' && paymentOptionId === option.id;
                return (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-start gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:border-rose-300 has-[:checked]:border-rose-500 has-[:checked]:bg-rose-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose-500"
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.id}
                      checked={selected}
                      onChange={() => {
                        setMethod('transfer');
                        setPaymentOptionId(option.id);
                        setErrors((previous) => ({ ...previous, paymentOption: undefined }));
                      }}
                      className="mt-1 h-4 w-4 accent-rose-500"
                    />
                    <span>
                      <span className="block text-sm font-bold text-slate-900">{option.name}</span>
                      <span className="mt-0.5 block text-xs text-slate-600">Pay by bank transfer</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {paymentOptionsLoading && (
              <p role="status" className="mt-3 text-sm text-slate-500">Loading transfer methods...</p>
            )}
            {paymentOptionsError && (
              <p role="alert" className="mt-3 text-sm text-rose-700">
                Transfer methods could not be loaded: {paymentOptionsError}
              </p>
            )}
            {!paymentOptionsLoading && !paymentOptionsError && paymentOptions.length === 0 && (
              <p className="mt-3 text-sm text-slate-500">No bank-transfer accounts are currently available.</p>
            )}
            {errors.paymentOption && (
              <p id="checkout-paymentOption-error" role="alert" className="mt-2 text-sm text-rose-700">
                {errors.paymentOption}
              </p>
            )}
          </fieldset>
          {method === 'transfer' && selectedPaymentOption && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
              <p className="font-semibold text-slate-900">Transfer account details</p>
              <dl className="mt-2 space-y-1 text-slate-700">
                <div>
                  <dt className="inline font-semibold">Account holder: </dt>
                  <dd className="inline">{selectedPaymentOption.accountName}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Account number: </dt>
                  <dd className="inline">{selectedPaymentOption.accountNumber}</dd>
                </div>
              </dl>
              {selectedPaymentOption.instructions && (
                <p className="mt-2 whitespace-pre-line text-slate-700">{selectedPaymentOption.instructions}</p>
              )}
              <p className="mt-2 text-xs text-slate-600">
                These details and your order reference will also be emailed to you.
              </p>
            </div>
          )}
          {method === 'chapa' && (
            <fieldset className="mt-5 rounded-xl border border-slate-200 p-4">
              <legend className="px-2 text-sm font-bold text-slate-900">
                Choose how you want to pay
              </legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {ONLINE_PAYMENT_OPTIONS.map((option) => {
                  const selected = onlinePaymentMethod === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-emerald-600 ${
                        selected
                          ? 'border-emerald-600 bg-emerald-50'
                          : 'border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name="online-payment-method"
                        value={option.value}
                        checked={selected}
                        onChange={() => setOnlinePaymentMethod(option.value)}
                        className="mt-1 h-4 w-4 accent-emerald-600"
                      />
                      <span>
                        <span className="block text-sm font-bold text-slate-900">
                          {getOnlinePaymentLabel(option.value)}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-slate-600">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
        </Section>
      </div>

      <OrderSummary
        items={cart}
        subtotal={subtotal}
        shipping={shipping}
        total={total}
        className="lg:sticky lg:top-28"
      >
        <div className="mt-5">
          <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-600">
            <input
              id="checkout-terms"
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                setErrors((prev) => ({ ...prev, terms: undefined }));
              }}
              aria-invalid={errors.terms ? true : undefined}
              aria-describedby={errors.terms ? 'checkout-terms-error' : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 accent-rose-500"
            />
            <span>
              I agree to the{' '}
              <Link href="/legal/terms" className="font-semibold text-rose-600 hover:underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/legal/returns" className="font-semibold text-rose-600 hover:underline">
                Returns Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && (
            <p id="checkout-terms-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.terms}
            </p>
          )}
        </div>

        {serverError && (
          <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <p>{serverError.message}</p>
            {serverError.code === 'unavailable' && (
              <button
                type="button"
                onClick={clearCart}
                className="mt-3 cursor-pointer font-semibold underline underline-offset-4"
              >
                Clear my bag
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-rose-500 py-4 text-sm font-bold text-white shadow-lg shadow-rose-200 transition-colors hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Lock size={16} aria-hidden="true" />
          {submitting
            ? method === 'chapa'
              ? `Redirecting to ${getOnlinePaymentLabel(onlinePaymentMethod)}...`
              : 'Placing order...'
            : method === 'chapa'
              ? `Pay with ${getOnlinePaymentLabel(onlinePaymentMethod)}`
              : 'Place Order'}
        </button>
      </OrderSummary>
    </form>
  );
};