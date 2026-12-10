// ---------- تايمر الدروس: بيتحسب نسبة (الأدمن بيتحكم فيها) من وقته الفعلي ----------
const lr = () => { const v = Number(L.lrate); return v>=0&&v<=1 ? v : 0.6 };
const lrPct = () => Math.round(lr()*100)+"%";
let LS = {start:null}; try{ Object.assign(LS,JSON.parse(localStorage.wmls)) }catch{}
const saveLS = () => { try{ localStorage.wmls = JSON.stringify(LS) }catch{} };
function lessonStart(){
  const off=window.lessonOff&&window.lessonOff(); if(off) return toast(off==="user"?"الدروس مقفولة عندك من الأدمن 🔒":"تايمر الدروس واقف حالياً");
  if(mine().running_since) return toast("وقّف تايمر المذاكرة الأول");
  if(LS.start) return;
  LS.start = Date.now()+skew; saveLS(); render();
}
function lessonStop(){
  if(!LS.start) return;
  const st = LS.start, real = Math.max(0,(Date.now()+skew-st)/1000), credit = Math.floor(real*lr());
  LS.start = null; saveLS();
  if(credit<5){ toast("الدرس قصير أوي، ما اتحسبش"); render(); return }
  if(DEMO){ D.log.push({day:cairo(new Date(st)), s:credit}); save(); L.subj["دروس"]=(L.subj["دروس"]||0)+credit; saveL() }
  else {
    const end = new Date(Date.now()+skew); // الوقت الفعلي، والسيرفر هو اللي بيحسب النسبة منه
    Q.q.push({start:new Date(st).toISOString(),end:end.toISOString(),subj:"دروس",lesson:true}); saveQ();
    const [h,m,sc] = end.toLocaleTimeString("en-GB",{timeZone:TZ,hour12:false}).split(":").map(Number);
    localMe(x=>{ x.total=Number(x.total)+credit; x.week=Number(x.week)+credit; x.today=Number(x.today)+Math.min(credit,h*3600+m*60+sc) });
  }
  toast(`الدرس ${hm(real)} ← اتحسب ${hm(credit)} (${lrPct()})`);
  render();
  if(!DEMO && sb && navigator.onLine) syncQueue().then(()=>load()); else load();
}
let deferredInstall = null;
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferredInstall=e; if(me&&page==="profile") render() });
window.addEventListener("appinstalled",()=>{ deferredInstall=null; toast("اتثبّت كتطبيق ✅"); if(me) render() });
const isApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
const CERT_S=36000;
let L = {days:{},subj:{},goal:2,cur:"",goalDay:"",lrate:0.6,certs:{}}; try{ Object.assign(L,JSON.parse(localStorage.wml)) }catch{}
const saveL = () => { try{ localStorage.wml = JSON.stringify(L) }catch{} };
function syncL(){ if(stats){ L.days={...(stats.days||{})}; L.subj={...(stats.subjects||{})} } if(prefs){ L.goal=+prefs.daily_goal||L.goal; if(document.activeElement.id!=="subj") L.cur=prefs.subject||"" } saveL() }
const VAPID_PUB = "BLicQA0fTg1Awn2ldZ8lv_PmdqUrw3hu9zE_St5S4_gdP5GhapQ5Q3ORZ6d53pMsSbCwJS6XUwp7XBJpRFXH0FQ";
const u8 = b => Uint8Array.from(atob((b+"=".repeat((4-b.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
async function pushSub(){ try{
  if(DEMO||!me||!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)||Notification.permission!=="granted") return;
  await sbReady; const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription(); if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID_PUB)});
  const j=sub.toJSON(); ok(await sb.from("push_subs").upsert({endpoint:j.endpoint,user_id:me.id,p256dh:j.keys.p256dh,auth:j.keys.auth})); pushOn=true;
}catch(e){} }
const TITLES_DEF = {today:["⚡ نجم اليوم","🌠 كوكب اليوم","✨ شرارة اليوم"],week:["🏆 بطل الأسبوع","🛡️ فارس الأسبوع","🎖️ مقاتل الأسبوع"],total:["👑 أسطورة المذاكرة","💎 ملك المثابرة","🦅 صقر المذاكرة"]};
const titlesList = () => { const t=SITE.titles||{}, g=k=>Array.isArray(t[k])&&t[k].length>=3?t[k]:TITLES_DEF[k]; return [["today","t1",g("today")],["week","t2",g("week")],["total","t3",g("total")]] };
function ttl(id){
  try{ if(!board||!board.length) return ""; let out="";
    const minS=Math.max(0,Number(SITE.title_min_minutes)||0)*60; for(const [k,c,names] of titlesList()){ const l=[...board].sort((a,b)=>(b[k]+extra(b))-(a[k]+extra(a))), i=l.findIndex(x=>x.id===id); if(i>=0&&i<3&&(l[i][k]+extra(l[i]))>=Math.max(1,minS)) out+=`<span class="ttl ${c} r${i+1}">${names[i]}</span>` }
    return out }catch{ return "" }
}
const sk = id => { const x=streaks.find(v=>v.user_id===id); return x&&x.streak>=2 ? ` <span class="sk">🔥${x.streak}</span>` : "" };
// ===== تحكم الستريك =====
const STREAK_MIN_HOURS = 4;        // أقل مذاكرة في اليوم عشان يتحسب ضمن الستريك (بالساعات)
const USE_SERVER_STREAK = true;    // false = التطبيق يحسب الستريك بنفسه بالحد اللي فوق ويتجاهل السيرفر
function streak(){ const sv=USE_SERVER_STREAK&&me&&streaks.find(x=>x.user_id===me.id); if(sv) return sv.streak; const u=mine(), has=d=>(L.days[d]||0)>=STREAK_MIN_HOURS*3600; let n=0,i=has(cairo())?0:1; for(;;i++){ if(has(cairo(new Date(Date.now()-i*864e5)))) n++; else break } return n }
function nudgeCard(u,run,paused){
  try{ const h=+new Intl.DateTimeFormat("en",{hour:"numeric",hour12:false,timeZone:TZ}).format(new Date())%24; if(run||paused||h<16||(u.today+extra(u))>=60) return ""; const n=streak(); return `<div class="card nudge"><h2>⏰ لسه ماذاكرتش النهارده</h2><small>${n>0?`سلسلتك ${n} يوم 🔥 ماتخليهاش تقف`:"ابدأ ولو ربع ساعة وابدأ سلسلة جديدة 🔥"}</small></div>` }catch{ return "" }
}
function goalCard(){ const u=mine(), t=u.today+extra(u), g=L.goal*3600; return `<div class="card"><h2>🎯 هدف النهارده: ${L.goal} ساعة<span class="strk">🔥 ${streak()} يوم متواصل</span></h2><div class="bar"><i id="gb" style="width:${Math.min(100,t/g*100)}%"></i></div><small id="gt">${t>=g?"حققت الهدف 🎉":"فاضل "+hm(g-t)}</small></div>` }
function subjHTML(){
  const cur = L.cur||"", chips = Object.entries(L.subj||{}).sort((x,y)=>y[1]-x[1]).slice(0,6).map(x=>x[0]);
  return `<div class="subjrow"><input id="subj" maxlength="40" enterkeyhint="done" autocomplete="off" placeholder="بتذاكر إيه دلوقتي؟ اكتب اسم المادة" value="${esc(cur)}"><button class="gold subjok" data-act="subjok">✓ تأكيد</button></div><small class="subjnow">${cur?`المادة الحالية: <b>${esc(cur)}</b> ✓`:"اكتب المادة واضغط تأكيد"}</small><div class="chips">${chips.map(k=>`<button data-subj="${esc(k)}">${esc(k)}</button>`).join("")}</div>`
}
// المادة بتتحفظ بس لما تدوس تأكيد (أو Enter) — الكتابة نفسها مبتعملش حفظ ولا إعادة رسم فالكيبورد مبيعلقش
function setSubj(v){ L.cur=(v||"").trim().slice(0,40); saveL(); if(!DEMO&&me) api.savePrefs().catch(()=>{}); if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); render(); const ob=document.querySelector(".subjok"); if(ob&&L.cur){ ob.textContent="✓ اتأكدت"; ob.classList.add("done"); setTimeout(()=>{ if(ob.isConnected){ ob.textContent="✓ تأكيد"; ob.classList.remove("done") } },1600) } toast(L.cur?"✓ المادة: "+L.cur:"اتشالت المادة") }
function statsCard(){ const days=lastDays().reverse(), vals=days.map(d=>L.days[d]||0), mx=Math.max(1,...vals), sj=Object.entries(L.subj).sort((a,b)=>b[1]-a[1]), sm=sj[0]?sj[0][1]:1;
  return `<div class="card"><h2>📊 آخر ٧ أيام</h2><div class="chart">${days.map((d,i)=>`<div><i style="height:${vals[i]/mx*100}%"></i><small>${d.slice(8)}</small></div>`).join("")}</div><h2 style="margin-top:16px">📚 موادك</h2>${sj.length?sj.map(([k,v])=>`<div style="margin-bottom:8px"><small>${esc(k)} — ${hm(v)}</small><div class="bar"><i style="width:${v/sm*100}%"></i></div></div>`).join(""):"<small>اكتب اسم المادة في التايمر وهتظهر هنا</small>"}<h2 style="margin-top:16px">⚙️ الهدف اليومي (بالساعات)</h2><input id="goal" type="number" min="0.5" max="16" step="0.5" value="${L.goal}"></div>` }
const notifBtn = () => ("Notification" in window && Notification.permission!=="granted") ? '<button data-act="notif" style="margin-bottom:12px">🔔 فعّل تنبيه الصلاة والتشجيع</button>' : "";
const note = t => { t=t9n(t); toast(t); try{ if(Notification.permission==="granted") navigator.serviceWorker.ready.then(r=>r.showNotification(t,{icon:"icon-192.png"})).catch(()=>new Notification(t)) }catch{} };
function logSubj(){ if(!DEMO) return; const sec=Math.floor(elapsed()); if(L.cur&&sec>=5){ L.subj[L.cur]=(L.subj[L.cur]||0)+sec; saveL() } }
let lastMin = "";
setInterval(()=>{
  const u=mine(), t=u.today+extra(u), g=L.goal*3600, b=$("#gb");
  if(b&&me&&page==="timer"){ b.style.width=Math.min(100,t/g*100)+"%"; $("#gt").textContent=t>=g?"حققت الهدف 🎉":"فاضل "+hm(g-t) }
  if(me) checkAch(u,t);
  const now=new Date().toLocaleTimeString("en-GB",{timeZone:TZ,hour:"2-digit",minute:"2-digit"}); if(now===lastMin||!me) return; lastMin=now;
  if(times&&!pushOn) for(const [k,n] of Object.entries(PR)) if(times[k]&&times[k].slice(0,5)===now) note("🕌 حان الآن موعد صلاة "+n);
  if(t>=g&&u.today>0&&L.goalDay!==cairo()){ L.goalDay=cairo(); saveL(); pushOn?toast("🎉 حققت هدف النهارده!"):note("🎉 حققت هدف النهارده!"); burst(innerWidth/2,innerHeight/3) }
},1000);
document.addEventListener("input",e=>{ if(e.target.id==="goal"){ const v=parseFloat(e.target.value); if(v>0&&v<=16){ L.goal=v; saveL() } } });
document.addEventListener("input",e=>{ if(e.target.id==="goal"){ clearTimeout(prefT); prefT=setTimeout(()=>{ if(!DEMO&&me) api.savePrefs().catch(()=>{}) },800) } });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.id==="subj"){ e.preventDefault(); setSubj(e.target.value); return } if(e.key==="Escape"&&document.body.classList.contains("focus")){ document.body.classList.remove("focus"); render() } });
const views = {
  profile(){
    const u = mine(), got = cheers.filter(c=>c.to_id===me.id).reduce((a,c)=>a+Number(c.n),0), L = document.documentElement.dataset.theme==="light";
    return `<div class="two"><div class="card center big">${av(board.find(x=>x.id===me.id)||me)}<h2 style="margin-bottom:4px">${esc(u.name)}</h2><div>${ttl(me.id)}</div>
      <div class="stats" style="margin:14px 0"><div class="card"><small>الإجمالي</small><b>${hm(u.total)}</b></div><div class="card"><small>الأسبوع</small><b>${hm(u.week)}</b></div><div class="card"><small>تشجيعات</small><b>${got} 👏</b></div></div>
      ${got?`<small>👏 اللي بعتولك عاش</small><div class="cheerlist" style="margin-top:6px">${cheers.filter(c=>c.to_id===me.id).sort((a,b)=>b.n-a.n).map(c=>`<span>${esc((board.find(u=>u.id===c.from_id)||{}).name||"حد")} ×${c.n}</span>`).join("")}</div>`:""}
      <div class="tabs" style="justify-content:center"><button data-act="pic">📷 غيّر الصورة</button><button data-act="rename">✏️ غيّر الاسم</button><button data-act="gender">⚧ النوع</button><button data-act="welcome">❓ كيف يشتغل؟</button><button data-act="legal">🔒 الخصوصية والشروط</button>${deferredInstall&&!isApp()&&!isNative()?'<button data-act="install">📲 ثبّت كتطبيق</button>':""}${DEMO?"":'<button data-act="logout">🚪 تسجيل خروج</button>'}</div></div>
    <div>${statsCard()}<div class="card"><h2>🎨 الثيم</h2><div class="pals">${Object.entries(PALS).map(([k,P])=>`<button class="pal ${pal===k?"sel":""}" data-pal="${k}"><span class="dot" style="background:linear-gradient(135deg,${P.g2},${P.g})"></span>${P.n}</button>`).join("")}</div></div>
    ${certList()}<div class="card"><h2>🌗 الوضع</h2><div class="modes"><button class="${L?"sel":""}" data-mode="light">☀️ فاتح</button><button class="${L?"":"sel"}" data-mode="dark">🌙 غامق</button></div></div></div></div>`;
  },
  timer(){
    const u = mine(), run = !!u.running_since, paused = !run && pz()>0, st = rstep(), next = Math.min(20*st,(Math.floor(u.total/(st*3600))+1)*st);
    return `<div class="strip">
      <button class="story" data-act="newstory"><div class="c"><div class="av">＋</div></div><div>ستوري</div></button>
      ${stories.map((s,i)=>{ if(i>0&&stories[i-1].user_id===s.user_id) return ""; const n=stories.filter(x=>x.user_id===s.user_id).length, p=board.find(b=>b.id===s.user_id)||{name:""};return `<button class="story" data-story="${i}"><div class="c"${s.body&&n===1?` style="background:${sbg(s)}"`:""}>${av(p)}</div>${n>1?`<span class="cnt">${n}</span>`:""}<div>${esc(p.name)}</div></button>`}).join("")}</div>
    <div class="two"><div class="card center">
      <div class="ring ${run?"run":paused?"pz":""}"><div><div class="clock" id="clock">${clock(pz()+elapsed())}</div><small>${run?"ركّز.. الوقت بيتحسب 🔥":paused?"⏸ المؤقت واقف · دوس كمّل لما ترجع":"جاهز تبدأ؟"}</small></div></div>
      ${subjHTML()}<div class="tctl">${run?'<button class="gold" data-act="pause">⏸ إيقاف مؤقت</button><button data-act="stop">⏹ إنهاء وحفظ</button>':paused?'<button class="gold" data-act="start">▶ كمّل</button><button data-act="endpause">⏹ إنهاء</button>':'<button class="gold" data-act="start">▶ ابدأ المذاكرة</button>'}<button data-act="focus">${document.body.classList.contains("focus")?"✖ خروج":"🎯 تركيز"}</button></div>
      ${brkHTML()}
      <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line)"><h2 style="margin-bottom:6px">🎓 تايمر الدروس</h2>
      <div class="clock" id="lclock" style="font-size:1.6rem">${clock(LS.start?Math.max(0,(Date.now()+skew-LS.start)/1000):0)}</div>
      <small>بيتحسب ${lrPct()} بس من وقت الدرس${LS.start?` · هيتحسب لحد دلوقتي: <b id="lcred">${clock(Math.max(0,(Date.now()+skew-LS.start)/1000*lr()))}</b>`:""}</small><br>
      ${(window.lessonOff&&window.lessonOff()&&!LS.start)?`<br><small>🔒 ${window.lessonOff()==="user"?"الدروس مقفولة عندك من الأدمن":"تايمر الدروس واقف حالياً"}</small>`:`<button data-act="${LS.start?"lstop":"lstart"}" style="margin-top:8px">${LS.start?"⏸ إيقاف الدرس وحفظ":"▶ ابدأ درس"}</button>`}</div></div>
    <div><div class="stats"><div class="card"><small>النهارده</small><b>${hm(u.today)}</b></div><div class="card"><small>الأسبوع</small><b>${hm(u.week)}</b></div><div class="card"><small>الإجمالي</small><b>${hm(u.total)}</b></div></div>
    ${nudgeCard(u,run,paused)}${goalCard()}${certCard(u)}<div class="card"><h2>المكافأة الجاية: ${next} ساعة</h2><div class="bar"><i style="width:${u.total>=20*st*3600?100:(u.total%(st*3600))/(st*36)}%"></i></div><small>${u.total>=20*st*3600?"خلصت كل المكافآت 👑":"فاضل "+hm(next*3600-u.total)}</small></div></div></div>`;
  },
  rank(){
    const l = [...board].filter(u=>!u.ext).sort((a,b)=>b[period]-a[period]);
    const WT=(Number(SITE.challenge_hours)>0?Number(SITE.challenge_hours):20)*3600, wl=[...board].sort((a,b)=>(b.week+extra(b))-(a.week+extra(a)))[0], wm=mine(), wmine=wm.week+extra(wm), wlead=wl?wl.week+extra(wl):0;
    const chall = `<div class="card"><h2>⚔️ تحدي الأسبوع: ${WT/3600} ساعة</h2>${wlead>=WT?`<small>🏆 ${esc(wl.name)} ${GN.v(wl.id,"وصل","وصلت")} للتحدي!</small>`:`<small>${wl?`المتصدر: ${esc(wl.name)} · ${hm(wlead)}`:""}</small>`}<div class="bar"><i style="width:${Math.min(100,wmine/WT*100)}%"></i></div><small>انت: ${hm(wmine)} ${wmine>=WT?"🎉 خلصت التحدي":"· فاضل "+hm(WT-wmine)}</small></div>`;
    return chall+`<div class="card"><h2>🏆 الترتيب</h2>${period==="week"&&l[0]?`<small>👑 متصدر الأسبوع: ${esc(l[0].name)}</small>`:""}<div class="tabs">${[["today","اليوم"],["week","الأسبوع"],["total","الإجمالي"]].map(([k,n])=>`<button class="${period===k?"on":""}" data-period="${k}">${n}</button>`).join("")}</div>
    ${l.map((u,i)=>`<div class="row ${u.id===me.id?"me":""} ${i<3?"top":""} ${u.running_since?"live":""}" style="animation-delay:${Math.min(i,10)*.03}s"><div class="rank">${["🥇","🥈","🥉"][i]||i+1}</div>${av(u)}<div class="n">${esc(u.name)}${sk(u.id)}${ttl(u.id)}${u.running_since?"<small>🟢 "+GN.v(u.id,"بيذاكر","بتذاكر")+"</small>":(u.lesson_since||(u.id===me.id&&LS.start))?"<small>📖 في درس</small>":""}${cheersOf(u.id)}</div><div class="act"><b class="tk">${hm(u[period]+extra(u))}</b>${u.id===me.id?"":`<button class="cheer" data-cheer="${esc(u.id)}">👏 عاش</button>`}</div></div>`).join("")}</div>`;
  },
  chat(){
    const day=cairo(), adm=!!me.is_admin, mr=chatRules.find(x=>x.user_id===me.id)||{}, lim=mr.daily_limit==null?chatSet.daily_limit:mr.daily_limit;
    const unl=!!chatSet.unlimited, mineToday=chatMsgs.filter(m=>m.user_id===me.id&&cairo(new Date(m.created_at))===day).length, left=unl?Infinity:Math.max(0,lim-mineToday);
    const off=!adm&&!chatSet.enabled, muted=!adm&&!!mr.muted, can=adm||(!off&&!muted&&left>0);
    const why=off?"الشات مقفول دلوقتي":muted?"الأدمن كاتم الشات عنك":"خلصت رسايل النهارده، ارجع بكرة";
    const sub=((memberTotal||board.length)?(memberTotal||board.length)+" عضو · ":"")+(adm?(chatSet.enabled?"إنت أدمن بلا حد":"⚠️ الشات مقفول على الباقيين"):off||muted?why:unl?"ابعت براحتك، بدون حد ♾":`باقي لك ${left} من ${lim} رسايل النهارده`);
    let list="", prev=null;
    chatMsgs.forEach(m=>{
      const p=board.find(b=>b.id===m.user_id)||{name:"حد"}, mine=m.user_id===me.id, dk=cairo(new Date(m.created_at));
      const newDay=!prev||cairo(new Date(prev.created_at))!==dk;
      if(newDay) list+=`<div class="dsep"><span>${chatDay(m.created_at)}</span></div>`;
      const u=m.image_path&&chatUrls[m.image_path]&&chatUrls[m.image_path].url, gone=!m.image_path&&!!m.image_gone;
      const img=gone?'<div class="gone">🖼 الصورة اتمسحت</div>':m.image_path?(u?`<img class="cimg" src="${esc(u)}" alt="صورة" data-cimg="${esc(m.image_path)}">`:`<div class="cimg" style="display:grid;place-items:center;font-size:1.6rem">📷</div>`):"";
      const canAct=(mine||adm)&&chatEditId!==m.id, acts=canAct&&chatSelId===m.id?`<div class="macts">${mine?`<button data-cedit="${m.id}">✏️ تعديل</button>`:""}${adm?`<button data-cdel="${m.id}">🗑 مسح</button>`:""}</div>`:"";
      const body=chatEditId===m.id?`<form class="cedit" id="cedit" data-id="${m.id}" autocomplete="off"><input name="m" maxlength="300" value="${esc(m.body)}" placeholder="${m.image_path?"اكتب تعليق..":"اكتب رسالتك.."}" enterkeyhint="done"><button class="gold">حفظ</button><button type="button" data-cecancel="1">إلغاء</button></form>`:(m.body?`<div class="cap">${esc(m.body)}</div>`:"");
      list+=`<div class="msg bub${mine?" me":""}${chatSelId===m.id&&canAct?" sel":""}" data-mid="${canAct?m.id:""}"><div class="mh"><b>${esc(p.name)}</b><small>${m.edited_at?"معدّلة · ":""}${chatClock(m.created_at)}</small></div>${img}${body}${acts}</div>`;
      prev=m;
    });
    const note=`<small>اسأل أي حاجة أو ساعد حد. ${unl?"الرسايل بدون حد حالياً":`كل واحد له ${lim} رسايل في اليوم${adm?" (وإنت كأدمن بلا حد)":""}`}، فخليها مفيدة.</small>`;
    const empty='<small class="cnote">لسه مفيش رسايل. ابدأ إنت 👋</small>';
    const camI='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 14a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/></svg>';
    const galI='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>';
    const sndI='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M1.1 21.76 23.8 12.03 1.1 2.3l.01 7.91 13.62 1.82-13.62 1.82z"/></svg>';
    return `<div class="card cw ct-${chatTheme}"><div class="cwh"><h2>💬 الشات</h2><button type="button" class="ctb" data-act="ctog" aria-label="ثيم الشات">🎨</button></div>${note}${ctPicker()}
      <div class="chatbox" id="chatbox">${list||empty}</div>
      <form class="chatf" id="chatf" autocomplete="off"><textarea name="m" rows="1" maxlength="300" placeholder="${can?"اكتب رسالتك..":why}" ${can?"":"disabled"} enterkeyhint="send"></textarea><button type="button" class="wi" data-act="cgal" aria-label="المعرض" ${can?"":"disabled"}>${galI}</button><button type="button" class="wi" data-act="ccam" aria-label="كاميرا" ${can?"":"disabled"}>${camI}</button><button class="gold wsend" ${can?"":"disabled"}>إرسال</button></form>
      <small>${esc(sub)}</small></div>`;
  },
  games(){ return `<div class="card" id="gamearea">${gHTML()}</div>` },
  rewards(){
    const h = mine().total/3600, st = rstep(), icons = ["🌱","📘","✏️","🔥","⭐","🚀","💡","🎯","🥉","🏅","🥈","⚡","🦅","🦁","🥇","🏆","💎","🌟","🐉","👑"];
    return `<div class="card"><h2>🎁 المكافآت (${Math.min(20,Math.floor(h/st))} من ٢٠)</h2><div class="grid">${icons.map((x,i)=>`<div class="badge ${h>=(i+1)*st?"got":""}" style="animation-delay:${i*.015}s"><span>${x}</span><b>${(i+1)*st} ساعة</b><br><small>${h>=(i+1)*st?"اتفتحت ✓":"مقفولة 🔒"}</small>${h>=(i+1)*st?`<br><button data-cert="tot:${i+1}" style="padding:3px 10px;font-size:.72rem;margin-top:4px">🎓 شهادة</button>`:""}</div>`).join("")}</div></div>`;
  },
  prayer(){
    const days = lastDays(), done = (d,p) => prayerLog.some(x=>x.day===d&&x.prayer===p), dn = (d,p) => done(d,p)||(p==="Fajr"&&done(d,"Subh"));
    const count = days.reduce((a,d)=>a+Object.keys(PR).filter(p=>dn(d,p)).length,0), pct = Math.round(count/35*100);
    const ordr = Object.keys(PR);
    const toMin = s => { const m = s && /^(\d{1,2}):(\d{2})/.exec(s); return m ? (+m[1]*60 + +m[2]) : null };
    const nowMin = (() => { const [h,mi] = new Date().toLocaleTimeString("en-GB",{timeZone:TZ,hour:"2-digit",minute:"2-digit",hour12:false}).split(":").map(Number); return h*60+mi })();
    const closed = k => { let nt; if(k==="Fajr") nt = toMin(times?.Sunrise) ?? toMin(times?.Dhuhr); else { const nk = ordr[ordr.indexOf(k)+1]; nt = nk && toMin(times?.[nk]) } return nt != null && nowMin >= nt };
    const subhRow = () => { const dF=done(days[0],"Fajr"), dS=done(days[0],"Subh"); if(dF||(!closed("Fajr")&&!dS)) return ""; const dh=toMin(times?.Dhuhr), cl=dh!=null&&nowMin>=dh; return `<div class="row"><div class="n"><b>🌅 ${PQ.Subh}</b> <small>لو الفجر فاتتك</small></div><button class="${dS?"on":""}"${cl?" disabled":` data-pray="Subh" data-day="${days[0]}"`}>${dS?"✓ صليت":(cl?"❌ ضاعت":"سجّل")}</button></div>` };
    return `<div class="card"><h2>🕌 صلوات النهارده <small>(حسب موقعك أو القاهرة)</small></h2>${notifBtn()}${Object.entries(PR).map(([k,n])=>{ const d0=done(days[0],k), cl=closed(k); return `<div class="row"><div class="n"><b>${n}</b> <small>${esc(times?.[k]?.slice(0,5)||"")}</small></div><button class="${d0?"on":""}"${cl?" disabled":` data-pray="${k}" data-day="${days[0]}"`}>${d0?"✓ صليت":(cl?"❌ ضاعت":"سجّل")}</button></div>`+(k==="Fajr"?subhRow():"") }).join("")}</div>
    <div class="card"><h2>التزامك آخر ٧ أيام: ${pct}%</h2><div class="bar"><i style="width:${pct}%"></i></div><table><tr><th>اليوم</th>${Object.values(PR).map(n=>`<th>${n}</th>`).join("")}</tr>${days.map(d=>`<tr><td>${d.slice(5)}</td>${Object.keys(PR).map(p=>`<td><span style="padding:4px 8px;display:inline-block">${done(d,p)?"✅":(p==="Fajr"&&done(d,"Subh"))?"🌅":"▫️"}</span></td>`).join("")}</tr>`).join("")}</table><small>سجل صلاتك خاص بيك، محدش تاني بيشوفه. كل صلاة بتقفل أول ما يدخل وقت اللي بعدها، ولو صليت وماقدرتش تسجل، الأدمن يقدر يعدّلهالك. 🌅 يعني الفجر اتقضت في الصبح.</small></div>`;
  },
  admin(){
    const opts = board.map(u=>`<option value="${esc(u.id)}">${esc(u.name)}${u.running_since?" 🟢":""}</option>`).join("");
    return `<div class="two"><form class="card" id="adj"><h2>➕➖ إضافة أو خصم وقت</h2><select name="u">${opts}</select><select name="sign"><option value="1">إضافة</option><option value="-1">خصم</option></select><input name="h" type="number" min="0" max="24" placeholder="ساعات"><input name="m" type="number" min="0" max="59" placeholder="دقايق"><input name="d" type="date" value="${cairo()}" max="${cairo()}" required><input name="r" placeholder="السبب (اختياري)"><button class="gold">تنفيذ</button></form>
    <form class="card" id="stp"><h2>⏹ حد نسي التايمر مفتوح</h2><select name="u">${opts}</select><input name="h" type="number" min="0" placeholder="ذاكر كام ساعة فعلاً"><input name="m" type="number" min="0" max="59" placeholder="و كام دقيقة"><button class="gold">اقفل التايمر واحسب ده بس</button></form>
    <form class="card" id="lrt"><h2>🎓 نسبة احتساب الدروس (٪)</h2><input name="p" type="number" min="0" max="100" step="1" value="${Math.round(lr()*100)}" required><small>بتأثر على الدروس الجاية بس، واللي اتسجل قبل كده زي ما هو.</small><button class="gold">حفظ النسبة</button></form></div>
    <div class="card" id="chatadm"><h2>💬 التحكم في الشات</h2><div class="row"><div class="n"><b>الشات ${chatSet.enabled?"شغال 🟢":"مقفول 🔴"}</b><small>لو اتقفل محدش غيرك يقدر يكتب</small></div><button data-cen="1">${chatSet.enabled?"⏸ اقفل الشات":"▶ افتح الشات"}</button></div>
    <div class="row"><div class="n"><b>${chatSet.unlimited?"الرسايل بدون حد ♾":"الرسايل ليها حد يومي"}</b><small>${chatSet.unlimited?"الكل يبعت رسايل وصور براحته (الكتم والقفل لسه شغالين)":"شغّل ده عشان تشيل الحد اليومي عن الكل"}</small></div><button class="${chatSet.unlimited?"":"gold"}" data-cunl="1">${chatSet.unlimited?"↩ رجّع الحد":"♾ بدون حد"}</button></div>
    <div class="row" style="display:block"><div class="n"><b>🧹 مسح الصور القديمة تلقائياً</b><small>${chatSet.image_keep_days?`بتتمسح الصور الأقدم من ${chatSet.image_keep_days} يوم كل يوم الفجر (الرسالة والتعليق بيفضلوا)`:"مقفول، الصور بتفضل للأبد. اكتب عدد أيام عشان يشتغل"}</small></div><div class="subjrow" style="margin-top:8px"><input id="cdays" type="number" min="1" max="3650" inputmode="numeric" placeholder="عدد الأيام (فاضي = متمسحش)" value="${chatSet.image_keep_days||""}"><button class="gold" data-cdays="1">حفظ</button></div><button data-cpurge="1" style="margin-top:8px"${chatSet.image_keep_days?"":" disabled"}>🧹 امسح دلوقتي</button></div>
    <small>عدد الرسايل اليومي الافتراضي لكل واحد</small><div class="subjrow"><input id="cglim" type="number" min="0" max="100" value="${chatSet.daily_limit}"><button class="gold" data-cglim="1">حفظ</button></div>
    <h2 style="margin-top:14px">👥 كل واحد لوحده</h2><small>اكتب حد خاص لواحد معين (فاضي = الافتراضي). صفر = ممنوع يكتب.</small>${board.filter(u=>u.id!==me.id).map(u=>{ const r=chatRules.find(x=>x.user_id===u.id)||{}, n=chatMsgs.filter(m=>m.user_id===u.id&&cairo(new Date(m.created_at))===cairo()).length; return `<div class="row"><div class="n"><b>${esc(u.name)}</b><small>${r.muted?"🔇 مكتوم":"🔊 مسموح"} · الحد: ${r.daily_limit==null?"الافتراضي ("+chatSet.daily_limit+")":r.daily_limit} · بعت النهارده: ${n}</small></div><div class="act"><input class="culim" data-u="${esc(u.id)}" type="number" min="0" max="100" placeholder="حد خاص" value="${r.daily_limit==null?"":r.daily_limit}" style="width:84px;margin:0"><button data-cul="${esc(u.id)}">حفظ</button><button data-cmute="${esc(u.id)}">${r.muted?"🔊 فك الكتم":"🔇 كتم"}</button></div></div>`}).join("")}</div>${adminExtra()}`;
  }
};


function adminExtra(){
  const a=SITE.announce||{}, T=k=>((Array.isArray((SITE.titles||{})[k])&&SITE.titles[k].length>=3)?SITE.titles[k]:TITLES_DEF[k]).join(" | ");
  const msgs=[...chatMsgs].slice(-15).reverse();
  return `<form class="card" id="ann"><h2>📢 إعلان لكل الناس</h2><small>${a.on&&a.text?"🟢 الإعلان شغال دلوقتي":"⚪ مفيش إعلان شغال"}</small><textarea name="t" maxlength="300" rows="3" placeholder="اكتب الإعلان اللي هيظهر لكل الأعضاء..." style="margin-top:8px">${esc(a.text||"")}</textarea><div class="tabs"><button class="gold" name="mode" value="on">📣 انشر الإعلان</button><button name="mode" value="off">🔕 وقّف الإعلان</button></div><small>كل واحد بيشوفه مرة ويقدر يقفله بزرار «تمام».</small></form>
  <form class="card" id="cfg"><h2>⚙️ إعدادات الموقع</h2>
    <small>كل كام ساعة مذاكرة تتفتح مكافأة (من ١ لـ ١٠٠)</small><input name="rs" type="number" min="1" max="100" value="${rstep()}" required>
    <small>هدف تحدي الأسبوع (ساعات)</small><input name="ch" type="number" min="1" max="200" value="${Number(SITE.challenge_hours)>0?Number(SITE.challenge_hours):20}" required>
    <small>أقل وقت (بالدقايق) عشان حد ياخد لقب الترتيب</small><input name="tm" type="number" min="0" max="600" value="${Number(SITE.title_min_minutes)>=0?Number(SITE.title_min_minutes):1}" required>
    <small>ألقاب اليوم (الأول | التاني | التالت)</small><input name="t_today" maxlength="120" value="${esc(T("today"))}">
    <small>ألقاب الأسبوع</small><input name="t_week" maxlength="120" value="${esc(T("week"))}">
    <small>ألقاب الإجمالي</small><input name="t_total" maxlength="120" value="${esc(T("total"))}">
    <button class="gold">💾 حفظ الإعدادات</button></form>
  <div class="card" id="mbr"><h2>👥 إدارة الأعضاء (${memberTotal||board.length})</h2>${memberTotal>board.length?'<input id="usq" placeholder="🔎 دوّر على عضو بالاسم" style="margin:6px 0">':""}<small>تعديل الاسم، مسح الصورة، تصفير الوقت، أو حذف الحساب نهائياً.</small>${board.map(u=>`<div class="row"><div class="n"><b>${esc(u.name)}${u.is_admin?" 👑":""}</b><small>النهارده ${hm(u.today)} · الإجمالي ${hm(u.total)}${u.running_since?" · 🟢 شغال":""}</small></div>${u.id===me.id?"":`<div class="act"><button data-mren="${esc(u.id)}">✏️ الاسم</button><button data-mav="${esc(u.id)}">🖼 امسح الصورة</button><button data-mrst="${esc(u.id)}">🧹 صفّر الوقت</button><button data-mdel="${esc(u.id)}">🗑 حذف</button></div>`}</div>`).join("")}</div>
  <div class="card" id="storyadm"><h2>📸 الستوريز الشغالة (${stories.length})</h2>${stories.length?stories.map((s,i)=>{ const p=board.find(b=>b.id===s.user_id)||{name:"حد"}; return `<div class="row"><div class="n"><b>${esc(p.name)}</b><small>${s.body?`<span translate="no">${esc(s.body)}</span>`:s.caption?`<span translate="no">${esc(s.caption)}</span>`:"🖼 صورة"} · ${ago(s.created_at)}</small></div><div class="act"><button data-mstory="${i}">🗑 امسح</button></div></div>` }).join(""):"<small>مفيش ستوريز دلوقتي</small>"}
  </div><div class="card" id="chatmsgs"><h2>💬 آخر رسايل الشات</h2>${msgs.length?msgs.map(m=>{ const p=board.find(b=>b.id===m.user_id)||{name:"حد"}; return `<div class="row"><div class="n"><b>${esc(p.name)}</b><small>${m.image_path?"📷 صورة"+(m.body?" · ":""):""}${esc(m.body)} · ${ago(m.created_at)}</small></div><div class="act"><button data-cdel="${m.id}">🗑 امسح</button></div></div>` }).join("")+`<button data-cclear="1" style="margin-top:8px">🧨 امسح كل رسايل الشات</button>`:"<small>الشات فاضي</small>"}</div>${logCard()}`;
}

const welSeen = () => { try{ return localStorage.wmWel }catch{ return "1" } };
function welHTML(){ if(DEMO||welSeen()||!me) return ""; const n=esc((mine().name||me.name||"").split(" ")[0]);
  return `<div class="card ann"><h2>✨ أهلاً بيك${n?" يا "+n:""}!</h2><div style="display:grid;gap:8px;margin:10px 0;line-height:1.7"><div>⏱ <b>ابدأ المذاكرة</b> وهتتحسب لك كل دقيقة، حتى لو النت قطع.</div><div>🎓 <b>تايمر الدروس</b> بيحسب نسبة من وقت الدرس بس.</div><div>🏆 نافس صحابك في <b>الترتيب</b>، وشجّعهم بـ «عاش» 👏</div><div>📈 تابع <b>تقريرك الأسبوعي</b> وافتح الإنجازات والأوسمة.</div></div><button class="gold" data-welx="1">يلا نبدأ 🚀</button></div>` }
function weekData(){ const days=lastDays().slice().reverse(), sd=(stats&&stats.days)||{}, ld=(L&&L.days)||{}, t=cairo();
  return days.map(d=>({d,v:Math.max(Number(sd[d])||0,Number(ld[d])||0,d===t?(mine().today||0):0)})) }
views.report = function(){
  const wk=weekData(), goal=(L.goal||2)*3600, mx=Math.max(goal,...wk.map(x=>x.v),1), sum=wk.reduce((a,x)=>a+x.v,0), best=wk.reduce((a,x)=>x.v>a.v?x:a,{v:0,d:""}), hit=wk.filter(x=>x.v>=goal).length, act=wk.filter(x=>x.v>=60).length;
  const W=7*50, H=150, bw=30, bars=wk.map((x,i)=>{ const h=Math.max(x.v>0?4:0,Math.round(x.v/mx*H)), X=i*50+10, wd=new Date(x.d+"T12:00:00Z").toLocaleDateString(LOC,{weekday:"short",timeZone:TZ});
    return `<rect x="${X}" y="${H-h+14}" width="${bw}" height="${h}" rx="9" fill="url(#bg)" opacity="${x.d===cairo()?1:.82}"/><text x="${X+bw/2}" y="${H-h+8}" text-anchor="middle" font-size="9" fill="currentColor" opacity=".75">${x.v>=60?(x.v/3600).toFixed(1):""}</text><text x="${X+bw/2}" y="${H+30}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".7">${wd}</text>` }).join("");
  const gy=H-Math.round(goal/mx*H)+14, subj=Object.entries((stats&&stats.subjects)||{}).sort((a,b)=>b[1]-a[1]).slice(0,5), sm=subj.length?subj[0][1]:1;
  const chart=`<div class="card"><h2>📈 مذاكرتك آخر ٧ أيام</h2><svg viewBox="0 0 ${W} ${H+38}" style="width:100%;height:auto;display:block;margin-top:8px"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gold2)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs><line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="var(--gold)" stroke-dasharray="4 5" opacity=".55"/>${bars}</svg><small>الخط المقطّع = هدفك اليومي (${L.goal||2} ساعة)</small></div>`;
  const stat=`<div class="stats"><div class="card"><small>إجمالي الأسبوع</small><b>${hm(sum)}</b></div><div class="card"><small>متوسط اليوم</small><b>${hm(Math.round(sum/7))}</b></div><div class="card"><small>أفضل يوم</small><b>${hm(best.v)}</b></div></div><div class="stats"><div class="card"><small>أيام ذاكرت فيها</small><b>${act}/7</b></div><div class="card"><small>أيام حققت الهدف</small><b>${hit}/7</b></div><div class="card"><small>السلسلة 🔥</small><b>${streak()} يوم</b></div></div>`;
  const sj=subj.length?`<div class="card"><h2>📚 أكتر المواد</h2>${subj.map(([n,v])=>`<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><b>${esc(n)}</b><small>${hm(v)}</small></div><div class="bar"><i style="width:${Math.max(4,v/sm*100)}%"></i></div></div>`).join("")}</div>`:"";
  const m=mine(), tot=m.total/3600, best1=Math.max(0,...wk.map(x=>x.v)), st=streak(), pr=Object.values(prayerLog.reduce((a,x)=>((x.prayer==="Subh"&&prayerLog.some(y=>y.day===x.day&&y.prayer==="Fajr"))||(a[x.day]=(a[x.day]||0)+1),a),{})), ch=cheers.filter(c=>c.to_id===me.id).reduce((a,c)=>a+Number(c.n),0), top=[...board].sort((a,b)=>b.week-a.week)[0];
  const A=[["🌱","أول ساعة",tot>=1],["📘","١٠ ساعات",tot>=10],["⭐","٥٠ ساعة",tot>=50],["💯","١٠٠ ساعة",tot>=100],["🔥","٣ أيام متواصلة",st>=3],["⚡","أسبوع متواصل",st>=7],["🏔️","شهر متواصل",st>=30],["🎯","حققت هدف اليوم",best1>=goal],["📚","٤ ساعات في يوم",best1>=14400],["🕌","يوم صلاة كامل",pr.some(n=>n>=5)],["👏","اتشجّعت ١٠ مرات",ch>=10],["🥇","متصدر الأسبوع",!!(top&&top.id===me.id&&top.week>=60)]];
  const got=A.filter(a=>a[2]).length;
  return stat+chart+sj+`<div class="card"><h2>🏅 إنجازاتك (${got} من ${A.length})</h2><div class="grid">${A.map((a,i)=>`<div class="badge ${a[2]?"got":""}" style="animation-delay:${i*.02}s"><span>${a[0]}</span><b>${a[1]}</b><br><small>${a[2]?"اتفتح ✓":"مقفول 🔒"}</small></div>`).join("")}</div></div>`;
};
let adminLogs = [];
const LOGN = {adjust:"➕➖ تعديل وقت",prayer:"🕌 تعديل صلاة",stop:"⏹ قفل تايمر",rename:"✏️ تغيير اسم",avatar:"🖼 مسح صورة",reset:"🧹 تصفير وقت",delete_user:"🗑 حذف حساب",lesson_rate:"🎓 نسبة الدروس",lesson_rule:"🎛 قواعد الدروس",lesson_end:"⏹ قفل درس",settings:"⚙️ إعدادات",del_msg:"💬 مسح رسالة",del_story:"📷 مسح ستوري"};
function logCard(){ const nm=id=>id?((board.find(u=>u.id===id)||{}).name||"عضو محذوف"):"";
  return `<div class="card" id="logc"><h2>📜 سجل العمليات</h2><small>آخر ٢٥ حاجة عملها الأدمن</small>${adminLogs.length?adminLogs.map(l=>`<div class="row"><div class="n"><b>${LOGN[l.action]||esc(l.action)}${l.target?" · "+esc(nm(l.target)):""}</b><small>${l.detail?esc(l.detail)+" · ":""}${esc(nm(l.admin_id)||"أدمن")} · ${ago(l.at)}</small></div></div>`).join(""):"<small style=\"display:block;margin-top:8px\">لسه مفيش عمليات</small>"}</div>`; }
function loadLogs(){ if(DEMO||!me||!me.is_admin) return; api.adminLog().then(l=>{ if(JSON.stringify(l)!==JSON.stringify(adminLogs)){ adminLogs=l; if(page==="admin") render() } }).catch(()=>{}) }
let prayerLog = [], cheers = [], streaks = [], stats = null, prefs = null, prefT = null, pushOn = false;
function cheersOf(id){
  const l = cheers.filter(c=>c.to_id===id).sort((a,b)=>b.n-a.n);
  if(!l.length) return "";
  const who = l.map(c=>`${esc(board.find(u=>u.id===c.from_id)?.name||"حد")} ×${c.n}`).join("، ");
  return `<small class="tk">👏 عاش ${l.reduce((a,c)=>a+Number(c.n),0)} مرة: ${who}</small>`;
}
