/* Test the actual app in isolated, synthetic browser storage. No account or provider calls. */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const root=resolve('dist');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.ttf':'font/ttf'};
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
  assert.equal(await page.locator('.dashboard-metrics .dash-metric').count(),4);
  assert.equal(await page.locator('.dashboard-column').count(),2);
  if(width===1440){const gap=await page.evaluate(()=>document.querySelector('.ed-today-habits').getBoundingClientRect().top-document.querySelector('.ed-today-tasks').getBoundingClientRect().bottom);assert.ok(gap>=0&&gap<=20,'desktop dashboard should not leave empty rows');}
  assert.equal(await page.locator('.hero').count(),0);
  for(const name of routes){
   if(name!=='overview'){await page.evaluate(n=>location.hash=n,name);await page.locator('main[data-ed-page="'+name+'"]').waitFor()}
   const dimensions=await page.evaluate(()=>({viewport:innerWidth,doc:document.documentElement.scrollWidth,main:document.querySelector('main').scrollWidth,mainWidth:document.querySelector('main').clientWidth}));
   assert.ok(dimensions.doc<=dimensions.viewport+2,name+' page overflow at '+width+' '+JSON.stringify(dimensions));
   assert.ok(dimensions.main<=dimensions.mainWidth+2,name+' main overflow at '+width+' '+JSON.stringify(dimensions));
  }
  if(width<800){
   await page.evaluate(()=>location.hash='learn');await page.locator('.learn-option').first().waitFor();
   assert.ok(await page.locator('.learn-option').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16),'readable daily question options');
   await page.evaluate(()=>location.hash='goals');await page.locator('.managed-goal').first().waitFor();
   assert.ok(await page.locator('.managed-goal h2').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=18),'readable goal titles');
   assert.ok(await page.locator('.goal-action').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=14),'readable goal actions');
  }
  if(width===390){
   await page.evaluate(()=>{const now=new Date(),due=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');for(let i=0;i<13;i++)window.ForwardAPI.transact('task.create',{title:'Synthetic task '+i,due,priority:'normal'})});
   await page.evaluate(()=>location.hash='overview');await page.locator('main[data-ed-page="overview"]').waitFor();
   assert.equal(await page.locator('.ed-today-tasks .task-item').count(),4);
   const snap=await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot()));
   await page.goto(origin+'/?design=classic');await page.locator('.dashboard-classic').waitFor();
   assert.equal(await page.locator('#nav-main button').count(),8);
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot())),snap);
   assert.equal(await page.locator('.dashboard-metrics .dash-metric').count(),4);
   await page.goto(origin+'/?design=classic#goals');await page.locator('.managed-goal').first().waitFor();
   const goal=page.locator('[data-goal-id="g_health"]');
   await goal.locator('[data-action="modal"]').click();await page.locator('#f_tracking').waitFor();assert.equal(await page.inputValue('#f_tracking'),'habit:h_strength');assert.ok(await page.locator('#f_current').isDisabled());
   await page.selectOption('#f_tracking','manual');assert.ok(await page.locator('#f_current').isEnabled());await page.fill('#f_title','My own fitness goal');await page.fill('#f_target','12');await page.fill('#f_current','2');await page.fill('#f_nextStep','Book next session');await page.locator('#entity-form button[type=submit]').click();
   assert.equal(await goal.locator('h2').innerText(),'My own fitness goal');
   await goal.locator('[data-action="goal-focus"]').click();
   await page.evaluate(()=>location.hash='overview');await page.locator('.dash-goals').waitFor();assert.match(await page.locator('.dash-goals').innerText(),/My own fitness goal/);
   await page.locator('.dash-goals [data-nav="goals"]').click();await goal.locator('[data-action="goal-archive"]').click();assert.equal(await goal.count(),0);
   await page.locator('[data-status="archived"]').click();await goal.waitFor();assert.match(await goal.innerText(),/2 \/ 12/);
   await page.reload();await page.locator('[data-status="archived"]').click();await goal.locator('[data-action="goal-restore"]').click();
   await page.locator('[data-status="active"]').click();await goal.waitFor();assert.match(await goal.innerText(),/My own fitness goal/);
   await page.getByRole('button',{name:'New goal',exact:true}).click();await page.fill('#f_title','Synthetic goal');await page.fill('#f_target','1');await page.fill('#f_current','0');await page.locator('#entity-form button[type=submit]').click();
   const created=page.locator('.managed-goal').filter({has:page.getByRole('heading',{name:'Synthetic goal',exact:true})});await created.locator('[data-action="increment-goal"]').click();await page.locator('[data-status="completed"]').click();await created.waitFor();
   page.once('dialog',dialog=>dialog.accept());await created.locator('[data-action="delete"]').click();assert.equal(await created.count(),0);
   await page.goto(origin+'/?design=editorial#space');await page.locator('main[data-ed-page="space"]').waitFor();
   await page.getByRole('button',{name:'Files',exact:true}).click();await page.locator('#record-start').waitFor();
   assert.ok(await page.locator('#save-media').isDisabled());
   await page.locator('#file-upload').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('fake file')});
   assert.ok(await page.locator('#local-media').isEnabled());
   await page.locator('#record-start').click();await page.locator('#record-stop').waitFor();
   await page.waitForTimeout(1300);await page.locator('#record-stop').click();await page.locator('#media-staged audio').waitFor();
   await page.locator('#open-agent').click();await page.locator('#assistant-mic').waitFor();await page.locator('#assistant-speak').waitFor();
  }
  await page.goto(origin+'/?design=classic#overview');await page.locator('.dashboard-classic').waitFor();
  for(const route of ['overview','goals','learn']){
   if(route!=='overview'){await page.evaluate(n=>location.hash=n,route);await page.locator(route==='goals'?'.goal-list':'.learn-question').waitFor()}
   const dims=await page.evaluate(()=>({w:innerWidth,doc:document.documentElement.scrollWidth,main:document.querySelector('main').scrollWidth,mw:document.querySelector('main').clientWidth}));
   assert.ok(dims.doc<=dims.w+2&&dims.main<=dims.mw+2,'Classic '+route+' overflow at '+width+' '+JSON.stringify(dims));
  }
  if(width===390){
   await page.evaluate(()=>{const d=window.ForwardAPI.snapshot();d.profile.theme='light';localStorage.setItem('forward2027-data-v1',JSON.stringify(d))});
   await page.goto(origin+'/?design=streamlined#overview');await page.locator('.dashboard-compact').waitFor();assert.equal(await page.locator('body').getAttribute('data-theme'),'light');
   const dims=await page.evaluate(()=>({w:innerWidth,doc:document.documentElement.scrollWidth}));assert.ok(dims.doc<=dims.w+2,'light dashboard overflow');
   await page.evaluate(()=>location.hash='goals');await page.locator('.goal-list').waitFor();assert.ok(await page.locator('.managed-goal h2').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=18));
  }
  // Persist the synthetic guest workspace first; a fresh unsaved starter plan has a new createdAt on each load.
  const originalSnapshot=await page.evaluate(()=>{const snapshot=JSON.stringify(window.ForwardAPI.snapshot());localStorage.setItem('forward2027-data-v1',snapshot);return snapshot});
  await page.goto(origin+'/?design=blueprint#overview');
  await page.locator('.dashboard-blueprint .blueprint-hero').waitFor();
  assert.equal(await page.locator('body').getAttribute('data-theme'),'light');
  assert.equal(await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot())),originalSnapshot,'presentation must not mutate the workspace');
  await page.evaluate(()=>Promise.all([document.fonts.load('400 16px "DM Sans"'),document.fonts.load('700 16px "DM Sans"')]));
  assert.ok(await page.evaluate(()=>[...document.fonts].filter(f=>f.family.replace(/["']/g,'')==='DM Sans'&&f.status==='loaded').length===2),'local DM Sans fonts loaded');
  assert.equal(await page.locator('.dashboard-metrics .dash-metric').count(),4);
  assert.equal(await page.locator('.dashboard-challenge').count(),1);
  const tileColors=await page.locator('.dashboard-metrics .dash-metric').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).backgroundColor));
  assert.equal(new Set(tileColors).size,4,'four individually tinted tiles');
  assert.equal(await page.locator('.blueprint-hero').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(20, 47, 98)');
  if(width<=780){
   assert.ok(await page.locator('.blueprint-mobile-brand').isVisible(),'mobile brand visible');
   assert.ok(await page.locator('.mobile-nav').isVisible(),'mobile navigation visible');
   assert.ok(await page.locator('.dashboard-heading .btn').evaluate(el=>el.getBoundingClientRect().height>=44),'mobile New task target');
   const controls=await page.locator('.topbar-right button').evaluateAll(nodes=>nodes.filter(n=>n.getBoundingClientRect().width).map(n=>({left:n.getBoundingClientRect().left,right:n.getBoundingClientRect().right})));
   assert.ok(controls.every(r=>r.left>=0&&r.right<=width+1),'all visible header actions fit');
  }
  const labelMap={overview:'Home',planner:'Planner',space:'My Space',notes:'Notes',files:'Files',learn:'Daily Challenge',goals:'My Goals',roadmap:'2027 Roadmap',habits:'Daily Habits',journal:'Journal',wellness:'Wellness',money:'Money',insights:'Insights',reminders:'Reminders',focus:'Focus Mode',settings:'Settings'};
  for(const route of routes){
   if(route!=='overview'){await page.evaluate(n=>location.hash=n,route);await page.waitForFunction(name=>document.querySelector('#breadcrumb').textContent===name,labelMap[route])}
   const dimensions=await page.evaluate(()=>({viewport:innerWidth,doc:document.documentElement.scrollWidth,main:document.querySelector('main').scrollWidth,mainWidth:document.querySelector('main').clientWidth}));
   assert.ok(dimensions.doc<=dimensions.viewport+2&&dimensions.main<=dimensions.mainWidth+2,'Blueprint '+route+' overflow at '+width+' '+JSON.stringify(dimensions));
  }
  if(width===390){
   // Use real controls, not a fixture injected into production.
   await page.locator('[data-action="choose-design"][data-design="classic"]').click();
   assert.equal(await page.locator('body').getAttribute('data-design'),'classic');
   await page.locator('[data-action="choose-design"][data-design="blueprint"]').click();
   assert.equal(await page.locator('body').getAttribute('data-design'),'blueprint');
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot())),originalSnapshot);
   await page.selectOption('#settings-form [name=theme]','dark');
   await page.locator('#settings-form button[type=submit]').click();
   assert.equal(await page.locator('body').getAttribute('data-theme'),'dark');
   await page.reload();await page.locator('.design-selector').waitFor();
   assert.equal(await page.locator('body').getAttribute('data-theme'),'dark');
   await page.selectOption('#settings-form [name=theme]','light');await page.locator('#settings-form button[type=submit]').click();
   await page.evaluate(()=>location.hash='overview');await page.locator('.dashboard-blueprint').waitFor();
   await page.getByRole('button',{name:'New task',exact:true}).click();await page.fill('#f_title','Blueprint mobile test task');
   await page.locator('#entity-form button[type=submit]').click();
   assert.ok(await page.evaluate(()=>window.ForwardAPI.snapshot().tasks.some(t=>t.title==='Blueprint mobile test task')));
   await page.reload();await page.locator('.dashboard-blueprint').waitFor();
   assert.ok(await page.evaluate(()=>window.ForwardAPI.snapshot().tasks.some(t=>t.title==='Blueprint mobile test task')));
   await page.locator('.mobile-nav [data-nav="space"]').click();await page.waitForFunction(()=>document.querySelector('#breadcrumb').textContent==='My Space');
   await page.locator('.mobile-nav [data-action="open-menu"]').click();await page.locator('#sidebar.open').waitFor();
   await page.locator('#sidebar [data-nav="settings"]').click();await page.locator('.design-selector').waitFor();
   await page.locator('#open-agent').click();await page.locator('#assistant-mic').waitFor();
  }
  console.log('Blueprint all '+routes.length+' routes passed at '+width+'px');
  assert.deepEqual(errors,[],'no script failures at '+width);
  await context.close();console.log('Streamlined routes and Classic Home/Goals/Challenge passed at '+width+'px');
 }
 const offline=await browser.newContext({viewport:{width:390,height:844}});await offline.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 const page=await offline.newPage();await page.goto(origin+'/');
 await page.locator('.dashboard-blueprint').waitFor();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
 await offline.setOffline(true);await page.reload();await page.locator('.dashboard-blueprint').waitFor();
 assert.ok(await page.evaluate(async()=>{const cache=await caches.open('forward-2027-v13');return !!(await cache.match('./dm-sans-regular.ttf'))&&!!(await cache.match('./dm-sans-bold.ttf'))&&!!(await cache.match('./icon-192.png'))}));
 assert.equal(await page.locator('.dashboard-metrics .dash-metric').count(),4);
 await page.evaluate(()=>location.hash='learn');await page.locator('.learn-option').first().waitFor();assert.equal(await page.locator('.learn-option').count(),4);
 await offline.close();console.log('Offline cached Blueprint shell, fonts, icon and challenge passed');
 const learningContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await learningContext.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 const lp=await learningContext.newPage(),learningErrors=[];lp.on('pageerror',e=>learningErrors.push(e.message));await lp.clock.install({time:new Date('2026-12-21T12:00:00Z')});await lp.goto(origin+'/#learn');
 await lp.locator('.learn-option').first().click();await lp.locator('.learn-explanation').waitFor();assert.deepEqual(await lp.evaluate(()=>window.ForwardAPI.snapshot().dailyLearning.answers),{});
 await lp.selectOption('#learn-settings [name=topic]','backend');await lp.fill('#learn-settings [name=time]','09:15');await lp.locator('#learn-settings button').click();await lp.reload();await lp.locator('#learn-settings').waitFor();
 assert.equal(await lp.inputValue('#learn-settings [name=topic]'),'backend');assert.equal(await lp.inputValue('#learn-settings [name=time]'),'09:15');
 await lp.clock.setSystemTime(new Date('2027-01-01T05:00:00Z'));await lp.reload();await lp.locator('.learn-option').first().click();assert.ok(await lp.evaluate(()=>window.ForwardAPI.snapshot().dailyLearning.answers['2027-01-01']));
 await lp.reload();await lp.locator('.learn-explanation').waitFor();assert.equal(await lp.locator('.learn-option:disabled').count(),4);assert.deepEqual(learningErrors,[]);await learningContext.close();console.log('Daily Challenge preview, preference, answer and reload passed');
}finally{await browser?.close();server.close()}
