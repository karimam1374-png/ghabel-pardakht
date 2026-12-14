const C='ghabel-pardakht-v6';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ghabel-pardakht-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// صفحه‌ی اصلی: اول اینترنت (تا همیشه جدیدترین نسخه)، اگر نبود از حافظه؛ بقیه: اول حافظه
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),same=u.origin===location.origin,cdn=u.hostname==='cdn.jsdelivr.net'||u.hostname==='tessdata.projectnaptha.com';
  if(!same&&!cdn)return;
  const page=same&&(e.request.mode==='navigate'||/\/(index\.html|manifest\.json)?$/.test(u.pathname));
  e.respondWith(caches.open(C).then(async c=>{
    const m=await c.match(e.request,{ignoreSearch:same});
    const net=()=>fetch(e.request,page?{cache:'no-cache'}:undefined).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>null);
    if(page){const r=await Promise.race([net(),new Promise(ok=>setTimeout(()=>ok(null),4000))]);return r||m||(await c.match('index.html',{ignoreSearch:true}))||Response.error()}
    if(m){e.waitUntil(net());return m}
    return (await net())||Response.error();
  }));
});
