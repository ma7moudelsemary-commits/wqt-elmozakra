const C="wm-v88",
  LOCAL=["./","index.html","manifest.json","style.css","js/core.js","js/native.js","js/data.js","js/timer.js","js/chat.js","js/stories.js","js/games.js","js/boot.js","js/extras.js","js/rooms.js","js/admin.js","js/chat2.js","js/lesson-live.js","js/lesson-admin.js","js/admin-watch.js","js/people.js","js/welcome.js","js/global.js","js/gender.js","js/ota.js","js/i18n.js","js/lang-en.js","icon-192.png","icon-512.png","icon-maskable-192.png","icon-maskable-512.png"],
  SB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2",
  FONT_CSS=["https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800;900&display=swap","https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Reem+Kufi:wght@500;700&family=Lalezar&family=El+Messiri:wght@500;700&family=Amiri:wght@400;700&display=swap"];

// تخزين كل اللي الموقع محتاجه مسبقاً: ملفات الموقع + مكتبة supabase + خط Cairo (الـ CSS وملفات الخط)
async function precache(){
  const c=await caches.open(C);
  await Promise.all(LOCAL.map(u=>c.add(u).catch(()=>{})));
  await c.add(new Request(SB,{mode:"cors"})).catch(()=>{});
  for(const F of FONT_CSS){
    try{
      const r=await fetch(F,{mode:"cors"});
      if(r.ok){
        await c.put(F,r.clone());
        const css=await r.text();
        const urls=[...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))];
        await Promise.all(urls.map(u=>c.add(new Request(u,{mode:"cors"})).catch(()=>{})));
      }
    }catch{}
  }
}
self.addEventListener("install",e=>{e.waitUntil(precache());self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const notify=()=>self.clients.matchAll().then(cs=>cs.forEach(c=>c.postMessage("updated")));

// صور البروفايل (عامة وأسماؤها فريدة لكل رفعة) — نخزنها عشان تظهر أوفلاين
async function pub(r){
  const c=await caches.open(C),old=await c.match(r.url,{ignoreVary:true});
  if(old) return old;
  try{
    let res; try{ res=await fetch(r.url,{mode:"cors"}) }catch{ res=await fetch(r) }
    if(res.ok) c.put(r.url,res.clone());
    return res;
  }catch{ return Response.error() }
}

self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET") return;
  if(u.hostname.endsWith("supabase.co")){
    if(u.pathname.startsWith("/storage/v1/object/public/")) e.respondWith(pub(r));
    return; // باقي طلبات supabase (بيانات/دخول) تروح للشبكة مباشرة
  }
  if(u.hostname==="api.aladhan.com") return;
  const nav=r.mode==="navigate";
  // أي صفحة تانية غير التطبيق نفسه (زي الخصوصية): نسيب المتصفح يفتحها عادي.
  // Cloudflare بيحوّل privacy.html لـ /privacy، والمتصفح بيرفض رد محوَّل لطلب تنقّل لو الـ service worker رجّعه (ERR_FAILED)
  if(nav&&u.origin===location.origin&&!(u.pathname==="/"||u.pathname.endsWith("/")||u.pathname.endsWith("index.html"))) return;
  // صفحة التطبيق نفسها: الشبكة الأول (عشان أي تحديث يظهر فوراً)، والكاش بس لو مفيش نت
  if(u.origin===location.origin&&(nav||u.pathname.endsWith("index.html")||u.pathname.endsWith("/"))){
    e.respondWith((async()=>{
      const c=await caches.open(C),key=nav?u.origin+u.pathname:r;
      try{
        const res=await Promise.race([fetch(r.url,{cache:"no-store"}),new Promise((_,j)=>setTimeout(j,4000))]);
        if(nav&&res&&res.redirected) return Response.redirect(res.url,302);
        if(res&&res.ok) c.put(key,res.clone());
        return res;
      }catch{ return (await c.match(key,{ignoreSearch:nav,ignoreVary:true}))||(await c.match("index.html"))||Response.error() }
    })());
    return;
  }
  e.respondWith(caches.open(C).then(async c=>{
    const old=await c.match(r,{ignoreSearch:nav,ignoreVary:true});
    const fresh=fetch(r).then(res=>{
      if(res.ok||res.type==="opaque"){
        const a=old&&old.headers.get("etag"),b=res.headers.get("etag");
        c.put(nav?u.origin+u.pathname:r,res.clone());
        if(a&&b&&a!==b&&(nav||u.pathname.endsWith("index.html")||u.pathname==="/")) notify();
      }
      return res;
    }).catch(()=>null);
    if(old){ e.waitUntil(fresh); return old }
    return (await fresh)||(nav?await c.match("index.html"):null)||Response.error();
  }));
});
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.title||"وقت المذاكرة",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag,renotify:true,dir:"rtl",lang:"ar"}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():clients.openWindow("./")))});
