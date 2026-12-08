import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getOnlinePaymentLabel,
  getOnlinePaymentMethodFromLabel,
  getPaymentMethodLabel,
} from '../src/lib/orders';
import { orderSchema } from '../src/server/schemas';

const checkout = {
  customer: { fullName: 'Test Customer', phone: '0911234567', email: '' },
  address: { city: 'Addis Ababa', details: 'Bole, Test Street', notes: '' },
  items: [{ productId: 'product-id', quantity: 1 }],
};

describe('manual transfer checkout validation', () => {
  it('requires an account option for transfers', () => {
    const result = orderSchema.safeParse({ ...checkout, paymentMethod: 'transfer' });
    assert.equal(result.success, false);
    if (!result.success) {
      assert.deepEqual(result.error.issues.map((issue) => issue.path.join('.')).sort(), [
        'customer.email',
        'paymentOptionId',
      ]);
    }
  });

  it('requires an email address so transfer instructions can be delivered', () => {
    const result = orderSchema.safeParse({
      ...checkout,
      paymentMethod: 'transfer',
      paymentOptionId: 'method-123',
    });
    assert.equal(result.success, false);
    if (!result.success) {
      assert.deepEqual(result.error.issues.map((issue) => issue.path.join('.')), ['customer.email']);
    }
  });

  it('accepts an account option without requiring a transfer reference up front', () => {
    const result = orderSchema.safeParse({
      ...checkout,
      customer: { ...checkout.customer, email: 'customer@example.com' },
      paymentMethod: 'transfer',
      paymentOptionId: 'method-123',
    });
    assert.equal(result.success, true);
  });

  it('rejects transfer-only fields for other methods', () => {
    const result = orderSchema.safeParse({
      ...checkout,
      paymentMethod: 'cod',
      paymentOptionId: 'method-123',
      paymentReference: 'TX-123456',
    });
    assert.equal(result.success, false);
  });
});

describe('online checkout validation', () => {
  const onlineCheckout = {
    ...checkout,
    customer: { ...checkout.customer, email: 'customer@example.com' },
    paymentMethod: 'chapa',
  };

  it('requires an online payment choice', () => {
    const result = orderSchema.safeParse(onlineCheckout);
    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(result.error.issues.some((issue) => issue.path.join('.') === 'onlinePaymentMethod'));
    }
  });

  it('accepts each available online payment choice', () => {
    for (const onlinePaymentMethod of ['cbe_birr', 'telebirr', 'card']) {
      const result = orderSchema.safeParse({ ...onlineCheckout, onlinePaymentMethod });
      assert.equal(result.success, true, `${onlinePaymentMethod} should be accepted`);
    }
  });

  it('keeps the selected payment method visible and reusable for retries', () => {
    for (const option of ['cbe_birr', 'telebirr', 'card'] as const) {
      const label = getOnlinePaymentLabel(option);
      assert.equal(getPaymentMethodLabel('chapa', label), `${label} via Chapa`);
      assert.equal(getOnlinePaymentMethodFromLabel(label), option);
    }
  });

  it('rejects an online payment choice for cash on delivery', () => {
    const result = orderSchema.safeParse({
      ...checkout,
      paymentMethod: 'cod',
      onlinePaymentMethod: 'card',
    });
    assert.equal(result.success, false);
  });
});
