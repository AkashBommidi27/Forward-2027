/* FORWARD Companion — offline note workspace and consent-first command assistant.
   No cloud calls, no AI-provider keys, no third-party analytics. */
(()=>{
'use strict';
const api=window.ForwardAPI;
if(!api)return;
const $=s=>document.querySelector(s);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state=()=>api.snapshot();
let noteQuery='',editingId=null,chatOpen=false,localOnly=false,busy=false,chatEpoch=0;
const greeting=()=>({role:'assistant',text:'Ask FORWARD about your day or your saved records. Cloud AI requires an account and permission; Local mode works offline with supported commands.'});
const chat=[greeting()];
const palettes=[['sage','Sage','🌱'],['ocean','Ocean','🌊'],['violet','Violet','💜'],['sunset','Sunset','🌅'],['berry','Berry','🌺'],['amber','Amber','☀️']];
function notes(){return [...(state().notes||[])].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||String(b.updatedAt).localeCompare(String(a.updatedAt)));}
function renderNotes(){const all=notes(),items=all.filter(n=>(n.title+' '+n.body+' '+n.tags).toLowerCase().includes(noteQuery.toLowerCase()));const hidden=state().profile.privacyMode;
  return `<div class="page-heading"><div><span class="page-kicker">KNOWLEDGE & IDEAS</span><h1>Your notes</h1><p>Collect ideas, research, meeting notes and anything worth remembering. Separate from your journal.</p></div><button class="btn btn-primary" data-companion="new-note">＋ New note</button></div>
  <div class="note-toolbar"><div class="note-search-wrap"><label class="visually-hidden" for="notes-search">Search notes</label><input id="notes-search" class="input" placeholder="Search titles, text and tags..." type="search" value="${escape(noteQuery)}" autocomplete="off"></div><span class="muted small">${items.length} of ${all.length} notes</span></div>
  ${hidden?'<div class="privacy-callout">🔒 Privacy curtain is on. Notes are hidden until you turn it off in Settings.</div>':''}
  <div class="notes-grid">${items.map(n=>`<article class="note-card" data-note-id="${escape(n.id)}"><div class="note-card-head"><span class="note-kicker">${n.pinned?'✦ PINNED':'PERSONAL NOTE'}</span><button class="icon-tiny" type="button" data-companion="pin-note" data-id="${escape(n.id)}" title="${n.pinned?'Unpin':'Pin'} note" aria-label="${n.pinned?'Unpin':'Pin'} ${escape(n.title)}">${n.pinned?'★':'☆'}</button></div><h3>${escape(n.title)}</h3><p class="note-excerpt ${hidden?'private-blur':''}">${escape(n.body||'No content yet').slice(0,500)}</p><div class="note-tags">${String(n.tags||'').split(',').map(t=>t.trim()).filter(Boolean).slice(0,6).map(t=>`<span class="note-tag">#${escape(t)}</span>`).join('')}</div><div class="note-card-footer"><time>${escape((n.updatedAt||n.createdAt||'').slice(0,10))}</time><div><button class="btn btn-outline btn-small" data-companion="edit-note" data-id="${escape(n.id)}">Edit</button><button class="icon-tiny" title="Delete note" aria-label="Delete ${escape(n.title)}" data-companion="delete-note" data-id="${escape(n.id)}">✕</button></div></div></article>`).join('')||`<div class="note-empty"><span>📝</span><strong>${noteQuery?'No matching notes':'Every great idea starts somewhere.'}</strong><p>${noteQuery?'Try another search term.':'Write down thoughts, code snippets, learnings and project ideas.'}</p><button class="btn btn-primary" data-companion="new-note">Write a note</button></div>`}</div>`;
}
function openNoteEditor(id){const n=id?notes().find(x=>x.id===id):null;editingId=n?.id||null;const modal=$('#companion-modal');const form=$('#note-editor');form.reset();form.elements.title.value=n?.title||'';form.elements.body.value=n?.body||'';form.elements.tags.value=n?.tags||'';$('#note-editor-title').textContent=n?'Edit note':'Create a note';modal.hidden=false;document.body.classList.add('companion-modal-open');form.elements.title.focus();}
function closeNoteEditor(){const m=$('#companion-modal');if(m)m.hidden=true;document.body.classList.remove('companion-modal-open');editingId=null;}
function addMessage(role,text,proposal){chat.push({role,text,proposal:proposal||null});if(chat.length>50)chat.splice(1,chat.length-50);drawChat();}
function drawChat(){
 const target=$('#companion-messages');if(!target)return;target.replaceChildren();
 chat.forEach((m,index)=>{
  const div=document.createElement('div');div.className='chat-bubble '+m.role;
  const text=document.createElement('div');text.textContent=m.text;div.append(text);
  if(m.proposal){
   const box=document.createElement('div');box.className='agent-proposal';
   const summary=document.createElement('p');summary.textContent='Suggested app action: '+m.proposal.action+' — '+JSON.stringify(m.proposal.payload).slice(0,270);box.append(summary);
   if(!m.decision){const approve=document.createElement('button');approve.className='btn btn-primary btn-small';approve.type='button';approve.textContent='Approve action';approve.dataset.agentDecision='approve';approve.dataset.messageIndex=String(index);
    const reject=document.createElement('button');reject.className='btn btn-outline btn-small';reject.type='button';reject.textContent='Dismiss';reject.dataset.agentDecision='dismiss';reject.dataset.messageIndex=String(index);box.append(approve,reject);
   }else{const stat=document.createElement('small');stat.textContent=m.decision;box.append(stat);}
   div.append(box);
  }
  target.append(div);
 });target.scrollTop=target.scrollHeight;
}
function cloudAvailable(){const cloud=window.ForwardCloud;return !!(cloud?.signedIn?.()&&cloud?.enabled?.()&&state().profile.allowAi)}
function updateAssistantMode(){
 const cloud=window.ForwardCloud,available=cloudAvailable(),local=localOnly||!available;
 const mode=$('#assistant-mode'),hint=$('#assistant-status'),localButton=$('#assistant-local'),cloudButton=$('#assistant-cloud'),send=$('#companion-chat-form button[type=submit]');
 if(mode)mode.textContent=local?'LOCAL MODE':'CLOUD AI';
 if(hint)hint.textContent=localOnly?'Local commands only; no model requests.':!cloud?.signedIn?.()?'Sign in and enable AI to ask conversational questions.':!state().profile.allowAi?'AI permission is off. Enable it in Settings.':!available?'Cloud is unavailable. Local commands are ready.':'Free-model AI · may be rate-limited. Actions require approval.';
 if(localButton){localButton.setAttribute('aria-pressed',String(local));localButton.disabled=busy;}
 if(cloudButton){cloudButton.setAttribute('aria-pressed',String(!local));cloudButton.disabled=busy||!available;}
 if(send)send.disabled=busy;
}
function setAssistantMode(local){localOnly=local;updateAssistantMode();$('#companion-prompt')?.focus()}
function resetConversation(){window.ForwardMedia?.stopSpeech();chatEpoch++;busy=false;localOnly=false;chat.splice(0,chat.length,greeting());drawChat();updateAssistantMode()}
async function respondToPrompt(q){
 q=String(q||'').trim();if(!q||busy)return;
 const epoch=chatEpoch,account=api.activeAccount?.()||null;
 addMessage('user',q);const cloud=window.ForwardCloud;
 if(localOnly||!cloudAvailable()||q.startsWith('/local ')){
   try{addMessage('assistant',execute(q.startsWith('/local ')?q.slice(7):q))}catch(err){addMessage('assistant','Local command could not run: '+String(err.message||err))}
   return;
 }
 busy=true;updateAssistantMode();
 addMessage('assistant','Waiting for a free-model reply…');
 const waiting=chat.at(-1);
 try{const result=await cloud.askAgent(q);if(epoch!==chatEpoch||(api.activeAccount?.()||null)!==account)return;waiting.text=result.answer;waiting.proposal=result.proposal;waiting.account=account;}
 catch(err){if(epoch!==chatEpoch)return;waiting.text='Cloud AI is unavailable. '+String(err.message||err)+'\nSwitch to Local for supported commands, or retry when the provider is available.';}
 finally {if(epoch===chatEpoch){busy=false;drawChat();updateAssistantMode()}}
}
function decideAgentAction(index,choice){
 const msg=chat[index];if(!msg?.proposal||msg.decision)return;
 if(choice==='dismiss'){msg.decision='Dismissed — no changes made.';drawChat();return;}
 if(!window.ForwardCloud?.signedIn?.()||!state().profile.allowAi||msg.account!==(api.activeAccount?.()||null)){msg.decision='Account or permission changed. Request a new proposal.';drawChat();return;}
 try{const {action,payload}=msg.proposal;const result=api.transact(action,payload);api.recordAgentAction?.(action,'approved');msg.decision='Applied: '+result;}
 catch(e){msg.decision='Could not apply: '+String(e.message||e);}
 drawChat();
}
function openChat(){chatOpen=true;$('#companion-panel').hidden=false;$('#companion-backdrop').hidden=false;$('#open-agent')?.setAttribute('aria-expanded','true');drawChat();updateAssistantMode();$('#companion-prompt').focus();}
function closeChat(){window.ForwardMedia?.stopSpeech();chatOpen=false;$('#companion-panel').hidden=true;$('#companion-backdrop').hidden=true;$('#open-agent')?.setAttribute('aria-expanded','false');}
function dateOffset(n){const d=new Date();d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function findMatch(items,query,field='title'){
 const q=query.toLowerCase().trim();if(!q)return {error:'Specify a name.'};
 const exact=items.filter(x=>String(x[field]||'').toLowerCase()===q);
 const hits=exact.length?exact:items.filter(x=>String(x[field]||'').toLowerCase().includes(q));
 if(hits.length===1)return {item:hits[0]};
 return {error:hits.length?`I found multiple matches: ${hits.slice(0,5).map(x=>x[field]).join('; ')}. Use a more specific name.`:`I couldn't find a matching item for “${query}”.`};
}
function safeExecute(action,payload){try{return api.transact(action,payload)}catch(err){return `I couldn't complete that: ${err.message}`}}
function execute(text){const input=text.trim();const q=input.toLowerCase();const s=state(), d=api.today();
 if(!input)return 'Enter a command or ask a question.';
 if(/^(help|commands|what can you do|how can you help)\??$/i.test(input))return 'I can summarize your day, show goals, find notes and tasks, and perform supported actions: “add note Title: content”, “add task Finish report tomorrow”, “complete task report”, “check habit reading”, “increase goal speaking”, “log journal Today was productive”, “find backend”, and “open notes”. I’m an offline command assistant—not an AI language model yet.';
 if(/^(today|my day|overview|daily summary|what should i do today|plan my day)\??$/i.test(input)){
   const due=s.tasks.filter(t=>!t.done&&t.due<=d),dueHabits=s.habits.filter(h=>(h.days||[]).includes(new Date(d+'T12:00:00').getDay()));const checked=s.checkins[d]?.habits||[];
   return `${due.length} open tasks due by today${due.length?': '+due.slice(0,5).map(t=>t.title).join('; '):'.'}\n${checked.length} of ${dueHabits.length} scheduled habits checked.\n${s.goals.length} goals, ${(s.notes||[]).length} notes, ${s.journal.length} journal entries.\nNext move: ${due[0]?.title||dueHabits.find(h=>!checked.includes(h.id))?.title||'Set one priority for today.'}`;
 }
 if(/^(show|list|what are|my)\s+(my\s+)?goals\??$/i.test(input))return s.goals.some(g=>g.archived!==true)?s.goals.filter(g=>g.archived!==true).slice(0,12).map(g=>`• ${g.title}: ${g.autoHabit?'tracked by habit':g.autoReviews?'tracked by reviews':(g.current||0)+'/'+g.target}`).join('\n'):'No goals saved.';
 if(/^(show|list|my)\s+(open\s+)?tasks\??$/i.test(input))return s.tasks.filter(t=>!t.done).slice(0,15).map(t=>`• ${t.title} (${t.due})`).join('\n')||'No open tasks.';
 if(/^(show|list|my)\s+(ideas|projects|watchlist|collections)\??$/i.test(input)){const kind={ideas:'idea',projects:'project',watchlist:'watch',collections:'collection'}[input.toLowerCase().replace(/\?/g,'').split(/\s+/).at(-1)];return (s.workspaceItems||[]).filter(x=>x.kind===kind).slice(0,15).map(x=>`• ${x.title} — ${x.status||'Saved'}`).join('\n')||'No matching items saved.';}
 if(/^(show|list|my)\s+notes\??$/i.test(input))return (s.notes||[]).slice(0,15).map(n=>`• ${n.title}${n.tags?' #'+n.tags:''}`).join('\n')||'No notes saved.';
 let m=input.match(/^(?:add|create|save|write)\s+note(?:\s*[:\-]?\s*)(.+)$/i);
 if(m){let content=m[1].split(/\s*:\s*/);let title=(content.shift()||'').trim();let body=content.join(': ').trim();return safeExecute('note.create',{title,body});}
 m=input.match(/^(?:add|create|plan)\s+task\s+(.+)$/i);
 if(m){let title=m[1].trim(),due=d;if(/\s+tomorrow$/i.test(title)){due=dateOffset(1);title=title.replace(/\s+tomorrow$/i,'');}else if(/\s+today$/i.test(title)){title=title.replace(/\s+today$/i,'');}else if(/\s+on\s+\d{4}-\d{2}-\d{2}$/i.test(title)){due=title.slice(-10);title=title.slice(0,-14).trim();}return safeExecute('task.create',{title,due});}
 m=input.match(/^(?:complete|finish|mark done|done)\s+task\s+(.+)$/i);
 if(m){let x=findMatch(s.tasks.filter(t=>!t.done),m[1]);return x.item?safeExecute('task.complete',{id:x.item.id}):x.error;}
 m=input.match(/^(?:check|complete|mark)\s+habit\s+(.+)$/i);
 if(m){let x=findMatch(s.habits,m[1]);return x.item?safeExecute('habit.complete',{id:x.item.id}):x.error;}
 m=input.match(/^(?:increase|increment|progress)\s+goal\s+(.+)$/i);
 if(m){let x=findMatch(s.goals.filter(g=>g.archived!==true),m[1]);return x.item?safeExecute('goal.increment',{id:x.item.id}):x.error;}
 m=input.match(/^(?:log|write|add)\s+journal\s+(.+)$/i);
 if(m)return safeExecute('journal.create',{notes:m[1]});
 m=input.match(/^remind me (?:every day )?at ([01]\d|2[0-3]):([0-5]\d) to (.+)$/i);
 if(m)return safeExecute('reminder.create',{time:m[1]+':'+m[2],title:m[3],repeat:'daily'});
 m=input.match(/^log (expense|income|saving) (?:₹|rs\.?\s*)?([0-9]+(?:\.[0-9]{1,2})?) (?:for|on) (.+)$/i);
 if(m)return safeExecute('transaction.create',{type:m[1].toLowerCase(),amount:Number(m[2]),category:m[3]});
 m=input.match(/^log sleep ([0-9]+(?:\.[0-9]+)?)\s*(?:hours?|hrs?)?$/i);
 if(m)return safeExecute('wellness.sleep',{hours:Number(m[1])});
 if(/^(show|list|my)\s+reminders\??$/i.test(input))return s.reminders.map(r=>`• ${r.title}: ${r.time} (${r.repeat})`).join('\n')||'No reminders configured.';
 if(/^(show|list|my)\s+finances\??$/i.test(input)){
   if(s.profile.privacyMode)return 'Your privacy curtain is on. Disable it in Settings to see amounts in the assistant.';
   return s.transactions.length?`Logged transactions: ${s.transactions.length}\nExpenses: ₹${s.transactions.filter(t=>t.type==='expense').reduce((n,t)=>n+Number(t.amount||0),0).toLocaleString('en-IN')}\nIncome: ₹${s.transactions.filter(t=>t.type==='income').reduce((n,t)=>n+Number(t.amount||0),0).toLocaleString('en-IN')}`:'No transactions logged yet.';
 }
 m=input.match(/^(?:find|search|look for)\s+(.+)$/i);
 if(m){const term=m[1].toLowerCase(),results=[];for(const [kind,items,keys] of [['Note',s.notes||[],['title','body','tags']],['Task',s.tasks,['title','notes']],['Goal',s.goals,['title','why']],['Journal',s.journal,['win','lesson','gratitude','notes']],['Habit',s.habits,['title']],['Reminder',s.reminders,['title']],['Milestone',s.milestones,['title','detail']]]){
 for(const x of items){if(keys.some(k=>String(x[k]||'').toLowerCase().includes(term)))results.push(`${kind}: ${x.title||x.date||'Entry'}`);}}return results.slice(0,10).join('\n')||'No matching notes, goals, journal entries or tasks.';}
 m=input.match(/^(?:open|go to|navigate to|show page)\s+(.*)$/i);
 if(m){const pages={overview:'overview',home:'overview',goals:'goals',habits:'habits',tasks:'planner',planner:'planner',notes:'notes',space:'space','my space':'space',ideas:'space',projects:'space',watchlist:'space',journal:'journal',wellness:'wellness',health:'wellness',money:'money',finances:'money',insights:'insights',settings:'settings',reminders:'reminders',focus:'focus',roadmap:'roadmap'};const to=pages[m[1].toLowerCase().trim()];if(to){api.navigate(to);closeChat();return `Opened ${m[1]}.`;}return 'I do not recognize that page.';}
 if(/(how am i doing|progress|my stats)/i.test(q)){const completed=s.tasks.filter(t=>t.done).length;return `Your saved records: ${s.goals.length} goals, ${completed}/${s.tasks.length} tasks completed, ${(s.notes||[]).length} notes, ${s.weeklyReviews.length} weekly reviews, ${s.focusSessions.length} completed focus sessions. These are your local records, not an AI prediction.`;}
 return 'I don’t recognize that command yet. Try “help” to see supported actions. A conversational AI with more flexible requests will need a secure backend and user-approved tool access.';
}
function onRender(page){
 if(page==='settings'&&!$('#companion-preferences')){
 const section=document.createElement('section');section.id='companion-preferences';section.className='panel companion-preferences';const p=state().profile;
 section.innerHTML=`<div class="panel-head"><div><div class="panel-title">Appearance, accessibility & privacy</div><div class="panel-sub">Preferences sync to your account when cloud sync is enabled.</div></div></div><form id="companion-preferences-form"><div class="field"><label for="accent-palette">Accent color · Classic and Streamlined</label><small class="palette-blueprint-hint muted">Blueprint uses its own navy and blue palette; your custom accent is kept for the other designs.</small><div class="palette-options">${palettes.map(([id,name,emoji])=>`<label class="palette-choice ${p.accent===id?'chosen':''}"><input type="radio" name="accent" value="${id}" ${(!p.accent&&id==='sage')||p.accent===id?'checked':''}><span class="palette-sample palette-${id}"></span><span>${emoji} ${name}</span></label>`).join('')}</div></div><label class="pref-check"><input type="checkbox" name="privacyMode" ${p.privacyMode?'checked':''}><span><strong>Privacy curtain</strong><small>Blur notes, journal and financial content on screen (not encryption).</small></span></label><label class="pref-check"><input type="checkbox" name="reduceMotion" ${p.reduceMotion?'checked':''}><span><strong>Reduce animation</strong><small>Keep the interface calm even without the system setting.</small></span></label><button class="btn btn-primary" type="submit">Save appearance & privacy</button></form><div class="security-summary"><strong>Account & security status</strong><p>When configured, cloud sync uses signed-in accounts and database row-level security. Device caches are not encrypted. Export backups regularly and do not save passwords or API keys in notes. See Accounts & cross-device sync below for current status.</p></div></section>`;
 const slot=$('#ed-settings-appearance');const host=$('#main .section-grid');if(slot)slot.append(section);else if(host)host.insertAdjacentElement('afterend',section);else $('#main').append(section);
 }
 if(page==='overview'&&!$('#companion-overview')){const card=document.createElement('div');card.id='companion-overview';card.className='companion-nudge';card.innerHTML='<div><span class="companion-eyebrow">✦ YOUR LOCAL COMPANION</span><strong>Tell FORWARD what you need.</strong><p>Ask for your day, create tasks and notes, search your progress, or jump between sections.</p></div><button class="btn btn-outline" data-companion="open-chat">Ask FORWARD ↗</button>';$('#main .hero')?.insertAdjacentElement('afterend',card)}
}
function attach(){
 const editor=document.createElement('div');editor.id='companion-modal';editor.className='companion-modal-layer';editor.hidden=true;
 editor.innerHTML='<div class="companion-modal-scrim" data-companion="close-note"></div><div class="companion-note-dialog" role="dialog" aria-modal="true" aria-labelledby="note-editor-title"><div class="companion-dialog-top"><div><span class="page-kicker">PERSONAL KNOWLEDGE</span><h2 id="note-editor-title">Create a note</h2></div><button type="button" class="icon-button" data-companion="close-note" aria-label="Close note editor">✕</button></div><form id="note-editor"><div class="field"><label for="note-title">Title</label><input class="input" name="title" id="note-title" maxlength="120" required placeholder="A thought worth keeping"></div><div class="field"><label for="note-body">Content</label><textarea class="textarea" name="body" id="note-body" rows="10" maxlength="10000" placeholder="Write freely. Syncs when signed in and connected."></textarea></div><div class="field"><label for="note-tags">Tags (comma-separated)</label><input class="input" name="tags" id="note-tags" maxlength="150" placeholder="work, ideas, engineering"></div><div class="companion-dialog-actions"><button type="button" class="btn btn-outline" data-companion="close-note">Cancel</button><button type="submit" class="btn btn-primary">Save note</button></div></form></div>';
 document.body.append(editor);
 const backdrop=document.createElement('div');backdrop.id='companion-backdrop';backdrop.className='companion-backdrop';backdrop.hidden=true;document.body.append(backdrop);
 const panel=document.createElement('aside');panel.id='companion-panel';panel.className='companion-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','FORWARD local assistant');
 panel.innerHTML='<div class="companion-chat-head"><div><span class="companion-eyebrow" id="assistant-mode">LOCAL MODE</span><h2>Ask FORWARD</h2><p id="assistant-status">Local commands are available.</p></div><button class="icon-button" type="button" data-companion="close-chat" aria-label="Close assistant">✕</button></div><div class="assistant-mode-bar"><button type="button" id="assistant-cloud" class="btn btn-outline btn-small" data-companion="mode-cloud">Cloud AI</button><button type="button" id="assistant-local" class="btn btn-outline btn-small" data-companion="mode-local">Local</button><button type="button" class="btn btn-ghost btn-small" data-companion="assistant-settings">AI settings</button></div><div id="companion-messages" class="companion-messages" role="log" aria-live="polite"></div><div class="companion-shortcuts"><button type="button" data-prompt="today">Today</button><button type="button" data-prompt="show goals">My goals</button><button type="button" data-prompt="show tasks">My tasks</button><button type="button" data-prompt="help">Commands</button></div><form id="companion-chat-form" class="companion-chat-form"><label class="visually-hidden" for="companion-prompt">Ask FORWARD a question or command</label><input id="companion-prompt" class="input" autocomplete="off" maxlength="1000" placeholder="Ask or give a command..." required><button class="btn btn-outline assistant-mic" type="button" id="assistant-mic" aria-label="Dictate message" title="Dictate message">🎙</button><button class="btn btn-primary" type="submit" aria-label="Send message">Send</button></form><div class="assistant-voice-row"><button class="btn btn-outline btn-small" type="button" id="assistant-speak">Read reply aloud</button><span id="assistant-voice-status" class="small muted" role="status"></span></div>';
 document.body.append(panel);
 document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-companion]');
  if(trigger){e.preventDefault();const action=trigger.dataset.companion,id=trigger.dataset.id;if(action==='new-note')openNoteEditor();else if(action==='edit-note')openNoteEditor(id);else if(action==='close-note')closeNoteEditor();else if(action==='pin-note')api.transact('note.pin',{id});else if(action==='delete-note'){const n=notes().find(n=>n.id===id);if(n&&confirm(`Delete “${n.title}”? This can only be recovered from a backup.`))api.transact('note.delete',{id});}else if(action==='open-chat')openChat();else if(action==='close-chat')closeChat();else if(action==='mode-local')setAssistantMode(true);else if(action==='mode-cloud')setAssistantMode(false);else if(action==='assistant-settings'){closeChat();window.ForwardEditorial?.select('settings','account');api.navigate('settings')}return;}
  const choice=e.target.closest('[data-agent-decision]');if(choice){e.preventDefault();decideAgentAction(Number(choice.dataset.messageIndex),choice.dataset.agentDecision);return;}
  const p=e.target.closest('[data-prompt]');if(p){e.preventDefault();const q=p.dataset.prompt;void respondToPrompt(q);}
 });
 $('#open-agent')?.addEventListener('click',openChat);
 $('#companion-backdrop').addEventListener('click',closeChat);
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openChat()}else if(e.key==='Escape'){if(chatOpen)closeChat();closeNoteEditor();}});
 document.addEventListener('input',e=>{if(e.target?.id==='notes-search'){noteQuery=e.target.value;const point=e.target.selectionStart;api.refresh();const field=$('#notes-search');field?.focus();field?.setSelectionRange(point,point);}});
 document.addEventListener('submit',e=>{
 if(e.target.id==='note-editor'){e.preventDefault();const f=new FormData(e.target);try{api.transact(editingId?'note.update':'note.create',{id:editingId,title:f.get('title'),body:f.get('body'),tags:f.get('tags')});closeNoteEditor();}catch(err){alert(err.message);}return;}
 if(e.target.id==='companion-preferences-form'){e.preventDefault();const f=new FormData(e.target);api.transact('profile.update',{accent:f.get('accent')||'sage',privacyMode:f.has('privacyMode'),reduceMotion:f.has('reduceMotion')});return;}
 if(e.target.id==='companion-chat-form'){e.preventDefault();const field=$('#companion-prompt');const q=field.value.trim();if(!q||busy)return;window.ForwardMedia?.stopSpeech();field.value='';void respondToPrompt(q);}
 });
 window.addEventListener('forward:account-changed',resetConversation);window.addEventListener('forward:data-changed',()=>{if(chatOpen)updateAssistantMode()});
 window.ForwardCompanion.onRender(location.hash.slice(1)||'overview');if(document.body.dataset.design==='editorial'&&location.hash==='#notes')api.refresh();
}
window.ForwardCompanion={renderNotes,onRender,openNoteEditor,openChat,execute};
if(!window.__FORWARD_TEST__)attach();
})();
