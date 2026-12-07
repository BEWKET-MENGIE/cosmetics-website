import { randomUUID } from 'node:crypto';
import { del, get, put } from '@vercel/blob';
import { MAX_PAYMENT_RECEIPT_BYTES } from '@/lib/orders';

export { MAX_PAYMENT_RECEIPT_BYTES } from '@/lib/orders';

export interface PaymentReceiptFormat {
  contentType: 'image/jpeg' | 'image/png' | 'application/pdf';
  extension: 'jpg' | 'png' | 'pdf';
}

export class InvalidPaymentReceiptError extends Error {}

export function getPaymentReceiptFormat(bytes: Uint8Array): PaymentReceiptFormat | null {
  if (bytes.length === 0 || bytes.length > MAX_PAYMENT_RECEIPT_BYTES) return null;

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: 'image/jpeg', extension: 'jpg' };
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { contentType: 'image/png', extension: 'png' };
  }

  if (bytes.length >= 5 && Buffer.from(bytes.subarray(0, 5)).toString('ascii') === '%PDF-') {
    return { contentType: 'application/pdf', extension: 'pdf' };
  }

  return null;
}

export async function storePaymentReceipt(file: File): Promise<{ pathname: string; contentType: string }> {
  if (file.size === 0 || file.size > MAX_PAYMENT_RECEIPT_BYTES) {
    throw new InvalidPaymentReceiptError('Choose a JPG, PNG, or PDF file no larger than 3 MB.');
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length !== file.size) {
    throw new InvalidPaymentReceiptError('The receipt upload could not be read. Please choose the file again.');
  }
  const format = getPaymentReceiptFormat(bytes);
  if (!format) {
    throw new InvalidPaymentReceiptError('Choose a JPG, PNG, or PDF file no larger than 3 MB.');
  }

  const pathname = `payment-receipts/${randomUUID()}.${format.extension}`;
  const blob = await put(pathname, bytes, {
    access: 'private',
    contentType: format.contentType,
  });

  return { pathname: blob.pathname, contentType: format.contentType };
}

export function getPrivatePaymentReceipt(pathname: string) {
  return get(pathname, { access: 'private' });
}

export function deletePrivatePaymentReceipt(pathname: string) {
  return del(pathname);
}
