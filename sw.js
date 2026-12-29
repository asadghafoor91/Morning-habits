// Keeps a copy of the app on the phone so it opens instantly, even offline.
// It opens the saved copy first, then quietly fetches any update for next time.
const CACHE='morning-v29';
const FILES=['./','manifest.webmanifest','david-180.png','david-192.png','david-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('morning-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)) return;
  const key=e.request.mode==='navigate'?self.registration.scope:e.request.url;
  const update=caches.open(CACHE).then(async c=>{
    const r=await fetch(key,{cache:'no-cache'});
    if(r.ok) await c.put(key,r.clone());
    return r;
  });
  e.waitUntil(update.catch(()=>{}));
  e.respondWith(caches.match(key).then(hit=>hit||update));
});
/* A finish alert from the server (see the alerts folder). Quiet if Today is on screen, where the chord plays instead. */
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let n=e.notification;                            // iOS 18.4 and later read the message themselves
  if(!n) try{n=e.data.json().notification;}catch(x){}
  const open=(await self.clients.matchAll({type:'window'})).some(c=>c.visibilityState==='visible');
  await self.registration.showNotification(n?.title||'Habit finished',{body:n?.body||'Open Today to tick it off.',icon:'david-192.png',silent:open});
})()));
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')));
});
