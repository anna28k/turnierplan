// Mit Internet immer die neueste Version, ohne Internet (oder bei sehr lahmem Netz) die gespeicherte.
const C="turnier-2",F=["./","index.html","style.css","plan.js","capacitor.js","geraet.js","app.js","manifest.webmanifest","fonts/archivo.woff2","icons/icon-192.png","icons/icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("turnier-")&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const q=e.request;if(q.method!="GET"||new URL(q.url).origin!=location.origin)return;
 const alt=()=>caches.open(C).then(c=>c.match(q,{ignoreSearch:true}));
 const netz=fetch(q.url,{cache:"no-cache"}).then(async r=>{if(r.ok&&!r.redirected){const k=r.clone();await caches.open(C).then(c=>c.put(q.url.split(/[?#]/)[0],k)).catch(()=>{})}return r});
 e.waitUntil(netz.catch(()=>{}));
 e.respondWith((async()=>{
  const r=await Promise.race([netz.catch(()=>null),new Promise(f=>setTimeout(f,3000))]);
  if(r?.ok)return r;
  return await alt()||r||netz;
 })())});
