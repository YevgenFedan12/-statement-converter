import * as pdfjs from '../vendor/pdf.min.mjs';
import { parseStatement, toCSV, toQIF, toOFX } from './parser.js';
import { CONFIG } from './config.js';

// Start the PDF worker at page load (not on first file), so conversion keeps working if the network goes away.
pdfjs.GlobalWorkerOptions.workerPort = new Worker(new URL('../vendor/pdf.worker.min.mjs', import.meta.url), { type: 'module' });

const $ = s => document.querySelector(s);
const state = { rows: [], name: 'statement' };

// ---------- licensing ----------
// License key = Stripe Checkout Session id (cs_live_...). Verified by worker/license.js.
const LKEY = 'sl_license';
const RECHECK_MS = 3 * 864e5, GRACE_MS = 7 * 864e5;
function lic() { try { return JSON.parse(localStorage.getItem(LKEY) || 'null'); } catch { return null; } }
function isPro() {
  const l = lic();
  if (!l || !l.valid) return false;
  if (l.expires && Date.parse(l.expires) + GRACE_MS < Date.now()) return false;
  return true;
}
function usageToday() { const k = 'sl_use_' + new Date().toISOString().slice(0, 10); return { k, n: +(localStorage.getItem(k) || 0) }; }
function canExport() { return isPro() || usageToday().n < CONFIG.freeExportsPerDay; }
function countExport() { if (!isPro()) { const u = usageToday(); localStorage.setItem(u.k, u.n + 1); } refreshPlan(); }
function refreshPlan() {
  const el = $('#plan');
  if (!el) return;
  if (isPro()) el.textContent = 'Pro — unlimited';
  else el.textContent = `Free — ${Math.max(0, CONFIG.freeExportsPerDay - usageToday().n)} of ${CONFIG.freeExportsPerDay} exports left today`;
}

async function verify(key) {
  const r = await fetch(CONFIG.licenseVerifyUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ license_key: key }) });
  return r.json();
}

async function activate(key, fromCheckout) {
  key = (key || '').trim();
  const msg = $('#lic-msg');
  if (!key) return;
  if (!CONFIG.licenseVerifyUrl) { msg.textContent = 'Licensing is not live yet.'; return; }
  msg.textContent = 'Checking…';
  try {
    const j = await verify(key);
    if (j.valid) {
      localStorage.setItem(LKEY, JSON.stringify({ key, valid: true, plan: j.plan, expires: j.expires || null, checked: Date.now() }));
      msg.textContent = fromCheckout
        ? `Thank you! Pro is active in this browser. Save your license key to use Pro on another device: ${key}`
        : 'Activated. Thank you!';
      refreshPlan();
    } else msg.textContent = j.error || 'That key is not valid.';
  } catch { msg.textContent = 'Could not reach the license server. Try again in a minute.'; }
}

// Re-check subscriptions every few days; keep working offline within the grace period.
async function recheck() {
  const l = lic();
  if (!l || !l.valid || !CONFIG.licenseVerifyUrl || Date.now() - (l.checked || 0) < RECHECK_MS) return;
  try {
    const j = await verify(l.key);
    if (j.valid) localStorage.setItem(LKEY, JSON.stringify({ ...l, plan: j.plan, expires: j.expires || null, checked: Date.now() }));
    else if (j.error) localStorage.setItem(LKEY, JSON.stringify({ ...l, valid: false, checked: Date.now() }));
  } catch { /* offline: keep current state */ }
  refreshPlan();
}

// ---------- PDF extraction (local only) ----------
async function extract(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  const max = isPro() ? doc.numPages : Math.min(doc.numPages, CONFIG.freeMaxPages);
  const pages = [];
  for (let p = 1; p <= max; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    pages.push(tc.items.map(i => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width })));
  }
  return { pages, total: doc.numPages, read: max };
}

async function handleFiles(files) {
  const list = [...files].filter(f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name));
  if (!list.length) return status('Please choose a PDF bank statement.', true);
  if (list.length > 1 && !isPro()) { status('Batch conversion of several files is a Pro feature — converting the first file only.'); list.length = 1; }
  state.rows = []; state.name = list[0].name.replace(/\.pdf$/i, '');
  for (const f of list) {
    status(`Reading ${f.name} on your device…`);
    try {
      const { pages, total, read } = await extract(f);
      const text = pages.flat().map(i => i.str).join('').trim();
      if (!text) { status(`${f.name} looks like a scanned image with no text layer. Scanned statements are not supported yet.`, true); continue; }
      const { rows } = parseStatement(pages);
      state.rows.push(...rows);
      if (read < total) status(`Free plan reads the first ${read} of ${total} pages. Upgrade to convert the whole statement.`);
    } catch (e) { status(`Could not read ${f.name}: ${e.message}`, true); }
  }
  render();
}

function status(t, err) { const s = $('#status'); s.textContent = t; s.className = err ? 'status err' : 'status'; }

function render() {
  const rows = state.rows;
  $('#result').hidden = !rows.length;
  if (!rows.length) { if (!$('#status').classList.contains('err')) status('No transactions found. If your statement uses an unusual layout, see “Which banks are supported?” in the FAQ below to tell us about it.', true); return; }
  const debits = rows.reduce((a, r) => a + (r.amount < 0 ? -r.amount : 0), 0), credits = rows.reduce((a, r) => a + (r.amount > 0 ? r.amount : 0), 0);
  status(`Found ${rows.length} transactions · money in ${credits.toFixed(2)} · money out ${debits.toFixed(2)}. Check the table, edit any cell, then export.`);
  const tb = $('#rows'); tb.innerHTML = '';
  rows.forEach((r, i) => {
    const tr = document.createElement('tr');
    for (const k of ['date', 'description', 'amount', 'balance']) {
      const td = document.createElement('td'); td.contentEditable = 'true'; td.textContent = (k === 'amount' || k === 'balance') && typeof r[k] === 'number' ? r[k].toFixed(2) : (r[k] ?? '');
      if (k === 'amount' || k === 'balance') td.className = 'num' + (k === 'amount' && r.amount < 0 ? ' neg' : '');
      td.addEventListener('blur', () => { const v = td.textContent.trim(); r[k] = (k === 'amount' || k === 'balance') ? (v === '' ? null : Number(v.replace(/,/g, ''))) : v; if (k === 'amount') { r.debit = r.amount < 0 ? -r.amount : null; r.credit = r.amount > 0 ? r.amount : null; } });
      tr.appendChild(td);
    }
    const del = document.createElement('td'); const b = document.createElement('button'); b.textContent = '×'; b.title = 'Remove row'; b.className = 'x';
    b.onclick = () => { state.rows.splice(i, 1); render(); }; del.appendChild(b); tr.appendChild(del);
    tb.appendChild(tr);
  });
}

function download(name, data, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function exportAs(fmt) {
  const pro = ['xlsx', 'qif', 'ofx'].includes(fmt);
  if (pro && !isPro()) return openPricing(`${fmt.toUpperCase()} export is a Pro feature.`);
  if (!canExport()) return openPricing('You have used today\'s free exports.');
  const n = state.name;
  if (fmt === 'csv') download(n + '.csv', '﻿' + toCSV(state.rows, { decimalComma: (1.5).toLocaleString().includes(',') }), 'text/csv');
  if (fmt === 'qif') download(n + '.qif', toQIF(state.rows), 'application/qif');
  if (fmt === 'ofx') download(n + '.ofx', toOFX(state.rows), 'application/x-ofx');
  if (fmt === 'xlsx') {
    const ws = window.XLSX.utils.json_to_sheet(state.rows.map(r => ({ Date: r.date, Description: r.description, Debit: r.debit, Credit: r.credit, Amount: r.amount, Balance: r.balance })));
    const wb = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(wb, ws, 'Transactions'); window.XLSX.writeFile(wb, n + '.xlsx');
  }
  countExport();
}

function openPricing(reason) {
  $('#pricing-reason').textContent = reason || '';
  $('#pricing').scrollIntoView({ behavior: 'smooth' });
}

function fromCheckoutParam() { return new URLSearchParams(location.search).has('session_id'); }
function wireCheckout() {
  const live = Object.values(CONFIG.checkout).some(Boolean);
  document.querySelectorAll('[data-plan]').forEach(a => {
    const url = CONFIG.checkout[a.dataset.plan];
    if (url) a.href = url; else { a.removeAttribute('href'); a.textContent = 'Opening soon'; a.classList.add('disabled'); }
  });
  if (!fromCheckoutParam()) $('#license-box').hidden = !live;
}

// ---------- wire up ----------
const drop = $('#drop');
['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', ev => handleFiles(ev.dataTransfer.files));
$('#file').addEventListener('change', ev => handleFiles(ev.target.files));
$('#sample').addEventListener('click', async () => {
  status('Loading the sample statement…');
  try { const blob = await (await fetch('sample/sample-statement.pdf')).blob(); handleFiles([new File([blob], 'sample-statement.pdf', { type: 'application/pdf' })]); }
  catch { status('Could not load the sample. Please try again.', true); }
});
document.querySelectorAll('[data-export]').forEach(b => b.addEventListener('click', () => exportAs(b.dataset.export)));
$('#lic-btn').addEventListener('click', () => activate($('#lic-key').value));
const params = new URLSearchParams(location.search);
const fromCheckout = params.get('session_id') || params.get('license_key');
if (fromCheckout) {
  $('#license-box').hidden = false; $('#lic-key').value = fromCheckout;
  history.replaceState(null, '', location.pathname);
  activate(fromCheckout, true).then(() => $('#pricing').scrollIntoView());
}
wireCheckout(); refreshPlan(); recheck();
window.__sl = { state, handleFiles };
