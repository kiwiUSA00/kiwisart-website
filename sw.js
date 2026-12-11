/* Kiwi's Art Games app: games only. Network first (always the live site), saved copy only when offline. */
const V='kg-v4',PRE=['/games/','/games/manifest.webmanifest','/games/icons/icon-192.png'];
const ART=/^\/(?:$|index\.html$|about|commission|contact|events|gallery|colouring|images\/|404)/;   // art site: left to the browser
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||ART.test(u.pathname))return;   // leaderboards, analytics, art pages: never cached
  const fresh=r.mode==='navigate'||/\.(?:html|js|webmanifest)$|\/$/.test(u.pathname);   // pages and scripts: always ask the site for the newest copy
  e.respondWith((fresh?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;})
    .catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('/games/'):Response.error()))));});
