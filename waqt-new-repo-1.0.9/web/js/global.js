// جاهزية عالمية: (١) منطقة العضو الزمنية بتتبعت للسيرفر عشان اليوم والترتيب والسلسلة تتحسب بتوقيته
// (٢) سؤال «ذكر ولا أنثى» للأعضاء القدام اللي لسه ما اختاروش، وزرار «النوع» في حسابي — عشان الشهادة تتكتب بالصيغة الصح
(()=>{try{
let lastTz="";
const syncTz=async()=>{
  if(DEMO||!me||typeof sb==="undefined"||!sb) return;
  const key=me.id+"|"+TZ; if(key===lastTz||me.tz===TZ) return;
  lastTz=key;
  try{ const r=await sb.rpc("set_my_tz",{z:TZ}); if(!r.error) me.tz=TZ }catch{}
};

const close=()=>{ const b=document.getElementById("gpick"); if(b) b.remove() };
function open(force){
  if(document.getElementById("gpick")||DEMO||!me) return;
  const has=me.gender==="m"||me.gender==="f";
  const box=document.createElement("div");
  box.id="gpick"; box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); box.setAttribute("aria-labelledby","gp-t");
  box.innerHTML='<div class="wl-card"><div class="wl-ic" aria-hidden="true">🎓</div><h2 id="gp-t">إنت ذكر ولا أنثى؟</h2><p>عشان الشهادات تتكتب بالصيغة المناسبة لك (مثلاً «بطل» أو «بطلة»). تقدر تغيّره في أي وقت من حسابي.</p><div class="gp-row"><button type="button" class="gold" data-gp="m">👦 ذكر</button><button type="button" class="gold" data-gp="f">👧 أنثى</button></div>'+(has||force?'<div class="wl-act" style="margin-top:12px"><button type="button" data-gp="x">إلغاء</button></div>':"")+'</div>';
  document.body.appendChild(box);
}
document.addEventListener("click",async e=>{
  const a=e.target.closest&&e.target.closest('[data-act="gender"]');
  if(a){ open(true); return }
  const b=e.target.closest&&e.target.closest("[data-gp]"); if(!b) return;
  const g=b.dataset.gp; if(g==="x"){ close(); return }
  b.disabled=true;
  try{
    const r=await sb.rpc("set_my_gender",{g}); if(r.error) throw r.error;
    me.gender=g; close(); toast(g==="f"?"تمام، الشهادات هتتكتب للمؤنث ✓":"تمام، الشهادات هتتكتب للمذكر ✓");
  }catch{ b.disabled=false; toast("مقدرناش نحفظ، جرب تاني") }
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&me&&(me.gender==="m"||me.gender==="f")) close() });

// بنتشيك بهدوء لحد ما بيانات العضو تتحمّل، وبعدها بنكتفي بفحص خفيف
setInterval(()=>{
  if(!me) return;
  syncTz();
  if(!DEMO&&me.gender!=="m"&&me.gender!=="f") open(false);
},2500);
}catch(e){console.warn(e)}})();
