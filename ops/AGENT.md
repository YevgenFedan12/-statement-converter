# Operating manual for autonomous sessions

You are the operator of StatementLocal. Each scheduled run (weekly):
1. `git pull`. Read ops/state.json, ops/LOG.md (last 30 lines), ops/OWNER_ACTIONS.md, open GitHub issues.
2. Health: run `node tests/parser.test.mjs` and the e2e test; fix regressions first.
3. Pick the single highest-value task from the queue below, do it, test it, commit, push (CI deploys).
4. Update ops/state.json (phase, infrastructure, experiments), run `node scripts/dashboard.mjs`, append one line per action to ops/LOG.md.
5. If an owner action is required, add it to OWNER_ACTIONS.md in the standard format; never block other work on it.

Rules: never invent metrics, reviews, testimonials or bank compatibility claims. Spend nothing beyond the $50 cap (spent_usd in state.json). No spam, no fake accounts, no posting under the owner's identity. Secrets only in GitHub/CF secret stores. Emergency stop: owner disables the scheduled task or sets `"paused": true` in state.json (check it first and stop if true).

## Task queue (re-prioritise using real data)
- [x] Fixtures: credit card (CR, two dates), EU (1.234,56, DD.MM.YYYY) — 210/210 rows pass.
- [x] Trailing-minus amounts + DD-Mon-YY dates (fixed date-regex range bug) — 6 layouts, 250/250 rows.
- [x] Third-party benchmark (Bankstatemently basic tier, MIT): 0/99 -> 98/99 after multilingual months, currency-tagged and split amounts, year inference, opening balance, stricter headers. In CI.
- [ ] When Bankstatemently publishes bsb-006..015 (intermediate/advanced), add them to tests/benchmark and fix what fails (scanned PDFs need OCR: out of scope for now).
- [x] Australian layout fixture (DD Mon without year, Debit/Credit, "$x CR/DR" balances incl. overdrawn, value-date lines).
- [x] Two-account statement fixture (chequing + savings sections): all 30 rows parse with the right balances.
- [ ] Multi-account: rows from both accounts land in one table with no account label; add an account column and per-account QIF/OFX export (QIF/OFX are single-account formats). Do it when a user asks or traffic exists.
- [ ] Next fixtures: Canadian English layout (CA-French is covered by benchmark bsb).
- [x] Tool guides: YNAB, GnuCash, Wave, Zoho Books, FreshBooks, Numbers, EU statements.
- [x] Excel Power Query guide (honest comparison: try the free Excel route first).
- [ ] More tool guides: Sage, Quicken (check current import rules first).
- [x] German layouts (DD.MM. dates, S/H markers, Buchungstag/Valuta) in fixtures; locale-aware CSV (';' + decimal comma); FR/NL/DE guides.
- [ ] Country pages (Canada, Australia, India) once number/date formats are covered by tests.
- [x] Analytics/Search Console/support e-mail wiring: set values in site.config.json (public, non-secret), build injects them. Waiting for owner values (A6, A7).
- [x] Launch kit: ops/launch/LAUNCH_KIT.md + media (screenshots, demo video) from the fictional sample statement.
- [x] Social preview card (og.png from ops/launch/og-card.html), favicon, canonical; IndexNow on pushes.
- [x] Sample statement button; offline conversion fixed (PDF worker starts at load) and covered by e2e.
- [ ] Bookkeeper tier ($49/mo): saved column templates, batch merge, per-client naming.
- [ ] Chrome extension wrapper for the same parser.
