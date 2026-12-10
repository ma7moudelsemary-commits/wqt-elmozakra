// ---------- تحكم الأدمن في الدروس: مين في درس دلوقتي، قفل/فتح، نسبة خاصة لكل عضو، وإضافة وقت درس ----------
// محتاج ملف supabase/lessons-control.sql متشغّل مرة واحدة على Supabase
(()=>{try{
const LR={u:"",live:[],rules:{},names:{},busy:0,err:"",at:0,loaded:0};
const on=()=>!DEMO&&sb&&me&&me.is_admin;
const nameOf=id=>(board.find(u=>u.id===id)||{}).name||LR.names[id]||"عضو";
const gRate=()=>lr();
const rateOf=id=>{const r=LR.rules[id];return r&&r.rate!=null?Number(r.rate):gRate()};
const hasOwn=id=>{const r=LR.rules[id];return !!(r&&r.rate!=null)};
const isOn=id=>{const r=LR.rules[id];return !r||r.enabled!==false};
const pct=v=>Math.round(v*100)+"%";
const secSince=t=>Math.max(0,(Date.now()+skew-new Date(t).getTime())/1000);

async function load(){
  if(!on()||LR.busy) return; LR.busy=1;
  try{
    const [a,b]=await Promise.all([
      sb.from("lesson_live").select("user_id,started_at,beat").gt("beat",new Date(Date.now()-10*60*1000).toISOString()),
      sb.from("lesson_user_rules").select("user_id,enabled,rate,stop_at")]);
    if(b.error) throw b.error; if(a.error) throw a.error;
    LR.live=(a.data||[]).sort((x,y)=>new Date(x.started_at)-new Date(y.started_at));
    LR.rules={}; (b.data||[]).forEach(r=>{LR.rules[r.user_id]=r});
    const miss=LR.live.map(x=>x.user_id).filter(id=>!board.some(u=>u.id===id)&&!LR.names[id]);
    if(miss.length){ const p=await sb.from("profiles").select("id,name").in("id",miss); (p.data||[]).forEach(x=>{LR.names[x.id]=x.name}) }
    LR.err=""; LR.loaded=1; LR.at=Date.now();
  }catch(e){ LR.err=(e&&e.message)||"فشل" }
  LR.busy=0;
}

const liveRow=x=>{ const s=secSince(x.started_at), r=rateOf(x.user_id);
  return `<div class="row" style="display:block"><div class="n"><b>📖 ${esc(nameOf(x.user_id))}</b><small>بدأ من <b data-lsince="${esc(x.started_at)}">${clock(s)}</b> · النسبة ${pct(r)}${hasOwn(x.user_id)?" (خاصة)":""} · هيتحسب له <b data-lcred="${esc(x.started_at)}" data-r="${r}">${hm(s*r)}</b></small></div>
  <div class="act" style="margin-top:8px"><button class="gold" data-lsn="end" data-u="${esc(x.user_id)}">⏹ اقفل واحسب</button><button data-lsn="endm" data-u="${esc(x.user_id)}">✏️ اقفل وحدّد الدقايق</button><button data-lsn="endz" data-u="${esc(x.user_id)}">🚫 اقفل من غير حساب</button></div></div>` };
const liveCard=()=>`<div class="card" id="lsnlive"><h2>📖 في درس دلوقتي (${LR.live.length})</h2>
  <small>${LR.err?"مقدرناش نجيب البيانات: "+esc(LR.err)+" (اتأكد إنك شغّلت ملف lessons-control.sql)":!LR.loaded?"بيحمّل...":"اللي نبضته وصلت آخر ١٠ دقايق. العضو اللي النت قاطع عنده ممكن مايظهرش هنا."}</small>
  ${LR.live.length?LR.live.map(liveRow).join(""):(LR.loaded&&!LR.err?'<small style="display:block;margin-top:8px">محدش في درس دلوقتي</small>':"")}
  <div class="tabs" style="margin-top:10px"><button data-lsn="ref">${LR.busy?"⏳ بيحمّل...":"🔄 حدّث"}</button>${LR.live.length>1?'<button class="gold" data-lsn="endall">⏹ اقفل كل الدروس واحسبها</button>':""}</div></div>`;

const opts=()=>board.map(u=>`<option value="${esc(u.id)}"${u.id===LR.u?" selected":""}>${esc(u.name)}${u.lesson_since?" 📖":""}</option>`).join("");
const rulesCard=()=>{ if(!LR.u) LR.u=(board[0]||{}).id||""; const u=LR.u, r=LR.rules[u]||{}, own=hasOwn(u), en=isOn(u), inL=LR.live.some(x=>x.user_id===u);
  return `<div class="card" id="lsnrules"><h2>🎛 تحكم في عضو</h2><small>اختار عضو وتحكم في الدروس بتاعته.</small>
  ${memberTotal>board.length?'<input id="usq" placeholder="🔎 دوّر على عضو بالاسم" style="margin:6px 0">':""}
  <select id="lsnU">${opts()}</select>
  <div class="row"><div class="n"><b>${en?"🟢 الدروس مفتوحة له":"🔴 الدروس مقفولة عليه"}</b><small>${en?"يقدر يبدأ درس عادي":"زرار الدرس بيتقفل عنده ومش هيعرف يبدأ درس"}</small></div><button class="${en?"":"gold"}" data-lsn="tog" data-u="${esc(u)}">${en?"🔒 اقفل الدروس":"🔓 افتح الدروس"}</button></div>
  <div class="row"><div class="n"><b>🎓 نسبة الاحتساب: ${pct(rateOf(u))}</b><small>${own?"نسبة خاصة بيه":"النسبة العامة ("+pct(gRate())+")"}</small></div></div>
  <div class="subjrow"><input id="lsnRate" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="نسبة خاصة ٪ (مثلاً 80)" value="${own?Math.round(Number(r.rate)*100):""}"><button class="gold" data-lsn="rate" data-u="${esc(u)}">حفظ</button><button data-lsn="rate0" data-u="${esc(u)}"${own?"":" disabled"}>↩ العامة</button></div>
  <small>النسبة الخاصة بتتطبق لما <b>أنت</b> تقفل له الدرس أو تضيف له وقت درس.</small>
  ${inL?`<button data-lsn="end" data-u="${esc(u)}" class="gold" style="margin-top:8px">⏹ اقفل درسه الشغال واحسبه</button>`:""}</div>`};
const addCard=()=>{ if(!LR.u) LR.u=(board[0]||{}).id||"";
  return `<div class="card" id="lsnadd"><h2>➕ إضافة / خصم وقت درس</h2><small>لعضو: <b>${esc(nameOf(LR.u))}</b> (غيّره من كارت «تحكم في عضو»). مفيد لو نسي يشغّل التايمر أو عايز تصحّح درس.</small>
  <select id="lsnSign"><option value="1">إضافة</option><option value="-1">خصم</option></select>
  <input id="lsnH" type="number" min="0" max="24" placeholder="ساعات"><input id="lsnM" type="number" min="0" max="59" placeholder="دقايق (مدة الدرس الفعلية)">
  <input id="lsnD" type="date" value="${cairo()}" max="${cairo()}">
  <label class="row" style="cursor:pointer"><div class="n"><b>احسبها بنسبة الدروس (${pct(rateOf(LR.u))})</b><small>لو مقفولة بتتحسب كاملة 100%</small></div><input id="lsnApply" type="checkbox" checked style="width:auto;margin:0"></label>
  <button class="gold" data-lsn="add">تنفيذ</button></div>`};

window.lessonAdm={ load, cards(){ return {live:liveCard(),rules:rulesCard(),add:addCard()} }, need(){ if(on()&&(!LR.loaded||Date.now()-LR.at>20000)) load().then(()=>{ if(page==="admin") render() }) } };

// قفل درس: الأول بنضيف الدقايق (لو في)، وبعدين نبعت إشارة القفل للعضو. لو الإضافة فشلت منقفلش الدرس.
async function endLesson(uid,mins,note){
  if(mins>0) await api.adjust(uid,mins,cairo(),"درس (الأدمن قفله) "+(note||""));
  ok(await sb.rpc("admin_lesson_end",{target:uid,p_detail:mins>0?("اتحسب "+mins+" دقيقة"):"من غير حساب"}));
}
const liveOf=id=>LR.live.find(x=>x.user_id===id);
const credMins=x=>Math.round(secSince(x.started_at)*rateOf(x.user_id)/60);

document.addEventListener("click",e=>{ const b=e.target.closest("[data-lsn]"); if(!b||!on()) return; const k=b.dataset.lsn, u=b.dataset.u;
  if(k==="ref"){ load().then(()=>{ if(page==="admin") render() }); return }
  if(k==="tog"){ const en=isOn(u); return run(async()=>{ ok(await sb.rpc("admin_lesson_rule",{target:u,p_enabled:!en})); toast(en?"الدروس اتقفلت عليه 🔒":"الدروس اتفتحت له 🔓"); await load() }) }
  if(k==="rate"){ const v=Number($("#lsnRate").value); if($("#lsnRate").value===""||!(v>=0&&v<=100)) return toast("اكتب نسبة من 0 لـ 100"); return run(async()=>{ ok(await sb.rpc("admin_lesson_rule",{target:u,p_rate:v/100})); toast("النسبة الخاصة بقت "+v+"% ✓"); await load() }) }
  if(k==="rate0") return run(async()=>{ ok(await sb.rpc("admin_lesson_rule",{target:u,p_clear_rate:true})); toast("رجع للنسبة العامة ✓"); await load() });
  if(k==="end"){ const x=liveOf(u), m=x?credMins(x):0; if(!confirm("هتقفل درس "+nameOf(u)+(m>0?" وتحسب له "+m+" دقيقة":" من غير حساب (الدرس قصير)")+". متأكد؟")) return;
    return run(async()=>{ await endLesson(u,m); toast("الدرس اتقفل ✓"); await load() }) }
  if(k==="endm"){ const x=liveOf(u), d=x?credMins(x):0, v=prompt("كام دقيقة تتحسب لـ "+nameOf(u)+"؟",String(d)); if(v===null) return; const m=Math.round(Number(v)); if(!(m>=0&&m<=1440)) return toast("اكتب عدد دقايق صحيح");
    return run(async()=>{ await endLesson(u,m,"(يدوي)"); toast("الدرس اتقفل واتحسب "+m+" دقيقة ✓"); await load() }) }
  if(k==="endz"){ if(!confirm("هتقفل درس "+nameOf(u)+" من غير ما تحسب له أي وقت. متأكد؟")) return;
    return run(async()=>{ await endLesson(u,0); toast("الدرس اتقفل من غير حساب ✓"); await load() }) }
  if(k==="endall"){ if(!confirm("هتقفل "+LR.live.length+" درس وتحسب لكل واحد بنسبته. متأكد؟")) return;
    return run(async()=>{ let n=0,f=0; for(const x of [...LR.live]){ try{ await endLesson(x.user_id,credMins(x)); n++ }catch{ f++ } } toast("اتقفل "+n+" درس"+(f?" وفشل "+f:"")+" ✓"); await load() }) }
  if(k==="add"){ const h=+$("#lsnH").value||0, m=+$("#lsnM").value||0, real=h*60+m, sign=+$("#lsnSign").value, day=$("#lsnD").value||cairo(), app=$("#lsnApply").checked;
    if(!(real>0)) return toast("اكتب مدة الدرس"); const mins=Math.round(real*(app?rateOf(LR.u):1)); if(mins<1) return toast("النسبة صغيرة، الناتج أقل من دقيقة");
    const u2=LR.u; return run(async()=>{ await api.adjust(u2,mins*sign,day,"درس "+(sign>0?"+":"-")+real+" د"+(app?" ("+pct(rateOf(u2))+")":"")); toast((sign>0?"اتضاف ":"اتخصم ")+mins+" دقيقة ✓") }) }
});
document.addEventListener("change",e=>{ if(e.target.id==="lsnU"){ LR.u=e.target.value; if(page==="admin") render() } });

// عدّاد حي لكل درس من غير ما نعمل render، وتحديث القايمة كل ٢٠ ثانية وإنت فاتح قسم الدروس
setInterval(()=>{ if(page!=="admin") return;
  document.querySelectorAll("[data-lsince]").forEach(el=>{ el.textContent=clock(secSince(el.dataset.lsince)) });
  document.querySelectorAll("[data-lcred]").forEach(el=>{ el.textContent=hm(secSince(el.dataset.lcred)*Number(el.dataset.r)) }) },1000);
setInterval(async()=>{ if(page!=="admin"||!on()||document.hidden) return; let s=""; try{ s=localStorage.wmat }catch{} if(s!=="lessons") return;
  await load(); const c=document.getElementById("lsnlive"); if(c) c.outerHTML=liveCard() },20000);
}catch(e){console.warn(e)}})();
