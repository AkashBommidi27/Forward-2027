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
 const context={document,window,FormData:class{constructor(form){this.values=form.values}entries(){return Object.entries(this.values)}},location:{hash:'',protocol:'http:'},navigator:{},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},Date,Intl,URL,structuredClone,crypto:globalThis.crypto,CustomEvent:class{},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},confirm:()=>true,console};
 // Execute the real application functions while leaving browser-only startup to device smoke tests.
 const code=source.replace(/switchTheme\(data\.profile\.theme\);render\(\);setInterval\(focusTick,1000\);setInterval\(checkReminders,1000\*15\);checkReminders\(\);\s*\}\)\(\);\s*$/, 'window.test={initialData,normalizeData,saveSpace,promoteIdea,renderSpace,handleAction,isReminderDue,reminderNext,safeWorkspaceLink,renderEditorialOverview,renderOverview,renderGoals,goalSummary,focusGoals,planGoals,targetProgress,setGoalFlag,saveEntity,chooseDesign,chooseBlueprintTheme,renderSettings,habitIcon,habitIconOptions};})();');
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
