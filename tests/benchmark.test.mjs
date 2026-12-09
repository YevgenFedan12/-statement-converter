// Regression checks on third-party benchmark statements (tests/benchmark/README.md).
import fs from 'fs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseStatement } from '../site/js/parser.js';
async function extract(file) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)), verbosity: 0 }).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(); pages.push(tc.items.map(i => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width }))); }
  return pages;
}
// published transaction count, rows we must find, statement month, allowed balance breaks (account switches), spot checks
const CASES = [
  { id: 'bsb-001', published: 12, rows: 12, month: '2025-01', breaks: 0, spot: [[0, '2025-01-01', 1902.69, 17353.44], [11, '2025-01-31', -22, 15271.23]] },
  { id: 'bsb-002', published: 15, rows: 15, month: '2025-09', breaks: 0, spot: [[0, '2025-09-01', -531.56], [4, '2025-09-12', 13.84]] },
  { id: 'bsb-003', published: 22, rows: 21, month: '2025-05', breaks: 0, spot: [[0, '2025-05-01', 114.83], [2, '2025-05-07', -218.55], [5, '2025-05-09', 5624.95]] },
  { id: 'bsb-004', published: 25, rows: 25, month: '2025-09', breaks: 1, spot: [[0, '2025-09-01', -153.01, 42426.99], [19, '2025-09-23', 34690.79, 173306.74]] },
  { id: 'bsb-005', published: 25, rows: 25, month: '2025-01', breaks: 0, spot: [[0, '2025-01-02', -151.30, 10598.70], [2, '2025-01-03', -1200.45, 9408.58], [24, '2025-01-26', -17.11, 11133.60]] },
];
let fail = 0, found = 0, published = 0;
for (const c of CASES) {
  const { rows } = parseStatement(await extract(`tests/benchmark/${c.id}-statement.pdf`));
  const errs = [];
  if (rows.length !== c.rows) errs.push(`rows ${rows.length} != ${c.rows}`);
  const off = rows.filter(r => !r.date.startsWith(c.month)); if (off.length) errs.push(`${off.length} rows outside ${c.month}: ${off[0].date}`);
  let breaks = 0; rows.forEach((r, i) => { const p = rows[i - 1]; if (p && p.balance != null && r.balance != null && Math.abs(p.balance + r.amount - r.balance) > 0.005) breaks++; });
  if (breaks !== c.breaks) errs.push(`balance breaks ${breaks} != ${c.breaks}`);
  for (const [i, date, amount, balance] of c.spot) {
    const r = rows[i];
    if (!r || r.date !== date || Math.abs(r.amount - amount) > 0.005 || (balance != null && Math.abs(r.balance - balance) > 0.005)) errs.push(`row ${i}: ${JSON.stringify(r && { date: r.date, amount: r.amount, balance: r.balance })} != ${date} ${amount} ${balance ?? ''}`);
  }
  found += Math.min(rows.length, c.published); published += c.published;
  if (errs.length) fail++;
  console.log(c.id, errs.length ? 'FAIL ' + errs.join('; ') : `PASS ${rows.length}/${c.published}`);
}
console.log(`benchmark: ${found}/${published} transactions found`);
process.exit(fail ? 1 : 0);
