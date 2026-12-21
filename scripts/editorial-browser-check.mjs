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
const routes=['overview','planner','space','notes','files','learn','goals','roadmap','habits','journal','wellness','money','insights','reminders','focus','settings'];
try{
 browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 for(const width of [320,390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:width<800?844:900},serviceWorkers:'block',permissions:['microphone']});
  await context.route('https://cdn.jsdelivr.net/**',route=>route.abort());
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/?design=streamlined');
  await page.locator('main[data-ed-page="overview"]').waitFor();
  assert.equal(await page.locator('#nav-main button').count(),8);
  assert.equal(await page.locator('.streamlined-stats .stat-card').count(),2);
  assert.equal(await page.locator('.hero').count(),0);
  for(const name of routes){
   if(name!=='overview'){await page.evaluate(n=>location.hash=n,name);await page.locator('main[data-ed-page="'+name+'"]').waitFor()}
   const dimensions=await page.evaluate(()=>({viewport:innerWidth,doc:document.documentElement.scrollWidth,main:document.querySelector('main').scrollWidth,mainWidth:document.querySelector('main').clientWidth}));
   assert.ok(dimensions.doc<=dimensions.viewport+2,name+' page overflow at '+width+' '+JSON.stringify(dimensions));
   assert.ok(dimensions.main<=dimensions.mainWidth+2,name+' main overflow at '+width+' '+JSON.stringify(dimensions));
  }
  if(width===390){
   await page.evaluate(()=>{const now=new Date(),due=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');for(let i=0;i<13;i++)window.ForwardAPI.transact('task.create',{title:'Synthetic task '+i,due,priority:'normal'})});
   await page.evaluate(()=>location.hash='overview');await page.locator('main[data-ed-page="overview"]').waitFor();
   assert.equal(await page.locator('.ed-today-tasks .task-item').count(),4);
   const snap=await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot()));
   await page.goto(origin+'/?design=classic');await page.locator('.hero').waitFor();
   assert.equal(await page.locator('#nav-main button').count(),8);
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot())),snap);
   await page.goto(origin+'/?design=editorial#space');await page.locator('main[data-ed-page="space"]').waitFor();
   await page.getByRole('button',{name:'Files',exact:true}).click();await page.locator('#record-start').waitFor();
   assert.ok(await page.locator('#save-media').isDisabled());
   await page.locator('#file-upload').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('fake file')});
   assert.ok(await page.locator('#local-media').isEnabled());
   await page.locator('#record-start').click();await page.locator('#record-stop').waitFor();
   await page.waitForTimeout(1300);await page.locator('#record-stop').click();await page.locator('#media-staged audio').waitFor();
   await page.locator('#open-agent').click();await page.locator('#assistant-mic').waitFor();await page.locator('#assistant-speak').waitFor();
  }
  assert.deepEqual(errors,[],'no script failures at '+width);
  await context.close();console.log('Streamlined routes passed at '+width+'px');
 }
 const offline=await browser.newContext({viewport:{width:390,height:844}});await offline.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 const page=await offline.newPage();await page.goto(origin+'/?design=streamlined');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
 await offline.setOffline(true);await page.reload();await page.locator('main[data-ed-page="overview"]').waitFor();
 assert.equal(await page.locator('.streamlined-stats .stat-card').count(),2);
 await page.evaluate(()=>location.hash='learn');await page.locator('.learn-option').first().waitFor();assert.equal(await page.locator('.learn-option').count(),4);
 await offline.close();console.log('Offline cached Streamlined shell and challenge passed');
 const learningContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await learningContext.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 const lp=await learningContext.newPage(),learningErrors=[];lp.on('pageerror',e=>learningErrors.push(e.message));await lp.clock.install({time:new Date('2026-12-21T12:00:00Z')});await lp.goto(origin+'/#learn');
 await lp.locator('.learn-option').first().click();await lp.locator('.learn-explanation').waitFor();assert.deepEqual(await lp.evaluate(()=>window.ForwardAPI.snapshot().dailyLearning.answers),{});
 await lp.selectOption('#learn-settings [name=topic]','backend');await lp.fill('#learn-settings [name=time]','09:15');await lp.locator('#learn-settings button').click();await lp.reload();await lp.locator('#learn-settings').waitFor();
 assert.equal(await lp.inputValue('#learn-settings [name=topic]'),'backend');assert.equal(await lp.inputValue('#learn-settings [name=time]'),'09:15');
 await lp.clock.setSystemTime(new Date('2027-01-01T05:00:00Z'));await lp.reload();await lp.locator('.learn-option').first().click();assert.ok(await lp.evaluate(()=>window.ForwardAPI.snapshot().dailyLearning.answers['2027-01-01']));
 await lp.reload();await lp.locator('.learn-explanation').waitFor();assert.equal(await lp.locator('.learn-option:disabled').count(),4);assert.deepEqual(learningErrors,[]);await learningContext.close();console.log('Daily Challenge preview, preference, answer and reload passed');
}finally{await browser?.close();server.close()}
