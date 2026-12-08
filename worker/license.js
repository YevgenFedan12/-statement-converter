// Cloudflare Worker: license checks for StatementLocal, backed by Stripe (Managed Payments / Payment Links).
// The license key is the buyer's Stripe Checkout Session id (cs_live_...), which only the buyer receives
// via the Payment Link's after-payment redirect. No database needed.
//
// Cloudflare env (Settings -> Variables and Secrets):
//   STRIPE_KEY      secret: a Stripe *restricted* key, read-only on Checkout Sessions, Subscriptions,
//                   Payment Intents, Charges. Never the full secret key.
//   ALLOWED_ORIGIN  e.g. https://yevgenfedan12.github.io
export default {
  async fetch(req, env) {
    const cors = {
      'access-control-allow-origin': env.ALLOWED_ORIGIN || '*',
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST, OPTIONS',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return json({ valid: false, error: 'POST only' }, cors, 405);
    let key = '';
    try { key = String((await req.json()).license_key || '').trim(); } catch {}
    if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(key)) return json({ valid: false, error: 'That does not look like a StatementLocal license key.' }, cors);
    if (!env.STRIPE_KEY) return json({ valid: false, error: 'License server is not configured yet.' }, cors, 503);
    try {
      return json(await check(key, env.STRIPE_KEY), cors);
    } catch (e) {
      return json({ valid: false, error: 'License check failed, please try again.' }, cors, 502);
    }
  },
};

async function stripe(path, key) {
  const r = await fetch('https://api.stripe.com/v1/' + path, { headers: { authorization: `Bearer ${key}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('stripe ' + r.status);
  return r.json();
}

export async function check(sessionId, key) {
  const s = await stripe(`checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=subscription&expand[]=payment_intent.latest_charge`, key);
  if (!s || s.status !== 'complete') return { valid: false, error: 'No completed purchase found for this key.' };
  if (s.mode === 'subscription') {
    const sub = s.subscription;
    const ok = sub && ['active', 'trialing', 'past_due'].includes(sub.status);
    const periodEnd = sub && (sub.current_period_end || sub.items?.data?.[0]?.current_period_end);
    return ok
      ? { valid: true, plan: 'subscription', expires: periodEnd ? new Date(periodEnd * 1000).toISOString() : null }
      : { valid: false, error: 'This subscription is no longer active.' };
  }
  // one-time (lifetime) purchase
  if (s.payment_status !== 'paid') return { valid: false, error: 'Payment not completed.' };
  const ch = s.payment_intent?.latest_charge;
  if (ch && (ch.refunded || ch.disputed)) return { valid: false, error: 'This purchase was refunded.' };
  return { valid: true, plan: 'lifetime', expires: null };
}

const json = (o, h, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...h, 'content-type': 'application/json' } });
