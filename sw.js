/* FORWARD 2027 PWA — network-first with offline cache fallback. */
const CACHE='forward-2027-v22';
const ASSETS=['./','./index.html','./app.css','./enhancements.css','./design-system.css','./editorial.css','./blueprint.css','./dm-sans-regular.ttf','./dm-sans-bold.ttf','./editorial.js','./app.js','./companion.js','./cloud-config.js','./cloud.js','./media.js','./daily-questions.js','./daily-sparks.js','./learning.js','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
const ASSET_PATHS=new Set(ASSETS.map(asset=>new URL(asset,self.location.href).pathname));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('forward-2027-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  // OAuth callbacks, verification codes and recovery URLs must never enter Cache Storage.
  event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>caches.match('./index.html').then(cached=>cached||Response.error())));
  return;
 }
 if(!ASSET_PATHS.has(url.pathname))return;
 // Refresh online source; preserve the shell for offline usage.
 event.respondWith(fetch(request,{cache:'no-cache'}).then(response=>{
  if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)));}
  return response;
 }).catch(()=>caches.match(request).then(cached=>cached||Response.error())));
});

// Open the relevant page from an OS notification, without navigating away from unsaved edits.
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async clients=>{
  const existing=clients.find(client=>new URL(client.url).origin===self.location.origin);
  if(existing){await existing.focus();if(event.notification.data?.kind==='daily-challenge')existing.postMessage({type:'forward:open-challenge'});return;}
  return self.clients.openWindow(new URL(event.notification.data?.kind==='daily-challenge'?'./#learn':'./index.html#reminders',self.location.href).href);
 }));
});

// Daily questions are nonsensitive curated content, delivered only after opt-in.
self.addEventListener('push',event=>{
 let data;try{data=event.data?.json()}catch{return}
 if(data?.kind!=='daily-challenge'||typeof data.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.date))return;
 const title='FORWARD · Daily Challenge',body=typeof data.body==='string'?data.body.slice(0,220):'Your daily question is ready.';
 event.waitUntil(self.registration.showNotification(title,{body,icon:'./icon-192.png',badge:'./icon-192.png',tag:'forward-daily-'+data.date,data:{kind:'daily-challenge'}}));
});
