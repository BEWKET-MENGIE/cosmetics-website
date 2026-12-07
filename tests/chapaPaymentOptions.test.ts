import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { initializePayment } from '../src/server/chapa';
import type { OnlinePaymentMethod } from '../src/lib/orders';

describe('Chapa online payment selection', () => {
  it('sends the selected provider to Chapa instead of leaving all providers selectable', async () => {
    const originalFetch = globalThis.fetch;
    const originalSecret = process.env.CHAPA_SECRET_KEY;
    const requestBodies: Record<string, unknown>[] = [];

    process.env.CHAPA_SECRET_KEY = 'test-secret';
    globalThis.fetch = async (_input, init) => {
      requestBodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      return new Response(
        JSON.stringify({ status: 'success', data: { checkout_url: 'https://checkout.example.test' } }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    };

    try {
      const options: OnlinePaymentMethod[] = ['cbe_birr', 'telebirr', 'card'];
      for (const paymentOption of options) {
        await initializePayment({
          txRef: `ORDER-${paymentOption}`,
          amount: 100,
          email: 'customer@example.com',
          firstName: 'Test',
          lastName: 'Customer',
          phone: '0911234567',
          returnUrl: 'https://shop.example.test/checkout/return',
          title: 'LUMIERE',
          description: 'Test order',
          paymentOption,
        });
      }

      assert.deepEqual(
        requestBodies.map((body) => body.payment_options),
        options,
      );
    } finally {
      globalThis.fetch = originalFetch;
      if (originalSecret === undefined) delete process.env.CHAPA_SECRET_KEY;
      else process.env.CHAPA_SECRET_KEY = originalSecret;
    }
  });
});
