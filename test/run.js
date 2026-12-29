const NM='/home/user/deps/node_modules/';
const req=require('module').createRequire('/home/user/deps/x.js');const {chromium}=req('playwright');let sc=req('@sparticuz/chromium');sc=sc.default||sc;
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../app'),S=__dirname+'/shots/';
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.statusCode=404;return r.end();}
 r.setHeader('content-type',{'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png'}[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));});
(async()=>{await new Promise(r=>srv.listen(8765,'127.0.0.1',r));
const b=await chromium.launch({executablePath:await sc.executablePath(),args:sc.args.concat(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']),headless:true});
const pg=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:1,hasTouch:true});const errs=[];
pg.on('pageerror',e=>errs.push(pg.url().split('#')[1]+': '+e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/THREE/.test(m.text()))errs.push(pg.url().split('#')[1]+': '+m.text())});
const url='http://127.0.0.1:8765/index.html';
const what=process.argv[2]||'all';const ids=process.argv[3]?process.argv[3].split(','):null;
if(what==='home'||what==='all'){await pg.goto(url);await pg.waitForTimeout(14000);await pg.screenshot({path:S+'home.png'});}
const list=ids||(await (async()=>{await pg.goto(url+'#about');return pg.evaluate(()=>window.W360.topics.map(x=>x.id));})());
if(what!=='home')for(const id of list){await pg.goto(url+'#about');await pg.goto(url+'#t-'+id);await pg.waitForTimeout(900);
 const n=await pg.evaluate(id=>window.W360.topics.find(x=>x.id===id).stages.length,id);
 for(let s=0;s<n;s++){await pg.evaluate(s=>{const m=window.W360.current;m.go(s,0.6);m.st.f=0.6;m.st.playing=false;m.st.t=2.4+s;},s);await pg.waitForTimeout(what==='quick'?150:1300);
  if(what!=='quick')await pg.locator('#stage').screenshot({path:S+id+'-'+s+'.png'});}
 await pg.evaluate(()=>window.W360.current.setMode('xray'));await pg.evaluate(()=>window.W360.current.go(1,0.6));await pg.waitForTimeout(what==='quick'?200:1200);
 if(what!=='quick')await pg.locator('#stage').screenshot({path:S+id+'-x.png'});
 await pg.evaluate(()=>window.W360.current.setMode('real'));
 const mic=await pg.evaluate(id=>window.W360.topics.find(x=>x.id===id).stages.map((s,i)=>s.micro?[i,s.micro]:null).filter(Boolean),id);
 const done=new Set();
 for(const [i,k] of mic){if(done.has(k))continue;done.add(k);await pg.evaluate(i=>{const m=window.W360.current;m.go(i,0.6);m.setMode('micro');m.st.playing=true;},i);await pg.waitForTimeout(what==='quick'?200:2200);
  if(what!=='quick')await pg.locator('#stage').screenshot({path:S+id+'-m-'+k+'.png'});await pg.evaluate(()=>window.W360.current.setMode('real'));}
 const over=await pg.evaluate(()=>document.querySelector('#view').scrollWidth-document.querySelector('#view').clientWidth);if(over>1)errs.push(id+' overflow '+over);
 if(id==='rain')await pg.screenshot({path:S+'page-rain.png'});
}
if(what==='all'){for(const h of['journey','quiz','about']){await pg.goto(url+'#'+h);await pg.waitForTimeout(500);await pg.screenshot({path:S+h+'.png'});}}
const nav=await pg.evaluate(()=>[...document.querySelectorAll('#nav a')].map(a=>{const r=a.getBoundingClientRect();return [Math.round(r.right),Math.round(r.bottom)]}));
console.log('nav',JSON.stringify(nav));console.log(errs.length?[...new Set(errs)].slice(0,30).join('\n'):'no errors',list.length);await b.close();srv.close();})();
