# StatementLocal — bank statement PDF to CSV / Excel, in your browser

**Try it: https://yevgenfedan12.github.io/-statement-converter/**

![StatementLocal](site/og.png)

Drop a PDF bank or credit card statement and get a clean table you can export as CSV (free) or Excel, QIF and OFX (Pro) for Excel, Google Sheets, QuickBooks, Xero, YNAB and other tools.

**Nothing is uploaded.** The page is static: [pdf.js](https://mozilla.github.io/pdf.js/) reads the PDF inside your browser tab and `site/js/parser.js` turns it into transactions. Once the page has loaded it keeps working with the network switched off. A [20-second demo](ops/launch/media/demo.mp4) shows it on a fictional sample statement.

## What the parser handles
- Dates: MM/DD and DD/MM (detected per statement), 31.01.2026, ISO, "31 Jan 2026", month names in English, French, Dutch, German, Spanish, Italian, Portuguese and Polish, and dates without a year (taken from the statement period).
- Amounts: 1,234.56 · 1.234,56 · 1 234,56, currency symbols or codes, CR/DR markers (also on balances, as on Australian statements), German S/H markers, brackets and trailing minus signs.
- Layouts: separate debit/credit columns, a single signed amount column, running balances (used to check and recover signs), descriptions that wrap onto a second line, credit card statements with two dates per line.
- CSV export follows the browser's locale: `;` and decimal commas where Excel expects them (DE, FR, NL...).
- Guides in French, Dutch and German live under `site/guides/` (built from `content/guides.json`).
- Not yet: scanned PDFs (they have no text layer and need OCR).

Every change runs `tests/parser.test.mjs` (own fixtures and year-boundary cases) and `tests/benchmark.test.mjs`, which checks five statements from the public [Bankstatemently Open Benchmark](https://github.com/bankstatemently/bank-statement-parsing-benchmark) (Singapore, US credit card, Netherlands, Hong Kong, Canada in French): 98 of 99 transactions are extracted.

## Statement didn't convert?
Open an issue with the bank, country and what went wrong (missing rows, wrong signs or dates). Please don't attach real statements; a copy with the numbers and names redacted is enough.

## Repository layout
- `site/` static site served by GitHub Pages; `site/js/parser.js` is the parser, `site/js/app.js` the UI.
- `scripts/build.mjs` builds guide pages, legal pages and the sitemap; `content/guides.json` holds the guides.
- `tests/` fixtures, parser, benchmark, license-worker and browser (Playwright) tests.
- `worker/license.js` Cloudflare Worker that checks Pro purchases with Stripe.
- `ops/` how the project is run: strategy, finance model, dashboard, log, launch kit.
