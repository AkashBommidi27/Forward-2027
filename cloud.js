/* FORWARD Cloud: authentication and guarded multi-device synchronization.
   The publishable key is not a secret. Private keys NEVER belong in this file. */
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const config=window.FORWARD_CLOUD_CONFIG||{};
const active=Boolean(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.supabaseUrl||'')&&/^[\w.-]{10,}$/.test(config.supabasePublishableKey||''));
let client=null, user=null, revision=0, dirty=false, saving=false, blocked=false, ready=false, recoveryMode=false;
let saveTimer=null, generation=0, currentAccountEpoch=0;
const syncKey=id=>`forward2027-cloud-revision:${id}`;
const pendingKey=id=>`forward2027-cloud-dirty:${id}`;
function toast(msg,error=false){const host=$('#toast-root');if(!host)return;const el=document.createElement('div');el.className='toast'+(error?' error':'');el.textContent=String(msg);host.append(el);setTimeout(()=>el.remove(),5500)}
function status(msg,state=''){
 const indicator=$('#cloud-status-global');if(indicator){indicator.textContent=msg;indicator.dataset.state=state;}
 const accountStatus=$('#cloud-status');if(accountStatus){accountStatus.textContent=msg;accountStatus.dataset.state=state;}
 const foot=$('#storage-indicator');if(foot&&user)foot.textContent=msg;
}
function setAccountRevision(n){revision=Number(n)||0;if(user)localStorage.setItem(syncKey(user.id),String(revision));}
async function getRemote(accountId=user?.id){
 if(!client||!accountId)return null;
 const {data,error}=await client.from('user_snapshots').select('data,revision,updated_at').eq('user_id',accountId).maybeSingle();
 if(error)throw error;return data;
}
async function handleSession(session){
 const newUser=session?.user||null;
 if(newUser?.id===user?.id)return;
 const epoch=++currentAccountEpoch;
 clearTimeout(saveTimer);
 if(user?.id&&!dirty&&!blocked){localStorage.removeItem(`forward2027-data-v1:user:${user.id}`)}
 user=newUser;dirty=false;saving=false;blocked=false;generation=0;
 if(!user){setAccountRevision(0);window.ForwardAPI.setAccount(null);status(active?'Sign in · Sync your data':'Local only');refreshPanel();return;}
 const accountId=user.id;
 window.ForwardAPI.setAccount(accountId);
 setAccountRevision(Number(localStorage.getItem(syncKey(accountId))||0));
 const hasPending=localStorage.getItem(pendingKey(accountId))==='1';
 status('Connecting to cloud…');refreshPanel();
 try{
   const remote=await getRemote(accountId);
   if(epoch!==currentAccountEpoch)return;
   if(remote){
     if(hasPending){
       if(revision!==remote.revision){blocked=true;dirty=true;status('Sync conflict · export backup','error');refreshPanel();return;}
       dirty=true;queueSave();
     }else{setAccountRevision(remote.revision);window.ForwardAPI.acceptCloudSnapshot(remote.data);status('Synced','ok');}
   }else{
     const guest=window.ForwardAPI.guestSnapshot();
     const hasGuestRecords=guest&&(['notes','tasks','journal','transactions','weeklyReviews','workspaceItems'].some(k=>(guest[k]||[]).length)||Object.keys(guest.checkins||{}).length);
     const migrate=hasGuestRecords&&confirm('This cloud account is empty. Import your guest records into it? Your guest copy will stay on this device.');
     if(migrate)window.ForwardAPI.acceptCloudSnapshot(guest);
     dirty=true;queueSave();
   }
 }catch(e){status('Cloud unavailable · device cache','warning');toast('Sync unavailable: '+String(e.message||e),true)}
 refreshPanel();
}
function queueSave(){
 if(!user||!client||blocked)return;
 dirty=true;generation++;
 if(user)localStorage.setItem(pendingKey(user.id),'1');
 status('Unsynced changes…','warning');
 clearTimeout(saveTimer);saveTimer=setTimeout(()=>{void flush()},650);
}
async function flush(){
 if(!dirty||saving||blocked||!user||!navigator.onLine)return false;
 saving=true;const accountId=user.id,epoch=currentAccountEpoch,saveGen=generation;
 const payload=window.ForwardAPI.snapshot(),bytes=new TextEncoder().encode(JSON.stringify(payload)).length;
 if(bytes>700000){saving=false;status('Too much data · export backup','error');return false;}
 try{
   const {data,error}=await client.rpc('save_forward_snapshot',{p_expected_revision:revision,p_payload:payload});
   if(epoch!==currentAccountEpoch||user?.id!==accountId)return false;
   if(error){
     if(/forward_revision_conflict/.test(error.message||'')){
       blocked=true;status('Conflict · action required','error');toast('Changes were made on another device. Export a backup, then resolve the conflict.',true);refreshPanel();return false;
     }
     throw error;
   }
   setAccountRevision(data);dirty=generation!==saveGen;
   if(!dirty)localStorage.removeItem(pendingKey(accountId));
   status(dirty?'Saving newer changes…':'Synced',dirty?'warning':'ok');
   if(dirty)queueSave();return true;
 }catch(e){if(epoch===currentAccountEpoch){dirty=true;status('Offline · changes pending','warning')}return false;}
 finally{saving=false;}
}
async function ensureSaved(){
 if(blocked)throw Error('Resolve the sync conflict before using AI.');
 if(dirty){clearTimeout(saveTimer);for(let i=0;i<3&&(dirty||saving);i++){
   if(saving){await new Promise(r=>setTimeout(r,350));continue;}
   if(!await flush())break;
 }}
 if(dirty||saving)throw Error('Wait until your records are synced, then try the AI assistant again.');
}
async function refreshRemote(){
 if(!user||dirty||saving||blocked||!client)return;
 const id=user.id,epoch=currentAccountEpoch;
 const remote=await getRemote(id);
 if(epoch!==currentAccountEpoch||!remote)return;
 if(remote.revision>revision){setAccountRevision(remote.revision);window.ForwardAPI.acceptCloudSnapshot(remote.data);status('Synced from another device','ok');refreshPanel()}
}
async function resolveConflict(){
 if(!blocked||!user)return;
 const cloud=await getRemote();if(!cloud)return;
 const choice=prompt('SYNC CONFLICT. FIRST export a JSON backup from Settings. Type CLOUD to use the saved cloud version, or DEVICE to replace the cloud version with this device. Anything else cancels.','');
 if(choice==='CLOUD'){
   blocked=false;dirty=false;localStorage.removeItem(pendingKey(user.id));setAccountRevision(cloud.revision);
   window.ForwardAPI.acceptCloudSnapshot(cloud.data);status('Cloud version loaded','ok');
 }else if(choice==='DEVICE'){
   blocked=false;setAccountRevision(cloud.revision);dirty=true;queueSave();
 }else{status('Conflict · action required','error');}
 refreshPanel();
}
function shareOption(key,label,details,profile){return `<label class="pref-check"><input type="checkbox" name="${key}" ${profile?.[key]?'checked':''}><span><strong>${label}</strong><small>${details}</small></span></label>`;}
function panel(){
 const before='<section class="panel forward-cloud-panel" id="cloud-account"><div class="panel-head"><div><div class="panel-title">Accounts & cross-device sync</div><div class="panel-sub">Private, account-specific workspace</div></div></div>';
 if(!active)return before+`<div class="notice"><strong>Cloud backend not configured.</strong><p>This app is usable offline, but accounts and device syncing are not activated on this deployment. The project owner must configure Supabase and deploy the database migration. No data is being uploaded.</p></div></section>`;
 if(!client)return before+`<p class="small muted">Cloud SDK unavailable. Connect to the internet to sign in.</p></section>`;
 if(recoveryMode)return before+`<p class="small muted">Your password-reset link has been verified. Choose a new password below.</p><form id="forward-password-reset" class="forward-auth-form"><label>New password (8+ characters)<input class="input" type="password" name="new-password" autocomplete="new-password" minlength="8" maxlength="128" required></label><label>Confirm new password<input class="input" type="password" name="confirm-password" autocomplete="new-password" minlength="8" maxlength="128" required></label><div class="forward-auth-actions"><button class="btn btn-primary" type="submit">Update password</button></div></form></section>`;
 if(!user)return before+`<p class="small muted">Sign in with the same account on multiple devices to synchronize your goals, notes, habits and preferences. Different accounts cannot access each other's records.</p><div class="forward-auth-actions"><button class="btn btn-primary" id="forward-google-signin" type="button">Continue with Google</button></div><p class="small muted">Recommended: Google sign-in does not need FORWARD confirmation emails or a custom domain. Or use email below if your email provider is configured.</p><form id="forward-auth" class="forward-auth-form"><label>Email<input class="input" type="email" name="email" autocomplete="username" maxlength="254" required></label><label>Password (8+ characters)<input class="input" type="password" name="password" autocomplete="current-password" minlength="8"></label><div class="forward-auth-actions"><button class="btn btn-primary" name="intent" value="login" type="submit">Sign in</button><button class="btn btn-outline" name="intent" value="signup" type="submit">Create account</button><button class="btn btn-outline" name="intent" value="magic" type="submit">Email link</button><button class="btn btn-outline" name="intent" value="forgot" type="submit">Forgot password?</button></div></form><p class="small muted">An account may require email confirmation. Back up existing guest records before switching browsers.</p></section>`;
 const profile=window.ForwardAPI.snapshot().profile;
 return before+`<p class="small">Signed in as <strong>${escape(user.email||'Account')}</strong></p><p class="small muted">Sync status: <span id="cloud-status" class="pill">${blocked?'Conflict · resolve':dirty?'Changes pending':'Synced'}</span></p><div class="forward-auth-actions"><button id="sync-refresh" class="btn btn-outline btn-small" type="button">Check for updates</button><button id="sync-resolve" class="btn btn-outline btn-small" type="button" ${blocked?'':'hidden'}>Resolve conflict</button><button id="sync-logout" class="btn btn-outline btn-small" type="button">Sign out</button></div><hr><div class="panel-title">AI assistant permissions</div><p class="small muted">The LLM runs server-side when configured. Only your approved data categories may be included in a model request. Requests may be processed by the model provider. The assistant never performs a proposed action without your confirmation.</p><form id="forward-ai-consent">${shareOption('allowAi','Enable secure LLM assistant','Requires a configured server-side model key.',profile)}${shareOption('aiShareNotes','Allow note contents','Notes can contain sensitive information.',profile)}${shareOption('aiShareJournal','Allow journal entries','Journal reflections may be highly personal.',profile)}${shareOption('aiShareWellness','Allow wellness check-ins','Sleep, mood and activity information.',profile)}${shareOption('aiShareFinances','Allow financial entries','Amounts and categories from finance logs.',profile)}<button class="btn btn-primary" type="submit">Save AI permissions</button></form><p class="small muted">Local account caches are not encrypted on this device. Use a trusted device and export backups regularly.</p></section>`;
}
function refreshPanel(){
 if(location.hash!=='#settings')return;
 const main=$('#main');if(!main)return;
 $('#cloud-account')?.remove();const accountSlot=main.querySelector('#ed-settings-account');if(accountSlot){accountSlot.insertAdjacentHTML('afterbegin',panel());if(recoveryMode)window.ForwardEditorial?.select('settings','account');return;}const firstGrid=main.querySelector('.section-grid');if(firstGrid)firstGrid.insertAdjacentHTML('beforebegin',panel());else main.insertAdjacentHTML('afterbegin',panel());
}
async function askAgent(promptText){
 if(!client||!user)throw Error('Sign in to use the cloud AI assistant.');
 const text=String(promptText||'').trim();if(!text||text.length>1500)throw Error('Request must be 1–1500 characters.');
 if(!window.ForwardAPI.snapshot().profile.allowAi)throw Error('Enable AI access under Settings → AI permissions.');
 const accountId=user.id,epoch=currentAccountEpoch;
 await ensureSaved();
 if(epoch!==currentAccountEpoch||user?.id!==accountId)throw Error('Account changed. Please retry.');
 const {data,error}=await client.functions.invoke('forward-agent',{body:{prompt:text}});
 if(epoch!==currentAccountEpoch||user?.id!==accountId)throw Error('Account changed. Please retry.');
 if(error){
   // Supabase FunctionsHttpError includes the response. Display our safe,
   // actionable endpoint message instead of a generic HTTP failure.
   let message='';
   try{const body=await error.context?.json?.();if(typeof body?.error==='string')message=body.error.slice(0,300)}catch(_){}
   throw Error(message||error.message||'AI endpoint unavailable. Check the internet connection or use Local mode.');
 }
 if(!data||typeof data.answer!=='string')throw Error('Invalid response from AI endpoint.');
 const p=data.proposal;
 const allowed=new Set(['task.create','note.create','habit.complete','goal.increment','reminder.create','journal.create']);
 const proposal=p&&typeof p==='object'&&allowed.has(p.action)&&p.payload&&typeof p.payload==='object'&&!Array.isArray(p.payload)?{action:p.action,payload:p.payload}:null;
 return {answer:data.answer.slice(0,4500),proposal};
}
async function handleSubmit(e){
 if(e.target.id==='forward-auth'){
   e.preventDefault();const form=e.target,fd=new FormData(form),email=String(fd.get('email')||'').trim(),password=String(fd.get('password')||''),intent=e.submitter?.value||'login';
   if(!email)return toast('Email required',true);
   if((intent==='login'||intent==='signup')&&password.length<8)return toast('Password must have 8+ characters.',true);
   const b=e.submitter;if(b)b.disabled=true;
   try{
     let result;
     if(intent==='signup')result=await client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
     else if(intent==='magic')result=await client.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});
     else if(intent==='forgot')result=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
     else result=await client.auth.signInWithPassword({email,password});
     if(result.error)throw result.error;
     toast(intent==='forgot'?'If the account exists, check your email for the password-reset link.':intent==='magic'?'If the account exists, check your email for the sign-in link.':intent==='signup'?'Check your email if confirmation is required.':'Signed in. Syncing workspace…');
   }catch(err){toast(err.message||'Sign-in failed',true)}finally{if(b)b.disabled=false;}
 }else if(e.target.id==='forward-password-reset'){
   e.preventDefault();
   if(!recoveryMode||!client||!user)return toast('Reset session unavailable. Request a new password-reset email.',true);
   const form=e.target,fd=new FormData(form),nextPassword=String(fd.get('new-password')||''),confirmPassword=String(fd.get('confirm-password')||'');
   if(nextPassword.length<8||nextPassword.length>128)return toast('Use a password of 8–128 characters.',true);
   if(nextPassword!==confirmPassword)return toast('Passwords do not match.',true);
   const b=form.querySelector('button[type="submit"]');if(b)b.disabled=true;
   try{
     const {error}=await client.auth.updateUser({password:nextPassword});
     if(error)throw error;
     recoveryMode=false;
     toast('Password updated. Your account is ready.');
     refreshPanel();
   }catch(err){toast(err.message||'Could not update password.',true)}finally{if(b)b.disabled=false;}
 }else if(e.target.id==='forward-ai-consent'){
   e.preventDefault();if(!user)return toast('Sign in first.',true);
   const fields=new FormData(e.target),next=window.ForwardAPI.snapshot();
   for(const key of ['allowAi','aiShareNotes','aiShareJournal','aiShareWellness','aiShareFinances'])next.profile[key]=fields.has(key);
   window.ForwardAPI.acceptCloudSnapshot(next);queueSave();toast('AI permissions saved.');refreshPanel();
 }
}
function attach(){
 document.addEventListener('submit',e=>void handleSubmit(e));
 document.addEventListener('click',e=>{
   const googleButton=e.target.closest('#forward-google-signin');
   if(googleButton){
     if(!client)return toast('Cloud sign-in is unavailable.',true);
     googleButton.disabled=true;
     void client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}})
       .then(({error})=>{if(error)throw error;})
       .catch(err=>{googleButton.disabled=false;toast(err.message||'Google sign-in failed. Enable the Google provider in Supabase.',true);});
     return;
   }
   if(e.target.closest('#sync-logout')){if((dirty||blocked)&&!confirm('Unsynced edits may remain only in this browser. Export a backup before signing out. Continue?'))return;void (async()=>{await window.ForwardLearning?.disablePushForSignOut();await client?.auth.signOut()})().catch(e=>toast(e.message||'Sign out failed. Please retry.',true));return;}
   if(e.target.closest('#sync-refresh')){if(dirty||blocked)return toast('Save or resolve changes before refreshing.',true);void refreshRemote().then(()=>toast('Cloud checked.')).catch(x=>toast(x.message,true));return;}
   if(e.target.closest('#sync-resolve')){void resolveConflict().catch(x=>toast(x.message,true));return;}
 });
 window.addEventListener('forward:data-changed',()=>queueSave());
 window.addEventListener('hashchange',()=>{if(location.hash==='#settings')setTimeout(refreshPanel,0)});
 window.addEventListener('forward:account-changed',refreshPanel);
}
async function init(){
 if(!active){ready=true;status('Local only · sign-in not configured');return;}
 if(!window.supabase?.createClient){ready=true;status('Offline / cloud SDK unavailable','warning');return;}
 client=window.supabase.createClient(config.supabaseUrl,config.supabasePublishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 client.auth.onAuthStateChange((event,session)=>{
   if(event==='PASSWORD_RECOVERY'){recoveryMode=true;setTimeout(()=>{if(location.hash!=='#settings')location.hash='#settings';refreshPanel();},0);}
   if(event==='SIGNED_OUT')recoveryMode=false;
   if(['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT','PASSWORD_RECOVERY'].includes(event))setTimeout(()=>void handleSession(session),0);
 });
 const {data:{session},error}=await client.auth.getSession();if(error)throw error;
 await handleSession(session);ready=true;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(user&&dirty)void flush();else void refreshRemote().catch(()=>{})}});
 setInterval(()=>{if(user){if(dirty)void flush();else void refreshRemote().catch(()=>{})}},25000);
 window.addEventListener('online',()=>{if(user){if(dirty)void flush();else void refreshRemote().catch(()=>{})}});
}
// All storage access remains authenticated; object keys only address the active account.
const FILE_LIMIT=6*1024*1024,VIDEO_LIMIT=25*1024*1024;
const fileTypes=Object.freeze({'pdf':'application/pdf','png':'image/png','jpg':'image/jpeg','jpeg':'image/jpeg','webp':'image/webp','gif':'image/gif','txt':'text/plain','csv':'text/csv','docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation','webm':'audio/webm','m4a':'audio/mp4','mp4':'video/mp4','mov':'video/quicktime','ogg':'audio/ogg','mp3':'audio/mpeg','wav':'audio/wav','aac':'audio/aac','flac':'audio/flac'});
const fileMime=(name,declaredType='')=>{const ext=String(name).split('.').pop().toLowerCase();const base=Object.hasOwn(fileTypes,ext)?fileTypes[ext]:'';if(!base)return '';if(ext==='webm'&&declaredType==='video/webm')return 'video/webm';if(ext==='mp4'&&declaredType==='audio/mp4')return 'audio/mp4';return base};
const fileLimitFor=mime=>String(mime||'').startsWith('video/')?VIDEO_LIMIT:FILE_LIMIT;
const fileKeyOK=name=>typeof name==='string'&&/^[a-f0-9-]{36}__[a-z]+__[A-Za-z0-9_-]{1,80}__[A-Za-z0-9_.-]{1,120}$/.test(name)&&!name.includes('..');
async function fileOperation(fn){
 if(!client||!user)throw Error('Sign in to access private files.');
 const epoch=currentAccountEpoch,id=user.id,bucket=client.storage.from('forward-files');
 const {data,error}=await fn(bucket,id);
 if(epoch!==currentAccountEpoch||id!==user?.id)throw Error('Account changed. Please try again.');
 if(error)throw error;
 return data;
}
const files={
 limit:FILE_LIMIT,videoLimit:VIDEO_LIMIT,mime:fileMime,limitFor:fileLimitFor,
 async list(offset=0,limit=50){return fileOperation((bucket,id)=>bucket.list(id,{limit,offset,sortBy:{column:'created_at',order:'desc'}}))},
 async listAll(){const rows=[];for(let offset=0;offset<500;offset+=100){const page=await files.list(offset,100);if(!page?.length)break;rows.push(...page);if(page.length<100)break}return rows},
 async upload(file,link='none:unlinked'){
  const mime=fileMime(file?.name,file?.type),max=fileLimitFor(mime),base=String(file?.name||'').replace(/[^A-Za-z0-9_.-]/g,'_').replace(/\.{2,}/g,'.').slice(-120);
  const [kind,record]=String(link).split(':');
  if(!mime||!file?.size||file.size>max)throw Error(mime.startsWith('video/')?'Video files must be 25 MB or smaller.':'Choose a supported file up to 6 MB.');
  if(!['none','idea','project','watch','collection','note','task','journal'].includes(kind)||!/^[A-Za-z0-9_-]{1,80}$/.test(record)||record.includes('__'))throw Error('Invalid linked record.');
  const key=crypto.randomUUID()+'__'+kind+'__'+record+'__'+base;
  if(!fileKeyOK(key))throw Error('Invalid file name.');
  return fileOperation((bucket,id)=>bucket.upload(id+'/'+key,file,{contentType:mime,cacheControl:'0',upsert:false}));
 },
 async download(name){if(!fileKeyOK(name))throw Error('Invalid file.');return fileOperation((bucket,id)=>bucket.download(id+'/'+name))},
 async remove(name){if(!fileKeyOK(name))throw Error('Invalid file.');return fileOperation((bucket,id)=>bucket.remove([id+'/'+name]))}
};
// Only explicit device enrollment registers a Web Push endpoint; no AI access.
const dailyPush={
 async status(endpoint){if(!client||!user||!endpoint)return false;const epoch=currentAccountEpoch,id=user.id;const {data,error}=await client.from('forward_daily_push').select('endpoint').eq('endpoint',endpoint).eq('user_id',id).maybeSingle();if(epoch!==currentAccountEpoch||user?.id!==id)return false;if(error)throw error;return !!data},
 async enroll(subscription){
  if(!client||!user)throw Error('Sign in to enable background notifications.');
  const id=user.id,epoch=currentAccountEpoch;
  await ensureSaved();if(epoch!==currentAccountEpoch||user?.id!==id)throw Error('Account changed.');
  const {endpoint,keys}=subscription.toJSON();
  if(!/^https:\/\/fcm\.googleapis\.com\/fcm\/send\/[A-Za-z0-9_:%.-]+$/.test(endpoint)||!keys?.p256dh||!keys?.auth)throw Error('Use Android Chrome for background push, or calendar reminders.');
  const {error}=await client.from('forward_daily_push').upsert({endpoint,user_id:id,p256dh:keys.p256dh,auth:keys.auth},{onConflict:'endpoint'});
  if(epoch!==currentAccountEpoch||user?.id!==id)throw Error('Account changed.');if(error)throw error;
 },
 async remove(endpoint){if(!client||!user||!endpoint)return;const id=user.id;const {error}=await client.from('forward_daily_push').delete().eq('endpoint',endpoint).eq('user_id',id);if(error)throw error;}
};
window.ForwardCloud={enabled:()=>active,ready:()=>ready,signedIn:()=>!!user,email:()=>user?.email||'',askAgent,files,dailyPush,onRender:page=>{if(page==='settings')refreshPanel()},flush,refresh:refreshRemote};
if(!window.__FORWARD_TEST__){attach();void init().catch(e=>{ready=true;status('Cloud connection error','error');toast(e.message,true)})}
})();
