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
const routes=['overview','planner','space','favorites','projects','upsc','learning','notes','files','learn','plan','goals','roadmap','habits','journal','wellness','money','insights','reminders','focus','settings'];
try{
 browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 for(const width of [320,390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:width<800?844:900},serviceWorkers:'block',permissions:['microphone']});
  await context.route('https://cdn.jsdelivr.net/**',route=>route.abort());
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/?design=streamlined');
  await page.locator('.dashboard-blueprint').waitFor();
  assert.equal(await page.locator('body').getAttribute('data-design'),'blueprint','legacy design link resolves to Blueprint');
  assert.equal(await page.locator('#nav-main button').count(),8);
  assert.equal(await page.locator('.dashboard-column').count(),2);
  assert.equal(await page.locator('.hero').count(),0);
  if(width===1440){const gap=await page.evaluate(()=>document.querySelector('.ed-today-habits').getBoundingClientRect().top-document.querySelector('.ed-today-tasks').getBoundingClientRect().bottom);assert.ok(gap>=0&&gap<=20,'desktop dashboard should not leave empty rows');}
  if(width<800){
   await page.evaluate(()=>location.hash='learn');await page.locator('.learn-option').first().waitFor();
   assert.ok(await page.locator('.learn-option').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16),'readable daily question options');
   await page.evaluate(()=>location.hash='goals');await page.locator('.managed-goal').first().waitFor();
   assert.ok(await page.locator('.managed-goal h2').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=18),'readable goal titles');
   assert.ok(await page.locator('.managed-goal .goal-action[data-action="modal"]').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=14&&el.textContent.includes('Edit')&&!!el.getAttribute('aria-label')),'readable Edit goal action');
   assert.ok(await page.locator('.managed-goal .goal-action[data-action="goal-focus"]').first().evaluate(el=>!!el.getAttribute('aria-label')),'accessible goal pin action');
    assert.ok(await page.locator('.managed-goal-actions').first().evaluate(el=>getComputedStyle(el).flexWrap==='wrap'&&el.scrollWidth<=el.clientWidth+2),'goal actions wrap without horizontal squeezing');
    await page.evaluate(()=>location.hash='roadmap');await page.locator('.road-month .task-check').first().waitFor();
    assert.ok(await page.locator('.road-month .task-check').first().evaluate(el=>parseFloat(getComputedStyle(el).width)<=32),'mobile milestone checkbox stays compact');
  }
  if(width===390){
   await page.evaluate(()=>{const now=new Date(),due=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');for(let i=0;i<13;i++)window.ForwardAPI.transact('task.create',{title:'Synthetic task '+i,due,priority:'normal'})});
   await page.evaluate(()=>location.hash='overview');await page.locator('.dashboard-blueprint').waitFor();
   assert.equal(await page.locator('.ed-today-tasks .task-item').count(),4);
   const snap=await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot()));
   await page.goto(origin+'/?design=classic');await page.locator('.dashboard-blueprint').waitFor();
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
   await page.goto(origin+'/?design=editorial#space');await page.locator('.space-shortcuts').waitFor();
   await page.getByRole('button',{name:'Files',exact:true}).click();await page.locator('#record-start').waitFor();
   assert.ok(await page.locator('#save-media').isDisabled());
   await page.locator('#file-upload').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('fake file')});
   assert.ok(await page.locator('#local-media').isEnabled());
   await page.locator('#record-start').click();await page.locator('#record-stop').waitFor();
   await page.waitForTimeout(1300);await page.locator('#record-stop').click();await page.locator('#media-staged audio').waitFor();
   await page.locator('#open-agent').click();await page.locator('#assistant-mic').waitFor();await page.locator('#assistant-speak').waitFor();await page.locator('[data-companion="close-chat"]').click();
    await page.evaluate(()=>location.hash='projects');await page.locator('.project-grid').waitFor();
    await page.getByRole('button',{name:'New project',exact:true}).click();
    await page.fill('#f_title','Synthetic AI project');await page.fill('#f_techStack','Python, FastAPI');await page.fill('#f_steps','Build MVP\nShip demo');
    await page.locator('#entity-form button[type=submit]').click();
    const project=page.locator('[data-project-id]').filter({hasText:'Synthetic AI project'});await project.waitFor();
    await project.locator('[data-action="space-step"]').first().click();
    await project.locator('[data-action="modal"][data-kind="project"]').click();await page.fill('#f_title','Updated synthetic project');await page.locator('#entity-form button[type=submit]').click();
    assert.ok(await page.locator('.project-card').filter({hasText:'Updated synthetic project'}).count()===1,'project create, milestone and edit flow');
    await page.evaluate(()=>location.hash='upsc');await page.locator('.upsc-tabs').waitFor();
    await page.locator('.upsc-tabs [data-action="upsc-section"][data-section="syllabus"]').click();
    const syllabus=page.locator('.upsc-syllabus-item').first();await syllabus.waitFor();await syllabus.locator('[data-action="upsc-toggle-syllabus"]').click();
    assert.ok(await page.locator('.upsc-syllabus-item.complete').count()>=1,'UPSC syllabus completion toggle');
    await syllabus.locator('[data-action="upsc-add-revision"]').click();await page.locator('.upsc-revision-row').first().waitFor();
    await page.locator('[data-action="upsc-section"][data-section="study"]').click();
    await page.locator('[data-action="modal"][data-kind="upsc-study"]').first().click();await page.fill('#f_topic','Constitutional framework');await page.fill('#f_minutes','90');await page.locator('#entity-form button[type=submit]').click();
    assert.ok(await page.locator('.upsc-record').filter({hasText:'Constitutional framework'}).count()===1,'UPSC study session logging');
    await page.locator('[data-action="upsc-section"][data-section="current"]').click();await page.locator('[data-action="modal"][data-kind="upsc-current"]').first().click();
    await page.fill('#f_title','Synthetic current affairs issue');await page.fill('#f_summary','Policy impact and constitutional context.');await page.fill('#f_source','https://upsc.gov.in');await page.locator('#entity-form button[type=submit]').click();
    assert.ok(await page.locator('.upsc-record').filter({hasText:'Synthetic current affairs issue'}).count()===1,'UPSC current affairs entry');
    await page.locator('[data-action="upsc-section"][data-section="tests"]').click();await page.locator('[data-action="modal"][data-kind="upsc-assessment"]').first().click();
    await page.fill('#f_title','Synthetic GS mock');await page.fill('#f_score','78');await page.fill('#f_maxScore','100');await page.locator('#entity-form button[type=submit]').click();
    assert.ok(await page.locator('.upsc-record').filter({hasText:'Synthetic GS mock'}).count()===1,'UPSC mock score logging');
    await page.locator('[data-action="upsc-section"][data-section="answers"]').click();await page.locator('[data-action="modal"][data-kind="upsc-answer"]').first().click();
    await page.fill('#f_question','Explain the basic structure doctrine.');await page.fill('#f_wordCount','220');await page.fill('#f_selfScore','7');await page.locator('#entity-form button[type=submit]').click();
    assert.ok(await page.locator('.upsc-record').filter({hasText:'basic structure doctrine'}).count()===1,'UPSC answer-writing log');
    await page.locator('[data-action="upsc-section"][data-section="revision"]').click();await page.locator('[data-action="modal"][data-kind="upsc-revision"]').first().click();
    await page.fill('#f_topic','Federalism revision');await page.locator('#entity-form button[type=submit]').click();
    assert.ok(await page.locator('.upsc-record').filter({hasText:'Federalism revision'}).count()===1,'UPSC revision topic');
    const expandedSnapshot=await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot()));await page.reload();
    assert.equal(await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot())),expandedSnapshot,'Projects and UPSC data survive reload');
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
  const labelMap={overview:'Home',planner:'Planner',space:'My Space',favorites:'Favorites',projects:'Projects',upsc:'UPSC',learning:'Learning',notes:'Notes',files:'Files',learn:'Daily Challenge',plan:'2027 Plan',goals:'2027 Plan',roadmap:'2027 Plan',habits:'Daily Habits',journal:'Journal',wellness:'Wellness',money:'Money',insights:'Insights',reminders:'Reminders',focus:'Focus Mode',settings:'Settings'};
  async function navigate(route){
   await page.evaluate(n=>location.hash=n,route);
   await page.waitForFunction(name=>document.querySelector('#breadcrumb').textContent===name,labelMap[route]);
  }
  async function assertNoOverflow(label){
   const dimensions=await page.evaluate(()=>({viewport:innerWidth,doc:document.documentElement.scrollWidth,main:document.querySelector('main').scrollWidth,mainWidth:document.querySelector('main').clientWidth}));
   assert.ok(dimensions.doc<=dimensions.viewport+2&&dimensions.main<=dimensions.mainWidth+2,label+' overflow at '+width+' '+JSON.stringify(dimensions));
   const overflowing=await page.evaluate(()=>[...document.querySelectorAll('main .panel,main .stat-card,main .habit-card,main .space-card,main .note-card,.modal,.companion-panel')].filter(el=>el.getBoundingClientRect().width&&el.scrollWidth>el.clientWidth+3).map(el=>({class:el.className,client:el.clientWidth,scroll:el.scrollWidth})));
   assert.deepEqual(overflowing,[],label+' internal overflow at '+width);
  }
  await navigate('settings');
  assert.equal(await page.locator('[data-action="choose-theme"]').count(),2);
  for(const theme of ['light','dark']){
   await navigate('settings');await page.locator('[data-action="choose-theme"][data-theme="'+theme+'"]').click();
   assert.equal(await page.locator('body').getAttribute('data-theme'),theme);
   assert.equal(await page.evaluate(()=>JSON.stringify(window.ForwardAPI.snapshot())),originalSnapshot);
   for(const route of routes){await navigate(route);await assertNoOverflow(theme+' '+route);}
   await page.locator('[data-action="quick-add"]').click();await page.locator('.quick-grid').waitFor();
   assert.ok(await page.locator('.quick-grid .quick-option .ico svg').count()>=10);
   await assertNoOverflow(theme+' quick add');
   await page.locator('.quick-grid [data-kind="habit"]').click();
   await page.locator('#f_emoji').waitFor();
   assert.equal(await page.locator('#f_emoji').evaluate(el=>el.tagName),'SELECT');
   assert.ok(await page.locator('#f_emoji').evaluate(el=>[...el.options].every(o=>!/\p{Extended_Pictographic}/u.test(o.textContent))));
   await assertNoOverflow(theme+' habit editor');await page.locator('[data-action="close-modal"]').first().click();
   await page.locator('#open-agent').click();await page.locator('#assistant-mic').waitFor();
   assert.equal(await page.locator('#assistant-mic svg').count(),1);
   await assertNoOverflow(theme+' assistant');await page.locator('[data-companion="close-chat"]').click();
   console.log(theme+' all '+routes.length+' routes and dialogs passed at '+width+'px');
  }
  await navigate('settings');await page.reload();await page.locator('.design-selector').waitFor();
  assert.equal(await page.locator('body').getAttribute('data-theme'),'dark','dark preference survives reload');
  await page.locator('[data-action="choose-theme"][data-theme="light"]').click();
  if(width===390){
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
  await context.close();console.log('Both Blueprint themes passed at '+width+'px');
 }
 // Long user content: preserve content literally, even emoji in user text, and avoid clipping.
 for(const width of [320,390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});await ctx.route('https://cdn.jsdelivr.net/**',r=>r.abort());
  const p=await ctx.newPage();await p.goto(origin+'/#overview');await p.locator('.dashboard-blueprint').waitFor();
  await p.evaluate(()=>{
   const d=window.ForwardAPI.snapshot(),long='LongUnbrokenReference'.repeat(6),day=new Date().toISOString().slice(0,10);
   d.profile.name=long.slice(0,80);d.goals[0].title=long;d.goals[0].unit=long;d.habits[0].title=long;d.habits[0].emoji='🧪';
   d.tasks.push({id:'stress-task',title:long+' 🌟',notes:long,due:day,priority:'high',done:false});
   d.workspaceItems.push({id:'stress-project',kind:'project',title:long,category:long,details:long,status:'In progress',steps:[{id:'step',text:long,done:false}],updatedAt:new Date().toISOString()});
   d.notes.push({id:'stress-note',title:long,body:long,tags:[],pinned:true,updatedAt:new Date().toISOString(),createdAt:new Date().toISOString()});
   d.transactions.push({id:'stress-money',date:day,type:'expense',category:long,amount:999999999999,note:long});
   localStorage.setItem('forward2027-data-v1',JSON.stringify(d));localStorage.setItem('forward2027-design-v2','classic');localStorage.setItem('forward2027-blueprint-theme-v1','dark');
  });await p.reload();await p.locator('.dashboard-blueprint').waitFor();
  assert.equal(await p.locator('body').getAttribute('data-theme'),'dark');
  assert.ok(await p.evaluate(()=>window.ForwardAPI.snapshot().tasks.some(t=>t.title.includes('🌟'))));
  for(const [route,selector] of [['overview','.dashboard-blueprint'],['goals','.goal-list'],['habits','.habit-card'],['planner','.month-cal'],['projects','.project-card'],['notes','.note-card'],['money','.transaction-row']]){
   await p.evaluate(n=>location.hash=n,route);await p.locator(selector).first().waitFor();
   const dims=await p.evaluate(()=>({doc:document.documentElement.scrollWidth,viewport:innerWidth,main:document.querySelector('main').scrollWidth,mw:document.querySelector('main').clientWidth}));
   assert.ok(dims.doc<=dims.viewport+2&&dims.main<=dims.mw+2,'long content '+route+' at '+width+' '+JSON.stringify(dims));
  }
  await ctx.close();
 }
 console.log('Long titles, money, notes, project steps and custom user emoji passed at 320/390/1440px');
 const offline=await browser.newContext({viewport:{width:390,height:844}});await offline.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 const page=await offline.newPage();await page.goto(origin+'/');
 await page.locator('.dashboard-blueprint').waitFor();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:15000});
 await offline.setOffline(true);await page.reload();await page.locator('.dashboard-blueprint').waitFor();
 assert.ok(await page.evaluate(async()=>{const cache=await caches.open('forward-2027-v22');return !!(await cache.match('./dm-sans-regular.ttf'))&&!!(await cache.match('./dm-sans-bold.ttf'))&&!!(await cache.match('./icon-192.png'))}));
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
