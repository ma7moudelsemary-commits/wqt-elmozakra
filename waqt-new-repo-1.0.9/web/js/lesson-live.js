// ---------- حالة "في درس" للباقيين (زي بيذاكر): جدول lesson_live + نبضة كل ٤ دقايق ----------
(()=>{try{
if(typeof DEMO!=="undefined"&&DEMO) return;
const ok2=()=>sb&&me&&navigator.onLine;
const beat=async()=>{ try{ if(!ok2()||!LS.start) return; await sb.from("lesson_live").upsert({user_id:me.id,started_at:new Date(LS.start).toISOString(),beat:new Date().toISOString()}) }catch{} };
const gone=async()=>{ try{ if(ok2()) await sb.from("lesson_live").delete().eq("user_id",me.id) }catch{} };
const s0=lessonStart, e0=lessonStop;
lessonStart=function(){ const r=s0.apply(this,arguments); if(LS.start) beat(); return r };
lessonStop=function(){ const had=!!LS.start, r=e0.apply(this,arguments); if(had&&!LS.start) gone(); return r };
window.addEventListener("online",()=>setTimeout(beat,800)); window.addEventListener("online",()=>setTimeout(beat,1500)); setInterval(beat,240000); setTimeout(beat,5000);
// ----- قواعد الأدمن على العضو: الدروس مقفولة؟ والأدمن قفل له درس شغال؟ -----
let MR=null; try{ MR=JSON.parse(localStorage.wmlr||"null") }catch{}
const saveMR=()=>{ try{ MR?localStorage.wmlr=JSON.stringify(MR):localStorage.removeItem("wmlr") }catch{} };
window.lessonRule=()=>MR&&me&&MR.uid===me.id?MR:null;
window.lessonOff=()=>{ if(!feat("lessons")) return "global"; const r=window.lessonRule(); return r&&r.enabled===false?"user":"" };
let pulling=0;
const pull=async()=>{ if(pulling||!ok2()) return; pulling=1;
  try{ const r=await sb.from("lesson_user_rules").select("enabled,stop_at").eq("user_id",me.id).maybeSingle(); if(r.error) return;
    const d=r.data, was=window.lessonOff(), had=!!window.lessonRule(); MR={uid:me.id,enabled:!d||d.enabled!==false}; saveMR();
    if(d&&d.stop_at&&LS.start&&new Date(d.stop_at).getTime()>LS.start){ LS.start=null; saveLS(); toast("⏹ الأدمن قفل الدرس وحسب لك وقته"); render(); return }
    if(had?was!==window.lessonOff():window.lessonOff()) render() }
  catch{} finally{ pulling=0 } };
setInterval(()=>{ if(LS.start&&!document.hidden) pull() },20000); setInterval(pull,300000); setTimeout(pull,4000);
window.addEventListener("online",()=>setTimeout(pull,1200)); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) pull() });
const b0=liveApi.board;
liveApi.board=async function(){ const l=await b0.apply(this,arguments);
  try{ const r=await sb.from("lesson_live").select("user_id,started_at").gt("beat",new Date(Date.now()-10*60*1000).toISOString()); if(!r.error){ const m={}; (r.data||[]).forEach(x=>{ m[x.user_id]=x.started_at }); l.forEach(u=>{ if(m[u.id]&&!u.running_since) u.lesson_since=m[u.id] }) } }catch{}
  try{ if(me&&LS.start){ const u=l.find(x=>x.id===me.id); if(u&&!u.running_since) u.lesson_since=new Date(LS.start).toISOString() } }catch{}
  return l };
}catch(e){console.warn(e)}})();
