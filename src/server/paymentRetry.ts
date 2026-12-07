export interface PaymentAttemptExpectation {
  paymentStatus: 'unpaid' | 'failed';
  paymentRef: string | null;
}

interface RetryablePaymentOrder {
  paymentMethod: string;
  status: string;
  paymentStatus: string;
  paymentRef: string | null;
}

export function getPaymentRetryExpectation(
  order: RetryablePaymentOrder,
): PaymentAttemptExpectation | null {
  if (order.paymentMethod !== 'chapa' || order.status !== 'pending') return null;
  if (order.paymentStatus === 'failed') {
    return { paymentStatus: 'failed', paymentRef: order.paymentRef };
  }
  if (order.paymentStatus === 'unpaid' && order.paymentRef === null) {
    return { paymentStatus: 'unpaid', paymentRef: null };
  }
  return null;
}
