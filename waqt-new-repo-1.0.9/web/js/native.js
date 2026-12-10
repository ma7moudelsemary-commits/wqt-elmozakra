// حفظ الملفات داخل أندرويد + حذف الحساب + الإبلاغ عن المحتوى
async function saveFile(blob,name){
  const C=window.Capacitor, P=C&&C.Plugins;
  if(C&&C.isNativePlatform&&C.isNativePlatform()&&P&&P.Filesystem&&P.Share){
    try{
      const b64=await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result).split(",")[1]); r.onerror=rej; r.readAsDataURL(blob) });
      const w=await P.Filesystem.writeFile({path:name,data:b64,directory:"CACHE"});
      await P.Share.share({title:name,dialogTitle:name,url:w.uri});
      return true;
    }catch(e){ if(/cancel|dismiss/i.test(String(e&&e.message))) return true; try{ toast("مقدرناش نحفظ الملف") }catch{} return false }
  }
  const u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),6e4); return true;
}
let _blk=new Set(); try{ _blk=new Set(JSON.parse(localStorage.wmblk||"[]")) }catch{}
window.isBlocked=u=>_blk.has(u);
const _saveBlk=()=>{ try{ localStorage.wmblk=JSON.stringify([..._blk]) }catch{} };
// مزامنة قايمة الحظر من السيرفر (لو الجدول موجود)
(async()=>{ try{ await sbReady; const r=await sb.from("user_blocks").select("blocked"); if(r.data){ r.data.forEach(x=>_blk.add(x.blocked)); _saveBlk() } }catch{} })();
document.addEventListener("click",async e=>{
  const bb=e.target.closest&&e.target.closest("[data-cblk]");
  if(bb){ const u=bb.dataset.cblk; if(!u||!confirm("تحظر المستخدم ده؟ مش هتشوف رسايله تاني.")) return; _blk.add(u); _saveBlk();
    try{ await sbReady; await sb.rpc("block_user",{p_target:u}) }catch{} try{ chatSelId=null; render() }catch{} toast("اتحظر ✓"); return }
  const rb=e.target.closest&&e.target.closest("[data-crep]");
  if(rb){ const id=+rb.dataset.crep, why=(prompt("سبب الإبلاغ؟ (مثال: إساءة، محتوى غير لائق، إزعاج)")||"").trim().slice(0,200); if(!why) return;
    try{ await sbReady; const r=await sb.rpc("report_message",{p_message:id,p_reason:why}); toast(r.error?"مقدرناش نبعت البلاغ، جرب تاني":"وصل البلاغ، شكراً 🙏") }catch{ toast("مفيش اتصال") } return }
  const d=e.target.closest&&e.target.closest('[data-x="delacc"]'); if(!d) return;
  if(!me||typeof DEMO!=="undefined"&&DEMO) return;
  if(!confirm("هتحذف حسابك وكل بياناتك (الوقت، الرسايل، الصور) نهائياً ومينفعش ترجعها. متأكد؟")) return;
  if((prompt("للتأكيد اكتب كلمة: حذف")||"").trim()!=="حذف") return toast("اتلغى الحذف");
  try{ await sbReady; const r=await sb.rpc("delete_my_account"); if(r.error) return toast("مقدرناش نحذف الحساب، جرب تاني");
    try{ await sb.auth.signOut({scope:"local"}) }catch{} try{ localStorage.clear() }catch{} location.reload() }catch{ toast("مفيش اتصال") }
});
// شريط تحميل تطبيق الأندرويد (بيظهر في كروم على الأندرويد بس، مش جوه التطبيق)
(()=>{ try{
  const inApp=window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform();
  if(inApp||!/Android/i.test(navigator.userAgent)||matchMedia("(display-mode: standalone)").matches||localStorage.wmApkHide) return;
  const b=document.createElement("div");
  b.style.cssText="position:fixed;bottom:70px;left:12px;right:12px;z-index:50;background:#ffd166;color:#111;border-radius:14px;padding:10px 14px;display:flex;gap:10px;align-items:center;font:700 .9rem Cairo,system-ui,sans-serif;box-shadow:0 6px 20px #0006";
  b.innerHTML='<span style="flex:1">📱 حمّل تطبيق «وقت المذاكرة» للأندرويد</span><a href="waqt.apk" download style="background:#111;color:#ffd166;padding:6px 12px;border-radius:10px;text-decoration:none">تحميل</a><button aria-label="إغلاق" style="background:none;border:0;font-size:1.2rem;color:#111">✕</button>';
  b.querySelector("button").onclick=()=>{ try{ localStorage.wmApkHide=1 }catch{} b.remove() };
  document.addEventListener("DOMContentLoaded",()=>document.body.appendChild(b)); if(document.readyState!=="loading") document.body.appendChild(b);
}catch{} })();
