const C='quran-v25';
const CORE=['./','./index.html'];
const OPT=['./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png','./icon-maskable-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(C).then(async c=>{
      await c.addAll(CORE);
      await Promise.all(OPT.map(u=>c.add(u).catch(()=>{})));
    }).then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(
    caches.match(r,{ignoreSearch:true}).then(cached=>{
      if(cached)return cached;
      return fetch(r).then(res=>{
        if(res&&res.ok){
          const cp=res.clone();
          caches.open(C).then(c=>c.put(r,cp));
        }
        return res;
      }).catch(()=>caches.match('./index.html'));
    })
  );
});
