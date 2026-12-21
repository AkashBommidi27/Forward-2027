/* FORWARD Editorial — information architecture and compact views.
   The core renderers still own records, forms, and all mutations.
   This presentation-only layer moves existing controls; it never writes app data. */
(()=>{
'use strict';
const selections=new Map(),pages=new Map(),expanded=new Set();
let current=null;
const element=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
const one=(root,query)=>root?.querySelector(query);
const all=(root,query)=>Array.from(root?.querySelectorAll(query)||[]);
const remove=(root,query)=>all(root,query).forEach(n=>n.remove());
const buttons=(root,label)=>{const nav=element('nav','ed-tabs');nav.setAttribute('aria-label',label);return nav};
const button=(label,cls)=>{const b=element('button',cls,label);b.type='button';return b};
const heading=(main)=>one(main,'.ed-heading,.page-heading');
function simplifyHeading(main){
 const h=heading(main);if(!h)return;
 remove(h,'.page-kicker,p:not(.ed-date)');
 h.classList.add('ed-page-title');
}
function select(page,key){
 selections.set(page,key);
 if(current?.page!==page)return;
 const {nav,panes,action,actionKeys}=current;
 if(!panes.some(p=>p.dataset.edKey===key))return;
 for(const pane of panes)pane.hidden=pane.dataset.edKey!==key;
 for(const b of nav.children){const active=b.dataset.edTab===key;b.setAttribute('aria-pressed',String(active));b.classList.toggle('active',active)}
 if(action&&actionKeys)action.hidden=!actionKeys.includes(key);
}
function partition(page,main,sections,opts={}){
 const h=heading(main),nav=buttons(main,opts.label||'View'),panes=[];
 for(const [key,label,nodes] of sections){
  const b=button(label,'ed-tab');b.dataset.edTab=key;b.setAttribute('aria-controls','ed-pane-'+key);nav.append(b);
  const pane=element('div','ed-pane');pane.id='ed-pane-'+key;pane.dataset.edKey=key;
  for(const node of nodes.filter(Boolean))pane.append(node);
  panes.push(pane);
  b.addEventListener('click',()=>select(page,key));
 }
 main.replaceChildren(...[h,nav,...panes].filter(Boolean));
 const action=h?.querySelector('button');
 current={page,nav,panes,action,actionKeys:opts.actionKeys};
 select(page,sections.some(([k])=>k===selections.get(page))?selections.get(page):sections[0][0]);
 return Object.fromEntries(panes.map(p=>[p.dataset.edKey,p]));
}
function paginate(container,selector,key,perPage=6){
 if(!container)return;
 const rows=all(container,selector);
 if(rows.length<=perPage)return;
 const control=element('div','ed-pagination'),prev=button('Previous','ed-page-btn'),next=button('Next','ed-page-btn'),status=element('span','ed-page-status');
 status.setAttribute('aria-live','polite');control.append(prev,status,next);container.append(control);
 const total=Math.ceil(rows.length/perPage);
 let index=Math.min(pages.get(key)||0,total-1);
 const draw=()=>{pages.set(key,index);rows.forEach((r,i)=>{r.hidden=i<index*perPage||i>=(index+1)*perPage});status.textContent=(index+1)+' / '+total;prev.disabled=index===0;next.disabled=index>=total-1};
 prev.addEventListener('click',()=>{index=Math.max(0,index-1);draw()});next.addEventListener('click',()=>{index=Math.min(total-1,index+1);draw()});draw();
}
function stripPanelHead(panel){remove(panel,'.panel-head')}
function wrapContent(parent,children){
 const wrap=element('div','ed-list');const first=children[0];if(!first)return wrap;
 parent.insertBefore(wrap,first);for(const n of children)wrap.append(n);return wrap;
}
function details(host,nodes,label){
 if(!nodes.length)return;
 const el=element('details','ed-details'),summary=element('summary','',label);el.append(summary);const key=host.closest('.space-card')?.querySelector('[data-action="modal"]')?.dataset.id;if(key){el.open=expanded.has(key);el.addEventListener('toggle',()=>{if(el.open)expanded.add(key);else expanded.delete(key)})}
 host.insertBefore(el,nodes[0]);el.append(...nodes);
}
function spaceTabs(page,main){
 const classicTabs=one(main,'.space-shortcuts'),allButton=one(main,'.space-toolbar .chip'),toolbar=one(main,'.space-toolbar'),selected=page==='notes'?'notes':allButton?.getAttribute('aria-pressed')==='true'?'all':classicTabs?.querySelector('[aria-pressed="true"]')?.dataset.filter||'all';
 const bar=buttons(main,'My Space categories');
 const entries=[['all','All',''],['idea','Ideas','gold'],['project','Projects','violet'],['watch','Watchlist','cyan'],['collection','Collections','rose'],['notes','Notes','mint']];
 for(const [key,label,tone] of entries){
  const b=button(label,'ed-tab'+(tone?' tone-'+tone:''));b.setAttribute('aria-pressed',String(key===selected));if(key===selected)b.classList.add('active');
  if(key==='notes')b.dataset.nav='notes';else{b.dataset.action=page==='notes'?'open-space-filter':'space-filter';b.dataset.filter=key}
  bar.append(b);
 }
 const h=heading(main);if(h){one(h,'h1').textContent='My Space';h.insertAdjacentElement('afterend',bar)}
 classicTabs?.remove();allButton?.remove();remove(toolbar,'[data-nav="notes"]');remove(main,'.space-hint,.space-empty button,.note-empty button,.note-empty p,.note-kicker');
 if(page==='notes'){
  const empty=one(main,'.note-empty strong');if(empty&&empty.textContent.includes('great idea'))empty.textContent='No notes yet.';
  const grid=one(main,'.notes-grid');paginate(grid,':scope > .note-card','notes');return;
 }
 const empty=one(main,'.space-empty');if(empty){remove(empty,'p');const label=one(empty,'strong');if(label)label.textContent=label.textContent.includes('matching')?'No matching items.':'Nothing saved yet.';}
 const grid=one(main,'.space-grid');
 for(const card of all(grid,':scope > .space-card')){
  const privateBlock=one(card,'.space-private');
  const tag=one(card,'.space-tag');
  if(selected!=='all')tag?.remove();
  remove(card,'.space-card-top:empty');
  // Checklist, full description, links and next steps stay available on demand.
  const more=all(privateBlock,':scope > .space-description,:scope > .space-next,:scope > .space-link,:scope > .space-checklist');
  if(more.length){const stepCount=one(privateBlock,'.space-check-head span')?.textContent;details(privateBlock,more,stepCount?'Details · '+stepCount+' steps':'Details')}
 }
 paginate(grid,':scope > .space-card','space:'+selected,5);
}
function layout(page,main){
 if(document.body.dataset.design!=='editorial')return;
 current=null;main.dataset.edPage=page;simplifyHeading(main);
 const q=s=>one(main,s),a=s=>all(main,s),grid=a(':scope > .section-grid'),topPanels=a(':scope > .panel');
 if(page==='overview'){
  const tasks=q('.ed-today-tasks'),habits=q('.ed-today-habits');
  if(tasks&&habits){const panes=partition(page,main,[['tasks',tasks.dataset.title,[tasks]],['habits',habits.dataset.title,[habits]]],{actionKeys:['tasks']});paginate(tasks,'.task-item','today:tasks');paginate(one(panes.habits,'.habit-list'),'.habit-row','today:habits');}
 }else if(page==='planner'&&grid[0]&&topPanels[0]){
  const [calendar,day]=Array.from(grid[0].children),inbox=topPanels[0];
  // Calendar owns dates, the daily check-in owns habit completion.
  const divider=one(day,':scope > .divider');if(divider){for(const child of Array.from(day.children)){if(child===divider)break;if(!child.classList.contains('panel-head'))child.remove()}divider.remove()}remove(day,'.panel-title[style]');
  const daySub=one(day,'.panel-sub');daySub?.remove();
  remove(inbox,'.panel-head .panel-title,.panel-head .panel-sub');
  const panes=partition(page,main,[['tasks','Tasks',[inbox]],['calendar','Calendar',[calendar,day]]],{actionKeys:['tasks']});
  paginate(inbox,':scope > .task-item','planner:tasks');paginate(day,':scope > .task-item','planner:day',5);
 }else if(page==='habits'&&grid[0]&&topPanels[0]){
  const [checkin,heat]=Array.from(grid[0].children),manage=topPanels[0];
  remove(heat,'.notice,.divider');stripPanelHead(manage);
  partition(page,main,[['routines','Routines',[manage]],['history','History',[checkin,heat]]],{actionKeys:['routines']});
  paginate(one(manage,'.content-grid-3'),':scope > .habit-card','habits:manage');paginate(one(checkin,'.habit-list'),'.habit-row','habits:history');
 }else if(page==='space'||page==='notes'){
  spaceTabs(page,main);
 }else if(page==='roadmap'&&topPanels[0]){
  const months=all(topPanels[0],'.road-month');
  if(months.length===12){
   const labels=['Jan–Mar','Apr–Jun','Jul–Sep','Oct–Dec'];
   partition(page,main,labels.map((label,i)=>{const section=element('section','ed-road-list');section.append(...months.slice(i*3,i*3+3));return ['q'+i,label,[section]]}));
  }
 }else if(page==='goals'){
  q('.stats-grid')?.remove();const list=q('.content-grid-3');
  paginate(list,':scope > .goal-card','goals',5);
 }else if(page==='journal'&&grid[0]){
  const [entries,reviews]=Array.from(grid[0].children);
  remove(reviews,'.quote-card,.panel-sub');remove(entries,'.toolbar > .muted');for(const entry of all(entries,'.journal-entry')){const content=all(entry,':scope > .label,:scope > p');if(content.length)details(entry,content,'Read entry')}
  partition(page,main,[['entries','Entries',[entries]],['reviews','Weekly reviews',[reviews]]],{actionKeys:['entries']});
  paginate(entries,':scope > .journal-entry','journal:entries',5);paginate(one(reviews,'.panel'),':scope > .goal-row','journal:reviews',6);
 }else if(page==='wellness'&&grid[0]){
  const [checkin,history]=Array.from(grid[0].children);heading(main)?.querySelector('button')?.remove();
  const notice=q(':scope > .notice');partition(page,main,[['checkin','Check-in',[checkin,notice]],['history','History',[history]]]);
 }else if(page==='money'&&grid[0]&&topPanels[0]){
  const [spending,savings]=Array.from(grid[0].children),transactions=topPanels[0],metrics=q('.stats-grid');
  const stats=all(metrics,'.stat-card'),spendingStats=element('div','ed-mini-stats'),savingStats=element('div','ed-mini-stats');
  if(stats.length>=4){spendingStats.append(stats[0],stats[1],stats[3]);savingStats.append(stats[2])}
  partition(page,main,[['transactions','Transactions',[transactions]],['spending','Spending',[spendingStats,spending]],['saving','Savings',[savingStats,savings]]],{actionKeys:['transactions']});
  paginate(transactions,':scope > .task-item','money:transactions',6);
 }else if(page==='insights'&&grid.length===2){
  const [consistency,goals]=Array.from(grid[0].children),[focus,journal]=Array.from(grid[1].children),stats=q('.stats-grid'),notice=q(':scope > .notice');
  remove(focus,'[data-nav]');remove(journal,'[data-nav]');
  partition(page,main,[['trends','Trends',[stats,consistency,notice]],['goals','Goals',[goals]],['activity','Activity',[focus,journal]]]);
 }else if(page==='reminders'&&grid[0]){
  const [schedule,delivery]=Array.from(grid[0].children),notice=q(':scope > .notice');
  // The schedule is the only place that lists reminders.
  const title=Array.from(delivery.querySelectorAll('strong')).find(n=>n.textContent==='What comes next?');
  if(title){const before=title.previousElementSibling,after=title.nextElementSibling;if(before?.classList.contains('divider'))before.remove();after?.remove();title.remove()}
  partition(page,main,[['schedule','Schedule',[schedule]],['delivery','Notifications',[notice,delivery]]],{actionKeys:['schedule']});
  paginate(schedule,':scope > .reminder-row','reminders',6);
 }else if(page==='settings'&&grid[0]){
  const [profile,backup]=Array.from(grid[0].children),design=q('.design-selector'),cloud=q('#cloud-account'),prefs=q('#companion-preferences'),install=topPanels.find(p=>one(p,'#install-app'));
  remove(design,'.design-preview');const accountSlot=element('div','ed-setting-slot');accountSlot.id='ed-settings-account';if(cloud)accountSlot.append(cloud);
  const appearanceSlot=element('div','ed-setting-slot');appearanceSlot.id='ed-settings-appearance';if(prefs)appearanceSlot.append(prefs);const paletteLabel=one(prefs,'label[for="accent-palette"]');if(paletteLabel)paletteLabel.textContent='Classic accent color';
  // Reminder export belongs to the Reminders screen; keep backups and restore here.
  one(backup,'[data-action="export-ics"]')?.closest('.settings-row')?.remove();
  partition(page,main,[['appearance','Appearance',[design,appearanceSlot]],['account','Account',[accountSlot]],['profile','Profile',[profile]],['data','Data & app',[backup,install]]]);
 }else if(page==='focus'&&grid[0]){
  const [timer,history]=Array.from(grid[0].children);remove(timer,'.page-kicker');
  const panelHead=one(history,'.panel-head');panelHead?.remove();const intro=one(history,':scope > p');intro?.remove();const divider=one(history,':scope > .divider');divider?.remove();
  heading(main)?.querySelector('button')?.remove();
  partition(page,main,[['timer','Timer',[timer]],['history','Sessions',[history]]]);
 }
}
document.addEventListener('click',e=>{
 if(document.body.dataset.design!=='editorial')return;
 const btn=e.target.closest('[data-action]');
 if(btn&&['filter-area','filter-task','space-filter','open-space-filter','change-day','cal-prev','cal-next','cal-today'].includes(btn.dataset.action))pages.clear();
},true);
document.addEventListener('input',e=>{if(document.body.dataset.design==='editorial'&&['notes-search','space-search','journal-search'].includes(e.target.id))pages.clear()},true);
window.ForwardEditorial={layout,select};
})();
