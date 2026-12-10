// ---------- مراجعة الأدمن: شوف أي محادثة خاصة أو مجموعة وامسح منها، من غير ما يبان للطرفين ----------
(()=>{try{
if(typeof DEMO!=="undefined"&&DEMO) return;
let AR=[], busy=false;
const U=id=>board.find(b=>b.id===id)||{name:"حد"};
const rn=r=>r.kind==="group"?(r.name||"مجموعة"):(r.members||[]).map(x=>U(x.id).name).join(" ↔ ");
const prevT=l=>!l?"ابدأ المحادثة":l.kind==="voice"?"🎤 رسالة صوتية":l.kind==="file"?"📎 "+(l.fname||"ملف"):l.image?"📷 "+(l.body||"صورة"):(l.body||"");
const loadAR=async()=>{ if(busy) return; busy=true; try{ const r=await sb.rpc("admin_chat_rooms"); if(!r.error) AR=r.data||[] }catch{} busy=false };
const card=()=>`<div class="card" id="chatwatch"><h2>🛡️ مراجعة المحادثات الخاصة</h2><small>تقدر تفتح أي محادثة خاصة أو مجموعة تشوفها وتمسح منها، من غير ما الطرفين يعرفوا.</small><div style="margin-top:10px">${AR.length?AR.map(r=>`<div class="row" style="cursor:pointer" data-cwopen="${r.id}"><div class="n"><b>${esc(rn(r))}</b><small>${r.kind==="group"?(r.members||[]).length+" عضو · ":""}${esc(prevT(r.last))}</small></div><button type="button" data-cwopen="${r.id}">فتح</button></div>`).join(""):'<small>مفيش محادثات خاصة أو مجموعات لسه</small>'}</div></div>`;
window.admWatch={html:(active)=>{
  if(!me.is_admin) return "";
  if(active&&(!loadAR.__t||Date.now()-loadAR.__t>15000)){ loadAR.__t=Date.now(); loadAR().then(()=>{ if(page==="admin") render() }) }
  return card() }};
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-cwopen]"); if(!b) return;
  const r=AR.find(x=>x.id===+b.dataset.cwopen); if(!r) return;
  window.openReviewRoom({id:r.id,kind:r.kind,name:r.name,members:r.members||[]});
});
}catch(e){console.warn(e)}})();
