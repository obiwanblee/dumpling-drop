const group='dumpling-'+self.registration.scope+'-';
const build='01123e161fca6bad',version='0.5.3',name=group+build;
const files=['manifest.webmanifest','icon-192.png','icon-512.png','maskable.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // Both entry points must deliver the exact same release. Do not promote
 // a partially published page if a CDN edge still has the previous build.
 const page=await fetch('./index.html?release='+build,{cache:'no-store'});
 if(!page.ok||!(await page.clone().text()).includes('name="dd-build" content="'+version+' '+build+'"'))throw Error('Release not ready');
 const cache=await caches.open(name);
 await cache.addAll(files.map(s=>new Request(s,{cache:'reload'})));
 await cache.put('index.html',page.clone());
 await cache.put('./',page);
 // Switching the cache does not navigate any already-running games.
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const old of await caches.keys())if(old.startsWith(group)&&old!==name)await caches.delete(old);
})()));
self.addEventListener('message',e=>{
 if(e.data==='dd-version'&&e.ports[0])e.ports[0].postMessage({build,version});
});
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 // Leave the manual update route outside the offline cache.
 const file=url.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(file!==''&&file!=='index.html'&&!files.includes(file))return;
 e.respondWith((async()=>{
  const cache=await caches.open(name);
  const cached=await cache.match(req,{ignoreSearch:true});
  if(cached)return cached;
  return fetch(req);
 })());
});
