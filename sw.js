const C='ghabel-pardakht-v5';
const CORE=['./','font/BYekan.ttf','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ghabel-pardakht-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// cache-first برای فایل‌های خود برنامه؛ فایل‌های خواندن قیمت (tesseract) هم بعد از اولین بار ذخیره می‌شوند
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),same=u.origin===location.origin,cdn=u.hostname==='cdn.jsdelivr.net'||u.hostname==='tessdata.projectnaptha.com';
  if(!same&&!cdn)return;
  e.respondWith(caches.open(C).then(async c=>{
    const m=await c.match(e.request,{ignoreSearch:same});
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>null);
    if(m){e.waitUntil(net);return m}
    const r=await net;if(r)return r;
    if(e.request.mode==='navigate')return (await c.match('index.html',{ignoreSearch:true}))||Response.error();
    return Response.error();
  }));
});
