// تحديث تلقائي للتطبيق من غير APK جديد (Capgo - وضع يدوي). شغّال جوه التطبيق بس وبيحتاج نت وقت الفحص.
// الملفات بتتحمل في الخلفية وبتتفعّل لما تقفل التطبيق وتفتحه تاني (من غير ريفريش مفاجئ).
const _n=s=>String(s).split(".").map(x=>parseInt(x)||0), _gt=(a,b)=>{a=_n(a);b=_n(b);for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);if(d)return d>0}return false};
(async()=>{ try{
  const C=window.Capacitor; if(!(C&&C.isNativePlatform&&C.isNativePlatform())) return;
  const U=C.Plugins&&C.Plugins.CapacitorUpdater; if(!U) return;
  await U.notifyAppReady();
  if(!navigator.onLine) return;
  const cur=((await (await fetch("build.json",{cache:"no-store"})).json()).build);
  const v=await (await fetch("https://waqt-elmozakra.pages.dev/version.json?t="+Date.now(),{cache:"no-store"})).json();
  if(!_gt(v.version,cur) || localStorage.wmOta==String(v.version)) return;
  const b=await U.download({url:v.url,version:String(v.version)});
  await U.next({id:b.id});
  localStorage.wmOta=String(v.version);
  try{ toast("فيه تحديث جديد ✨ هيشتغل لما تقفل التطبيق وتفتحه") }catch{}
}catch(e){ try{ if(localStorage.wmOtaErr!==String(e&&e.message||e)){ localStorage.wmOtaErr=String(e&&e.message||e); toast("تحديث التطبيق فشل: "+String(e&&e.message||e).slice(0,80)) } }catch{} } })();
