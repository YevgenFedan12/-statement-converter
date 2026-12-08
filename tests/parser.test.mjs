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
process.exit(fail?1:0);
