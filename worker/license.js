// Cloudflare Worker: validates Lemon Squeezy license keys for the static site (avoids browser CORS limits).
// Env vars: LS_STORE_ID (your store id), ALLOWED_ORIGIN (site URL). No secret key needed for the License API.
export default {
  async fetch(req, env) {
    const cors = { 'access-control-allow-origin': env.ALLOWED_ORIGIN || '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: cors });
    let key = '';
    try { key = String((await req.json()).license_key || '').trim(); } catch {}
    if (!/^[A-Za-z0-9-]{16,64}$/.test(key)) return json({ valid: false, error: 'Malformed key.' }, cors);
    const r = await fetch('https://api.lemonsqueezy.com/v1/licenses/validate', {
      method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ license_key: key }),
    });
    const j = await r.json().catch(() => ({}));
    const sameStore = !env.LS_STORE_ID || String(j?.meta?.store_id) === String(env.LS_STORE_ID);
    const active = j.valid && sameStore && ['active', 'inactive'].includes(j?.license_key?.status);
    return json({ valid: !!active, expires: j?.license_key?.expires_at || null, error: active ? undefined : 'That key is not valid or has expired.' }, cors);
  },
};
const json = (o, h) => new Response(JSON.stringify(o), { headers: { ...h, 'content-type': 'application/json' } });
