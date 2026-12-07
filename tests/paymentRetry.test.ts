import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getPaymentRetryExpectation } from '../src/server/paymentRetry';

describe('Chapa payment retry eligibility', () => {
  it('allows a new attempt when no previous attempt was created', () => {
    assert.deepEqual(
      getPaymentRetryExpectation({
        paymentMethod: 'chapa',
        status: 'pending',
        paymentStatus: 'unpaid',
        paymentRef: null,
      }),
      { paymentStatus: 'unpaid', paymentRef: null },
    );
  });

  it('allows a fresh attempt only after the previous attempt failed', () => {
    assert.deepEqual(
      getPaymentRetryExpectation({
        paymentMethod: 'chapa',
        status: 'pending',
        paymentStatus: 'failed',
        paymentRef: 'ORDER-OLD-REF',
      }),
      { paymentStatus: 'failed', paymentRef: 'ORDER-OLD-REF' },
    );
  });

  it('blocks unresolved attempts and orders that cannot be retried', () => {
    const base = { paymentMethod: 'chapa', status: 'pending', paymentStatus: 'unpaid' };
    assert.equal(getPaymentRetryExpectation({ ...base, paymentRef: 'ORDER-REF' }), null);
    assert.equal(getPaymentRetryExpectation({ ...base, status: 'cancelled', paymentRef: null }), null);
    assert.equal(getPaymentRetryExpectation({ ...base, paymentStatus: 'paid', paymentRef: null }), null);
    assert.equal(getPaymentRetryExpectation({ ...base, paymentMethod: 'transfer', paymentRef: null }), null);
  });
});
