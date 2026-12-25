// Server-only integration for Chapa's hosted test checkout. No automatic renewals.
const API = 'https://api.chapa.co/v1/transaction';
const REF = /^kf-[0-9a-f-]{36}$/;
const CHECKOUT_HOSTS = new Set(['checkout.chapa.co', 'chapa.link']);

function positiveMinor(value) {
  const s = String(value);
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, decimal = ''] = s.split('.');
  const n = Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}
function displayAmount(minor) {
  if (!Number.isSafeInteger(minor) || minor <= 0) throw new Error('Invalid amount');
  return (minor / 100).toFixed(2);
}
function privateOrigin(url) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || u.username || u.password || u.pathname !== '/' || u.search || u.hash) throw new Error('An HTTPS origin is required');
  return u.origin;
}
export function newReference() { return 'kf-' + crypto.randomUUID(); }

export function createChapaSandbox({ key, origin, fetchImpl = fetch }) {
  if (typeof key !== 'string' || !key.startsWith('CHASECK_TEST-')) throw new Error('Only a Chapa sandbox key is allowed');
  const root = privateOrigin(origin);
  async function query(path, init = {}) {
    const response = await fetchImpl(API + path, {
      ...init, redirect:'error', signal:AbortSignal.timeout(12000),
      headers:{Authorization:'Bearer '+key,Accept:'application/json','Content-Type':'application/json'}
    });
    if (!response.ok) throw new Error('Payment provider unavailable');
    return response.json();
  }
  return {
    async initialize({ ref, amountMinor, currency, email }) {
      if (!REF.test(ref) || currency !== 'ETB' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error('Invalid checkout request');
      const callback = new URL('/api/billing/chapa/callback', root), back = new URL('/portal', root);
      callback.searchParams.set('ref', ref); back.searchParams.set('checkout', ref);
      const body = await query('/initialize', {method:'POST',body:JSON.stringify({
        amount:displayAmount(amountMinor),currency,tx_ref:ref,email,callback_url:callback.href,
        return_url:back.href,customization:{title:'Keyframe Studio Test',description:'Test payment only'}
      })});
      const checkout = new URL(body.data?.checkout_url || 'https://invalid.example/');
      if (body.status !== 'success' || checkout.protocol !== 'https:' || checkout.username || checkout.password || !CHECKOUT_HOSTS.has(checkout.hostname)) throw new Error('Unexpected checkout response');
      return checkout.href;
    },
    async verify({ ref, amountMinor, currency }) {
      if (!REF.test(ref) || currency !== 'ETB') throw new Error('Invalid invoice');
      const body = await query('/verify/'+encodeURIComponent(ref));
      const d = body.data;
      if (body.status !== 'success' || !d || d.status !== 'success') return false;
      return d.tx_ref === ref && d.currency === currency && positiveMinor(d.amount) === amountMinor && d.mode === 'test';
    }
  };
}

// Invocation from the callback must load the invoice by reference server-side,
// then use verify(). updateVerified must do an atomic state transition in storage.
export async function finalizeSandbox({ invoice, provider, updateVerified }) {
  if (!invoice || invoice.mode !== 'sandbox') return 'not-found';
  if (invoice.status === 'verified') return 'already-verified';
  if (invoice.status !== 'pending') return 'not-pending';
  if (!await provider.verify(invoice)) return 'not-verified';
  return await updateVerified(invoice.ref) ? 'verified' : 'already-verified';
}
