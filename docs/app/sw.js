// Internet d'abord : l'appli est toujours à jour. Sans réseau, la dernière version vue s'ouvre quand même.
const C='contre-marche-b';
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C);try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){const k=r.clone();await c.delete(e.request,{ignoreSearch:true});await c.put(e.request,k)};return r}catch(x){const v=await c.match(e.request,{ignoreSearch:true});if(v)return v;throw x}})())});
