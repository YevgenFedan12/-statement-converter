// Pulls real sales from Stripe into ops/state.json. Needs STRIPE_KEY (restricted, read-only:
// Charges, Subscriptions, Balance transactions). Runs in GitHub Actions; skips if no key.
import fs from 'fs';
const KEY = process.env.STRIPE_KEY; if (!KEY) { console.log('STRIPE_KEY not set, skipping'); process.exit(0); }
async function all(path) {
  let out = [], after = null;
  for (;;) {
    const u = `https://api.stripe.com/v1/${path}${path.includes('?') ? '&' : '?'}limit=100${after ? `&starting_after=${after}` : ''}`;
    const r = await fetch(u, { headers: { Authorization: `Bearer ${KEY}` } });
    if (!r.ok) throw new Error(`${path}: HTTP ${r.status} ${await r.text()}`);
    const j = await r.json(); out.push(...j.data);
    if (!j.has_more) return out; after = j.data[j.data.length - 1].id;
  }
}
const charges = (await all('charges?expand[]=data.balance_transaction')).filter(c => c.paid && c.status === 'succeeded' && c.livemode);
const subs = (await all('subscriptions?status=all')).filter(s => s.livemode);
const usd = c => (c.balance_transaction?.amount ?? c.amount) / 100; // settlement currency amount
const gross = charges.reduce((a, c) => a + usd(c), 0);
const fees = charges.reduce((a, c) => a + (c.balance_transaction?.fee ?? 0) / 100, 0);
const refunds = charges.reduce((a, c) => a + c.amount_refunded / 100, 0);
const active = subs.filter(s => ['active', 'trialing', 'past_due'].includes(s.status));
const mrr = active.reduce((a, s) => a + s.items.data.reduce((b, it) => {
  const p = it.price; const amt = (p.unit_amount || 0) / 100 * (it.quantity || 1);
  return b + (p.recurring?.interval === 'year' ? amt / 12 : amt);
}, 0), 0);
const st = JSON.parse(fs.readFileSync('ops/state.json', 'utf8'));
const customers = new Set(charges.map(c => c.customer || c.billing_details?.email).filter(Boolean)).size;
st.metrics = { ...st.metrics, revenue_gross_usd: +gross.toFixed(2), refunds_usd: +refunds.toFixed(2), payment_fees_usd: +fees.toFixed(2),
  orders: charges.length, customers, active_subscriptions: active.length, mrr_usd: +mrr.toFixed(2),
  avg_order_usd: charges.length ? +(gross / charges.length).toFixed(2) : 0, synced_at: new Date().toISOString(), source: 'stripe' };
fs.writeFileSync('ops/state.json', JSON.stringify(st, null, 2));
console.log('synced', st.metrics);
