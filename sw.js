/* FORWARD 2027 PWA — network-first with offline cache fallback. */
const CACHE='forward-2027-v5';
const ASSETS=['./','./index.html','./app.css','./enhancements.css','./design-system.css','./app.js','./companion.js','./cloud-config.js','./cloud.js','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
const ASSET_PATHS=new Set(ASSETS.map(asset=>new URL(asset,self.location.href).pathname));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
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
