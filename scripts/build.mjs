// Builds static guide pages, legal pages and sitemap into site/. Run: node scripts/build.mjs
import fs from 'fs';
const SITE_URL = (process.env.SITE_URL || 'https://example.com').replace(/\/$/, '').replace(/^https?:\/\/[^/]+/, h => h.toLowerCase());
const guides = JSON.parse(fs.readFileSync('content/guides.json', 'utf8'));
const SC = JSON.parse(fs.readFileSync('site.config.json', 'utf8'));
const ANALYTICS_NOTE = SC.cfAnalyticsToken ? ' To count visits we use Cloudflare Web Analytics, which is cookieless and does not identify you; it never sees your files.' : '';
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
// Social previews (Reddit, Slack, X, iMessage...) and icon; image source: ops/launch/og-card.html
const social = (title, desc, path) => `<meta property="og:type" content="website"><meta property="og:site_name" content="StatementLocal">`
  + `<meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(desc)}">`
  + `<meta property="og:url" content="${SITE_URL}/${path}"><meta property="og:image" content="${SITE_URL}/og.png">`
  + `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
const page = (title, desc, depth, body, path, lang = 'en') => `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | StatementLocal</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE_URL}/${path}">${social(title, desc, path)}<link rel="icon" href="${'../'.repeat(depth)}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${'../'.repeat(depth)}css/style.css"><!--sl:head--><!--/sl:head--></head><body>
<header class="top"><a class="logo" href="${'../'.repeat(depth)}">Statement<b>Local</b></a><nav><a href="${'../'.repeat(depth)}#pricing">Pricing</a><a href="${'../'.repeat(depth)}guides/">Guides</a></nav></header>
<main><article>${body}</article></main><footer><p>© 2026 StatementLocal · <a href="${'../'.repeat(depth)}privacy.html">Privacy</a> · <a href="${'../'.repeat(depth)}terms.html">Terms</a></p></footer><!--sl:body--><!--/sl:body--></body></html>`;
const CTA = {
  en: ['Convert your statement now.', 'Free, private, runs in your browser.', 'Open the converter'],
  fr: ['Convertissez votre relevé maintenant.', 'Gratuit, privé, directement dans votre navigateur (interface en anglais).', 'Ouvrir le convertisseur'],
  nl: ['Zet uw afschrift nu om.', 'Gratis, privé, rechtstreeks in uw browser (interface in het Engels).', 'Open de converter'],
  de: ['Jetzt Kontoauszug umwandeln.', 'Kostenlos, privat, direkt im Browser (Oberfläche auf Englisch).', 'Konverter öffnen'],
};
const cta = (d, lang = 'en') => { const [a, b, c] = CTA[lang] || CTA.en; return `<div class="cta"><strong>${a}</strong> ${b} <a class="btn" href="${'../'.repeat(d)}">${c}</a></div>`; };
fs.mkdirSync('site/guides', { recursive: true });
const urls = ['', 'guides/', 'privacy.html', 'terms.html'];
for (const g of guides) {
  fs.mkdirSync(`site/guides/${g.slug}`, { recursive: true });
  const lang = g.lang || 'en';
  const related = guides.filter(o => o.slug !== g.slug && (o.lang || 'en') === 'en').slice(0, 5).map(o => `<li><a href="../${o.slug}/">${esc(o.title)}</a></li>`).join('');
  const body = `<h1>${esc(g.title)}</h1>${g.body.map(p => `<p>${esc(p)}</p>`).join('')}${cta(2, lang)}<h2>${lang === 'en' ? 'Related guides' : 'Guides (English)'}</h2><ul>${related}</ul>`;
  fs.writeFileSync(`site/guides/${g.slug}/index.html`, page(g.title, g.body[0].slice(0, 155), 2, body, `guides/${g.slug}/`, lang));
  urls.push(`guides/${g.slug}/`);
}
fs.writeFileSync('site/guides/index.html', page('Guides: bank statements to spreadsheets', 'How to convert PDF bank statements to Excel, CSV, QuickBooks, Xero and more, privately.', 1,
  `<h1>Guides</h1><ul>${guides.map(g => `<li><a href="${g.slug}/">${esc(g.title)}</a></li>`).join('')}</ul>${cta(1)}`, 'guides/'));
fs.writeFileSync('site/privacy.html', page('Privacy policy', 'StatementLocal does not upload or store your statements.', 0,
  `<h1>Privacy policy</h1><p>StatementLocal converts PDF statements inside your web browser. Your files are not uploaded, transmitted or stored by us.</p><p>Usage limits and your license key are stored in your browser's local storage. When you activate a license, the key (your Stripe checkout reference) is sent to our license-check endpoint, which asks our payment provider, Stripe, whether the purchase or subscription is active.</p><p>Payments are processed by Stripe, which acts as merchant of record and handles sales tax and VAT. Stripe shares your email address and order details with us so we can provide your license and support. Card details are handled only by Stripe.</p>${SC.cfAnalyticsToken ? '<p>We count page views with Cloudflare Web Analytics. It sets no cookies, does not identify you and never receives your files.</p>' : '<p>We do not run analytics or tracking scripts.</p>'}${SC.supportEmail ? `<p>Questions: <a href="mailto:${SC.supportEmail}">${SC.supportEmail}</a></p>` : ''}`, 'privacy.html'));
fs.writeFileSync('site/terms.html', page('Terms of service', 'Terms for using StatementLocal.', 0,
  `<h1>Terms of service</h1><p>StatementLocal is provided as is. Always check converted figures against the original statement before relying on them for accounting, tax or lending decisions.</p><p>Subscriptions renew automatically until cancelled; you can cancel at any time from the link in your Stripe receipt or by contacting support. Refunds are available within 14 days of purchase if the product does not work for your statements.</p><p>Licenses are for use by the purchasing person or business and may not be resold or shared publicly.</p>`, 'terms.html'));
fs.writeFileSync('site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${SITE_URL}/${u}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync('site/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
// Inject public site settings (analytics beacon, Search Console tag, support e-mail) into every page.
const homeHead = `<link rel="canonical" href="${SITE_URL}/">${social('Bank statement PDF to CSV & Excel, without uploading it', 'Convert PDF bank statements to CSV, Excel, QIF or OFX in your browser. Your statement never leaves your computer. Free to try.', '')}<link rel="icon" href="favicon.svg" type="image/svg+xml">`;
const head = homeHead + (SC.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(SC.googleSiteVerification)}">` : '');
const body = SC.cfAnalyticsToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: SC.cfAnalyticsToken })}'></script>` : '';
const ISSUES = 'https://github.com/YevgenFedan12/-statement-converter/issues';
const support = SC.supportEmail
  ? `email <a href="mailto:${esc(SC.supportEmail)}">${esc(SC.supportEmail)}</a> the bank name and a copy with the numbers redacted`
  : `<a href="${ISSUES}">open an issue</a> with the bank name and what went wrong (please don't attach real statements)`;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'vendor' ? [] : walk(`${d}/${e.name}`)) : e.name.endsWith('.html') ? [`${d}/${e.name}`] : []);
for (const f of walk('site')) {
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/<!--sl:head-->[\s\S]*?<!--\/sl:head-->/, `<!--sl:head-->${f === 'site/index.html' ? head : ''}<!--/sl:head-->`)
       .replace(/<!--sl:body-->[\s\S]*?<!--\/sl:body-->/, `<!--sl:body-->${body}<!--/sl:body-->`)
       .replace(/<!--sl:analytics-->[\s\S]*?<!--\/sl:analytics-->/, `<!--sl:analytics-->${ANALYTICS_NOTE}<!--/sl:analytics-->`)
       .replace(/<!--sl:support-->[\s\S]*?<!--\/sl:support-->/g, `<!--sl:support-->${support}<!--/sl:support-->`)
       .replace(/© 20\d\d\b/g, `© ${new Date().getUTCFullYear()}`); // footer year follows the daily rebuild
  fs.writeFileSync(f, h);
}
console.log(`built ${guides.length} guides, ${urls.length} urls for ${SITE_URL}`);
