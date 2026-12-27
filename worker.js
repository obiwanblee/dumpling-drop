const group='dumpling-'+self.registration.scope+'-';
const name=group+'c71b9eb7bbb2c392';
const files=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','maskable.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(files.map(s=>new Request(s,{cache:'reload'})));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(group)&&old!==name)await caches.delete(old);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const cache=await caches.open(name);
  const cached=await cache.match(req,{ignoreSearch:true});
  if(cached)return cached;
  try{return await fetch(req)}
  catch(err){if(req.mode==='navigate')return cache.match('./');throw err}
 })());
});
