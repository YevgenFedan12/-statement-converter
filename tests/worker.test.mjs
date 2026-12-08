// Unit test for worker/license.js check() with a mocked Stripe API.
import { check } from '../worker/license.js';
const fixtures = {
  'cs_test_sub_active': { status: 'complete', mode: 'subscription', subscription: { status: 'active', current_period_end: 1893456000 } },
  'cs_test_sub_canceled': { status: 'complete', mode: 'subscription', subscription: { status: 'canceled' } },
  'cs_test_life_paid': { status: 'complete', mode: 'payment', payment_status: 'paid', payment_intent: { latest_charge: { refunded: false } } },
  'cs_test_life_refund': { status: 'complete', mode: 'payment', payment_status: 'paid', payment_intent: { latest_charge: { refunded: true } } },
  'cs_test_open': { status: 'open', mode: 'payment', payment_status: 'unpaid' },
};
globalThis.fetch = async (url) => {
  const id = decodeURIComponent(url.split('/checkout/sessions/')[1].split('?')[0]);
  const f = fixtures[id];
  return { ok: !!f, status: f ? 200 : 404, json: async () => f };
};
const expect = { cs_test_sub_active: true, cs_test_sub_canceled: false, cs_test_life_paid: true, cs_test_life_refund: false, cs_test_open: false, cs_test_missing: false };
let fail = 0;
for (const [id, want] of Object.entries(expect)) {
  const r = await check(id, 'rk_test_x');
  const ok = r.valid === want; if (!ok) fail++;
  console.log(ok ? 'PASS' : 'FAIL', id, JSON.stringify(r));
}
process.exit(fail ? 1 : 0);
