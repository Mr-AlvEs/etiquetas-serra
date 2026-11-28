const C='etq-v1';
const SCOPE=self.registration.scope;
const ASSETS=['./','manifest.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,SCOPE).href);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='etq-share').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keep=(req,r)=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r};
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.pathname.endsWith('/share')){
    e.respondWith((async()=>{
      try{const f=await e.request.formData();const file=f.getAll('lista').find(x=>x&&x.size);
        if(file){const c=await caches.open('etq-share');await c.put(new URL('shared-file',SCOPE).href,new Response(file,{headers:{'x-name':encodeURIComponent(file.name||'lista.csv')}}))}}catch(err){}
      return Response.redirect(new URL('./?shared=1',SCOPE).href,303)})());
    return;
  }
  if(e.request.method!=='GET')return;
  if(u.origin===location.origin){
    if(u.pathname.endsWith('/ping'))return;
    e.respondWith(fetch(e.request).then(r=>keep(e.request,r)).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match(new URL('./',SCOPE).href))));
  }else if(/cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.host)){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>keep(e.request,r))));
  }
});
