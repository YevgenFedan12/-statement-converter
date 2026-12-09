# Пакет запуска StatementLocal

Публикует владелец со своих аккаунтов. Claude готовит тексты, картинки и ответы на комментарии.
Адрес сайта: https://yevgenfedan12.github.io/-statement-converter/ (владелец решил пока без своего домена, 2026-12-09).

## Правила (обязательно)
- Одна публикация на площадку. Не просить голосов/апвоутов, не публиковать с нескольких аккаунтов.
- Перед публикацией на Reddit прочитать правила сообщества (сайдбар). Если самопиар запрещён, не публиковать.
- Честно говорить, что вы автор. Если спросят, сделан ли продукт с помощью ИИ: да, с помощью ИИ-агента для разработки.
- Тексты ниже — основа. Лучше слегка переписать их своими словами; на Hacker News и во многих сообществах Reddit не приветствуют сгенерированные тексты. Отвечать на комментарии — своими словами; заготовки внизу дают факты для ответа.
- Комментарии можно переслать Claude: он подскажет, что ответить по существу.
- Перед публикацией Claude сверяет фразу про сетевые запросы с текущим состоянием сайта (включена ли аналитика).

## Материалы (папка ops/launch/media/)
- `1-home.png`, `2-result.png`, `3-pricing.png` — 1270×760 (размер галереи Product Hunt)
- `demo.mp4` (20 с, 1280×720) и `demo.gif` (800 px) — демо с подписями
- Все данные на картинках вымышленные (образец выписки с сайта).

## Порядок и время
| # | Площадка | Когда | Время владельца |
|---|---|---|---|
| 1 | Hacker News (Show HN) | вт–чт, 15:00–17:00 по Польше | 5 мин + ответы |
| 2 | r/SideProject | через 1–2 дня | 5 мин |
| 3 | Indie Hackers (пост в Show IH) | в ту же неделю | 5 мин |
| 4 | AlternativeTo, SaaSHub (листинги) | в любое время | 10 мин каждый |
| 5 | Product Hunt | через 1–2 недели, вт–чт, запуск в 09:01 по Польше (00:01 PT) | 15 мин |
| 6 | r/bookkeeping, r/ynab | только если правила разрешают | 5 мин |

---

## 1. Show HN — https://news.ycombinator.com/submit
**Title:** `Show HN: StatementLocal – bank statement PDF to CSV, entirely in the browser`
**URL:** `https://yevgenfedan12.github.io/-statement-converter/`
**Text** (оставить пустым, если указан URL; этот текст публикуется первым комментарием):

> Hi HN. StatementLocal converts PDF bank statements into CSV, Excel, QIF or OFX without uploading them anywhere. It's a static page: pdf.js extracts the text with x/y positions, the parser groups items into lines, keeps the lines that start with a date and end with amounts, maps amounts to debit/credit/balance columns using the header's x positions, and falls back to running-balance deltas to work out signs when there is only one amount column. It handles MM/DD vs DD/MM, "1.234,56" amounts, descriptions that wrap onto a second line, and credit-card statements with CR markers.
>
> You can check the privacy claim: load the page, switch off your network, then convert. Nothing about your file is ever sent; the only server we run is a small license check used when someone buys Pro[, plus a cookieless Cloudflare page-view counter — только если аналитика включена].
>
> Limits: no scanned PDFs yet (no OCR), and every bank formats statements a bit differently. If yours comes out wrong, I'd really like to know which layout it was.
>
> Free: 2 CSV exports a day, first 5 pages. Pro ($19/mo or $99 once) adds Excel/QIF/OFX, batch and unlimited pages.

## 2. r/SideProject
**Title:** `I made a bank statement PDF → Excel converter that runs 100% in your browser (nothing is uploaded)`
**Body:**
> Most statement converters want you to upload a full bank statement to their server. I didn't like that, so I made one that does everything locally with pdf.js: drop a PDF, get a clean table, export CSV (Excel/QIF/OFX on Pro). You can turn off your Wi-Fi after the page loads and it still works.
>
> There's a "Try a sample statement" button if you don't want to use your own. Free tier: 2 CSVs a day.
>
> https://yevgenfedan12.github.io/-statement-converter/
>
> I'd love feedback, especially statements it gets wrong (bank + what broke, no need to share the file).

**Вложение:** demo.gif

## 3. Indie Hackers — https://www.indiehackers.com/ (пост в группе Show IH / Products)
**Title:** `StatementLocal: private bank-statement-to-Excel converter (no uploads)`
**Body:** текст из r/SideProject + абзац:
> Pricing: free tier, $19/month, $149/year, or $99 lifetime for the first 200 buyers. Payments via Stripe. Happy to share numbers as they come in.

## 4. Листинги
**AlternativeTo** (https://alternativeto.net/ → Add application)
- Name: StatementLocal · URL: https://yevgenfedan12.github.io/-statement-converter/ · License: Freemium · Platforms: Online / Web
- Short description: `Convert PDF bank statements to CSV, Excel, QIF or OFX in your browser. Files are never uploaded.`
- Alternative to: DocuClipper, Bank Statement Converter (bankstatementconverter.com), Nanonets, Docparser
- Tags: bank-statement, pdf-to-excel, pdf-to-csv, privacy, accounting

**SaaSHub** (https://www.saashub.com/ → Submit product): то же описание, категория "PDF Converter" / "Accounting".

## 5. Product Hunt — https://www.producthunt.com/posts/new
- Name: `StatementLocal`
- Tagline (≤60): `Bank statement PDF to Excel, without uploading it`
- Description (≤260): `Drop a PDF bank statement and get a clean CSV, Excel, QIF or OFX file in seconds. Conversion runs entirely in your browser, so your statement never leaves your computer. Built for bookkeepers, freelancers and anyone importing into QuickBooks, Xero or YNAB.`
- Topics: Fintech, Productivity, Privacy
- Gallery: 1-home.png, 2-result.png, 3-pricing.png, demo.mp4
- Pricing: Free options
- First comment: текст Show HN.

## 6. Reddit (только если правила разрешают)
- **r/bookkeeping:** `For anyone converting client bank statements: I made a converter that never uploads the PDF` + 2–3 предложения о приватности и лимитах.
- **r/ynab:** `Converting PDF statements to QIF/OFX for YNAB import, without uploading them anywhere`.

---

## Заготовки ответов на частые комментарии
- **"How do I know it doesn't upload?"** — Open DevTools → Network, then convert: the only requests are the page's own files. Or load the page, go offline, and convert. The code is plain JavaScript you can read in the browser.
- **"My bank's statement doesn't work."** — Thanks! Which bank and country, and what went wrong (missing rows, wrong signs, wrong dates)? No need to send the file. If you can share a copy with the numbers redacted, I'll add support for that layout.
- **"Scanned PDFs?"** — Not yet. Scanned images have no text layer, so it needs OCR. That's on the list.
- **"Why pay when X is free?"** — The free tier covers occasional use. Pro is for people converting many statements (bookkeepers, accountants) who need Excel/QIF/OFX, batch conversion and no page limit.
- **"Was this built with AI?"** — Yes, with an AI coding agent. The parser is tested against a set of statement layouts on every change.
- **"Can I see the code?"** — Yes: the app's JavaScript isn't minified, so you can read all of it in DevTools (js/parser.js does the work).
