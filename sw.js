// 每次更新 app 都要改這個版本號，手機才會下載新版
const VERSION='15';
const PRE='novel-reader-',APP=PRE+'app-'+VERSION,FONT=PRE+'fonts';
const COVERS=['books','london','leaves','city','shelves','mountain','lodge','castle','town','church','chapel','maze','library','round','gallery'].flatMap(k=>[0,1,2].map(i=>`covers/${k}-${i}.webp`));
const FILES=['./',...COVERS,'manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];

self.addEventListener('install',e=>e.waitUntil(
  caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));

self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PRE)&&k!==APP&&k!==FONT).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate')return e.respondWith(caches.open(APP).then(c=>c.match('./')).then(m=>m||fetch(r)));
  if(u.origin===location.origin)return e.respondWith(caches.open(APP).then(c=>c.match(r)).then(m=>m||fetch(r)));
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(FONT).then(async c=>{
    const m=await c.match(r);if(m)return m;const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}));
});
