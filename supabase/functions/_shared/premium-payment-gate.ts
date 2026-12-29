// No trusted Sanima Bank payment confirmation is connected yet.
// Never accept a scan, browser flag, email, or customer-supplied receipt as proof.
// Replace this fail-closed gate only with verified, account-bound payment evidence.
export function requireConfirmedPayment(headers: Record<string, string>): Response {
  return new Response(JSON.stringify({
    success: false,
    error: 'payment_verification_unavailable',
    message: 'Sanima Bank payment confirmation is not connected. Email codes remain disabled until payment can be verified.',
  }), {
    status: 403,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}