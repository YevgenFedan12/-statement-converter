# Owner actions (batched). Remaining time ≈ 20 min, cost $0 (optional domain ≈ $10)

## A1 — Create the GitHub repo — DONE 2026-12-08 (YevgenFedan12/-statement-converter), Claude app access granted
## A1b — Enable GitHub Pages — DONE 2026-12-08
1. https://github.com/YevgenFedan12/-statement-converter/settings/pages → Source: **GitHub Actions**. The daily workflow deploys automatically after that.

## A2 — Stripe (payments) — DONE 2026-12-08 (account under Stripe review; live key claude-ops given via secure form; live links created by Claude)
Chosen setup: Stripe **Managed Payments** (Stripe is merchant of record: handles sales tax/VAT, fraud, disputes; +3.5% fee).
1. ✅ Account created, onboarding done.
2. Activate live payments: Dashboard → "Activate payments" → identity verification + payout bank account. (Only you can do this.)
3. ✅ Sandbox key given via secure form; Claude created products, prices and 3 test Payment Links (ops/stripe_links.test.json).
   Next, after activation: create a live **restricted** key (Developers → API keys → Create restricted key, name "claude-ops") with
   Write: Products, Prices, Payment Links; Read: Checkout Sessions, Subscriptions, Charges, Balance transactions —
   and give it to Claude through the secure form Claude shows. Claude creates the live links and puts them on the site.
4. Later, for sales sync: Developers → API keys → Create restricted key "statementlocal-readonly" with **Read** on Checkout Sessions, Subscriptions, Charges, Balance transactions. Add it as GitHub secret `STRIPE_KEY`: https://github.com/YevgenFedan12/-statement-converter/settings/secrets/actions/new

## A3 — Cloudflare Worker (license checks) — DONE 2026-12-08 (https://statementlocal-license.yevgenfedan.workers.dev, verified by Claude; ALLOWED_ORIGIN not set yet = CORS '*', optional)
1. Stripe (live) → API keys → Create restricted key "statementlocal-worker" → Custom permissions → **Read** on: Checkout Sessions, Subscriptions, Payment Intents, Charges and Refunds. Create, copy `rk_live_...`.
2. https://dash.cloudflare.com/sign-up (free) → Workers & Pages → Create → Create Worker → name `statementlocal-license` → Deploy.
3. "Edit code" → delete everything → paste all of https://raw.githubusercontent.com/YevgenFedan12/-statement-converter/main/worker/license.js → Deploy.
4. Worker → Settings → Variables and Secrets → Add: type **Secret**, name `STRIPE_KEY`, value = key from step 1. Add: type **Text**, name `ALLOWED_ORIGIN`, value `https://yevgenfedan12.github.io`. Deploy.
5. Send Claude the worker URL (https://statementlocal-license.<you>.workers.dev). Claude then puts the payment links on the site.

## A4 — Domain (5 min, ≈ $10.50/yr, needs owner OK) — DEFERRED by owner 2026-12-09 (launch on github.io)
Cloudflare → Domain Registration → Register Domains → `statementlocal` (.com preferred) → buy 1 year. Tell Claude the domain.
Unblocks: URL without the owner's name, better SEO, free support@ mailbox (Cloudflare Email Routing), Search Console on the final address.
Then: one Cloudflare API token limited to that zone (DNS + Email Routing), entered via the secure form — Claude does the rest.

## A5 — Launch posts (≈1 h total over 2 weeks) — kit ready in ops/launch/LAUNCH_KIT.md
Owner posts from own accounts (HN, Reddit, Indie Hackers, Product Hunt, AlternativeTo). Claude prepares texts, media and reply notes.

## A6 — Google Search Console (5 min, $0) — NEXT
URL-prefix property https://yevgenfedan12.github.io/-statement-converter/ → HTML tag → send Claude the content value (public). Claude deploys it; owner clicks Verify, then Sitemaps → `sitemap.xml` → Submit.

## A7 — Cloudflare Web Analytics (2 min, $0) — NEXT
Cloudflare → Analytics & Logs → Web Analytics → Add a site → hostname → copy the token from the JS snippet (public) → send to Claude.

## A8 — Support mailbox (5 min, $0) — NEXT
A separate free mailbox (e.g. a new Gmail without the owner's name) for customer questions and refunds; send Claude the address. Optional: Stripe → Settings → Business → Public details → Support email = same address.

## A9 — Optional: repo "About" box on GitHub (1 min, $0)
Claude cannot change repository settings (proxy blocks it). github.com/YevgenFedan12/-statement-converter → gear icon next to "About":
- Description: `Bank statement PDF to CSV, Excel, QIF and OFX — converted entirely in your browser, nothing uploaded.`
- Website: `https://yevgenfedan12.github.io/-statement-converter/`
- Topics: `bank-statement pdf-to-csv pdf-to-excel bank-statement-parser pdfjs qif ofx quickbooks xero ynab bookkeeping privacy`
Unblocks: people searching GitHub for statement converters find the repo and the site.
