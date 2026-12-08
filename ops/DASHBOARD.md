# StatementLocal — dashboard
_Generated 2026-12-08T13:59:32.098Z from ops/state.json. Numbers come only from connected systems; "n/a" means not measured._

| Metric | Value |
|---|---|
| Day | 0 of 180 (180 left) |
| Phase | site live (free mode); waiting for payments (A2, A3) |
| Gross revenue (excl. tax) | $0 |
| Refunds | $0 |
| Payment fees (est.) | $0 |
| Spend (budget cap $50) | $0 |
| **Net profit (pre income tax)** | **$0.00** |
| Remaining to $50000 | $50000.00 (0.00% done) |
| Paying customers / orders | 0 / 0 |
| Active subscriptions | 0 |
| Average order | $0 |
| Visitors (30d) | n/a (not measured yet) |
| Conversion | n/a (not measured yet) |
| CAC | $0 (organic only) |
| Run-rate projection at day 180 | $0 |
| Owner time spent | 40 min |
| Last sales sync | n/a (not measured yet) |

## Infrastructure
- site: LIVE: https://yevgenfedan12.github.io/-statement-converter/ (CI smoke test passes: pages, scripts, guides, sitemap)
- payments: Stripe LIVE: products, prices, 3 Payment Links (Managed Payments) created via API (ops/stripe_links.live.json); account under Stripe review; links NOT on site until license worker is live
- license_worker: rewritten for Stripe (checkout session id = license key), unit-tested; not deployed (A3)
- ci: running on GitHub: build+tests pass
- scheduled_agent: twice weekly (Mon/Thu 19:37 UTC), fires into the original Claude session that holds push access
- repo: pushed 2026-12-08

## Experiments
- E1 SEO guides: 19 high-intent pages — Google impressions >= 1,000/week by day 45 — **ready, not live**
- E2 Pricing: $19/mo vs $99 lifetime launch deal — first 10 orders split; switch default if lifetime > 70% — **waiting for payments**
- E3 Free tier: 2 exports/day, 5 pages — free->paid conversion >= 2% of activated users — **waiting for analytics**

## Risks
- No traffic yet: SEO takes 2-4 months to rank a new domain; github.io subdomain ranks worse than an own domain.
- Parser tested on 6 synthetic layouts (US, UK, ISO, credit card, EU, trailing-minus DD-Mon-YY) only; real bank layouts will need fixes from user feedback.
- Competitive market (DocuClipper, BankStatementConverter, Bank Converter etc.).
- Revenue figures in a public repo are public.

## Open owner actions
A3, A4 — see ops/OWNER_ACTIONS.md
