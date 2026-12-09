import fs from 'fs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseStatement, toCSV } from '../site/js/parser.js';
async function extract(file){
  const doc = await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync(file))}).promise;
  const pages=[];
  for(let p=1;p<=doc.numPages;p++){const tc=await (await doc.getPage(p)).getTextContent();
    pages.push(tc.items.map(i=>({str:i.str,x:i.transform[4],y:i.transform[5],w:i.width})));}
  return pages;
}
let fail=0;
const cases=['us','uk','iso','card','eu','trail'].map(s=>[s,`tests/fixture_${s}.pdf`,`tests/fixture_${s}.json`]);
cases.push(['sample','site/sample/sample-statement.pdf','tests/sample_expected.json']);
for (const [s,f,ef] of cases){
  const exp=JSON.parse(fs.readFileSync(ef));
  const {rows,meta}=parseStatement(await extract(f),{year:2026});
  let ok=0; const errs=[];
  exp.forEach((e,i)=>{const r=rows[i]; if(r&&r.date===e.date&&Math.abs(r.amount-e.amount)<.005&&r.description===e.description&&(e.balance==null ? true : Math.abs((r.balance??NaN)-e.balance)<.005)) ok++; else if(errs.length<3) errs.push({e,r});});
  const pass = ok===exp.length && rows.length===exp.length;
  if(!pass) fail++;
  console.log(s, pass?'PASS':'FAIL', `${ok}/${exp.length} rows matched, parsed ${rows.length}`, pass?'':JSON.stringify(errs,null,0));
}
// Year inference for dates printed without a year
const page = lines => lines.map((cells, i) => cells.map(([x, str]) => ({ str, x, y: 700 - i * 14, w: str.length * 4.5 }))).flat();
const yrCases = [
  ['dec-jan period', [[[40,'Statement period 15 Dec 2025 - 14 Jan 2026']], [[40,'Date'],[110,'Description'],[400,'Amount'],[480,'Balance']], [[40,'Dec 20'],[110,'COFFEE'],[400,'-4.50'],[480,'100.00']], [[40,'Jan 03'],[110,'RENT'],[400,'-50.00'],[480,'50.00']]], {}, ['2025-12-20','2026-01-03']],
  ['no anchor, past', [[[40,'Date'],[110,'Description'],[400,'Amount']], [[40,'Dec 20'],[110,'COFFEE'],[400,'-4.50']]], { today: new Date('2026-01-10') }, ['2025-12-20']],
  ['stray notice year', [[[40,'Period 01/09/2025 - 30/09/2025']], [[40,'Fee waived from 1 Sep 2024']], [[40,'Date'],[110,'Description'],[400,'Amount']], [[40,'1 Sep'],[110,'SHOP'],[400,'-4.50']], [[300,'30/09/2025']]], {}, ['2025-09-01']],
];
for (const [name, lines, opts, want] of yrCases) {
  const got = parseStatement([page(lines)], opts).rows.map(r => r.date);
  const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fail++;
  console.log('year:', name, ok ? 'PASS' : `FAIL got ${got} want ${want}`);
}
process.exit(fail?1:0);
