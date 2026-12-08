# StatementLocal — dashboard
_Generated 2026-12-08T09:06:01.823Z from ops/state.json. Numbers come only from connected systems; "n/a" means not measured._

| Metric | Value |
|---|---|
| Day | 0 of 180 (180 left) |
| Phase | code pushed; CI tests pass on GitHub; waiting for owner to enable GitHub Pages, then payments |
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
| Owner time spent | 3 min |
| Last sales sync | n/a (not measured yet) |

## Infrastructure
- site: deploy blocked: GitHub Pages not enabled (owner action A1b)
- payments: not connected
- license_worker: not deployed
- ci: running on GitHub: build+tests pass
- scheduled_agent: not created
- repo: pushed 2026-12-08

## Experiments
- E1 SEO guides: 19 high-intent pages — Google impressions >= 1,000/week by day 45 — **ready, not live**
- E2 Pricing: $19/mo vs $99 lifetime launch deal — first 10 orders split; switch default if lifetime > 70% — **waiting for payments**
- E3 Free tier: 2 exports/day, 5 pages — free->paid conversion >= 2% of activated users — **waiting for analytics**

## Risks
- No traffic yet: SEO takes 2-4 months to rank a new domain; github.io subdomain ranks worse than an own domain.
- Parser tested on 5 synthetic layouts (US, UK, ISO, credit card, EU) only; real bank layouts will need fixes from user feedback.
- Competitive market (DocuClipper, BankStatementConverter, Bank Converter etc.).
- Revenue figures in a public repo are public.

## Open owner actions
A1b, A2, A3, A4 — see ops/OWNER_ACTIONS.md
