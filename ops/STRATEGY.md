# Strategy — model selection (2026-12-08)

## Constraints found in the environment (verified)
- Cloud container, ephemeral. No persistent server. Network allowlisted: package registries + search; payment sites (lemonsqueezy.com) blocked from here.
- GitHub: can push to the owner's existing repos via the session proxy; **cannot create new repos** (gh token invalid). 
- No payment account, no domain, no email inbox, no social accounts. I must not create accounts in the owner's name or impersonate a person.
- Persistence options that actually exist: GitHub Actions (free for public repos), GitHub Pages (free static hosting), Claude scheduled tasks that start a fresh cloud session on a schedule.
- So the model must be: static (no server cost), sold self-serve via a merchant-of-record checkout, acquired through organic channels I can produce myself (SEO content), fulfilled instantly by software.

## 15 candidate models (score 1–5, higher = better)
| # | Model | Demand proven | Speed to $ | $0 launch | Margin | Autonomy | Competition (5=low) | Total |
|---|---|---|---|---|---|---|---|---|
| 1 | **Private bank-statement PDF → CSV/Excel converter (client-side)** | 5 | 3 | 5 | 5 | 5 | 2 | **25** |
| 2 | Invoice/receipt data extractor (AI, server) | 5 | 3 | 2 | 3 | 4 | 2 | 19 |
| 3 | Notion/Sheets template packs (Gumroad) | 3 | 4 | 5 | 5 | 4 | 1 | 22 |
| 4 | Programmatic-SEO calculators site + ads | 3 | 1 | 5 | 5 | 5 | 2 | 21 |
| 5 | Chrome extension (freemium) | 4 | 2 | 4 | 5 | 4 | 3 | 22 |
| 6 | AI cover-letter / resume SaaS | 4 | 3 | 1 | 2 | 4 | 1 | 15 |
| 7 | Cold-email lead lists for agencies | 4 | 4 | 3 | 4 | 2 | 2 | 19 |
| 8 | Done-for-you SEO articles service | 4 | 3 | 3 | 3 | 2 | 1 | 16 |
| 9 | Paid API (e.g. PDF table extraction) | 3 | 2 | 3 | 4 | 5 | 2 | 19 |
| 10 | Prompt/AI-workflow digital products | 2 | 4 | 5 | 5 | 4 | 1 | 21 |
| 11 | Paid newsletter (niche data digest) | 3 | 1 | 5 | 5 | 3 | 2 | 19 |
| 12 | Affiliate review site (finance software) | 4 | 1 | 5 | 5 | 5 | 1 | 21 |
| 13 | WordPress/Shopify plugin | 4 | 2 | 4 | 5 | 3 | 2 | 20 |
| 14 | Dataset sales (public-data compilations) | 2 | 3 | 5 | 5 | 4 | 3 | 22 |
| 15 | Bookkeeping-firm automation scripts (B2B) | 4 | 3 | 5 | 5 | 2 | 3 | 22 |
| 16 | Print-on-demand designs | 3 | 2 | 5 | 2 | 4 | 1 | 17 |

## Top 3, checked
1. **Statement converter (chosen).** Paid competitors exist at $9–$60/month (Statements to Sheets $9/mo capped 500 txns; Bank Statement Converter from ~$15/mo; Bank Converter $60/mo for 10 conversions, local processing) — people demonstrably pay. Problem is expensive (hours of manual entry for bookkeepers, tax, mortgage). Zero marginal cost because the work happens in the customer's browser. Privacy is a real, provable differentiator (works offline). Long-tail SEO ("pdf to excel", "import into quickbooks/xero", per bank). Fully self-serve.
2. **Chrome extension** — good distribution via the store, but store review + payments add owner steps; keep as a distribution channel for #1 later (same parser).
3. **Template packs** — fastest to first sale but very crowded and low price; poor path to $50k.

## Decision
Build #1 now. Add #2 as a second acquisition channel in phase 2, and a $49/mo "Bookkeeper" tier (batch, saved column mappings) once real users ask for it.
