import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const walk=dir=>fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.posix.join(dir,e.name)):[path.posix.join(dir,e.name)]);
const files=fs.readdirSync(root).filter(f=>fs.statSync(path.join(root,f)).isFile()&&!f.startsWith('.'));
const sourceFiles=[...files.filter(f=>/\.(html|css|js|json|webmanifest|xml|txt)$/.test(f)),...walk('fonts').filter(f=>f.endsWith('.css')),...walk('data').filter(f=>f.endsWith('.json'))];
const errors=[];
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
if(new Set(urls).size!==urls.length)errors.push('Duplicate sitemap URLs');
const publicPages=urls.map(u=>new URL(u).pathname.slice(1)||'index.html');
const attr=(tag,name)=>tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`,'i'))?.[1];
function checkReference(file,value){
 if(!value||/^(?:#|data:|mailto:|tel:|javascript:|about:)/i.test(value)||value.includes('${'))return;
 let url;try{url=new URL(value.replaceAll('&amp;','&'),'https://motivetoday.com/'+file);}catch{return;}
 if(url.origin!=='https://motivetoday.com')return;
 const target=decodeURIComponent(url.pathname).slice(1)||'index.html';
 if(!fs.existsSync(path.join(root,target)))errors.push(`${file}: missing ${target}`);
 if(target.startsWith('legacy/'))errors.push(`${file}: public dependency on ${target}`);
}
for(const file of sourceFiles){
 const text=read(file);
 if(file.endsWith('.html')){
  if((text.match(/GTM-52XT97BP/g)||[]).length!==2||text.includes('GTM-N4GB843Q'))errors.push(`${file}: incorrect Tag Manager installation`);
  if((text.match(/gtag\('config', 'G-RQHVL2DRZE'\)/g)||[]).length!==1)errors.push(`${file}: Analytics configuration missing or duplicated`);
  for(const m of text.matchAll(/\b(?:href|src|poster)=["']([^"']+)["']/gi))checkReference(file,m[1]);
  for(const m of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
   try{if(/application\/ld\+json/.test(m[1]))JSON.parse(m[2]);else if(!/\bsrc=/.test(m[1])&&m[2].trim())new vm.Script(m[2]);}catch(e){errors.push(`${file}: script ${e.message}`);}
  }
  const ids=[...text.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
  if(new Set(ids).size!==ids.length)errors.push(`${file}: duplicate IDs`);
  const canonicals=[...text.matchAll(/<link\b[^>]*>/gi)].filter(m=>attr(m[0],'rel')==='canonical').map(m=>attr(m[0],'href'));
  if(publicPages.includes(file)){
   const expected='https://motivetoday.com/'+(file==='index.html'?'':file);
   if(canonicals.length!==1||canonicals[0]!==expected)errors.push(`${file}: incorrect canonical`);
   if([...text.matchAll(/<meta\b[^>]*>/gi)].some(m=>/^(robots|googlebot)$/i.test(attr(m[0],'name')||'')&&/noindex/i.test(attr(m[0],'content')||'')))errors.push(`${file}: blocked from indexing`);
  }else if(file!=='404.html')errors.push(`${file}: nonpublic HTML remains in upload root`);
 }
 if(file.endsWith('.js')){try{new vm.Script(text);}catch(e){errors.push(`${file}: ${e.message}`);}}
 if(file.endsWith('.css'))for(const m of text.matchAll(/url\(\s*["']?([^)'"\s]+)["']?\s*\)/g))checkReference(file,m[1]);
 if(/\.(json|webmanifest)$/.test(file)){try{JSON.parse(text);}catch(e){errors.push(`${file}: ${e.message}`);}}
}
for(const icon of JSON.parse(read('site.webmanifest')).icons)checkReference('site.webmanifest',icon.src);
const corpus=sourceFiles.map(read).join('\n').replaceAll('%20',' ');
const unusedAssets=[...walk('images'),...walk('fonts')].filter(f=>!corpus.includes(f)&&!corpus.includes(path.posix.basename(f)));
const unusedRootAssets=files.filter(f=>/\.(css|js)$/.test(f)&&!sourceFiles.filter(s=>s!==f).some(s=>read(s).includes(f)));
console.log(JSON.stringify({pages:publicPages.length,htmlFiles:files.filter(f=>f.endsWith('.html')).length,errors,unusedAssets,unusedRootAssets},null,2));
if(errors.length)process.exitCode=1;
