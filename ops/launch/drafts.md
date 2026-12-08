# Launch drafts (owner posts from their own account; each site's self-promotion rules checked before posting)

## Show HN (news.ycombinator.com/submit)
Title: Show HN: Convert bank statement PDFs to CSV entirely in the browser
URL: <site URL>
Text:
I built a bank-statement PDF → CSV/Excel/OFX converter that never uploads the file. It's a static page: pdf.js extracts the text with positions, a small parser groups items into lines, finds rows that start with a date and end with amounts, maps them to debit/credit/balance columns from the header's x-positions, and uses running-balance deltas to recover signs when there's only one amount column.
Handles US/UK/EU/ISO dates, 1.234,56 amounts, wrapped descriptions, and credit-card statements with CR markers. It doesn't do scanned PDFs yet.
You can check the privacy claim yourself: load the page, go offline, convert.
Free tier is 2 CSVs/day; Pro adds batch and Excel/OFX/QIF. Happy to hear about layouts it gets wrong.

## Product Hunt
Name: StatementLocal
Tagline: Bank statement PDF to Excel, without uploading it
Description: Drop a PDF statement and get a clean CSV, Excel, QIF or OFX file. The conversion runs in your browser, so the statement never leaves your computer. Built for bookkeepers, freelancers and anyone importing into QuickBooks, Xero or YNAB.
First comment: why local processing matters + how the parser works (reuse the HN text) + the free tier.

## r/SideProject (self-promo allowed)
Title: I made a bank statement PDF → Excel converter that runs 100% in your browser
Body: short version of the HN text + one screenshot + ask for layouts it fails on.

## Indie directories (free listings, owner submits once)
- https://www.saashub.com/  - https://alternativeto.net/ (as an alternative to DocuClipper / bank statement converters)
- https://www.producthunt.com/  - https://betalist.com/

Rules: one post per venue, no vote solicitation, no sock puppets, answer comments honestly (Claude drafts replies on request).
