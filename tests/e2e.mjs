// Serves site/, uploads a fixture PDF in a real browser, checks table + CSV download + free-limit gate.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let p=path.join('site',decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
  fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(d);});}).listen(8765);
const b=await chromium.launch(); const pg=await b.newPage({acceptDownloads:true});
const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await pg.goto('http://localhost:8765/');
await pg.setInputFiles('#file','tests/fixture_uk.pdf');
await pg.waitForSelector('#rows tr',{timeout:15000});
const n=await pg.$$eval('#rows tr',r=>r.length); console.log('rows in table:',n, '| status:', await pg.textContent('#status'));
await pg.screenshot({path:process.env.SHOT||'/tmp/shot.png',fullPage:false});
for(let i=1;i<=2;i++){const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('[data-export=csv]')]);const t=fs.readFileSync(await dl.path(),'utf8');console.log('csv',i,'lines',t.split('\r\n').length);}
await pg.click('[data-export=csv]'); console.log('3rd export gate:', await pg.textContent('#pricing-reason'));
console.log('plan:', await pg.textContent('#plan'));
await pg.goto('http://localhost:8765/'); await pg.click('#sample'); await pg.waitForFunction(()=>document.querySelectorAll('#rows tr').length>0,null,{timeout:15000});
const ns=await pg.$$eval('#rows tr',r=>r.length); const amt=await pg.textContent('#rows tr td:nth-child(3)'); console.log('sample rows:',ns,'first amount:',amt);
const g=await pg.goto('http://localhost:8765/guides/bank-statement-pdf-to-excel/'); console.log('guide status', g.status());
// Privacy claim on the site: once loaded, the page converts with the network off.
const oc=await b.newContext(); const op=await oc.newPage(); op.on('pageerror',e=>errs.push(e.message));
await op.goto('http://localhost:8765/'); await op.waitForTimeout(1500); await oc.setOffline(true);
await op.setInputFiles('#file','site/sample/sample-statement.pdf');
await op.waitForFunction(()=>/Found|Could not/.test(document.querySelector('#status').textContent),null,{timeout:15000});
const off=await op.$$eval('#rows tr',r=>r.length); console.log('offline rows:',off);
console.log('errors:', errs.length?errs:'none');
await b.close(); srv.close(); process.exit(n===45&&ns===29&&off===29&&/^-?\d+\.\d\d$/.test(amt)&&!errs.length?0:1);
