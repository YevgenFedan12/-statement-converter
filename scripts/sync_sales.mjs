// Pulls orders + subscriptions from Lemon Squeezy into ops/state.json. Needs LS_API_KEY (read-only use).
import fs from 'fs';
const KEY = process.env.LS_API_KEY; if (!KEY) { console.log('LS_API_KEY not set, skipping'); process.exit(0); }
const H = { Authorization: `Bearer ${KEY}`, Accept: 'application/vnd.api+json' };
async function all(path) { let url = `https://api.lemonsqueezy.com/v1/${path}?page[size]=100`, out = [];
  while (url) { const j = await (await fetch(url, { headers: H })).json(); out.push(...(j.data || [])); url = j.links?.next || null; } return out; }
const orders = await all('orders'), subs = await all('subscriptions');
const st = JSON.parse(fs.readFileSync('ops/state.json', 'utf8'));
const paid = orders.filter(o => o.attributes.status === 'paid'), refunded = orders.filter(o => o.attributes.refunded);
// LS is merchant of record: 'total' incl tax, 'subtotal' excl tax; LS fee ~5% + $0.50 is estimated.
const gross = paid.reduce((a, o) => a + o.attributes.subtotal_usd / 100, 0);
const refunds = refunded.reduce((a, o) => a + o.attributes.refunded_amount_usd / 100, 0);
const fees = paid.reduce((a, o) => a + (o.attributes.subtotal_usd / 100) * 0.05 + 0.5, 0);
const active = subs.filter(s => ['active', 'on_trial', 'past_due'].includes(s.attributes.status));
st.metrics = { ...st.metrics, revenue_gross_usd: +gross.toFixed(2), refunds_usd: +refunds.toFixed(2), payment_fees_usd: +fees.toFixed(2),
  orders: paid.length, customers: new Set(paid.map(o => o.attributes.user_email)).size, active_subscriptions: active.length,
  avg_order_usd: paid.length ? +(gross / paid.length).toFixed(2) : 0, synced_at: new Date().toISOString() };
fs.writeFileSync('ops/state.json', JSON.stringify(st, null, 2));
console.log('synced', st.metrics);
