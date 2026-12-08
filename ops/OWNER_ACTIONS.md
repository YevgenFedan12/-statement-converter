# Owner actions (batched). Total time ≈ 35 min, cost $0 (optional domain ≈ $10)

## A1 — Create the GitHub repo (2 min) — unblocks: hosting, CI, autonomous agent
1. Open https://github.com/new — name `statement-converter`, **Public**, no README. Create.
2. Tell Claude "repo created". Claude pushes the code and turns on Pages.
   (Settings → Pages → Source: "GitHub Actions" — Claude will tell you if it can't do this itself.)

## A2 — Lemon Squeezy store (15 min, identity verification) — unblocks: payments
Why you: payment accounts need your identity and payout bank details.
1. https://app.lemonsqueezy.com/register → create store "StatementLocal", complete identity verification + payout details.
2. Create one product "StatementLocal Pro" with 3 variants: $19/month subscription, $149/year subscription, $99 one-time. On each: enable **License keys** (unlimited activations), and set the confirmation-page button URL to `<site URL>/?license_key={license_key}`.
3. Send Claude: the 3 checkout links + your Store ID (Settings → Stores). Not secret.
4. Settings → API → create a key, and add it in GitHub: repo → Settings → Secrets → Actions → `LS_API_KEY`. (Never paste it in chat.) Enables automatic sales sync into the dashboard.

## A3 — Cloudflare account (5 min) — unblocks: license checks
1. https://dash.cloudflare.com/sign-up (free). Workers & Pages → Create Worker → paste `worker/license.js` → Deploy.
2. Worker → Settings → Variables: `LS_STORE_ID` = your store id, `ALLOWED_ORIGIN` = site URL.
3. Send Claude the worker URL (e.g. https://license.<you>.workers.dev).

## A4 — Optional, recommended: domain (5 min, ≈ $10/yr) — unblocks: better SEO
Buy e.g. statementlocal.com at Cloudflare Registrar (at cost). Tell Claude the domain; Claude adds the CNAME file and DNS instructions.

## A5 — Later: launch posts (10 min, once) 
Show HN / Product Hunt / Reddit need a real person's account; Claude prepares the exact text in ops/launch/. You click "post". Optional.
