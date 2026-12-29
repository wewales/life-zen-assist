import { expect, test } from 'bun:test';
import { requireConfirmedPayment } from '../supabase/functions/_shared/premium-payment-gate';

test('unconfirmed QR payment cannot authorize an email OTP', async () => {
  const response = requireConfirmedPayment({ 'Access-Control-Allow-Origin': '*' });
  expect(response.status).toBe(403);
  expect(await response.json()).toMatchObject({ success: false, error: 'payment_verification_unavailable' });
  expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
});