// PokeIndex móvil: la app abre al momento con la versión guardada y la nueva se guarda por detrás;
// los datos, primero la red (siempre al día); fotos de TCGdex, primero lo guardado
const C='pi-movil-1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){const key=u.origin+u.pathname;
    /* v252 · la página de la app (sin ?v=, que es cuando se está actualizando): primero lo guardado */
    const page=(r.mode==='navigate'||/\/(index\.html|scan\.html)?$/.test(u.pathname))&&!/\/data\//.test(u.pathname)&&!u.searchParams.has('v');
    if(page){e.respondWith(caches.open(C).then(c=>c.match(key).then(hit=>{
        const net=fetch(r.url,{cache:'no-store'}).then(res=>{if(res.ok)c.put(key,res.clone());return res});
        if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net.catch(()=>new Response('',{status:504}))})));return}
    /* v254 · fotos grandes con su versión (?v=): primero lo guardado en el móvil */
    if(/\/data\/hq\//.test(u.pathname)&&u.searchParams.has('v')){e.respondWith(caches.open(C).then(c=>c.match(r.url).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r.url,res.clone());return res}))));return}
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}return res}).catch(()=>caches.open(C).then(c=>c.match(key)).then(x=>x||new Response('',{status:504}))));return}
  /* v253 · letras de Google guardadas en el móvil: la app se ve igual sin conexión */
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(C).then(c=>c.match(r.url).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r.url,res.clone());return res}))));return}
  if(/(^|\.)tcgdex\.net$/.test(u.hostname)&&/\.(webp|png|jpg|jpeg)$/i.test(u.pathname)){
    e.respondWith(caches.open(C).then(c=>c.match(r.url).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r.url,res.clone());return res}))))}});
