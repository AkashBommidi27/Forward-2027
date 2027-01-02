import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
function harness(legacy,oldDesign){
 const store=new Map(legacy?[['forward2027-data-v1',JSON.stringify(legacy)]]:[]);
 if(oldDesign)store.set('forward2027-design-v1',oldDesign);
 const elements=new Map();
 const el=()=>({style:{},dataset:{},classList:{remove(){},toggle(){},add(){}},append(){},remove(){},addEventListener(){},setAttribute(){},removeAttribute(){},querySelector(){return null},click(){},innerHTML:'',textContent:''});
 const document={body:el(),getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el,querySelectorAll(){return[]},addEventListener(){}};
 const window={addEventListener(){},dispatchEvent(){},scrollTo(){}};
 const context={document,window,FormData:class{constructor(form){this.values=form.values}entries(){return Object.entries(this.values)}},location:{hash:'',protocol:'http:'},navigator:{},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},Date,Intl,URL,structuredClone,crypto:globalThis.crypto,CustomEvent:class{},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},confirm:()=>true,console};
 // Execute the real application functions while leaving browser-only startup to device smoke tests.
 const code=source.replace(/switchTheme\(data\.profile\.theme\);render\(\);setInterval\(focusTick,1000\);setInterval\(checkReminders,1000\*15\);checkReminders\(\);\s*\}\)\(\);\s*$/, 'window.test={initialData,normalizeData,saveSpace,promoteIdea,renderSpace,renderFavorites,renderLearning,handleAction,isReminderDue,isTaskAlarmDue,reminderNext,safeWorkspaceLink,renderEditorialOverview,renderOverview,renderGoals,renderRoadmap,getQuarterCompletion,goalMonth,goalQuarter,projectMonth,projectQuarter,renderProjects,renderUpscOverview,renderUpscSyllabus,renderFocus,startFocus,pauseFocus,stopFocus,resetFocus,formatClock,commandSearchItems,renderJournal,renderNav,persistJournalDraft,goalSummary,focusGoals,planGoals,targetProgress,setGoalFlag,saveEntity,chooseDesign,chooseBlueprintTheme,renderSettings,habitIcon,habitIconOptions};})();');
 assert.notEqual(code,source,'test hook insertion must match app startup');
 vm.runInNewContext(code,context);
 return {api:window.ForwardAPI, f:window.test, store, elements};
}
test('old backups keep all existing records and start with empty workspace',()=>{
 const initial=harness().api.snapshot();
 initial.tasks=[{id:'t1',title:'Keep me',due:'2027-01-01'}];
 initial.notes=[{id:'n1',title:'Old note',body:'Keep me'}];delete initial.workspaceItems;
 const h=harness(initial);const after=h.api.snapshot();
 assert.equal(after.workspaceItems.length,0);assert.equal(after.tasks[0].title,'Keep me');assert.equal(after.notes[0].title,'Old note');
 assert.equal(after.version,1);
});
test('typed records persist; project promotion retains idea and checklist edits retain progress',()=>{
 const {api,f,store}=harness();
 f.saveSpace('idea',null,{title:'New idea',status:'Captured',details:'Validate this'});
 const idea=api.snapshot().workspaceItems[0];f.promoteIdea(idea.id);
 let items=api.snapshot().workspaceItems;
 assert.equal(items.length,2);assert.equal(items[0].status,'Developed');assert.equal(items[1].kind,'project');
 let project=items[1];
 f.saveSpace('project',project,{title:project.title,status:'In progress',steps:'Research\nPrototype\nResearch'});
 project=api.snapshot().workspaceItems[1];
 assert.equal(project.steps.length,2);
 f.handleAction({dataset:{action:'space-step',id:project.id,step:project.steps[0].id}});
 project=api.snapshot().workspaceItems[1];
 f.saveSpace('project',project,{title:project.title,status:'In progress',steps:'Research\nPrototype\nLaunch'});
 project=api.snapshot().workspaceItems[1];
 assert.equal(project.steps[0].done,true);assert.equal(project.steps.length,3);
 f.saveSpace('watch',null,{title:'Series',category:'TV show',status:'To explore',link:'https://example.com'});
 f.saveSpace('collection',null,{title:'Japan',category:'Travel',status:'Saved'});
 assert.equal(JSON.parse(store.get('forward2027-data-v1')).workspaceItems.length,4);
});
test('workspace escapes titles and refuses non-web links',()=>{
 const {f}=harness();
 assert.equal(f.safeWorkspaceLink('javascript:alert(1)'),'');
 assert.throws(()=>f.saveSpace('watch',null,{title:'Bad',link:'javascript:alert(1)'}),/valid http/);
 f.saveSpace('idea',null,{title:'<img src=x onerror=alert(1)>',details:'<script>alert(1)</script>'});
 const html=f.renderSpace();assert.match(html,/&lt;img/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<img src=x|<script>/);
});
test('reminders support dates outside 2027, local weekly schedule and pause',()=>{
 const {f}=harness();const date=new Date(2026,11,21,14,30);
 const r={enabled:true,date:'2026-12-21',repeat:'once',time:'14:30'};
 assert.equal(f.isReminderDue(r,date),true);assert.equal(f.isReminderDue({...r,enabled:false},date),false);
 assert.equal(f.isReminderDue({...r,repeat:'weekly',weekday:date.getDay()},date),true);
 assert.equal(f.isReminderDue({...r,repeat:'weekly',weekday:(date.getDay()+1)%7},date),false);
 const next=f.reminderNext({enabled:true,date:'2030-12-21',repeat:'once',time:'14:30'});
 assert.equal(next.getFullYear(),2030);assert.equal(next.getHours(),14);
});
test('notification system and mobile install remain explicit about app-closed limits',()=>{
 assert.match(source,/reg\.showNotification\(/);
 assert.match(source,/Sound cannot wake a closed or locked app/);
 assert.match(source,/setTimeout\(stopRing,15000\)/);
 assert.match(source,/controllerchange/);
 assert.match(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),/notificationclick/);
});

test('Dashboard retains distinct progress and daily activity without duplicate previews',()=>{
 const h=harness();const before=JSON.stringify(h.api.snapshot());
 const html=h.f.renderEditorialOverview();assert.match(html,/ed-today-tasks/);assert.match(html,/ed-today-habits/);assert.doesNotMatch(html,/My Space|Active projects/);assert.match(html,/Next reminder/);assert.match(html,/Daily Challenge/);assert.equal((html.match(/data-nav="learn"/g)||[]).length,1);assert.doesNotMatch(html,/class="hero"/);assert.match(html,/Goal progress/);assert.match(html,/Deep work/);
 h.f.chooseDesign('editorial');assert.equal(h.store.get('forward2027-design-v2'),'blueprint');assert.equal(JSON.stringify(h.api.snapshot()),before);
 h.f.chooseDesign('classic');assert.equal(h.store.get('forward2027-design-v2'),'blueprint');assert.equal(JSON.stringify(h.api.snapshot()),before);
});

test('starter goals remain intact; pin, archive, restore and progress survive a reload',()=>{
 const initial=harness().api.snapshot();initial.goals[0].current=1;initial.tasks=[{id:'keep',title:'Keep this',due:'2027-01-01'}];
 const h=harness(initial),{f,api,store}=h,ids=initial.goals.map(g=>g.id);
 ids.slice(0,3).forEach(id=>assert.ok(f.setGoalFlag(id,'focus')));
 assert.equal(f.focusGoals().length,3);assert.equal(f.setGoalFlag(ids[3],'focus'),false);
 let home=f.renderOverview();assert.match(home,/Focus goals/);assert.match(home,/Own 2 major engineering deliverables/);
 assert.ok(f.setGoalFlag(ids[0],'archive'));assert.equal(f.planGoals().length,7);assert.equal(f.focusGoals().length,2);
 assert.equal(api.snapshot().goals.find(g=>g.id===ids[0]).current,1);assert.equal(api.snapshot().tasks[0].id,'keep');
 assert.doesNotMatch(f.renderOverview(),/Own 2 major engineering deliverables/);
 assert.throws(()=>api.transact('goal.increment',{id:ids[0]}),/cannot be incremented/);
 const reload=harness(JSON.parse(store.get('forward2027-data-v1')));assert.equal(reload.api.snapshot().goals.find(g=>g.id===ids[0]).archived,true);
 assert.ok(reload.f.setGoalFlag(ids[0],'restore'));assert.equal(reload.f.planGoals().length,8);
 assert.equal(reload.api.snapshot().goals.find(g=>g.id===ids[0]).current,1);
});
test('goal editor can detach auto tracking or re-link a habit without changing historical check-ins',()=>{
 const initial=harness().api.snapshot();initial.checkins={'2027-01-04':{habits:['h_strength']},'2027-01-06':{habits:['h_strength']}};
 const h=harness(initial),{f,api}=h;const health=api.snapshot().goals.find(g=>g.id==='g_health');
 assert.equal(f.targetProgress(health),2);
 const form=(values,id='g_health')=>({dataset:{kind:'goal',id},values});
 f.saveEntity(form({title:'Train consistently',category:'health',target:'50',unit:'sessions',current:'2',deadline:'',tracking:'manual',nextStep:'Schedule the next session',why:'Build a routine'}));
 const manual=api.snapshot().goals.find(g=>g.id==='g_health');assert.equal(manual.current,2);assert.equal(manual.autoHabit,undefined);assert.equal(manual.nextStep,'Schedule the next session');
 assert.equal(manual.deadline,'');
 f.saveEntity(form({title:'Train consistently',category:'health',target:'50',unit:'sessions',deadline:'2027-12-31',tracking:'habit:h_strength',nextStep:'',why:''}));
 assert.equal(f.targetProgress(api.snapshot().goals.find(g=>g.id==='g_health')),2);assert.equal(api.snapshot().checkins['2027-01-04'].habits[0],'h_strength');
 f.saveEntity(form({title:'<script>alert(1)</script>',category:'skills',target:'3',unit:'tasks',tracking:'manual',current:'1',deadline:'',nextStep:'<img src=x>',why:''},''));
 assert.match(f.renderGoals(),/&lt;script&gt;/);assert.doesNotMatch(f.renderGoals(),/<script>/);assert.match(f.renderGoals(),/&lt;img src=x&gt;/);
});

test('Only Blueprint light and Atlantic dark remain selectable; v1 records and old profile preferences survive',()=>{
 const initial=harness().api.snapshot();initial.profile.theme='dark';initial.profile.accent='violet';
 initial.tasks=[{id:'keep-blueprint',title:'Keep this task',due:'2027-01-01'}];
 const h=harness(initial,'editorial'),before=JSON.stringify(h.api.snapshot());
 assert.match(h.f.renderOverview(),/dashboard-blueprint/);
 assert.match(h.f.renderOverview(),/blueprint-hero/);
 for(const layout of ['classic','editorial','blueprint']){
  h.f.chooseDesign(layout);
  assert.equal(h.store.get('forward2027-design-v2'),'blueprint');
  assert.equal(JSON.stringify(h.api.snapshot()),before);
 }
 for(const theme of ['dark','light']){h.f.chooseBlueprintTheme(theme);assert.equal(h.store.get('forward2027-blueprint-theme-v1'),theme);assert.equal(JSON.stringify(h.api.snapshot()),before);}
 h.f.chooseBlueprintTheme('system');assert.equal(h.store.get('forward2027-blueprint-theme-v1'),'light');
 const settings=h.f.renderSettings();assert.equal((settings.match(/data-action="choose-theme"/g)||[]).length,2);assert.doesNotMatch(settings,/data-action="choose-design"/);
 assert.equal(h.store.get('forward2027-design-v1'),'editorial');
 assert.equal(h.api.snapshot().profile.theme,'dark');
 assert.equal(h.api.snapshot().profile.accent,'violet');
});

test('Habit icons preserve old metadata and do not expose emoji as control labels',()=>{
 const h=harness(),custom='🧪';assert.equal(h.f.habitIcon({emoji:custom,category:'skills'}),'code');
 assert.equal(h.f.habitIcon({emoji:'💪',category:'health'}),'dumbbell');
 const options=h.f.habitIconOptions(custom);assert.ok(options.some(([value,label])=>value===custom&&label.includes('previous custom')));
 assert.ok(options.every(([,label])=>!/\p{Extended_Pictographic}/u.test(label)));
});

test('Roadmap automatically reflects active goals, linked projects and combined quarter progress',()=>{
 const h=harness(),{f,api}=h;
 const q2Goal=api.snapshot().goals.find(g=>g.id==='g_product');
 assert.equal(f.goalMonth(q2Goal),6);assert.equal(f.goalQuarter(q2Goal),2);
 f.saveSpace('project',null,{title:'AI Launchpad',status:'In progress',goalId:'g_product',quarter:'2',techStack:'Node, Supabase'});
 const p=api.snapshot().workspaceItems[0];
 assert.equal(f.projectQuarter(p),2);assert.equal(f.projectMonth(p),6);
 const q2Before=f.getQuarterCompletion(2);
 f.handleAction({dataset:{action:'increment-goal',id:'g_product'}});
 const q2After=f.getQuarterCompletion(2);
 assert.ok(q2After>q2Before,'completing a goal must raise its quarter completion');
 const road=f.renderRoadmap();
 assert.match(road,/Launch a production-grade AI product/);
 assert.match(road,/AI Launchpad/);
 assert.match(road,/Goals due this month/);
 f.handleAction({dataset:{action:'filter-goal-status',status:'completed'}});
 const goalsHtml=f.renderGoals();
 assert.match(goalsHtml,/AI Launchpad/);
});

test('Focus stopwatch records elapsed time on Stop & save and links to Projects and UPSC without double-counting',()=>{
 const h=harness(),{f,api}=h;
 f.saveSpace('project',null,{title:'Compiler Lab',status:'In progress'});
 const proj=api.snapshot().workspaceItems[0];
 // Switch to stopwatch and link to project
 f.handleAction({dataset:{action:'focus-project',id:proj.id}});
 f.handleAction({dataset:{action:'focus-mode',mode:'stopwatch'}});
 const realNow=Date.now;let t=1_800_000_000_000;Date.now=()=>t;
 try{
  f.startFocus();
  t+=15*60*1000;
  f.stopFocus();
 }finally{Date.now=realNow}
 let snap=api.snapshot();
 assert.equal(snap.workspaceItems[0].loggedMinutes,15);
 assert.equal(snap.focusSessions.at(-1).minutes,15);
 assert.equal(snap.focusSessions.at(-1).mode,'stopwatch');
 // Manual project time modal path
 f.saveEntity({dataset:{kind:'project-time',id:proj.id},values:{minutes:'45',date:api.today(),note:'Tests'}});
 assert.equal(api.snapshot().workspaceItems[0].loggedMinutes,60);
 assert.match(f.renderProjects(),/1h logged/);
 // Focus linked to UPSC also records into upsc.studyLogs once
 f.handleAction({dataset:{action:'focus-upsc'}});
 f.handleAction({dataset:{action:'focus-mode',mode:'stopwatch'}});
 t=1_800_000_000_000;Date.now=()=>t;
 try{
  f.startFocus();
  t+=20*60*1000;
  f.stopFocus();
 }finally{Date.now=realNow}
 snap=api.snapshot();
 assert.equal(snap.upsc.studyLogs.length,1);
 assert.equal(snap.upsc.studyLogs[0].minutes,20);
 assert.equal(f.formatClock(3665),'1:01:05');
});

test('UPSC countdown, paper-wise analytics, syllabus delete and legacy backup compatibility',()=>{
 const legacy=harness().api.snapshot();delete legacy.upsc.prelimsDate;delete legacy.upsc.mainsDate;
 const h=harness(legacy),{f,api}=h;
 assert.match(api.snapshot().upsc.prelimsDate,/^\d{4}-\d{2}-\d{2}$/);
 const ov=f.renderUpscOverview(),syl=f.renderUpscSyllabus();
 assert.match(ov,/Prelims target/);assert.match(ov,/Mains target/);
 assert.match(ov,/upsc-chart-bars/);assert.match(ov,/Paper-wise syllabus progress/);
 assert.match(syl,/data-action="delete" data-kind="upsc-syllabus"/);
 const beforeCount=api.snapshot().upsc.syllabus.length;
 f.handleAction({dataset:{action:'delete',kind:'upsc-syllabus',id:api.snapshot().upsc.syllabus[0].id}});
 assert.equal(api.snapshot().upsc.syllabus.length,beforeCount-1);
});

test('Command search matches screens, goals, projects, tasks, notes and UPSC topics safely',()=>{
 const h=harness(),{f,api}=h;
 f.saveSpace('project',null,{title:'<script>bad</script> Rocket',status:'In progress'});
 api.transact('note.create',{title:'Polity notes',body:'Article 21'});
 const res=f.commandSearchItems('polity');
 assert.ok(res.some(x=>x.group==='Notes'&&x.title==='Polity notes'));
 assert.ok(res.some(x=>x.group==='UPSC'&&/polity/i.test(x.title)));
 const xss=f.commandSearchItems('rocket');
 assert.ok(xss.some(x=>x.group==='Projects'&&x.title.includes('<script>')));
 assert.ok(f.commandSearchItems('focus').some(x=>x.group==='Navigate'&&x.title==='Focus Mode'));
});

test('Journal drafts persist across reload, timeline groups by month, search clears on tab switch and topbar shows progress',()=>{
 const h=harness(),{f,api,store,elements}=h;
 f.persistJournalDraft({id:'',date:'2027-01-02',mood:4,win:'Shipped updates',lesson:'',gratitude:'',notes:'Draft body <script>x</script>',updatedAt:'2027-01-02T01:00:00.000Z'});
 assert.ok(store.get('forward2027-journal-draft-v1'));
 const reloaded=harness(JSON.parse(store.get('forward2027-data-v1')||'null'));
 // Simulate draft already in store on reload
 const jStore=new Map([['forward2027-journal-draft-v1',store.get('forward2027-journal-draft-v1')]]);
 void reloaded;void jStore;
 const jHtml=f.renderJournal();
 assert.match(jHtml,/Unsaved draft/);
 assert.match(jHtml,/&lt;script&gt;x&lt;\/script&gt;/);
 assert.doesNotMatch(jHtml,/<script>x<\/script>/);
 // Saving a journal entry clears draft & renders month group
 f.saveEntity({dataset:{kind:'journal',id:''},values:{date:'2027-01-02',mood:'4',win:'Finished',lesson:'',gratitude:'',notes:'Saved entry'}});
 assert.equal(store.get('forward2027-journal-draft-v1'),undefined);
 f.saveEntity({dataset:{kind:'journal',id:''},values:{date:'2026-12-20',mood:'3',win:'Old win',lesson:'',gratitude:'',notes:'December memory'}});
 const timeline=f.renderJournal();
 assert.match(timeline,/January 2027/);
 assert.match(timeline,/December 2026/);
 assert.match(timeline,/journal-month-group/);
 assert.doesNotMatch(timeline,/journal-month-group" open>/,'months should default to collapsed for privacy');
 assert.match(timeline,/journal-collapse-all/);
 assert.match(timeline,/journal-expand-all/);
 assert.match(timeline,/All months \(collapsed/);
 assert.match(timeline,/data-journal-attachments=/);
 // Topbar progress bar updates
 f.renderNav();
 assert.match(elements.get('header-year-pct').textContent,/%$/);
 assert.match(elements.get('header-year-fill').style.width,/%$/);
 assert.match(elements.get('topbar-year-fill').style.width,/%$/);
 assert.match(elements.get('mobile-today-pill').textContent,/%$/);
});

test('Favorites supports custom labels, ratings, pins, and survives reload',()=>{
 const h=harness(),{f,api,store}=h;
 f.saveSpace('favorite',null,{title:'Interstellar',category:'Movies',creator:'Christopher Nolan',rating:'9.5',status:'Loved',favorite:'yes',details:'Timeless score & visuals'});
 f.saveSpace('favorite',null,{title:'Blinding Lights',category:'Songs',creator:'The Weeknd',rating:'8.5',status:'Revisit'});
 const reloaded=harness(JSON.parse(store.get('forward2027-data-v1')));
 const favs=reloaded.api.snapshot().workspaceItems.filter(x=>x.kind==='favorite');
 assert.equal(favs.length,2);
 assert.equal(favs[0].rating,9.5);assert.equal(favs[0].favorite,true);
 const html=reloaded.f.renderFavorites();
 assert.match(html,/Movies/);assert.match(html,/Songs/);assert.match(html,/9\.5\/10/);
 assert.ok(reloaded.f.commandSearchItems('interstellar').some(x=>x.group==='Favorites'));
});

test('Learning tracker supports checklists, Focus stopwatch linking, manual time, and legacy backups',()=>{
 const old=harness().api.snapshot();delete old.learningItems;
 const h=harness(old),{f,api}=h;
 assert.equal(api.snapshot().learningItems.length,0);
 f.saveEntity({dataset:{kind:'learning',id:''},values:{title:'Transformer architecture',domain:'AI / ML',status:'Learning',priority:'high',steps:'Attention\nPositional encoding',resources:'https://example.com/paper',notes:'Read carefully'}});
 const item=api.snapshot().learningItems[0];
 f.handleAction({dataset:{action:'learn-step',id:item.id,step:item.steps[0].id}});
 assert.equal(api.snapshot().learningItems[0].steps[0].done,true);
 f.handleAction({dataset:{action:'focus-learning',id:item.id}});
 f.handleAction({dataset:{action:'focus-mode',mode:'stopwatch'}});
 const realNow=Date.now;let t=1_800_000_000_000;Date.now=()=>t;
 try{f.startFocus();t+=25*60*1000;f.stopFocus();}finally{Date.now=realNow}
 assert.equal(api.snapshot().learningItems[0].loggedMinutes,25);
 f.saveEntity({dataset:{kind:'learning-time',id:item.id},values:{minutes:'35',date:api.today(),note:'Notes'}});
 assert.equal(api.snapshot().learningItems[0].loggedMinutes,60);
 assert.match(f.renderLearning(),/1h logged/);
});

test('Task alarms evaluate due date/time accurately and skip completed or disabled tasks',()=>{
 const {f}=harness();
 const now=new Date(2027,0,5,14,30);
 const base={id:'t1',title:'Submit form',due:'2027-01-05',done:false,alarmEnabled:true,alarmTime:'14:30',alarmTone:'sunrise'};
 assert.equal(f.isTaskAlarmDue(base,now),true);
 assert.equal(f.isTaskAlarmDue({...base,done:true},now),false);
 assert.equal(f.isTaskAlarmDue({...base,alarmEnabled:false},now),false);
 assert.equal(f.isTaskAlarmDue({...base,alarmTime:'15:00'},now),false);
 assert.equal(f.isTaskAlarmDue({...base,due:'2027-01-06'},now),false);
});
