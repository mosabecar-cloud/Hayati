// يحفظ ملفات التطبيق على الجهاز ليعمل بدون إنترنت بعد أول فتح
const CACHE='hayati-v10';
const FILES=['./','./index.html','./manifest.json','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 // صفحة التطبيق: الشبكة أولًا لتصلك التحديثات، والنسخة المحفوظة عند انقطاع الإنترنت
 if(req.mode==='navigate'){
  e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return r})
   .catch(()=>caches.match('./index.html',{ignoreSearch:true})));
  return;
 }
 // باقي الملفات (الأيقونات والخطوط): المحفوظ أولًا ثم الشبكة
 e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{
  if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r
 }).catch(()=>hit)));
});
