/* Daily Challenge: offline questions, account-synced preferences, opt-in device push. */
(()=>{
'use strict';
const Q=window.ForwardQuestions,api=()=>window.ForwardAPI,cloud=()=>window.ForwardCloud;
const PUBLIC_KEY='BBahw6s9OfaJ_42wFDeVC63cG68LVHY5mN7HAEZhGX7-n8FM-pthN0iDiX3YhQdxi8YAY2up23lSPnJHXLns3gg';
const DEVICE='forward-daily-push-account-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prefs=()=>api().snapshot().dailyLearning;
const account=()=>api().activeAccount();
let previewChoice=null,previewTopic='',statusEpoch=0,busy=false,notice='';
function supported(){return 'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window}
function boundAccount(){try{return localStorage.getItem(DEVICE)}catch{return null}}
function bindAccount(id){try{id?localStorage.setItem(DEVICE,id):localStorage.removeItem(DEVICE)}catch{}}
async function registration(){if(!supported())throw Error('Web push is not supported here. Use Android Chrome or calendar.');return Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Offline app is not ready. Reload and try again.')),7000))])}
function keyBytes(value){return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4)),x=>x.charCodeAt(0))}
function options(q,choice,preview=false){return q.options.map((o,i)=>{const answered=choice!==null;return '<button type="button" class="learn-option '+(answered?(o.correct?'learn-correct':choice===i?'learn-incorrect':''):'')+'" data-learn-choice="'+i+'" data-question="'+esc(q.id)+'" '+(answered?'disabled':'')+'><span class="learn-letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(o.text)+'</span>'+(answered&&o.correct?'<span class="learn-indicator">✓</span>':answered&&choice===i?'<span class="learn-indicator">×</span>':'')+'</button>'}).join('')}
function explanation(q,choice){return choice===null?'':'<div class="learn-explanation"><strong>'+ (q.options[choice]?.correct?'Correct!':'Here’s how to think about it')+'</strong><p>'+esc(q.explanation)+'</p></div>'}
function render(){
 const p=prefs(),day=Q.dayNow(),future=day<Q.START,stat=Q.stats(p.answers,day),r=p.answers[day];
 if(previewTopic!==p.topic){previewTopic=p.topic;previewChoice=null}
 const q=future?Q.question('2027-12-30',p.topic):r?(Q.questionForRecord(day,r)||Q.question(day,p.topic)):Q.question(day,p.topic),choice=future?previewChoice:r?r.choice:null;
 const missed=Object.entries(p.answers).filter(([,r])=>!r.correct&&!r.reviewed).sort(([a],[b])=>b.localeCompare(a));
 return '<div class="page-heading"><div><h1>Daily Challenge</h1><p>One question. A little sharper every day.</p></div></div><div class="learn-stats"><div><span>Current streak</span><strong>'+stat.streak+' <small>days</small></strong></div><div><span>Answered</span><strong>'+stat.answered+'</strong></div><div><span>Accuracy</span><strong>'+(stat.answered?stat.accuracy+'%':'—')+'</strong></div></div><div class="learn-grid"><section class="panel learn-question"><div class="learn-meta"><span class="learn-topic">'+esc(Q.topics[q.topic])+'</span><span>'+ (future?'Practice preview · starts 1 Jan 2027':esc(day)+' · India time')+'</span></div><h2>'+esc(q.prompt)+'</h2><div class="learn-options">'+options(q,choice,future)+'</div>'+explanation(q,choice)+(future?'<p class="learn-hint">Try a sample now. Your streak starts January 1 and this preview is not counted.</p>':choice===null?'<p class="learn-hint">Choose one answer. Your first attempt counts toward your accuracy.</p>':'<p class="learn-hint">Done for today. Come back tomorrow for your next question.</p>')+'</section><section class="panel learn-settings"><h2>My learning plan</h2><form id="learn-settings"><label class="field">Daily topic<select class="input" name="topic">'+Object.entries(Q.topics).map(([k,v])=>'<option value="'+k+'" '+(p.topic===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label class="field">Daily notification · IST<input class="input" type="time" name="time" required value="'+esc(p.time)+'"></label><button type="submit" class="btn btn-primary btn-small">Save preferences</button></form><div class="learn-notifications"><h3>Phone notifications</h3><p id="learn-notification-status" aria-live="polite">Checking this device…</p><div class="learn-actions"><button type="button" id="learn-enable" class="btn btn-outline btn-small">Enable push</button><button type="button" id="learn-disable" class="btn btn-outline btn-small" hidden>Disable</button><button type="button" id="learn-calendar" class="btn btn-outline btn-small">Calendar reminder</button></div><p class="learn-hint">Android Chrome · normal phone notification, not an exact alarm. Calendar is a fallback.</p><p id="learn-notice" role="status">'+esc(notice)+'</p></div></section></div><details class="panel learn-review"><summary>Review mistakes <span>'+missed.length+' to review</span></summary>'+(missed.length?missed.slice(0,30).map(([date,r])=>{const item=Q.questionForRecord(date,r);return item?'<div class="learn-mistake"><small>'+esc(date)+' · '+esc(Q.topics[item.topic])+'</small><h3>'+esc(item.prompt)+'</h3><p>Correct: '+esc(item.options.find(x=>x.correct)?.text)+'</p><p>'+esc(item.explanation)+'</p><button type="button" class="btn btn-outline btn-small" data-learn-review="'+esc(date)+'">Mark reviewed</button></div>':''}).join(''):'<p class="learn-hint">Incorrect daily answers will appear here for review. Your original score stays unchanged.</p>')+'</details>';
}
function say(message){notice=message;const e=document.getElementById('learn-notice');if(e)e.textContent=message}
async function refreshStatus(){
 const e=document.getElementById('learn-notification-status'),enable=document.getElementById('learn-enable'),disable=document.getElementById('learn-disable'),epoch=++statusEpoch;if(!e)return;
 let message='Not enabled on this device.',active=false;
 if(!account())message='Sign in to enable background notifications, or use calendar.';
 else if(!supported())message='This browser does not support push. Use calendar or Android Chrome.';
 else if(Notification.permission==='denied')message='Notifications are blocked. Allow them in browser settings, then try again.';
 else if(Notification.permission==='granted')try{const reg=await registration(),s=await reg.pushManager.getSubscription();active=!!s&&boundAccount()===account()&&await cloud().dailyPush.status(s.endpoint);if(active)message='Push enabled on this device.'}catch{message='Could not verify push. Try again or use calendar.'}
 if(epoch!==statusEpoch||!e.isConnected)return;e.textContent=message;enable.hidden=active;enable.disabled=busy||!account()||!supported();disable.hidden=!active;disable.disabled=busy;
}
async function enablePush(){
 if(busy)return;busy=true;const id=account();let created=null;
 try{
  if(!id||!cloud()?.signedIn())throw Error('Sign in first.');
  if(!supported())throw Error('Use Android Chrome or calendar.');
  if(await Notification.requestPermission()!=='granted')throw Error('Notification permission was not granted.');
  const reg=await registration();if(account()!==id)throw Error('Account changed.');
  let sub=await reg.pushManager.getSubscription();
  if(sub&&boundAccount()!==id){await sub.unsubscribe();sub=null}
  if(!sub){sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(PUBLIC_KEY)});created=sub}
  if(account()!==id)throw Error('Account changed.');
  const chosen=prefs();api().transact('learning.settings',{topic:chosen.topic,time:chosen.time});
  await cloud().dailyPush.enroll(sub);if(account()!==id)throw Error('Account changed.');
  bindAccount(id);say('Push enabled. Your next unanswered question is scheduled at your saved time from January 1.');
  try{await reg.showNotification('FORWARD notifications enabled',{body:'Daily Challenge notifications begin January 1, 2027.',icon:'./icon-192.png',data:{kind:'daily-challenge'}})}catch{}
 }catch(e){if(created)try{await created.unsubscribe()}catch{}say(e.message||'Could not enable push. Try the calendar fallback.')}
 finally{busy=false;void refreshStatus()}
}
async function disablePush(){
 if(!supported())return;const reg=await registration(),sub=await reg.pushManager.getSubscription();
 if(sub){let error;try{await cloud()?.dailyPush.remove(sub.endpoint)}catch(e){error=e}const revoked=await sub.unsubscribe();if(!revoked&&error)throw Error('Could not disable push. Try again online.')}
 bindAccount(null);
}
async function disablePushForSignOut(){if(boundAccount()!==account()||!boundAccount())return;await disablePush()}
function calendar(){
 const p=prefs();let day=Q.dayNow();if(day<Q.START)day=Q.START;
 let when=new Date(day+'T'+p.time+':00+05:30');if(when.getTime()<Date.now())when=new Date(when.getTime()+864e5);
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FORWARD//Daily Challenge//EN','BEGIN:VEVENT','UID:forward-daily-challenge-'+p.time.replace(':','')+'@forward-2027.vercel.app','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(when),'DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:FORWARD Daily Challenge','DESCRIPTION:Answer one question in FORWARD. https://forward-2027.vercel.app/#learn','URL:https://forward-2027.vercel.app/#learn','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Time for your daily question','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const url=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='forward-daily-challenge.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);say('Import the downloaded calendar file in your calendar app and confirm alerts. Remove the old event if you change your time.');
}
document.addEventListener('submit',e=>{if(e.target.id!=='learn-settings')return;e.preventDefault();const form=new FormData(e.target);try{api().transact('learning.settings',{topic:String(form.get('topic')),time:String(form.get('time'))});say('Preferences saved. If signed in, they sync with your account.')}catch(e){say(e.message)}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-learn-choice')){const choice=Number(b.dataset.learnChoice);try{if(Q.dayNow()<Q.START){previewChoice=choice;api().refresh()}else api().transact('learning.answer',{id:b.dataset.question,choice})}catch(err){say(err.message)}}
 else if(b.hasAttribute('data-learn-review')){try{api().transact('learning.review',{day:b.dataset.learnReview});const details=document.querySelector('.learn-review');if(details)details.open=true}catch(err){say(err.message)}}
 else if(b.id==='learn-enable')void enablePush();
 else if(b.id==='learn-disable')void disablePush().then(()=>{say('Push disabled.');return refreshStatus()}).catch(e=>say(e.message));
 else if(b.id==='learn-calendar')calendar();
});
window.addEventListener('forward:account-changed',()=>{previewChoice=null;notice='';++statusEpoch;if(location.hash==='#learn')api().refresh()});
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.type==='forward:open-challenge')api().navigate('learn')});
let lastDay=Q.dayNow();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&location.hash==='#learn'){const now=Q.dayNow();if(now!==lastDay){lastDay=now;api().refresh()}else void refreshStatus()}});
window.ForwardLearning={render,disablePushForSignOut,onRender(page){if(page==='learn')void refreshStatus();if(page==='overview'){const h=document.querySelector('#main .page-heading');if(h&&!h.querySelector('[data-nav="learn"]')){const b=document.createElement('button');b.className='btn btn-outline btn-small learn-shortcut';b.dataset.nav='learn';b.textContent='Daily Challenge';h.append(b)}}}};
if(location.hash==='#learn'||!location.hash||location.hash==='#overview')api().refresh();
})();
