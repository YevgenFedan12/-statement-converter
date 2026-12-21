# StatementLocal — dashboard
_Generated 2026-12-21T19:38:44.288Z from ops/state.json. Numbers come only from connected systems; "n/a" means not measured._

| Metric | Value |
|---|---|
| Day | 13 of 180 (167 left) |
| Phase | SELLING: site live with Stripe checkout + license worker; next: traffic (SEO, launch posts) |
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
| Owner time spent | 60 min |
| Last sales sync | 2026-12-21T19:37:48.527Z |

## Infrastructure
- site: LIVE: https://yevgenfedan12.github.io/-statement-converter/ (CI smoke test passes: pages, scripts, guides, sitemap)
- payments: Stripe LIVE: 3 Payment Links (Managed Payments) on the site since 2026-12-08 (ops/stripe_links.live.json); account under Stripe review
- license_worker: LIVE: https://statementlocal-license.yevgenfedan.workers.dev (verified: rejects bad keys, reads real live sessions; browser CORS OK)
- ci: running on GitHub: build+tests pass
- scheduled_agent: twice weekly (Mon/Thu 19:37 UTC), fires into the original Claude session that holds push access
- repo: pushed 2026-12-08

## Experiments
- E1 SEO guides: 23 high-intent pages (incl. FR/NL/DE, Power Query comparison) — Google impressions >= 1,000/week by day 45 — **live (guides published on the site)**
- E2 Pricing: $19/mo vs $99 lifetime launch deal — first 10 orders split; switch default if lifetime > 70% — **live, waiting for first orders**
- E3 Free tier: 2 exports/day, 5 pages — free->paid conversion >= 2% of activated users — **waiting for analytics**
- E4 Launch posts: HN, r/SideProject, Indie Hackers, PH, directories — visitors, sample-button clicks, first orders within 14 days of first post — **kit ready, waiting for owner (A5)**
- E5 Localized guides FR/NL/DE (lower-competition queries) — impressions/clicks once Search Console or Bing data exists — **live 2026-12-17**

## Risks
- No traffic yet: SEO takes 2-4 months to rank a new domain; github.io subdomain ranks worse than an own domain.
- Parser tested on 7 own layouts + 5 third-party benchmark statements (SG, US card, NL, HK, CA-French): 98/99 transactions. Real bank layouts will still need fixes from user feedback; scanned PDFs unsupported.
- Competitive market (DocuClipper, BankStatementConverter, Bank Converter etc.).
- Revenue figures in a public repo are public.
- Positioning not unique: at least one other in-browser, privacy-first converter exists (Peerlist 'local bank statement converter', seen 2026-12-14), plus many app-store converters. Win on parser quality, formats and price.

## Open owner actions
A6 Search Console, A7 analytics token, A8 support mailbox, A5 launch posts (after A6-A8), A4 domain (deferred) — see ops/OWNER_ACTIONS.md
