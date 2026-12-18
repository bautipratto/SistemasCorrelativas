const C="correlativas-v5";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const guardar=(req,r)=>{if(r&&(r.ok||r.type==="opaque")){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r};
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  // La página: primero internet (así siempre se ve la última versión); sin conexión, la copia guardada.
  if(e.request.mode==="navigate"){
    e.respondWith(fetch(e.request).then(r=>guardar(e.request,r)).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match("index.html"))));
    return;
  }
  // Íconos, fuentes y demás: primero la copia guardada (rápido) y se actualiza en segundo plano.
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>guardar(e.request,r)).catch(()=>hit);
    return hit||net;
  }));
});
