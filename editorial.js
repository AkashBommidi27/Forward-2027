/* Streamlined presentation: keep original views and controls; remove duplicate previews. */
(()=>{
'use strict';
function layout(page,main){
 main.dataset.edPage=page;
 const q=s=>main.querySelector(s),all=s=>[...main.querySelectorAll(s)];
 const remove=s=>all(s).forEach(n=>n.remove());
 if(page==='space')remove('.space-hint,.space-empty button');
 if(page==='notes')remove('.note-empty button');
 if(page==='planner'){
  const day=q('.section-grid > .panel:nth-child(2)');
  if(day){day.querySelector('.habit-list, .empty')?.remove();day.querySelector('.divider')?.remove();const sub=day.querySelector('.panel-sub');if(sub)sub.textContent='Tasks for your selected day';}
 }
 if(page==='habits')q('.stats-grid .stat-card:first-child')?.remove();
 if(page==='goals')q('.stats-grid .stat-card:last-child')?.remove();
 if(page==='wellness')all('.stats-grid .stat-card').slice(0,3).forEach(n=>n.remove());
 if(page==='journal')remove('.quote-card');
 if(page==='settings')q('[data-action="export-ics"]')?.closest('.settings-row')?.remove();
 if(page==='reminders'){
  const title=all('strong').find(n=>n.textContent==='What comes next?');
  if(title){if(title.previousElementSibling?.classList.contains('divider'))title.previousElementSibling.remove();title.nextElementSibling?.remove();title.remove();}
 }
}
window.ForwardEditorial={layout};
})();
