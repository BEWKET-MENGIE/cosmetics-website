import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Order } from '../src/lib/orders';
import { orderReceivedEmail } from '../src/server/email/templates';

const transferOrder: Order = {
  id: 'LUM-ORDER-123',
  placedAt: '2026-12-08T00:00:00.000Z',
  items: [],
  subtotal: 1000,
  shipping: 0,
  total: 1000,
  customer: { fullName: 'Test Customer', phone: '0911234567', email: 'customer@example.com' },
  address: { city: 'Addis Ababa', details: 'Bole, Test Street', notes: '' },
  paymentMethod: 'transfer',
  paymentMethodLabel: 'CBE <Bank>',
  paymentAccountName: '<Account Holder>',
  paymentAccountNumber: '1000<123>',
  paymentInstructions: 'Use the order number & wait for confirmation.',
  paymentStatus: 'unpaid',
};

describe('manual transfer order email', () => {
  it('includes the selected account details and order reference in HTML and text', () => {
    const email = orderReceivedEmail(transferOrder);

    assert.match(email.html, /CBE &lt;Bank&gt;/);
    assert.match(email.html, /&lt;Account Holder&gt;/);
    assert.match(email.html, /1000&lt;123&gt;/);
    assert.match(email.html, /Use the order number &amp; wait for confirmation\./);
    assert.match(email.html, /LUM-ORDER-123/);
    assert.match(email.text, /Account holder: <Account Holder>/);
    assert.match(email.text, /Account number: 1000<123>/);
    assert.match(email.text, /Payment reference: LUM-ORDER-123/);
    assert.match(email.text, /Use the order number & wait for confirmation\./);
  });

  it('warns the customer if account details are missing', () => {
    const email = orderReceivedEmail({
      ...transferOrder,
      paymentAccountName: null,
      paymentAccountNumber: null,
    });

    assert.match(email.html, /Payment account details are unavailable/);
    assert.match(email.text, /Please contact .* before transferring/);
  });
});
