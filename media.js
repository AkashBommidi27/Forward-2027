/* Explicit voice controls and authenticated file storage; no uploads to the AI. */
(()=>{
'use strict';
const uiIcon=name=>window.ForwardIcons?.render(name)||'';
const $=s=>document.querySelector(s),api=window.ForwardAPI,cloud=()=>window.ForwardCloud,files=()=>cloud()?.files;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let current='',epoch=0,records=[],offset=0,more=false,staged=null,previewUrls=[],recorder=null,stream=null,timer=null,recordingPending=false,recognition=null,speaking=false,busy=false,loading=false,journalQueued=[],journalFiles=[];
const account=()=>api.activeAccount();
const notify=(msg,bad=false)=>{const n=$('#file-status');if(n){n.textContent=msg;n.classList.toggle('media-error',bad)}};
function revoke(){for(const url of previewUrls)URL.revokeObjectURL(url);previewUrls=[]}
function localURL(blob){const url=URL.createObjectURL(blob);previewUrls.push(url);return url}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.ceil((n||0)/1024)+' KB';
function parse(name){const [id,kind,record,...rest]=name.split('__');return {id,kind,record,name:rest.join('__')||name}}
function options(){
 const s=api.snapshot(),items=[];
 for(const x of s.workspaceItems||[])items.push([x.kind,x.id,x.title]);
 for(const [kind,rows] of [['note',s.notes],['task',s.tasks],['journal',s.journal]])for(const x of rows||[])items.push([kind,x.id,x.title||x.date]);
 return items.filter(([k,id])=>['idea','project','watch','collection','note','task','journal'].includes(k)&&/^[A-Za-z0-9_-]{1,80}$/.test(id)&&!id.includes('__'));
}
function renderFiles(){
 return '<div class="page-heading"><div><h1>Files & recordings</h1><p>Private attachments and voice notes for your workspace.</p></div><button class="btn btn-outline btn-small" data-nav="space">My Space</button></div>'+
 '<div class="section-grid media-grid"><section class="panel"><div class="panel-head"><div><div class="panel-title">Add a file</div><div class="panel-sub">PDF, images, docs or audio up to 6 MB · rare videos up to 25 MB.</div></div></div><label class="visually-hidden" for="file-upload">Choose attachment</label><input type="file" id="file-upload" class="input" accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.docx,.xlsx,.pptx,.webm,.m4a,.mp4,.mov,.ogg,.mp3,.wav,.aac,.flac"><div class="media-actions"><button type="button" class="btn btn-outline btn-small" id="record-start">Record voice note</button><button type="button" class="btn btn-danger btn-small" id="record-stop" hidden>Stop recording</button></div><div id="media-staged"></div><label class="field"><span>Link to a saved item (optional)</span><select id="file-link" class="select"><option value="none:unlinked">No linked item</option>'+options().map(([k,i,t])=>'<option value="'+esc(k+':'+i)+'">'+esc(k+' · '+t)+'</option>').join('')+'</select></label><div class="media-actions"><button type="button" class="btn btn-primary btn-small" id="save-media" disabled>Save to private files</button><button type="button" class="btn btn-outline btn-small" id="local-media" disabled>Download copy</button></div><p id="file-status" class="small muted" role="status"></p></section>'+
 '<section class="panel"><div class="panel-head"><div><div class="panel-title">Your files</div><div class="panel-sub">Only visible to your signed-in account. Files are not included in AI context or JSON backups.</div></div><button class="btn btn-outline btn-small" id="refresh-files">Refresh</button></div><div id="files-list"></div><div class="media-actions"><button class="btn btn-outline btn-small" id="files-prev" hidden>Previous</button><button class="btn btn-outline btn-small" id="files-next" hidden>Next</button></div></section></div>';
}
function showStaged(){
 const host=$('#media-staged');if(!host)return;
 host.replaceChildren();$('#save-media').disabled=!staged||!account()||busy;$('#local-media').disabled=!staged;
 const resolvedMime=staged?files()?.mime(staged.name,staged.type)||'':'';
 if(staged){const p=document.createElement('p');p.className='small';p.textContent=staged.name+' · '+size(staged.size);host.append(p);if(resolvedMime.startsWith('audio/')){const a=document.createElement('audio');a.controls=true;a.preload='none';a.src=localURL(staged);host.append(a)}else if(resolvedMime.startsWith('video/')){const v=document.createElement('video');v.controls=true;v.preload='metadata';v.className='media-preview-video';v.src=localURL(staged);host.append(v)}else if(resolvedMime.startsWith('image/')){const img=document.createElement('img');img.className='media-preview-img';img.alt=staged.name;img.src=localURL(staged);host.append(img)}}
}
function showList(){
 const host=$('#files-list');if(!host)return;
 host.replaceChildren();$('#files-prev').hidden=!offset;$('#files-next').hidden=!more;
 if(!account()){host.textContent='Sign in to store and access files across devices.';const b=document.createElement('button');b.className='btn btn-outline btn-small';b.dataset.nav='settings';b.textContent='Open account settings';host.append(document.createElement('div'),b);return}
 if(loading){host.textContent='Loading private files…';return}
 if(!records.length){host.textContent='No saved files on this page.';return}
 const items=options();
 for(const f of records){
  if(!f?.id||!f.name)continue;
  const p=parse(f.name),row=document.createElement('article');row.className='media-file-row';
  const info=document.createElement('div');info.className='media-file-info';const name=document.createElement('strong');name.textContent=p.name;
  const meta=document.createElement('small');const match=items.find(([k,id])=>k===p.kind&&id===p.record);meta.textContent=size(f.metadata?.size)+' · '+String(f.created_at||'').slice(0,10)+(p.kind!=='none'?' · '+(match?match[2]:'Linked item unavailable'):'');
  info.append(name,meta);row.append(info);
  const actions=document.createElement('div');actions.className='media-actions';
  const rowMime=files()?.mime(p.name)||'';
  const previewBtn=rowMime.startsWith('audio/')?[['play','Play']]:rowMime.startsWith('video/')?[['preview','Watch']]:rowMime.startsWith('image/')?[['preview','View']]:[];
  for(const [action,label] of [...previewBtn,['download','Download'],['delete','Delete']]){const b=document.createElement('button');b.type='button';b.className='btn btn-outline btn-small';b.textContent=label;b.dataset.mediaAction=action;b.dataset.object=f.name;actions.append(b)}
  row.append(actions);host.append(row);
 }
}
async function refresh(reset=false){
 if(reset)offset=0;
 const id=account(),request=++epoch;records=[];more=false;loading=!!id;showList();
 if(!id){loading=false;return}
 try{const rows=await files().list(offset);if(request!==epoch||current!=='files'||account()!==id)return;records=rows||[];more=records.length===50;loading=false;showList()}
 catch(err){if(request===epoch){loading=false;showList();notify(err.message||'Unable to load files.',true)}}
}
function releaseMic(){clearTimeout(timer);timer=null;for(const track of stream?.getTracks()||[])track.stop();stream=null}
function stopRecording(discard=false){if(discard){recordingPending=false;if(recorder){recorder.ondataavailable=null;recorder.onstop=null;recorder.onerror=null}}if(recorder?.state==='recording')recorder.stop();if(discard||!recorder)releaseMic();if(discard)recorder=null;const start=$('#record-start'),stop=$('#record-stop');if(start)start.disabled=false;if(stop)stop.hidden=true}
async function startRecording(){
 if(recordingPending||recorder)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notify('Voice recording is not supported in this browser.',true);return}
 const id=account();recordingPending=true;const gen=epoch;$('#record-start').disabled=true;
 try{
  const mic=await navigator.mediaDevices.getUserMedia({audio:true});
  if(!recordingPending||current!=='files'||account()!==id||gen!==epoch){mic.getTracks().forEach(t=>t.stop());recordingPending=false;if($('#record-start'))$('#record-start').disabled=false;return}
  stream=mic;const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime)throw Error('No supported audio recording format.');
  const activeRecorder=new MediaRecorder(mic,{mimeType:mime,audioBitsPerSecond:64000});recorder=activeRecorder;recordingPending=false;let chunks=[],bytes=0;
  activeRecorder.ondataavailable=e=>{if(e.data.size){bytes+=e.data.size;if(bytes<=6*1024*1024)chunks.push(e.data);else {chunks=[];stopRecording();}}};
  activeRecorder.onerror=()=>{stopRecording(true);notify('Recording failed. Please try again.',true)};
  activeRecorder.onstop=()=>{releaseMic();recorder=null;if(current!=='files'||account()!==id)return;if(!chunks.length||bytes>6*1024*1024){notify('Recording was too large or empty.',true);return}const ext=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm';revoke();staged=new File(chunks,'Voice-'+new Date().toISOString().replace(/[:.]/g,'-')+'.'+ext,{type:mime.split(';')[0]});showStaged();notify('Recording ready. Review it, then save or download.');};
  activeRecorder.start(1000);$('#record-stop').hidden=false;notify('Recording… stops after five minutes.');timer=setTimeout(()=>stopRecording(),300000);
 }catch(err){recordingPending=false;stopRecording(true);notify(err.message||'Microphone unavailable.',true)}
}
function voiceStatus(str){const status=$('#assistant-voice-status');if(status)status.textContent=str}
function stopSpeech(){
 if(recognition){const r=recognition;recognition=null;r.onresult=null;r.onend=null;r.onerror=null;try{r.abort()}catch(_){}}
 if(speaking){window.speechSynthesis?.cancel();speaking=false}
 const b=$('#assistant-mic');if(b){b.innerHTML=uiIcon('mic');b.setAttribute('aria-pressed','false')}voiceStatus('');
}
function dictate(){
 if(recognition){stopSpeech();return}const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){voiceStatus('Dictation unavailable. Try your Android keyboard microphone.');return}
 if(!confirm('Your browser’s speech recognition service may process audio remotely. Review the text before sending. Continue?'))return;
 const field=$('#companion-prompt'),previous=field.value;let r;
 try{r=new Recognition();recognition=r;r.lang=navigator.language||'en-IN';r.interimResults=false;r.continuous=false;
  r.onresult=e=>{if(recognition!==r)return;field.value=(previous+' '+Array.from(e.results).map(x=>x[0].transcript).join(' ')).trim().slice(0,1000);field.focus()};
  r.onerror=e=>{if(recognition===r){stopSpeech();voiceStatus('Dictation unavailable: '+e.error)}};
  r.onend=()=>{if(recognition===r){stopSpeech();voiceStatus('Review the dictated text, then send.')}};
  r.start();$('#assistant-mic').innerHTML=uiIcon('stop');$('#assistant-mic').setAttribute('aria-pressed','true');voiceStatus('Listening…');
 }catch(err){stopSpeech();voiceStatus('Microphone unavailable. Use keyboard dictation.')}
}
function readReply(){
 if(speaking){stopSpeech();return}if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){voiceStatus('Read aloud is unavailable.');return}
 const reply=Array.from(document.querySelectorAll('.chat-bubble.assistant > div:first-child')).pop()?.textContent;
 if(!reply)return;const u=new SpeechSynthesisUtterance(reply);u.lang=navigator.language||'en-IN';speaking=true;u.onend=u.onerror=()=>{speaking=false;voiceStatus('')};window.speechSynthesis.speak(u);voiceStatus('Reading reply · tap again to stop.');
}
async function handle(e){
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='assistant-mic'){dictate();return}if(b.id==='assistant-speak'){readReply();return}
 if(current!=='files')return;
 if(b.id==='record-start'){await startRecording();return}
 if(b.id==='record-stop'){stopRecording();return}
 if(b.id==='local-media'&&staged){download(staged,staged.name);return}
 if(b.id==='refresh-files'){await refresh(true);return}
 if(b.id==='files-prev'||b.id==='files-next'){offset=Math.max(0,offset+(b.id==='files-next'?50:-50));await refresh();return}
 if(b.id==='save-media'&&staged&&!busy){const id=account(),file=staged;busy=true;showStaged();try{await files().upload(file,$('#file-link').value);if(current==='files'&&account()===id){staged=null;revoke();$('#file-upload').value='';notify('File saved.');await refresh(true)}}catch(err){if(current==='files'&&account()===id)notify(err.message||'Upload failed.',true)}finally{busy=false;showStaged()}return}
 const action=b.dataset.mediaAction,name=b.dataset.object,id=account();if(!action||!name||!id)return;
 b.disabled=true;
 try{if(action==='delete'){if(!confirm('Permanently delete this file?'))return;await files().remove(name);if(account()===id&&current==='files'){notify('File deleted.');await refresh(true)}}
 else{const blob=await files().download(name);if(account()!==id||current!=='files')return;const rMime=files().mime(parse(name).name,blob.type);if(action==='download')download(blob,parse(name).name);else if(rMime.startsWith('audio/')){const row=b.closest('.media-file-row');if(!row?.isConnected)return;row.querySelector('audio')?.remove();const a=document.createElement('audio');a.controls=true;a.src=localURL(blob);row.append(a);void a.play().catch(()=>{})}else if(rMime.startsWith('video/')){const row=b.closest('.media-file-row');if(!row?.isConnected)return;row.querySelector('video')?.remove();const v=document.createElement('video');v.controls=true;v.className='media-preview-video';v.src=localURL(blob);row.append(v)}else if(rMime.startsWith('image/')){const row=b.closest('.media-file-row');if(!row?.isConnected)return;row.querySelector('img')?.remove();const img=document.createElement('img');img.className='media-preview-img';img.alt=parse(name).name;img.src=localURL(blob);row.append(img)}}
 }catch(err){if(account()===id&&current==='files')notify(err.message||'File action failed.',true)}finally{b.disabled=false}
}
function clearJournalQueued(){journalQueued=[]}
function renderJournalQueueUI(){
 const host=$('#journal-attach-list');if(!host)return;
 host.replaceChildren();
 journalQueued.forEach((f,i)=>{
  const chip=document.createElement('span');chip.className='j-attach-chip';
  const label=document.createElement('span');label.textContent=f.name+' ('+size(f.size)+')';
  const rm=document.createElement('button');rm.type='button';rm.className='j-attach-rm';rm.textContent='×';rm.setAttribute('aria-label','Remove '+f.name);
  rm.onclick=()=>{journalQueued.splice(i,1);renderJournalQueueUI()};
  chip.append(label,rm);host.append(chip);
 });
}
function mountJournalModal(host){
 if(!host)return;
 const signedIn=!!account();
 host.innerHTML='<div class="j-attach-box"><div class="j-attach-head"><strong>Attachments (optional)</strong><small>'+(signedIn?'Images, PDFs, audio up to 6 MB · rare videos up to 25 MB':'Sign in to save files online · voice notes can be downloaded locally')+'</small></div><div class="media-actions"><label class="btn btn-outline btn-small j-attach-btn" for="journal-file-input">Attach file</label><input type="file" id="journal-file-input" class="visually-hidden" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.docx,.xlsx,.pptx,.webm,.m4a,.mp4,.mov,.ogg,.mp3,.wav,.aac,.flac"><button type="button" class="btn btn-outline btn-small" id="journal-rec-start">Record voice</button><button type="button" class="btn btn-danger btn-small" id="journal-rec-stop" hidden>Stop</button></div><div id="journal-attach-list" class="j-attach-list"></div><p id="journal-attach-status" class="small muted" role="status"></p></div>';
 renderJournalQueueUI();
 const input=host.querySelector('#journal-file-input');
 input?.addEventListener('change',()=>{
  const st=$('#journal-attach-status');let rejected=0;
  for(const f of Array.from(input.files||[])){
   const mime=files()?.mime(f.name,f.type)||'',max=files()?.limitFor?files().limitFor(mime):6*1024*1024;
   if(!mime||!f.size||f.size>max){rejected++;continue}
   journalQueued.push(f);
  }
  input.value='';renderJournalQueueUI();
  if(st)st.textContent=rejected?'Skipped unsupported or oversized file (6 MB max, 25 MB for video).':signedIn?'Will upload privately when you save this entry.':'Sign in to upload; queued files stay in memory only.';
 });
 const recStart=host.querySelector('#journal-rec-start'),recStop=host.querySelector('#journal-rec-stop'),st=host.querySelector('#journal-attach-status');
 recStart?.addEventListener('click',async()=>{
  if(recordingPending||recorder)return;
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){if(st)st.textContent='Voice recording is unavailable in this browser.';return}
  recordingPending=true;recStart.disabled=true;
  try{
   const mic=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!document.body.contains(host)){mic.getTracks().forEach(t=>t.stop());recordingPending=false;return}
   stream=mic;const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported(x));
   if(!mime)throw Error('No supported audio recording format.');
   const ar=new MediaRecorder(mic,{mimeType:mime,audioBitsPerSecond:64000});recorder=ar;recordingPending=false;let chunks=[],bytes=0;
   ar.ondataavailable=ev=>{if(ev.data.size){bytes+=ev.data.size;if(bytes<=6*1024*1024)chunks.push(ev.data);else{chunks=[];stopRecording()}}};
   ar.onerror=()=>{stopRecording(true);if(st)st.textContent='Recording failed.'};
   ar.onstop=()=>{releaseMic();recorder=null;recStart.disabled=false;recStop.hidden=true;if(!chunks.length||bytes>6*1024*1024){if(st)st.textContent='Recording empty or over 6 MB.';return}const ext=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm';const f=new File(chunks,'Journal-voice-'+new Date().toISOString().replace(/[:.]/g,'-')+'.'+ext,{type:mime.split(';')[0]});if(!account()){download(f,f.name);if(st)st.textContent='Downloaded locally (sign in to attach online).';return}journalQueued.push(f);renderJournalQueueUI();if(st)st.textContent='Voice note attached — save entry to upload.'};
   ar.start(1000);recStop.hidden=false;if(st)st.textContent='Recording… max 5 minutes.';timer=setTimeout(()=>stopRecording(),300000);
  }catch(err){recordingPending=false;stopRecording(true);recStart.disabled=false;if(st)st.textContent=err.message||'Microphone unavailable.'}
 });
 recStop?.addEventListener('click',()=>stopRecording());
}
async function uploadJournalQueued(journalId){
 const queue=journalQueued.splice(0);
 if(!queue.length)return {uploaded:0,failed:0};
 if(!account())return {uploaded:0,failed:queue.length,needsAuth:true};
 let uploaded=0,failed=0;
 for(const f of queue){try{await files().upload(f,'journal:'+journalId);uploaded++}catch{failed++}}
 return {uploaded,failed};
}
async function refreshJournalAttachments(){
 const slots=document.querySelectorAll('[data-journal-attachments]');
 if(!slots.length||!account())return;
 const id=account(),gen=++epoch;
 try{
  const list=files().listAll?await files().listAll():await files().list(0);
  if(gen!==epoch||account()!==id||current!=='journal')return;
  journalFiles=list||[];
  slots.forEach(slot=>{
   const jid=slot.dataset.journalAttachments;
   const matches=journalFiles.filter(f=>{if(!f?.name)return false;const p=parse(f.name);return p.kind==='journal'&&p.record===jid});
   slot.replaceChildren();
   if(!matches.length)return;
   const wrap=document.createElement('div');wrap.className='j-saved-files';
   for(const f of matches){
    const p=parse(f.name),row=document.createElement('div');row.className='j-saved-file';
    const mime=files().mime(p.name)||'',nameEl=document.createElement('span');nameEl.className='j-saved-name';nameEl.textContent=p.name+' · '+size(f.metadata?.size);
    const acts=document.createElement('div');acts.className='j-saved-actions';
    const kindBtn=mime.startsWith('image/')?'View':mime.startsWith('video/')?'Watch':mime.startsWith('audio/')?'Play':'';
    if(kindBtn){
     const prev=document.createElement('button');prev.type='button';prev.className='btn btn-outline btn-small';prev.textContent=kindBtn;
     prev.onclick=async()=>{prev.disabled=true;try{const blob=await files().download(f.name);if(account()!==id)return;row.querySelector('img,video,audio')?.remove();if(mime.startsWith('image/')){const img=document.createElement('img');img.className='media-preview-img';img.alt=p.name;img.src=localURL(blob);row.append(img)}else if(mime.startsWith('video/')){const v=document.createElement('video');v.controls=true;v.className='media-preview-video';v.src=localURL(blob);row.append(v)}else{const a=document.createElement('audio');a.controls=true;a.src=localURL(blob);row.append(a);void a.play().catch(()=>{})}}catch{}finally{prev.disabled=false}};
     acts.append(prev);
    }
    const dl=document.createElement('button');dl.type='button';dl.className='btn btn-outline btn-small';dl.textContent='Download';
    dl.onclick=async()=>{dl.disabled=true;try{const blob=await files().download(f.name);if(account()===id)download(blob,p.name)}catch{}finally{dl.disabled=false}};
    const del=document.createElement('button');del.type='button';del.className='icon-tiny';del.textContent='×';del.title='Delete attachment';del.setAttribute('aria-label','Delete '+p.name);
    del.onclick=async()=>{if(!confirm('Delete attachment "'+p.name+'"?'))return;try{await files().remove(f.name);await refreshJournalAttachments()}catch{}};
    acts.append(dl,del);row.append(nameEl,acts);wrap.append(row);
   }
   slot.append(wrap);
  });
 }catch{}
}
function clearMedia(){epoch++;stopRecording(true);staged=null;journalQueued=[];journalFiles=[];records=[];offset=0;more=false;loading=false;revoke();stopSpeech()}
function onRender(page){if((current==='files'&&page!=='files')||(current==='journal'&&page!=='journal'))clearMedia();current=page;if(page==='files'){revoke();showStaged();if(!account())notify('Sign in to save files online; recordings can be downloaded without signing in.');void refresh(true)}if(page==='journal'){void refreshJournalAttachments()}}
window.ForwardMedia={renderFiles,onRender,stopSpeech,mountJournalModal,clearJournalQueued,uploadJournalQueued,refreshJournalAttachments};
document.addEventListener('click',e=>void handle(e));
document.addEventListener('change',e=>{if(e.target.id!=='file-upload')return;const f=e.target.files?.[0];if(!f)return;const mime=files()?.mime(f.name,f.type)||'',max=files()?.limitFor?files().limitFor(mime):6*1024*1024;if(!mime||!f.size||f.size>max){notify(mime.startsWith('video/')?'Video files must be 25 MB or smaller.':'Choose a supported file up to 6 MB.',true);e.target.value='';return}revoke();staged=f;showStaged();notify('File selected. Save it when ready.');});
window.addEventListener('forward:account-changed',()=>{clearMedia();if(current==='files'){showStaged();void refresh(true)}if(current==='journal')void refreshJournalAttachments()});
window.addEventListener('pagehide',clearMedia);
if(location.hash==='#files')api.refresh();
})();
