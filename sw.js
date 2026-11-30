/* FormTrack offline service worker – 2026.11.30-1635 */
const CACHE='formtrack-2026.11.30-1635';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const page = r.mode==='navigate' || /\/(index\.html)?$/.test(new URL(r.url).pathname);
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(page){ /* app page: open the saved copy at once (fast, works offline); a new version comes with the new sw.js and the page reloads itself once */
      const saved=(await c.match('./index.html')) || (await c.match(r,{ignoreSearch:true}));
      if(saved) return saved;
      try{ const res=await fetch(r,{cache:'no-store'}); if(res&&res.ok){ c.put('./index.html',res.clone()); return res; } }catch(err){}
      return Response.error();
    }
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{ if(res && (res.ok || res.type==='opaque')) c.put(r,res.clone()); return res; }).catch(()=>hit);
    return hit || net;
  }));
});
