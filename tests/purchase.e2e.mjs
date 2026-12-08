// End-to-end purchase test in Stripe TEST mode:
// NOTE: cannot complete inside this cloud session: its proxy injects the secret key into the browser's api.stripe.com
// calls too, which Stripe rejects (checkout_connect_mismatched_key). Run it from a normal machine.
// Payment Link -> Stripe Checkout (test card) -> redirect to site with session_id -> site calls license
// worker (run locally here) -> worker asks Stripe -> Pro activated. Requires proxy-injected Stripe test key.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path';
import worker from '../worker/license.js';
const LINK = process.argv[2]; const SHOTS = process.env.SHOTS || '/tmp';
if (!LINK) { console.error('usage: node tests/purchase.e2e.mjs <payment link>'); process.exit(2); }
// local license worker
const env = { STRIPE_KEY: 'proxy-injected', ALLOWED_ORIGIN: '*' };
const ws = http.createServer(async (q, r) => {
  let body = ''; for await (const c of q) body += c;
  const res = await worker.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: q.headers, body: q.method === 'POST' ? body : undefined }), env);
  r.writeHead(res.status, Object.fromEntries(res.headers)); r.end(await res.text());
}).listen(8788);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };
const b = await chromium.launch(); const pg = await b.newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
// API_DEBUG: log failing Stripe API calls made by the checkout page
pg.on('response', async r => { const u = r.url(); if (/stripe\.com/.test(u) && r.status() >= 400) { let t = ''; try { t = (await r.text()).slice(0, 400); } catch {} console.log('HTTP', r.status(), u.split('?')[0].replace(/cs_test_\w+/, 'cs_…'), t.replace(/\s+/g, ' ')); } });
// Serve the site from local files for the redirect target, with a test config.
await pg.route('https://yevgenfedan12.github.io/-statement-converter/**', async route => {
  const u = new URL(route.request().url()); let p = u.pathname.replace('/-statement-converter', '') || '/';
  if (p.endsWith('/')) p += 'index.html';
  if (p === '/js/config.js') {
    const links = JSON.parse(fs.readFileSync('ops/stripe_links.test.json', 'utf8'));
    return route.fulfill({ contentType: 'text/javascript', body: `export const CONFIG = { brand:'StatementLocal', checkout:{monthly:'${links.monthly}',yearly:'${links.yearly}',lifetime:'${links.lifetime}'}, licenseVerifyUrl:'http://localhost:8788/', freeExportsPerDay:2, freeMaxPages:5, supportEmail:'' };` });
  }
  try { route.fulfill({ contentType: types[path.extname(p)] || 'application/octet-stream', body: fs.readFileSync(path.join('site', p)) }); } catch { route.fulfill({ status: 404 }); }
});
await pg.goto(LINK, { waitUntil: 'domcontentloaded' }); await pg.locator('#email').waitFor({ timeout: 30000 }); console.log('checkout loaded');
await pg.screenshot({ path: `${SHOTS}/1-checkout.png` });
const fill = async (sel, v) => { const el = pg.locator(sel).first(); if (await el.count()) { await el.fill(v); return true; } return false; };
await fill('#email', 'test-buyer@example.com');
// choose "Card" as payment method if card fields are hidden
if (!(await pg.locator('#cardNumber').isVisible().catch(() => false))) {
  await pg.locator('[data-testid="card-accordion-item-button"]').click({ force: true, timeout: 10000 })
    .catch(() => pg.locator('[data-testid="card-accordion-item"]').click({ force: true, timeout: 10000 }))
    .catch(e => console.log('card click:', e.message.split('\n')[0]));
  await pg.locator('#cardNumber').waitFor({ timeout: 15000 }).catch(() => console.log('card fields did not appear'));
}
await fill('#cardNumber', '4242424242424242');
await fill('#cardExpiry', '12 / 34');
await fill('#cardCvc', '123');
await fill('#billingName', 'Test Buyer');
const country = pg.locator('#billingCountry'); if (await country.count()) await country.selectOption('PL').catch(() => {});
await fill('#billingPostalCode', '00-001');
await pg.screenshot({ path: `${SHOTS}/2-filled.png` });
await pg.screenshot({ path: `${SHOTS}/2-filled.png` });
await pg.locator('[data-testid="hosted-payment-submit-button"]').click({ timeout: 15000 });
console.log('submitted');
await pg.waitForURL(/github\.io/, { timeout: 90000 }).catch(async () => { console.log('no redirect'); await pg.screenshot({ path: `${SHOTS}/2b-after-submit.png` }); });
const landed = pg.url(); console.log('landed on:', landed.replace(/cs_test_[A-Za-z0-9]+/, 'cs_test_…'));
await pg.waitForFunction(() => /Pro/.test(document.querySelector('#plan')?.textContent || '') || /not valid|failed|reach/i.test(document.querySelector('#lic-msg')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
console.log('plan:', await pg.textContent('#plan').catch(() => 'n/a'));
console.log('message:', (await pg.textContent('#lic-msg').catch(() => 'n/a'))?.replace(/cs_test_[A-Za-z0-9]+/, 'cs_test_…'));
await pg.screenshot({ path: `${SHOTS}/3-site.png` }).catch(() => {});
console.log('page errors:', errs.length ? errs : 'none');
await b.close(); ws.close();
