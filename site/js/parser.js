// Statement parser: pure functions, no DOM. Works in browser and Node.
// Input: array of pages, each an array of text items {str, x, y, w}.
// Output: { rows: [{date, description, debit, credit, amount, balance}], meta }

// Month names: English, Dutch, French, German, Spanish, Italian, Portuguese, Polish (accents stripped).
const MONTH_WORDS = {
  1: 'jan january janv janvier januar januari enero ene gennaio gen janeiro styczen sty',
  2: 'feb february fev fevr fevrier februar februari febrero febbraio fevereiro luty lut',
  3: 'mar march mars marz maerz mrz maart mrt marzo marco marzec',
  4: 'apr april avr avril abril abr aprile kwiecien kwi',
  5: 'may mai mei mayo maggio mag maio maj',
  6: 'jun june juin juni junio giugno giu junho czerwiec cze',
  7: 'jul july juil juillet juli julio luglio lug julho lipiec lip',
  8: 'aug august aout augustus agosto ago sierpien sie',
  9: 'sep sept september septembre septiembre settembre set setembro wrzesien wrz',
  10: 'oct october octobre okt oktober octubre ottobre ott outubro out pazdziernik paz',
  11: 'nov november novembre noviembre novembro listopad lis',
  12: 'dec december decembre dez dezember diciembre dic dicembre dezembro grudzien gru',
};
const MONTHS = {}, MONTHS_EN = {};
for (const [n, words] of Object.entries(MONTH_WORDS)) for (const w of words.split(' ')) MONTHS[w] = +n;
'jan feb mar apr may jun jul aug sep sept oct nov dec january february march april june july august september october november december'
  .split(' ').forEach(w => { MONTHS_EN[w] = MONTHS[w]; });
const norm = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.$/, '');
const monthOf = (w, en) => (en ? MONTHS_EN : MONTHS)[norm(w)] || null;
const L = 'A-Za-zÀ-ſ';

const DATE_RES = [
  // 2026-01-31
  { re: /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?![\d])/, f: m => [+m[1], +m[2], +m[3]] },
  // 01/31/2026, 31/01/26, 01-31, 1.31.2026
  // German statements print "02.03." (trailing dot, no year)
  { re: /^(\d{1,2})([-/.])(\d{1,2})(?:\2(\d{4}|\d{2})(?![\d.,/])|\.(?=\s|$)|(?![\d.,/]))/, f: m => [m[4] ? yr(m[4]) : null, +m[1], +m[3]], ambiguous: true, dot: m => m[2] === '.' },
  // 31 Jan 2026, 31 Jan, 31-Jan-26, 1. Mai 2025, 02 janv. 25
  { re: new RegExp(`^(\\d{1,2})\\.?[ -]([${L}]{3,12})\\.?(?:[ ,-]+(\\d{4}|\\d{2})(?![\\d.,]))?(?![${L}])`), f: m => monthOf(m[2]) ? [m[3] ? yr(m[3]) : null, monthOf(m[2]), +m[1]] : null },
  // Jan 31, 2026 / Jan 31 / January 31 (English only: month-first is an English convention)
  { re: /^([A-Za-z]{3,9})\.? (\d{1,2})(?:,? (\d{4}))?(?![\d.,])/, f: m => monthOf(m[1], true) ? [m[3] ? +m[3] : null, monthOf(m[1], true), +m[2]] : null },
];

function yr(s) { const n = +s; return s.length === 2 ? 2000 + n : n; }

function validDate([y, a, b], ambiguous) {
  if (y != null && (y < 1990 || y > 2099)) return false;
  if (ambiguous) return a >= 1 && b >= 1 && a <= 31 && b <= 31 && (a <= 12 || b <= 12);
  return a >= 1 && a <= 12 && b >= 1 && b <= 31;
}

const CUR = '(?:[$£€¥₹]|[A-Z]{3})';
const NUM = `(?:\\d{1,3}(?:[.,\\s']\\d{3})+[.,]\\d{2}|\\d+[.,]\\d{2})`;
const AMOUNT_RE = new RegExp(`^\\(?[-+]?\\s?(?:${CUR}\\s?)?[-+]?\\s?${NUM}\\)?(?:\\s?${CUR})?(?:\\s?(?:CR|DR|S|H|-|\\+))?$`, 'i');
const CUR_RE = /[$£€¥₹]|\b[A-Z]{3}\b/g;

export function parseAmount(s) {
  if (s == null) return null;
  let t = String(s).trim();
  if (!AMOUNT_RE.test(t)) return null;
  let neg = false;
  if (/\s?(DR|S)$/i.test(t)) { neg = true; t = t.replace(/\s?(DR|S)$/i, ''); }
  else if (/\s?(CR|H)$/i.test(t)) { t = t.replace(/\s?(CR|H)$/i, ''); }
  t = t.replace(CUR_RE, '').trim();
  if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1).trim(); }
  if (/-$/.test(t)) { neg = true; t = t.slice(0, -1).trim(); }
  else if (/\+$/.test(t)) { t = t.slice(0, -1).trim(); }
  t = t.replace(/^([+-])\s+/, '$1');
  if (t.startsWith('-')) { neg = !neg; t = t.slice(1); }
  else if (t.startsWith('+')) { t = t.slice(1); }
  t = t.replace(/[\s']/g, '');
  // decimal separator: last . or , followed by exactly 2 digits
  const m = t.match(/^(\d[\d.,]*)[.,](\d{2})$/);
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
      if (!parts || !validDate(parts, d.ambiguous)) continue;
      return { raw: m[0], parts, ambiguous: !!d.ambiguous, dot: d.dot ? d.dot(m) : false, rest: t.slice(m[0].length).trim() };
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
  debit: /\b(debit|debits|withdrawals?|paid out|money out|payments?|charges?|d[ée]bits?|retraits?|ch[èe]ques|uitgaven|afschrijving|soll|belastung|ausgang|cargos?|retiros?|addebiti|uscite|wyp[łl]aty|obci[ąa][żz]enia)\b|^af$/i,
  credit: /\b(credit|credits|deposits?|paid in|money in|receipts?|cr[ée]dits?|d[ée]p[ôo]ts?|inkomsten|bijschrijving|haben|gutschrift|eingang|abonos?|dep[óo]sitos?|accrediti|entrate|wp[łl]ywy|uznania)\b|^bij$/i,
  balance: /\b(balance|running balance|solde|saldo|kontostand)\b/i,
  amount: /^\s*(amount|bedrag|montant|betrag|importe|importo|kwota|valor)\b/i,
};
const DATE_HEAD = /^((trans(action)?|posting|value|booking|interest)\.? )?(date|datum|fecha|data)\b|^(buchungstag|bu-tag|buchung|valuta|wert)\b/i;

function findHeader(lines) {
  for (const l of lines) {
    if (/\d{2}/.test(l.text)) continue; // header rows hold labels, not values
    // column labels are short; sentences from the fine print are not headers
    const words = c => c.str.split(/\s+/).length;
    const cols = {};
    for (const c of l.cells) {
      if (words(c) > 5) continue;
      const right = c.x + c.w;
      for (const [k, re] of Object.entries(HEADER_KEYS)) if (re.test(c.str) && cols[k] == null) cols[k] = right;
    }
    if (!Object.keys(cols).length) continue;
    const hasDate = l.cells.some(c => words(c) <= 4 && DATE_HEAD.test(c.str));
    // Without a "Date" label, accept only a transaction-table header: short labels incl. both debit and credit columns.
    const labels = l.cells.every(c => words(c) <= 5 && !/-$/.test(c.str));
    if (hasDate || (l.cells.length >= 3 && cols.debit != null && cols.credit != null && labels)) return cols;
  }
  return null;
}

const SKIP_RE = /\b(opening balance|closing balance|balance (brought|carried) forward|beginning balance|ending balance|previous balance|new balance|total|subtotal|page \d+|solde (d'ouverture|de fermeture|report[ée]|pr[ée]c[ée]dent|initial|final)|nouveau solde|saldo (inicial|final|anterior|actual)|beginsaldo|eindsaldo|anfangssaldo|endsaldo|alter kontostand|neuer kontostand|kontostand (am|vom)|totaal|totale|summe|razem)\b/i;
const OPENING_RE = /\b(opening balance|beginning balance|balance brought forward|brought forward|previous balance|starting balance|solde (d'ouverture|report[ée]|pr[ée]c[ée]dent|initial)|saldo (inicial|anterior)|beginsaldo|anfangssaldo|alter kontostand|kontostand (am|vom)|saldo pocz[ąa]tkowe)\b/i;

const CARD_RE = /\b(credit card|card statement|minimum payment|payment due date|credit limit|available credit)\b/i;

// Re-join amounts that the PDF split into several text cells: "1" "200,45" "$" -> "1 200,45 $".
function mergeCells(cells) {
  const out = [];
  for (const c of cells) {
    const p = out[out.length - 1];
    const gap = p ? c.x - (p.x + p.w) : Infinity;
    const join = () => { p.str += ' ' + c.str; p.w = c.x + c.w - p.x; };
    if (p && gap < 12 && /^(?:[$£€¥₹]|[A-Z]{3})$/.test(c.str) && /\d$/.test(p.str)) { join(); continue; }
    if (p && gap < 8 && /^[-+]?\d{1,3}$/.test(p.str) && /^\d{3}(?:[.,\s']\d{3})*[.,]\d{2}(?!\d)/.test(c.str)) { join(); continue; }
    if (p && gap < 6 && /^[-+]$/.test(p.str) && /^\d/.test(c.str)) { p.str += c.str; p.w = c.x + c.w - p.x; continue; }
    out.push({ ...c });
  }
  return out;
}

export function parseStatement(pages, opts = {}) {
  let header = null, opening = null;
  const card = opts.card ?? CARD_RE.test(pages.flat().map(i => i.str).join(' '));
  const raw = [], allText = [];
  for (const items of pages) {
    const lines = toLines(items);
    for (const l of lines) { l.cells = mergeCells(l.cells); l.text = l.cells.map(c => c.str).join(' '); allText.push(l.text); }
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
        if (/^(CR|DR|S|H)$/i.test(cs) && i === l.cells.length - 1) { suffix = ' ' + cs.toUpperCase(); continue; }
        const v = parseAmount(cs + (amounts.length ? '' : suffix));
        if (v == null) break;
        const marked = /\(|CR\b|-\s*$|^\s*-/i.test(cs + (amounts.length ? '' : suffix));
        amounts.unshift({ v, marked, right: l.cells[i].x + l.cells[i].w, str: cs });
        end = i;
      }
      // the date must sit before the amounts (a lone "95.33" is an amount, not 95 March 33rd)
      const lead = l.cells.slice(0, end).map(c => c.str).join(' ');
      const dl = end > 0 ? matchDate(lead) : null;
      if (opening == null && !raw.length && amounts.length && OPENING_RE.test(l.text)) opening = amounts[amounts.length - 1].v;
      if (dl && amounts.length && !SKIP_RE.test(l.text)) {
        const amountText = amounts.map(a => a.str);
        let desc = lead.slice(dl.raw.length).trim();
        // remove a second (posting) date at the start of description
        const d2 = matchDate(desc);
        if (d2 && d2.rest !== desc) desc = d2.rest;
        raw.push({ date: dl, desc, amounts, amountText, header });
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
  const pickYear = yearPicker(allText, dmy, opts.year, opts.today);
  const rows = raw.map(r => {
    const out = { date: '', description: r.desc.trim(), debit: null, credit: null, amount: null, balance: null };
    let [y, a, b] = r.date.parts;
    let mo = a, da = b;
    if (r.date.ambiguous && (dmy || a > 12)) { mo = b; da = a; }
    if (!y) y = pickYear(mo, da);
    out.date = `${y}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`;
    assignAmounts(out, r.amounts, r.header, card);
    return out;
  });
  inferSignsFromBalance(rows, opening);
  for (const r of rows) {
    if (r.amount == null) r.amount = (r.credit || 0) - (r.debit || 0);
    if (r.debit == null && r.credit == null) { if (r.amount < 0) r.debit = -r.amount; else r.credit = r.amount; }
    r.amount = round2(r.amount);
  }
  return { rows, meta: { dayFirst: dmy, header: !!header, card, opening } };
}

// Dates printed without a year ("1 mei", "09/14") get the year that puts them closest to a full date
// found elsewhere in the document (statement period, due date); this also handles Dec -> Jan statements.
function yearPicker(texts, dmy, forcedYear, today = new Date()) {
  if (forcedYear) return () => forcedYear;
  const found = [];
  const add = (y, m, d) => { if (y >= 1990 && y <= 2099 && m >= 1 && m <= 12) found.push(Date.UTC(y, m - 1, d || 15)); };
  for (const t of texts) {
    let m;
    const iso = /\b((?:19|20)\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/g;
    while ((m = iso.exec(t))) add(+m[1], +m[2], +m[3]);
    const num = /\b(\d{1,2})[-/.](\d{1,2})[-/.]((?:19|20)\d{2})\b/g;
    while ((m = num.exec(t))) { const a = +m[1], b = +m[2]; const [mo, da] = a > 12 ? [b, a] : b > 12 ? [a, b] : dmy ? [b, a] : [a, b]; add(+m[3], mo, da); }
    const dmw = new RegExp(`\\b(\\d{1,2})\\.?\\s+([${L}]{3,12})\\.?,?\\s+((?:19|20)\\d{2})\\b`, 'g');
    let rest = t.replace(dmw, (all, d, w, y) => { const mo = monthOf(w); if (mo) add(+y, mo, +d); return ' '; });
    const mdw = /\b([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+((?:19|20)\d{2})\b/g;
    rest = rest.replace(mdw, (all, w, d, y) => { const mo = monthOf(w, true); if (mo) add(+y, mo, +d); return ' '; });
    const mw = new RegExp(`(?:^|[^${L}])([${L}]{3,12})\\.?\\s+((?:19|20)\\d{2})\\b`, 'g');
    while ((m = mw.exec(rest))) { const mo = monthOf(m[1]); if (mo) add(+m[2], mo, 15); }
  }
  if (!found.length) {
    // nothing to anchor on: assume the most recent past occurrence of that day
    const ty = today.getUTCFullYear(), limit = today.getTime() + 31 * 864e5;
    return (mo, da) => (Date.UTC(ty, mo - 1, da) > limit ? ty - 1 : ty);
  }
  // The statement period is printed most often (often on every page); stray dates in notices are rarer.
  const count = {};
  for (const f of found) { const y = new Date(f).getUTCFullYear(); count[y] = (count[y] || 0) + 1; }
  const modal = +Object.keys(count).sort((a, b) => count[b] - count[a] || b - a)[0];
  const anchors = found.filter(f => new Date(f).getUTCFullYear() === modal);
  return (mo, da) => {
    let best = modal, bd = Infinity;
    for (const yy of [modal - 1, modal, modal + 1]) {
      const t = Date.UTC(yy, mo - 1, da);
      const dist = Math.min(...anchors.map(f => Math.abs(f - t)));
      if (dist < bd) { bd = dist; best = yy; }
    }
    return best;
  };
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
function inferSignsFromBalance(rows, opening) {
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], prevBal = i ? rows[i - 1].balance : opening;
    if (r._signUnknown && r.balance != null && prevBal != null) {
      const delta = round2(r.balance - prevBal);
      if (Math.abs(Math.abs(delta) - Math.abs(r.amount)) < 0.005) r.amount = delta;
    }
  }
  for (const r of rows) delete r._signUnknown;
}

function guessDayFirst(raw) {
  let dayFirst = 0, monthFirst = 0, amb = 0, dots = 0;
  for (const r of raw) {
    if (!r.date.ambiguous) continue;
    const [, a, b] = r.date.parts;
    amb++; if (r.date.dot) dots++;
    if (a > 12) dayFirst++;
    if (b > 12) monthFirst++;
  }
  if (dayFirst !== monthFirst) return dayFirst > monthFirst;
  return amb > 0 && dots > amb / 2; // 01.02.2026 is 1 February wherever dots are used
}

// opts.decimalComma: Excel in comma-decimal locales (DE, FR, NL, ...) expects ";" between fields and "1234,56".
export function toCSV(rows, opts = {}) {
  const sep = opts.decimalComma ? ';' : ',';
  const num = v => v == null ? '' : opts.decimalComma ? Number(v).toFixed(2).replace('.', ',') : String(v);
  const esc = v => { const s = v == null ? '' : String(v); return new RegExp(`["${sep}\\n]`).test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const head = ['Date', 'Description', 'Debit', 'Credit', 'Amount', 'Balance'];
  return [head.join(sep), ...rows.map(r => [r.date, r.description, num(r.debit), num(r.credit), num(r.amount), num(r.balance)].map(esc).join(sep))].join('\r\n');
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
