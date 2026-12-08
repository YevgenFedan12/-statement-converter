// Statement parser: pure functions, no DOM. Works in browser and Node.
// Input: array of pages, each an array of text items {str, x, y, w}.
// Output: { rows: [{date, description, debit, credit, amount, balance}], meta }

const MONTHS = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12};

const DATE_RES = [
  // 2026-01-31
  { re: /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/, f: m => [+m[1], +m[2], +m[3]] },
  // 01/31/2026, 31/01/26, 01-31, 1.31.2026
  { re: /^(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2,4}))?\b/, f: m => [m[3] ? yr(m[3]) : null, +m[1], +m[2]], ambiguous: true },
  // 31 Jan 2026, 31 Jan, 31-Jan-26
  { re: /^(\d{1,2})[ -]([A-Za-z]{3,4})\.?(?:[ ,-]+(\d{2,4}))?\b/, f: m => MONTHS[m[2].toLowerCase()] ? [m[3] ? yr(m[3]) : null, MONTHS[m[2].toLowerCase()], +m[1]] : null },
  // Jan 31, 2026 / Jan 31
  { re: /^([A-Za-z]{3,4})\.? (\d{1,2})(?:,? (\d{4}))?\b/, f: m => MONTHS[m[1].toLowerCase()] ? [m[3] ? +m[3] : null, MONTHS[m[1].toLowerCase()], +m[2]] : null },
];

function yr(s) { const n = +s; return s.length === 2 ? 2000 + n : n; }

const AMOUNT_RE = /^\(?-?[$£€]?\s?-?\d{1,3}(?:[.,\s]\d{3})*(?:[.,]\d{2})\)?(?:\s?(?:CR|DR|-))?$|^\(?-?[$£€]?\s?-?\d+[.,]\d{2}\)?(?:\s?(?:CR|DR|-))?$/i;

export function parseAmount(s) {
  if (s == null) return null;
  let t = String(s).trim();
  if (!AMOUNT_RE.test(t)) return null;
  let neg = false;
  if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1); }
  if (/\s?DR$/i.test(t)) { neg = true; t = t.replace(/\s?DR$/i, ''); }
  if (/\s?CR$/i.test(t)) { t = t.replace(/\s?CR$/i, ''); }
  if (/-$/.test(t)) { neg = true; t = t.slice(0, -1); }
  t = t.replace(/[$£€\s]/g, '');
  if (t.startsWith('-')) { neg = !neg; t = t.slice(1); }
  // decimal separator: last . or , followed by exactly 2 digits
  const m = t.match(/^(.*)[.,](\d{2})$/);
  if (!m) return null;
  const whole = m[1].replace(/[.,]/g, '');
  const v = Number(whole + '.' + m[2]);
  if (!isFinite(v)) return null;
  return neg ? -v : v;
}

export function matchDate(s) {
  const t = s.trim();
  for (const d of DATE_RES) {
    const m = t.match(d.re);
    if (m) {
      const parts = d.f(m);
      if (!parts) continue;
      return { raw: m[0], parts, ambiguous: !!d.ambiguous, rest: t.slice(m[0].length).trim() };
    }
  }
  return null;
}

// Group text items into visual lines.
export function toLines(items) {
  const sorted = [...items].filter(i => i.str && i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  for (const it of sorted) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.y - it.y) <= 2.5) last.items.push(it);
    else lines.push({ y: it.y, items: [it] });
  }
  for (const l of lines) {
    l.items.sort((a, b) => a.x - b.x);
    // merge adjacent fragments into cells
    const cells = [];
    for (const it of l.items) {
      const c = cells[cells.length - 1];
      if (c && it.x - (c.x + c.w) < 3.5) { c.str += (it.x - (c.x + c.w) > 1 ? ' ' : '') + it.str; c.w = it.x + it.w - c.x; }
      else cells.push({ str: it.str, x: it.x, w: it.w });
    }
    l.cells = cells.map(c => ({ ...c, str: c.str.replace(/\s+/g, ' ').trim() })).filter(c => c.str);
    l.text = l.cells.map(c => c.str).join(' ');
  }
  return lines;
}

const HEADER_KEYS = {
  debit: /\b(debit|debits|withdrawals?|paid out|money out|payments?|charges?)\b/i,
  credit: /\b(credit|credits|deposits?|paid in|money in|receipts?)\b/i,
  balance: /\b(balance|running balance)\b/i,
  amount: /^\s*amount\s*$/i,
};

function findHeader(lines) {
  for (const l of lines) {
    if (!/date/i.test(l.text)) continue;
    if (/\d{2}/.test(l.text)) continue; // header rows hold labels, not values
    if (!l.cells.some(c => /^(trans(action)?\.? )?date$|^date\b/i.test(c.str))) continue;
    const cols = {};
    for (const c of l.cells) {
      const right = c.x + c.w;
      for (const [k, re] of Object.entries(HEADER_KEYS)) if (re.test(c.str) && cols[k] == null) cols[k] = right;
    }
    if (Object.keys(cols).length) return cols;
  }
  return null;
}

const SKIP_RE = /\b(opening balance|closing balance|balance (brought|carried) forward|beginning balance|ending balance|previous balance|new balance|total|subtotal|page \d+)\b/i;

const CARD_RE = /\b(credit card|card statement|minimum payment|payment due date|credit limit|available credit)\b/i;

export function parseStatement(pages, opts = {}) {
  let header = null;
  const card = opts.card ?? CARD_RE.test(pages.flat().map(i => i.str).join(' '));
  const raw = [];
  for (const items of pages) {
    const lines = toLines(items);
    header = findHeader(lines) || header;
    if (raw.length) raw[raw.length - 1].contUsed = 9; // never continue across pages
    let lastY = null;
    for (const l of lines) {
      const gap = lastY == null ? 0 : lastY - l.y;
      lastY = l.y;
      const d = matchDate(l.text);
      // amounts = trailing cells that parse as money
      const amounts = [];
      let suffix = '', end = l.cells.length;
      for (let i = l.cells.length - 1; i >= 0; i--) {
        const cs = l.cells[i].str;
        if (/^(CR|DR)$/i.test(cs) && i === l.cells.length - 1) { suffix = ' ' + cs.toUpperCase(); continue; }
        const v = parseAmount(cs + (amounts.length ? '' : suffix));
        if (v == null) break;
        const marked = /\(|CR\b|-\s*$|^-/i.test(cs + (amounts.length ? '' : suffix));
        amounts.unshift({ v, marked, right: l.cells[i].x + l.cells[i].w, str: cs });
        end = i;
      }
      if (d && amounts.length && !SKIP_RE.test(l.text)) {
        const amountText = amounts.map(a => a.str);
        let desc = l.cells.slice(0, end).map(c => c.str).join(' ');
        desc = desc.slice(d.raw.length).trim();
        // remove a second (posting) date at the start of description
        const d2 = matchDate(desc);
        if (d2 && d2.rest !== desc) desc = d2.rest;
        raw.push({ date: d, desc, amounts, amountText, header });
      } else if (raw.length && gap < 16 && !d && !amounts.length && l.text.length < 120 && !SKIP_RE.test(l.text) && !/date/i.test(l.text)) {
        // continuation of previous description, only if it sits close below
        const prev = raw[raw.length - 1];
        if (!prev.contUsed || prev.contUsed < 2) { prev.desc += ' ' + l.text; prev.contUsed = (prev.contUsed || 0) + 1; }
      } else if (raw.length) {
        raw[raw.length - 1].contUsed = 9; // stop continuations
      }
    }
  }
  const dmy = guessDayFirst(raw);
  const fallbackYear = opts.year || new Date().getFullYear();
  const rows = raw.map(r => {
    const out = { date: '', description: r.desc.trim(), debit: null, credit: null, amount: null, balance: null };
    let [y, a, b] = r.date.parts;
    let mo = a, da = b;
    if (r.date.ambiguous && dmy) { mo = b; da = a; }
    out.date = `${y || fallbackYear}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`;
    assignAmounts(out, r.amounts, r.header, card);
    return out;
  });
  inferSignsFromBalance(rows);
  for (const r of rows) {
    if (r.amount == null) r.amount = (r.credit || 0) - (r.debit || 0);
    if (r.debit == null && r.credit == null) { if (r.amount < 0) r.debit = -r.amount; else r.credit = r.amount; }
    r.amount = round2(r.amount);
  }
  return { rows, meta: { dayFirst: dmy, header: !!header, card } };
}

function round2(v) { return Math.round(v * 100) / 100; }

function nearest(cols, right) {
  let best = null, bd = Infinity;
  for (const [k, x] of Object.entries(cols)) { const dd = Math.abs(x - right); if (dd < bd) { bd = dd; best = k; } }
  return bd < 60 ? best : null;
}

function assignAmounts(out, amounts, header, card) {
  // Card statements: unsigned amount = charge (money out); CR, minus or brackets = payment/refund (money in).
  if (card && !(header && (header.debit != null || header.credit != null))) {
    const a = header && header.balance != null && amounts.length > 1 ? amounts[amounts.length - 2] : amounts[amounts.length - 1];
    out.amount = a.marked ? Math.abs(a.v) : -Math.abs(a.v);
    return;
  }
  if (header) {
    let used = false;
    for (const a of amounts) {
      const k = nearest(header, a.right);
      if (k === 'debit') { out.debit = Math.abs(a.v); used = true; }
      else if (k === 'credit') { out.credit = Math.abs(a.v); used = true; }
      else if (k === 'balance') { out.balance = a.v; }
      else if (k === 'amount') { out.amount = a.v; used = true; }
    }
    if (used || out.balance != null) {
      if (out.debit == null && out.credit == null && out.amount == null && amounts.length) out.amount = amounts[0].v;
      return;
    }
  }
  if (amounts.length >= 2) { out.amount = amounts[amounts.length - 2].v; out.balance = amounts[amounts.length - 1].v; out._signUnknown = out.amount > 0; }
  else { out.amount = amounts[0].v; }
}

// When a single unsigned amount column + balance exist, use balance deltas to set signs.
function inferSignsFromBalance(rows) {
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], p = rows[i - 1];
    if (r._signUnknown && r.balance != null && p.balance != null) {
      const delta = round2(r.balance - p.balance);
      if (Math.abs(Math.abs(delta) - Math.abs(r.amount)) < 0.005) r.amount = delta;
    }
  }
  if (rows[0] && rows[0]._signUnknown && rows[1] && rows[1].balance != null && rows[0].balance != null) {
    // can't infer first row from previous; leave positive
  }
  for (const r of rows) delete r._signUnknown;
}

function guessDayFirst(raw) {
  let dayFirst = 0, monthFirst = 0;
  for (const r of raw) {
    if (!r.date.ambiguous) continue;
    const [, a, b] = r.date.parts;
    if (a > 12) dayFirst++;
    if (b > 12) monthFirst++;
  }
  return dayFirst > monthFirst;
}

export function toCSV(rows) {
  const esc = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const head = ['Date', 'Description', 'Debit', 'Credit', 'Amount', 'Balance'];
  return [head.join(','), ...rows.map(r => [r.date, r.description, r.debit, r.credit, r.amount, r.balance].map(esc).join(','))].join('\r\n');
}

export function toQIF(rows) {
  const lines = ['!Type:Bank'];
  for (const r of rows) {
    const [y, m, d] = r.date.split('-');
    lines.push(`D${m}/${d}/${y}`, `T${r.amount.toFixed(2)}`, `P${r.description.replace(/\n/g, ' ')}`, '^');
  }
  return lines.join('\n');
}

export function toOFX(rows) {
  const dt = s => s.replace(/-/g, '');
  const tx = rows.map((r, i) => `<STMTTRN><TRNTYPE>${r.amount < 0 ? 'DEBIT' : 'CREDIT'}<DTPOSTED>${dt(r.date)}<TRNAMT>${r.amount.toFixed(2)}<FITID>${dt(r.date)}${String(i).padStart(5, '0')}<NAME>${r.description.slice(0, 32).replace(/[<>&]/g, ' ')}<MEMO>${r.description.replace(/[<>&]/g, ' ')}</STMTTRN>`).join('\n');
  const start = rows.length ? dt(rows[0].date) : '', end = rows.length ? dt(rows[rows.length - 1].date) : '';
  return `OFXHEADER:100\nDATA:OFXSGML\nVERSION:102\nSECURITY:NONE\nENCODING:USASCII\nCHARSET:1252\nCOMPRESSION:NONE\nOLDFILEUID:NONE\nNEWFILEUID:NONE\n\n<OFX><BANKMSGSRSV1><STMTTRNRS><TRNUID>1<STATUS><CODE>0<SEVERITY>INFO</STATUS><STMTRS><CURDEF>USD<BANKACCTFROM><BANKID>000000000<ACCTID>0000<ACCTTYPE>CHECKING</BANKACCTFROM><BANKTRANLIST><DTSTART>${start}<DTEND>${end}\n${tx}\n</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`;
}
