// ---------- وضع الأعداد الكبيرة: الترتيب بيجيب أعلى ١٠٠ بس، وباقي الأسماء بتتجاب عند الحاجة ----------
// لما الأعضاء يزيدوا عن ٣٠٠، leaderboard() بترجّع أعلى ١٠٠ (يوم/أسبوع/إجمالي) + اللي شغالين + إنت.
// هنا بنجيب اسم وصورة أي حد ظاهر في شات أو تشجيع أو ستوري ومش في القايمة، وبندوّر على الأعضاء بالاسم.
(()=>{try{
if(typeof DEMO!=="undefined"&&DEMO) return;
const ext=new Map(), gone=new Set(); let busy=false, tm=0, qt=null;
const inBoard=id=>board.some(b=>b.id===id);
const stub=r=>({id:r.id,name:r.name,avatar:r.avatar||null,today:0,week:0,total:0,running_since:null,ext:1});
const wanted=()=>{ const s=new Set(), add=id=>{ if(id&&typeof id==="string") s.add(id) };
  (cheers||[]).forEach(c=>{ add(c.from_id); add(c.to_id) });
  (chatMsgs||[]).forEach(m=>add(m.user_id));
  if(window.c2) c2.ov.rooms.forEach(r=>{ add(r.other); (r.members||[]).forEach(x=>add(x.id)); if(r.last) add(r.last.user_id) });
  (typeof stories!=="undefined"?stories:[]).forEach(x=>add(x.user_id));
  if(typeof SV!=="undefined"&&SV.views) SV.views.forEach(v=>add(v.viewer_id));
  return [...s].filter(id=>!ext.has(id)&&!gone.has(id)&&!inBoard(id)) };
const inject=()=>{ let ch=false; ext.forEach(v=>{ if(!inBoard(v.id)){ board.push(v); ch=true } }); return ch };
const tick=async()=>{ if(!me||!sb||busy||!navigator.onLine||document.hidden) return;
  let ch=inject(); const need=wanted().slice(0,100);
  if(need.length){ busy=true; try{ const l=ok(await sb.rpc("profiles_by_ids",{ids:need}))||[]; need.forEach(id=>{ const r=l.find(x=>x.id===id); if(r) ext.set(id,stub(r)); else gone.add(id) }); ch=inject()||ch }catch{} busy=false }
  if(board.length>=100&&Date.now()-tm>3e5){ tm=Date.now(); try{ const n=ok(await sb.rpc("member_count")); if(+n>0) memberTotal=+n }catch{} } else if(board.length<100) memberTotal=0;
  if(ch&&(page!=="chat"||!chatEditId)) render() };
setInterval(tick,3000);
// بحث بالاسم (للأدمن وللرسايل الخاصة والمجموعات) لما الأعضاء أكتر من اللي ظاهر
document.addEventListener("input",e=>{ const id=e.target&&e.target.id; if(id!=="usq"&&id!=="dmq") return; clearTimeout(qt); const q=(e.target.value||"").trim(); if(q.length<2) return;
  qt=setTimeout(async()=>{ try{ const l=ok(await sb.rpc("search_users",{q}))||[]; let ch=false; l.forEach(r=>{ if(!inBoard(r.id)){ const v=stub(r); ext.set(r.id,v); board.push(v); ch=true } }); if(ch) render(); else if(!l.length) toast("مفيش حد بالاسم ده") }catch{ toast("البحث محتاج نت") } },400) });
}catch(e){console.warn(e)}})();
