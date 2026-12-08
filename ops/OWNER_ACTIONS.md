# Owner actions (batched). Remaining time ≈ 20 min, cost $0 (optional domain ≈ $10)

## A1 — Create the GitHub repo — DONE 2026-12-08 (YevgenFedan12/-statement-converter), Claude app access granted
## A1b — Enable GitHub Pages — DONE 2026-12-08
1. https://github.com/YevgenFedan12/-statement-converter/settings/pages → Source: **GitHub Actions**. The daily workflow deploys automatically after that.

## A2 — Stripe (payments) — IN PROGRESS 2026-12-08
Chosen setup: Stripe **Managed Payments** (Stripe is merchant of record: handles sales tax/VAT, fraud, disputes; +3.5% fee).
1. ✅ Account created, onboarding done.
2. Activate live payments: Dashboard → "Activate payments" → identity verification + payout bank account. (Only you can do this.)
3. ✅ Sandbox key given via secure form; Claude created products, prices and 3 test Payment Links (ops/stripe_links.test.json).
   Next, after activation: create a live **restricted** key (Developers → API keys → Create restricted key, name "claude-ops") with
   Write: Products, Prices, Payment Links; Read: Checkout Sessions, Subscriptions, Charges, Balance transactions —
   and give it to Claude through the secure form Claude shows. Claude creates the live links and puts them on the site.
4. Later, for sales sync: Developers → API keys → Create restricted key "statementlocal-readonly" with **Read** on Checkout Sessions, Subscriptions, Charges, Balance transactions. Add it as GitHub secret `STRIPE_KEY`: https://github.com/YevgenFedan12/-statement-converter/settings/secrets/actions/new

## A3 — Cloudflare Worker (license checks) (5 min)
1. https://dash.cloudflare.com/sign-up (free) → Workers & Pages → Create → "Hello World" worker → Edit code → paste worker/license.js → Deploy.
2. Worker → Settings → Variables and Secrets: secret `STRIPE_KEY` = the read-only restricted key from A2.4; text `ALLOWED_ORIGIN` = `https://yevgenfedan12.github.io`.
3. Send Claude the worker URL (https://<name>.<you>.workers.dev).

## A4 — Optional, recommended: domain (5 min, ≈ $10/yr) — unblocks: better SEO
Buy e.g. statementlocal.com at Cloudflare Registrar (at cost). Tell Claude the domain; Claude adds the CNAME file and DNS instructions.

## A5 — Later: launch posts (10 min, once) 
Show HN / Product Hunt / Reddit need a real person's account; Claude prepares the exact text in ops/launch/. You click "post". Optional.
