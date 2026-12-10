// ---------- تبويب التحكم: أقسام منظمة + مفاتيح تشغيل الميزات ----------
(()=>{try{
const FEATS=[["live","🟢 بيذاكروا دلوقتي"],["tasks","✅ المهام والامتحانات"],["sounds","🎧 أصوات التركيز"],["adhkar","📿 الأذكار وورد القرآن"],["rooms","👥 غرف المذاكرة"],["games","🎮 ألعاب الاستراحة"],["stories","📸 الستوري"],["chat_dm","✉️ الرسايل الخاصة والمجموعات"],["chat_voice","🎤 الرسايل الصوتية والملفات"],["chat_react","❤️ ردود الفعل على رسايل الشات"],["lessons","🎓 تايمر الدروس"]];
const FD=Object.fromEntries(FEATS);
// كل قسم = تطبيق: اسمه + سطر يشرح فيه إيه + ترتيب كروته
const SECS=[["home","🏠 الرئيسية","نظرة سريعة على كل التطبيقات، ومنها تدخل أي قسم. وهنا الإعلان لكل الناس."],
 ["members","👥 الأعضاء","إدارة الأعضاء وتعديل وقتهم."],
 ["study","⏱ المذاكرة","التايمر والترتيب والمكافآت، وتشغيل وإيقاف ميزاتها."],
 ["lessons","🎓 الدروس","مين في درس دلوقتي، قفل وفتح التايمر، النسبة العامة والخاصة، وإضافة وقت درس."],
 ["prayer","🕌 الصلاة والأذكار","تعديل صلوات الأعضاء وتشغيل الأذكار."],
 ["chat","💬 الشات","كل اللي يخص الشات: القفل والحدود والمحادثات الخاصة والمسح."],
 ["stories","📸 الستوري","تشغيل الستوري ومسح أي ستوري."],
 ["stats","📊 الإحصائيات","مين بيستخدم الموقع وإيه الميزات اللي بتتفتح، وصحة قاعدة البيانات."],
 ["log","📜 السجل والنسخ","آخر عمليات الأدمن، ونسخة احتياطية تنزّلها على جهازك."]];
const ORDER={home:["appsov","ann"],members:["mbr","adj","stp"],study:["studyft","cfg"],lessons:["lsnft","lsnlive","lsnrules","lsnadd","lrt"],prayer:["prayft","apr"],chat:["chatft","chatadm","chatwatch","chatmsgs"],stories:["storyft","storyadm"],stats:["statsov","statsft","statshl"],log:["logc","bkp"]};
let sec="home";try{if(SECS.some(s=>s[0]===localStorage.wmat))sec=localStorage.wmat}catch{}
const featCard=(id,title,keys)=>`<div class="card" id="${id}"><h2>${title}</h2><small>اللي توقفه بيختفي عند كل الأعضاء، وبيتنفذ فوراً.</small>${keys.map(k=>{const on=feat(k);return `<div class="row"><div class="n"><b>${FD[k]}</b><small>${on?"🟢 شغّالة":"🔴 موقوفة"}</small></div><button type="button" class="${on?"":"gold"}" data-ft="${k}">${on?"⏸ وقّف":"▶ شغّل"}</button></div>`}).join("")}</div>`;
const offOf=keys=>{const o=keys.filter(k=>!feat(k));return o.length?"🔴 موقوف: "+o.map(k=>FD[k].replace(/^\S+\s/,"")).join("، "):"كل الميزات شغّالة 🟢"};
// ===== الإحصائيات: بتتحمّل بس لما تفتح القسم (مرة كل دقيقة على الأكتر) =====
let ST=null,STerr="",STat=0,STbusy=0;
function loadST(force){
  if(DEMO||!sb||STbusy||(!force&&Date.now()-STat<60000)) return;
  STbusy=1;STat=Date.now();
  sb.rpc("admin_stats").then(r=>{ ST=ok(r);STerr="" }).catch(e=>{ STerr=(e&&e.message)||"فشل" }).finally(()=>{ STbusy=0; if(page==="admin") render() });
}
const nfmt=n=>Number(n||0).toLocaleString("en-US");
const agoTxt=t=>{ if(!t) return "لسه"; const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4)); return m<1?"دلوقتي":m<60?"من "+m+" دقيقة":m<1440?"من "+Math.round(m/60)+" ساعة":"من "+Math.round(m/1440)+" يوم" };
const FT=[["study","⏱ التايمر","جلسة"],["chat","💬 الشات","رسالة"],["cheers","👏 التشجيع","تشجيع"],["prayers","🕌 الصلاة","صلاة"],["stories","📸 الستوري","ستوري"],["dm","✉️ الرسايل الخاصة","رسالة"],["lessons","🎓 الدروس","جلسة"],["reactions","❤️ ردود الفعل","رد فعل"],["media","📎 صور وملفات وصوت","رسالة"],["tasks","✅ المهام والامتحانات","عضو"],["rooms","👥 غرف المذاكرة","غرفة"]];
function statsCards(){
  const refresh=`<button type="button" data-x="stref">${STbusy?"⏳ بيحمّل...":"🔄 حدّث"}</button>`;
  if(!ST) return {ov:`<div class="card" id="statsov"><h2>📈 النشاط</h2><small>${STerr?"مقدرناش نجيب الإحصائيات: "+esc(STerr):"بيحمّل الإحصائيات..."}</small><div class="tabs" style="margin-top:10px">${refresh}</div></div>`,ft:"",hl:""};
  const M=Math.max(1,ST.members),dau=ST.dau||[],mx=Math.max(1,...dau.map(d=>d.any)),ret=ST.prev_wau?Math.round(ST.returned/ST.prev_wau*100)+"%":"—";
  const ov=`<div class="card" id="statsov"><h2>📈 النشاط</h2><div class="stats" style="margin:10px 0"><div class="card"><small>الأعضاء</small><b>${nfmt(ST.members)}</b></div><div class="card"><small>نشطين الأسبوع</small><b>${nfmt(ST.wau)}</b></div><div class="card"><small>نشطين الشهر</small><b>${nfmt(ST.mau)}</b></div></div>
    <div class="row"><div class="n"><b>🔁 رجعوا من الأسبوع اللي فات: ${ret}</b><small>${ST.prev_wau?`${nfmt(ST.returned)} من ${nfmt(ST.prev_wau)} كانوا نشطين الأسبوع اللي قبله وفضلوا نشطين`:"لسه مفيش أسبوع سابق نقارن بيه"}</small></div></div>
    <div class="row"><div class="n"><b>🆕 أعضاء جداد: ${nfmt(ST.new_7d)} آخر ٧ أيام · ${nfmt(ST.new_30d)} آخر ٣٠ يوم</b></div></div>
    <small>اللي نشطوا كل يوم (آخر ١٤ يوم، النهارده على الشمال)</small>
    <div class="bars">${dau.map(d=>`<i class="${d.any?"":"z"}" style="height:${Math.max(4,Math.round(d.any/mx*100))}%" title="${esc(d.d)}: ${d.any}"></i>`).join("")}</div>
    <div class="bl">${dau.map(d=>`<small>${esc(String(d.d).slice(8))}</small>`).join("")}</div></div>`;
  const rows=FT.map(([k,n,u])=>[k,n,u,(ST.features||{})[k]||{users:0,n:0}]).sort((a,b)=>b[3].users-a[3].users||b[3].n-a[3].n);
  const ft=`<div class="card" id="statsft"><h2>🔥 الميزات (آخر ٣٠ يوم)</h2><small>كام عضو من ${nfmt(ST.members)} استخدم كل ميزة. اللي عنده صفر ممكن محتاج تعريف أو ملهاش لازمة.</small>${rows.map(([k,n,u,f])=>{const p=Math.min(100,Math.round(f.users/M*100));return `<div class="row"><div class="n"><b>${n}</b><small>${nfmt(f.users)} عضو (${p}%) · ${nfmt(f.n)} ${u}${f.users===0?" · 🔴 محدش استخدمها":""}</small><div class="fbar"><span style="width:${p}%"></span></div></div></div>`}).join("")}</div>`;
  const hl=`<div class="card" id="statshl"><h2>🩺 صحة الموقع</h2><div class="stats" style="margin:10px 0"><div class="card"><small>قاعدة البيانات</small><b>${nfmt(ST.db_mb)} MB</b></div><div class="card"><small>الصور والملفات</small><b>${nfmt(ST.storage_mb)} MB</b></div><div class="card"><small>آخر رسالة</small><b style="font-size:.85rem">${agoTxt(ST.last_msg)}</b></div></div><small>قارن الأرقام دي بحدود خطتك على Supabase. آخر تحديث للإحصائيات ${agoTxt(ST.at)}.</small><div class="tabs" style="margin-top:10px">${refresh}</div></div>`;
  return {ov,ft,hl};
}
// ===== النسخة الاحتياطية: بتتنزّل كملف JSON على جهازك =====
const bkAt=()=>{ try{ return localStorage.wmBk||"" }catch{ return "" } };
const bkDays=()=>{ const t=bkAt(); return t?Math.floor((Date.now()-new Date(t))/864e5):null };
const bkTxt=()=>{ const d=bkDays(); return d===null?"🔴 لسه معملتش نسخة":d===0?"🟢 آخر نسخة النهارده":d>7?"🔴 آخر نسخة من "+d+" يوم":"🟢 آخر نسخة من "+d+" يوم" };
const bkCard=()=>`<div class="card" id="bkp"><h2>💾 نسخة احتياطية</h2><small>بتنزّل ملف فيه كل بيانات الموقع (الأعضاء، الوقت، الصلوات، الستوري، والرسايل بما فيها الخاصة). مفيهوش كلمات سر ولا مفاتيح. احتفظ بيه في مكان آمن ومتشاركوش. يفضل تنزّل نسخة كل أسبوع.</small><div class="row"><div class="n"><b>${bkTxt()}</b></div><button type="button" class="gold" data-bk="1">⬇️ نزّل نسخة</button></div></div>`;
let bkBusy=0;
document.addEventListener("click",async e=>{ const b=e.target.closest("[data-bk]"); if(!b||bkBusy||DEMO||!sb) return; bkBusy=1; b.disabled=true; toast("بنجهّز النسخة..");
  try{ const j=ok(await sb.rpc("admin_export")), blob=new Blob([JSON.stringify(j)],{type:"application/json"}); await saveFile(blob,"waqt-backup-"+cairo()+".json"); try{ localStorage.wmBk=new Date().toISOString() }catch{} toast("النسخة اتنزّلت ✓"); render() }catch(err){ toast("مقدرناش نعمل النسخة: "+((err&&err.message)||"") ) }
  bkBusy=0; b.disabled=false });
document.addEventListener("click",e=>{ if(e.target.closest('[data-x="stref"]')) loadST(true) });
const ovCard=live=>{const R=[["members","👥 الأعضاء",(memberTotal||board.length)+" عضو · "+live+" شغّال دلوقتي"],
 ["study","⏱ المذاكرة",offOf(["live","tasks","sounds","rooms","games"])],
 ["lessons","🎓 الدروس",(feat("lessons")?"🟢 شغّالة":"🔴 موقوفة")+" · "+board.filter(u=>u.lesson_since).length+" في درس دلوقتي · النسبة "+lrPct()],
 ["prayer","🕌 الصلاة والأذكار",feat("adhkar")?"الأذكار شغّالة 🟢":"الأذكار موقوفة 🔴"],
 ["chat","💬 الشات",(chatSet.enabled?"🟢 شغّال":"🔴 مقفول")+" · "+offOf(["chat_dm","chat_voice","chat_react"])],
 ["stories","📸 الستوري",(feat("stories")?"🟢 شغّال":"🔴 موقوف")+" · "+stories.length+" شغّالة دلوقتي"],
 ["stats","📊 الإحصائيات","مين بيستخدم إيه وصحة الموقع"],
 ["log","💾 السجل والنسخ",bkTxt()]];
 return `<div class="card" id="appsov"><h2>🧭 كل التطبيقات</h2><small>دوس «فتح» عشان تدخل القسم وتتحكم فيه.</small>${R.map(([k,n,d])=>`<div class="row"><div class="n"><b>${n}</b><small>${d}</small></div><button type="button" data-x="asec" data-k="${k}">فتح</button></div>`).join("")}</div>`};
const PN={Fajr:"الفجر",Subh:"🌅 الصبح (قضاء الفجر)",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"};
const APR={u:"",day:"",set:new Set(),loaded:0,tok:0};
const aprLoad=async()=>{ if(!APR.u) return; const tok=++APR.tok, dd=APR.day; try{ const l=await api.adminPrayers(APR.u,dd,dd); if(tok!==APR.tok) return; APR.set=new Set((l||[]).map(x=>x.prayer)) }catch{ if(tok!==APR.tok) return; APR.set=new Set(); toast("مقدرناش أجيب صلوات العضو") } render() };
const aprCard=()=>{ if(!APR.u) APR.u=(board[0]||{}).id||""; if(!APR.day) APR.day=cairo(); if(!APR.loaded&&APR.u){ APR.loaded=1; setTimeout(aprLoad,0) }
 const min=new Date(Date.now()-90*864e5).toLocaleDateString("en-CA",{timeZone:TZ});
 return `<div class="card" id="apr"><h2>🕌 تعديل صلوات عضو</h2><small>لو حد صلى ومعرفش يسجل قبل ما الوقت يقفل، علّمها له هنا (لحد ٩٠ يوم فاتت). بيتسجل في سجل الأدمن.</small>${memberTotal>board.length?'<input id="usq" placeholder="🔎 دوّر على عضو بالاسم" style="margin:6px 0">':""}<select id="aprU">${board.map(u=>`<option value="${esc(u.id)}"${u.id===APR.u?" selected":""}>${esc(u.name)}</option>`).join("")}</select><input id="aprD" type="date" value="${APR.day}" min="${min}" max="${cairo()}" required>${Object.entries(PN).map(([k,n])=>`<div class="row"><div class="n"><b>${n}</b></div><button type="button" class="${APR.set.has(k)?"on":""}" data-x="apr" data-k="${k}">${APR.set.has(k)?"✓ صلاها":"علّم"}</button></div>`).join("")}</div>` };
document.addEventListener("change",e=>{ const id=e.target.id; if(id!=="aprU"&&id!=="aprD") return; if(id==="aprU") APR.u=e.target.value; else if(e.target.value) APR.day=e.target.value; APR.set=new Set(); aprLoad() });
document.addEventListener("click",e=>{ const b=e.target.closest('[data-x="apr"]'); if(!b||!APR.u) return; const k=b.dataset.k, u=APR.u, dd=APR.day, on=!APR.set.has(k); APR.set[on?"add":"delete"](k); render();
  api.adminSetPrayer(u,dd,k,on).then(()=>toast("اتحفظ ✓")).catch(err=>{ if(u===APR.u&&dd===APR.day){ APR.set[on?"delete":"add"](k); render() } toast("مقدرناش أحفظ: "+(err&&err.message||"")) }) });
const oa=views.admin;
views.admin=function(){
  const box=document.createElement("div"),W=window.admWatch;
  box.innerHTML=oa.apply(this,arguments)+aprCard()+(W?W.html(sec==="chat"):"");
  const by={};box.querySelectorAll(":scope > .card, :scope > .two > .card").forEach(c=>{if(c.id)by[c.id]=c.outerHTML});
  const live=board.filter(u=>u.running_since||u.lesson_since).length,day=cairo(),msgs=chatMsgs.filter(m=>cairo(new Date(m.created_at))===day).length;
  by.appsov=ovCard(live);
  by.studyft=featCard("studyft","🧩 ميزات المذاكرة",["live","tasks","sounds","rooms","games"]);
  by.lsnft=featCard("lsnft","🧩 تشغيل الدروس لكل الناس",["lessons"]);
  { const LA=window.lessonAdm; if(LA){ const c=LA.cards(); by.lsnlive=c.live; by.lsnrules=c.rules; by.lsnadd=c.add; if(sec==="lessons") LA.need() } else { by.lsnlive=by.lsnrules=by.lsnadd="" } }
  by.prayft=featCard("prayft","📿 الأذكار",["adhkar"]);
  by.chatft=featCard("chatft","🧩 ميزات الشات",["chat_dm","chat_voice","chat_react"]);
  by.storyft=featCard("storyft","📸 تشغيل الستوري",["stories"]);
  if(sec==="stats") loadST(false);
  const SC=statsCards();by.statsov=SC.ov;by.statsft=SC.ft;by.statshl=SC.hl;by.bkp=bkCard();
  const nav=`<div class="tabs" style="margin-bottom:8px;flex-wrap:wrap">${SECS.map(([k,n])=>`<button type="button" class="${sec===k?"on":""}" data-x="asec" data-k="${k}">${n}</button>`).join("")}</div>`;
  const cur=SECS.find(x=>x[0]===sec)||SECS[0],hint=`<small style="display:block;margin:0 4px 12px">${cur[2]}</small>`;
  const sum=sec==="home"?`<div class="stats"><div class="card"><small>الأعضاء</small><b>${memberTotal||board.length}</b></div><div class="card"><small>شغّالين دلوقتي</small><b>${live} 🟢</b></div><div class="card"><small>رسايل النهارده</small><b>${msgs}</b></div></div>`:"";
  return nav+hint+sum+(ORDER[sec]||[]).map(id=>by[id]||"").join("")};
document.addEventListener("click",e=>{const b=e.target.closest('[data-x="asec"]');if(!b)return;sec=b.dataset.k;try{localStorage.wmat=sec}catch{}try{render();scrollTo({top:0})}catch{}});
let ftBusy=0;
document.addEventListener("click",async e=>{const b=e.target.closest("[data-ft]");if(!b||ftBusy||!FD[b.dataset.ft])return;
  const k=b.dataset.ft,features={};FEATS.forEach(([x])=>features[x]=feat(x));features[k]=!features[k];ftBusy=1;b.disabled=true;
  try{await api.saveCfg({features});SITE.features=features;try{localStorage.wmsite=JSON.stringify(SITE)}catch{}toast(features[k]?"اتشغّلت ✓":"اتوقفت ✓");render()}catch(err){toast("مقدرناش نحفظ: "+(err&&err.message||""))}
  ftBusy=0;b.disabled=false});
}catch(e){console.warn(e)}})();
