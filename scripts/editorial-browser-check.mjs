/* Test the actual app in isolated, synthetic browser storage. No account or provider calls. */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const root=resolve('dist');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
 try{const u=new URL(req.url,'http://localhost');const path=resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!path.startsWith(root+'/')||(await stat(path)).isDirectory())throw Error('Not found');res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream'});res.end(await readFile(path))}catch{res.writeHead(404);res.end('Not found')}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const executablePath=process.env.CHROMIUM_EXECUTABLE||(existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined);
let browser;
const routes=['overview','planner','space','notes','more','goals','roadmap','habits','journal','wellness','money','insights','reminders','focus','settings'];
try{
 browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});
 for(const width of [320,390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:width<800?844:900},serviceWorkers:'block'});
  await context.route('https://cdn.jsdelivr.net/**',route=>route.abort());
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/?design=editorial');
  await page.locator('main[data-ed-page="overview"]').waitFor();
  const nav=width<=780?'.editorial-mobile-nav':'#nav-main';
  assert.equal(await page.locator(nav+' button:visible').count(),4,'four root destinations at '+width);
  assert.equal(await page.locator('.ed-pane:visible').count(),1);
  assert.equal(await page.locator('.hero,.ed-summary,.ed-layout').count(),0);
  for(const name of routes){
   if(name!=='overview'){await page.evaluate(n=>location.hash=n,name);await page.locator('main[data-ed-page="'+name+'"]').waitFor()}
   const tabs=page.locator('main .ed-tabs button');
   if(['space','notes'].includes(name)){
    assert.equal(await tabs.count(),6,'My Space category navigation');
    assert.equal(await page.locator('.space-shortcuts').count(),0);
   }else{
    const panes=page.locator('main .ed-pane');
    if(await panes.count()){
     for(const tab of await tabs.all()){
      await tab.click();assert.equal(await page.locator("main .ed-pane:visible").count(),1,name+' active view at '+width);
     }
    }
   }
   const dimensions=await page.evaluate(()=>({viewport:innerWidth,doc:document.documentElement.scrollWidth,main:document.querySelector('main').scrollWidth,mainWidth:document.querySelector('main').clientWidth}));
   assert.ok(dimensions.doc<=dimensions.viewport+2, name+' page overflow at '+width+' '+JSON.stringify(dimensions));
   assert.ok(dimensions.main<=dimensions.mainWidth+2, name+' main overflow at '+width+' '+JSON.stringify(dimensions));
  }
  assert.deepEqual(errors,[],'no script failures at '+width);
  if(width===390){
   await page.evaluate(()=>{
    const now=new Date(),due=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    for(let i=0;i<13;i++)window.ForwardAPI.transact('task.create',{title:'Synthetic task '+i,due,priority:'normal'});
   });
   await page.evaluate(()=>location.hash='overview');await page.locator('main[data-ed-page="overview"]').waitFor();
   await page.getByRole('button',{name:/^Tasks /}).click();
   assert.equal(await page.locator('.ed-today-tasks .task-item:visible').count(),6,'bounded daily task list');
   await page.getByRole('button',{name:'Next',exact:true}).click();
   assert.equal(await page.locator('.ed-today-tasks .task-item:visible').count(),6);
   await page.getByRole('button',{name:'Next',exact:true}).click();
   assert.equal(await page.locator('.ed-today-tasks .task-item:visible').count(),1);
   const snap=await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot()));
   await page.goto(origin+'/?design=classic');
   await page.locator('.hero').waitFor();
   assert.equal(await page.locator('#nav-main button').count(),8,'Classic main nav unchanged');
   assert.equal(await page.locator('.editorial-mobile-nav:visible').count(),0);
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot())),snap,'switching shares the unchanged data');
   await page.goto(origin+'/?design=editorial#space');await page.locator('main[data-ed-page="space"]').waitFor();
   await page.getByRole('button',{name:'Notes',exact:true}).click();await page.locator('main[data-ed-page="notes"]').waitFor();
   await page.getByRole('button',{name:'Projects',exact:true}).click();await page.locator('main[data-ed-page="space"]').waitFor();
   assert.equal(await page.getByRole('button',{name:'Projects',exact:true}).getAttribute('aria-pressed'),'true');
  }
  await context.close();console.log('Editorial routes and tabs passed at '+width+'px');
 }
 // Installed shell remains usable from cache with its new presentation module.
 const offline=await browser.newContext({viewport:{width:390,height:844}});await offline.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 const page=await offline.newPage();await page.goto(origin+'/?design=editorial');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
 await offline.setOffline(true);await page.reload();await page.locator('main[data-ed-page="overview"]').waitFor();
 await page.getByRole('button',{name:/^Habits /}).click();assert.equal(await page.locator('.ed-pane:visible').count(),1);
 await offline.close();console.log('Offline cached Editorial shell passed');
}finally{await browser?.close();server.close()}
