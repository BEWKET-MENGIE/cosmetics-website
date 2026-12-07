import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getPaymentReceiptFormat, MAX_PAYMENT_RECEIPT_BYTES } from '../src/server/paymentReceipt';

describe('payment receipt file validation', () => {
  it('accepts supported file signatures instead of trusting the browser MIME type', () => {
    assert.deepEqual(getPaymentReceiptFormat(Buffer.from([0xff, 0xd8, 0xff, 0x00])), {
      contentType: 'image/jpeg',
      extension: 'jpg',
    });
    assert.deepEqual(getPaymentReceiptFormat(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), {
      contentType: 'image/png',
      extension: 'png',
    });
    assert.deepEqual(getPaymentReceiptFormat(Buffer.from('%PDF-1.7')), {
      contentType: 'application/pdf',
      extension: 'pdf',
    });
  });

  it('rejects empty, unsupported, and oversized uploads', () => {
    assert.equal(getPaymentReceiptFormat(Buffer.alloc(0)), null);
    assert.equal(getPaymentReceiptFormat(Buffer.from('<svg></svg>')), null);
    assert.equal(getPaymentReceiptFormat(Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(MAX_PAYMENT_RECEIPT_BYTES)])), null);
  });
});
