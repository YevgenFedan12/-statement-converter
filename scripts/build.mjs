// Builds static guide pages, legal pages and sitemap into site/. Run: node scripts/build.mjs
import fs from 'fs';
const SITE_URL = (process.env.SITE_URL || 'https://example.com').replace(/\/$/, '');
const guides = JSON.parse(fs.readFileSync('content/guides.json', 'utf8'));
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const page = (title, desc, depth, body, path) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | StatementLocal</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE_URL}/${path}">
<link rel="stylesheet" href="${'../'.repeat(depth)}css/style.css"></head><body>
<header class="top"><a class="logo" href="${'../'.repeat(depth)}">Statement<b>Local</b></a><nav><a href="${'../'.repeat(depth)}#pricing">Pricing</a><a href="${'../'.repeat(depth)}guides/">Guides</a></nav></header>
<main><article>${body}</article></main><footer><p>© 2026 StatementLocal · <a href="${'../'.repeat(depth)}privacy.html">Privacy</a> · <a href="${'../'.repeat(depth)}terms.html">Terms</a></p></footer></body></html>`;
const cta = d => `<div class="cta"><strong>Convert your statement now.</strong> Free, private, runs in your browser. <a class="btn" href="${'../'.repeat(d)}">Open the converter</a></div>`;
fs.mkdirSync('site/guides', { recursive: true });
const urls = ['', 'guides/', 'privacy.html', 'terms.html'];
for (const g of guides) {
  fs.mkdirSync(`site/guides/${g.slug}`, { recursive: true });
  const related = guides.filter(o => o.slug !== g.slug).slice(0, 5).map(o => `<li><a href="../${o.slug}/">${esc(o.title)}</a></li>`).join('');
  const body = `<h1>${esc(g.title)}</h1>${g.body.map(p => `<p>${esc(p)}</p>`).join('')}${cta(2)}<h2>Related guides</h2><ul>${related}</ul>`;
  fs.writeFileSync(`site/guides/${g.slug}/index.html`, page(g.title, g.body[0].slice(0, 155), 2, body, `guides/${g.slug}/`));
  urls.push(`guides/${g.slug}/`);
}
fs.writeFileSync('site/guides/index.html', page('Guides: bank statements to spreadsheets', 'How to convert PDF bank statements to Excel, CSV, QuickBooks, Xero and more, privately.', 1,
  `<h1>Guides</h1><ul>${guides.map(g => `<li><a href="${g.slug}/">${esc(g.title)}</a></li>`).join('')}</ul>${cta(1)}`, 'guides/'));
fs.writeFileSync('site/privacy.html', page('Privacy policy', 'StatementLocal does not upload or store your statements.', 0,
  `<h1>Privacy policy</h1><p>StatementLocal converts PDF statements inside your web browser. Your files are not uploaded, transmitted or stored by us.</p><p>Usage limits and your license key are stored in your browser's local storage. When you activate a license, the key is sent to our license-check endpoint, which forwards it to our payment provider (Lemon Squeezy) to confirm it is valid.</p><p>Payments are handled by Lemon Squeezy as merchant of record; we receive your email address and order details from them to provide the license and support.</p><p>We may use privacy-friendly, cookieless analytics that count page views without identifying you.</p>`, 'privacy.html'));
fs.writeFileSync('site/terms.html', page('Terms of service', 'Terms for using StatementLocal.', 0,
  `<h1>Terms of service</h1><p>StatementLocal is provided as is. Always check converted figures against the original statement before relying on them for accounting, tax or lending decisions.</p><p>Subscriptions renew automatically until cancelled through the link in your receipt email. Refunds are available within 14 days of purchase if the product does not work for your statements.</p><p>Licenses are for use by the purchasing person or business and may not be resold or shared publicly.</p>`, 'terms.html'));
fs.writeFileSync('site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${SITE_URL}/${u}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync('site/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`built ${guides.length} guides, ${urls.length} urls for ${SITE_URL}`);
