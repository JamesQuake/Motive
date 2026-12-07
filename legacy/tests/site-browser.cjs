// Read-only local browser audit. Uses a temporary, isolated Chrome profile.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const {spawn} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const pause = ms => new Promise(r => setTimeout(r, ms));
(async () => {
 const server = http.createServer((req,res) => {
  const name = decodeURIComponent(req.url.split('?')[0]);
  const file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
  if (!file.startsWith(root + path.sep)) {res.writeHead(403); return res.end();}
  fs.readFile(file, (error, body) => {
   res.writeHead(error ? 404 : 200, {'Content-Type': ({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)] || 'application/octet-stream'});
   res.end(error ? 'Not found' : body);
  });
 });
 await new Promise(r => server.listen(0,'127.0.0.1',r));
 const base = `http://127.0.0.1:${server.address().port}`;
 const profile = fs.mkdtempSync(path.join(os.tmpdir(),'motive-audit-'));
 const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--remote-debugging-port=0','--no-first-run',`--user-data-dir=${profile}`,'about:blank'], {windowsHide:true,stdio:'ignore'});
 let socket;
 try {
  let port;
  for(let i=0;i<100;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];break;}catch{await pause(100);}}
  if(!port)throw Error('Chrome did not start');
  const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
  let id=0, errors=[], failed=[], pending=new Map();
  socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Network.loadingFailed' && !m.params.canceled)failed.push(m.params.errorText);};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
  const results=[];
  for(const width of [390,1440]){
   await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
   for(const file of (process.argv.includes('--functional') ? ['index.html','contact-us.html','commercial-fleet-insurance.html','medical-courier-insurance.html','tow-truck-insurance-cost-illinois.html','testimonials.html'] : fs.readdirSync(root).filter(f=>f.endsWith('.html')))){
    errors=[];failed=[];
    await send('Page.navigate',{url:`${base}/${file}`});
    await pause(450);
    for(let i=0;i<30;i++){const ready=await send('Runtime.evaluate',{expression:'document.readyState'});if(ready.result.value==='complete')break;await pause(100);}
    const snapshot=await send('Runtime.evaluate',{returnByValue:true,expression:`JSON.stringify({url:location.href,overflow:document.documentElement.scrollWidth>innerWidth+2,scrollWidth:document.documentElement.scrollWidth,footer:document.querySelector('[data-site-footer]')?.getAttribute('data-footer-state'),brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src')),missingAlt:[...document.images].filter(i=>!i.hasAttribute('alt')).length,bootstrap:typeof bootstrap,quoteOpeners:document.querySelectorAll('[data-quote-choice-opener]').length,rails:document.querySelectorAll('.motive-insights-rail').length})`});
    let functional;
    if(process.argv.includes('--functional')) {
     await send('Runtime.evaluate',{expression:`document.querySelector('[data-quote-choice-opener],a[href="#quoteModal"]')?.click()`});
     await pause(400);
     const opened=await send('Runtime.evaluate',{returnByValue:true,expression:`({open:document.querySelector('#quoteModal')?.classList.contains('show'),choices:document.querySelectorAll('#quoteInsuranceOptions [data-survey-id]').length})`});
     await send('Runtime.evaluate',{expression:`document.querySelector('#quoteInsuranceOptions [data-survey-id]')?.click()`});
     await pause(200);
     const selected=await send('Runtime.evaluate',{returnByValue:true,expression:`({src:document.querySelector('#quoteSurveyFrame')?.getAttribute('src'),visible:document.querySelector('#quoteSurveyPanel')?.hidden===false})`});
     await send('Runtime.evaluate',{expression:`document.querySelector('#quoteBackBtn')?.click()`});
     const back=await send('Runtime.evaluate',{expression:`document.querySelector('#quoteChoicePanel')?.hidden===false`});
     functional={opened:opened.result.value,selected:selected.result.value,back:back.result.value};
    }
    results.push({file,width,...JSON.parse(snapshot.result.value),functional,errors:[...errors],failed:[...failed]});
   }
   console.log(`Checked ${results.length} page/viewport combinations`);
  }
  fs.writeFileSync(path.join(__dirname,'../audit',process.argv.includes('--functional')?'functional-results.json':'browser-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results.filter(r=>r.overflow||r.errors.length||r.brokenImages.length||r.footer==='unavailable'),null,2));
  await send('Browser.close').catch(()=>{});
 } finally {socket?.close();chrome.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
