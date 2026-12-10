// ---------- عارض الستوري ----------
let SV = {i:-1};
const ago = t => { const m = Math.max(0,Math.round((Date.now()-new Date(t))/6e4)); if(m<1) return "دلوقتي"; if(m<60) return m===1?"من دقيقة":m===2?"من دقيقتين":m<11?`من ${m} دقايق`:`من ${m} دقيقة`; const h=Math.floor(m/60); return h===1?"من ساعة":h===2?"من ساعتين":h<11?`من ${h} ساعات`:`من ${h} ساعة` };
function groupStories(l){ const T=x=>new Date(x.created_at||x.t||0).getTime(), g=new Map(); for(const x of l){ if(!g.has(x.user_id)) g.set(x.user_id,[]); g.get(x.user_id).push(x) }
  return [...g.values()].map(a=>a.sort((x,y)=>T(x)-T(y))).sort((a,b)=>T(b[b.length-1])-T(a[a.length-1])).flat() }
function showStory(i){
  const v = $("#viewer");
  if(i >= stories.length){ v.style.display = "none"; SV.i = -1; return }
  if(i < 0) i = 0;
  const s = stories[i]; if(!s){ v.style.display = "none"; SV.i = -1; return }
  SV.i = i;
  const p = board.find(b=>b.id===s.user_id) || {name:""}, can = s.user_id===me.id || me.is_admin;
  const len = s.body ? s.body.length : 0, dur = s.body ? Math.min(14,Math.max(5,3+len/18)) : 7;
  const bars = stories.map((x,k)=>x.user_id!==s.user_id?"":`<span class="sv-bar ${k<i?"done":k===i?"cur":""}"><b></b></span>`).join("");
  const F = sfont(s), words = t => t.split("\n").map(l=>l.split(/\s+/).filter(Boolean).map(w=>`<span class="w" data-w>${esc(w)}</span>`).join(" ")).join("<br>");
  let wi = 0; const reveal = html => html.replace(/data-w/g, () => `style="animation-delay:${Math.min(1.7,.25+(wi++)*.075).toFixed(2)}s"`);
  const dust = [8,22,36,50,63,76,88,45].map((l,k)=>`<i class="dust" style="left:${l}%;animation-delay:${-[0,2.2,4.1,1.3,5.5,3.2,.8,6][k]}s;animation-duration:${6+k%3}s"></i>`).join("");
  const card = s.body
    ? `<div class="sv-card txt ${len<=60?"l1":len>140?"l3":""}" style="background:${sbg(s)};${fstyle(F)}"><i class="orb o1"></i><i class="orb o2"></i>${dust}<i class="sheen"></i><span class="q q1">“</span><p>${reveal(words(s.body))}</p><span class="q q2">”</span><div class="sv-orn"><i></i><em>✦</em><i></i></div></div>`
    : `<div class="sv-card img"><img class="bgb" src="${esc(s.url)}" alt=""><img class="main" src="${esc(s.url)}" alt="">${s.caption?`<div class="sv-cap">${esc(s.caption)}</div>`:""}</div>`;
  v.className = "sv";
  v.innerHTML = `<div class="sv-wrap" style="--dur:${dur}s"><div class="sv-bars">${bars}</div>
    <div class="sv-head"><div class="sv-av">${av(p)}</div><div class="sv-who"><b>${esc(p.name)}</b><small>${ttl(s.user_id)} ${ago(s.created_at||s.t)}</small></div><button class="sv-pp" data-act="svpause" aria-label="إيقاف مؤقت">⏸</button><button class="sv-x" data-close="1" aria-label="إغلاق">✕</button></div>
    <div class="sv-stage">${card}<button class="sv-hit nx" data-snav="next" aria-label="التالي"></button><button class="sv-hit pv" data-snav="prev" aria-label="السابق"></button></div>
    ${s.user_id!==me.id&&s.id&&!DEMO?`<div class="sv-rx">${["🔥","👏","❤️","💪","😮","😂","🥲"].map(e=>`<button data-react="${e}">${e}</button>`).join("")}</div>`:""}
    ${can?`<div class="sv-foot"><button data-act="svviews" id="svn">👁 المشاهدات</button><button data-del="${i}">🗑 مسح الستوري</button></div><div class="sv-vp" id="svvp"></div>`:""}</div>`;
  v.style.display = "flex";
  v.oncontextmenu = e => e.preventDefault();
  if(s.id && s.user_id!==me.id && !DEMO){ SV.seen = SV.seen||new Set(); if(!SV.seen.has(s.id)){ SV.seen.add(s.id); api.markView(s.id) } }
  if(can && s.id && !DEMO) api.storyViews(s.id).then(l=>{ if(SV.i!==i) return; SV.views = l; const n=$("#svn"); if(n){ const cn=cheers.filter(c=>c.to_id===me.id).reduce((a,c)=>a+Number(c.n),0); n.textContent = "👁 "+l.length+" شاف"+(cn?" · 👏 "+cn:"") } const vp=$("#svvp"); if(vp) vp.innerHTML = `<h3>👁 اللي شافوا الستوري (${l.length})</h3>`+(l.length?l.map(x=>`<div class="vr"><span>${esc((board.find(u=>u.id===x.viewer_id)||{}).name||"حد")}${x.emoji?" "+x.emoji:""}</span><small>${ago(x.created_at)}</small></div>`).join(""):"<small>لسه محدش شافها</small>")+svCheers() }).catch(()=>{});
}
try{ if((navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)) document.documentElement.classList.add("lite") }catch{}
function svCheers(){ const l=cheers.filter(c=>c.to_id===me.id).sort((a,b)=>b.n-a.n), tot=l.reduce((a,c)=>a+Number(c.n),0); return `<h3 style="margin-top:12px">👏 اللي بعتولك عاش (${tot})</h3>`+(l.length?l.map(c=>`<div class="vr"><span>${esc((board.find(u=>u.id===c.from_id)||{}).name||"حد")}</span><small>×${c.n}</small></div>`).join(""):"<small>لسه محدش بعتلك عاش</small>") }
function svTogglePause(force){ const w=document.querySelector(".sv-wrap"); if(!w) return; const on = force===undefined ? !w.classList.contains("paused") : force; w.classList.toggle("paused",on); const b=w.querySelector(".sv-pp"); if(b){ b.textContent = on?"▶":"⏸"; b.setAttribute("aria-label", on?"تشغيل":"إيقاف مؤقت") } }
// الشريط بيخلص = الستوري اللي بعدها. الضغط المطوّل = إيقاف مؤقت للعرض
document.addEventListener("animationend", e => { if(e.animationName==="svfill" && SV.i>=0 && $("#viewer").style.display==="flex") showStory(SV.i+1) });
const svHold = on => e => { const w = e.target.closest && e.target.closest(".sv-wrap"); if(w||!on) document.querySelectorAll(".sv-wrap").forEach(x=>x.classList.toggle("hold",on&&!!w)) };
document.addEventListener("pointerdown", svHold(true)); ["pointerup","pointercancel","pointerleave"].forEach(t=>document.addEventListener(t, svHold(false)));
document.addEventListener("keydown", e => { if(SV.i>=0 && $("#viewer").style.display==="flex"){ if(e.key==="Escape"){ $("#viewer").style.display="none"; SV.i=-1 } else if(e.key===" "){ e.preventDefault(); svTogglePause() } else if(e.key==="ArrowLeft") showStory(SV.i+1); else if(e.key==="ArrowRight") showStory(SV.i-1) } });

function fitTa(){ const t=$("#stxt"), c=$("#cmpcard"); if(!t||!c) return; const n=t.value.length; c.classList.toggle("l1",n>0&&n<=60); c.classList.toggle("l3",n>140); t.style.height="auto"; t.style.height=Math.min(t.scrollHeight,c.clientHeight-90)+"px"; const k=$("#scnt"); if(k) k.textContent=n+" / 280" }
document.addEventListener("input", e => { if(e.target.id==="stxt") fitTa(); const t=e.target; if(t.matches&&t.matches("#chatf textarea")){ t.style.height="auto"; t.style.height=Math.min(t.scrollHeight,112)+"px" } });
document.addEventListener("keydown", e => { const t=e.target; if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!e.repeat&&t.matches&&t.matches("#chatf textarea")&&matchMedia("(pointer:fine)").matches){ e.preventDefault(); t.form.requestSubmit() } });
document.addEventListener("focusin", e => { if(e.target.matches&&e.target.matches("#chatf textarea")) document.body.classList.add("chatfocus") });
document.addEventListener("focusout", e => { if(e.target.matches&&e.target.matches("#chatf textarea")) setTimeout(()=>document.body.classList.remove("chatfocus"),120) });
document.addEventListener("click", e => {
  const im = e.target.closest && e.target.closest("img[data-cimg]");
  if(im){ const v=$("#viewer"); v.className="cv"; v.innerHTML=`<img src="${esc(im.src)}" alt=""><div class="cv-bar" style="justify-content:center"><button type="button" data-close="1">إغلاق ✕</button></div>`; v.style.display="flex"; return }
  const bb = e.target.closest && e.target.closest(".bub[data-mid]");
  if(bb && !e.target.closest("button,form,input") && bb.dataset.mid){ const id=+bb.dataset.mid; chatSelId = chatSelId===id?null:id; render(); return }
  const b = e.target.closest("button"); if(!b) return;
  const d = {...b.dataset}; // نسخة ثابتة: الزرار بيتعاد رسمه وهو شغال فـ dataset الحي كان بيتغير
  if(d.act==="rename"){ const n=prompt("اكتب اسمك الجديد", mine().name||""); if(n&&n.trim()) run(async()=>{ await api.setName(n.trim()); toast("اسمك اتغير ✓") }); return }
  if(d.act==="install"){ if(deferredInstall){ deferredInstall.prompt(); deferredInstall.userChoice.finally(()=>{ deferredInstall=null; render() }) } return }
  if(d.act==="logout"){ if(!DEMO && me) sbReady.then(()=>sb.auth.signOut()).then(()=>{ try{ localStorage.removeItem("wmc") }catch{} load() }); return }
  if(d.act==="ctog"){ chatCtOpen=!chatCtOpen; const q=document.querySelector(".ctp"); if(q) q.classList.toggle("open",chatCtOpen); return }
  if(d.ct){ setCT(d.ct); return }
  if(d.page){ page=d.page; render(); if(page==="chat"){ chatMark(); chatScroll(); chatLoad(true) } else if(page==="admin"){ chatLoad(); loadLogs() } }
  if(d.period){ period=d.period; render() }
  if(d.act==="login") login();
  if(d.act==="lstart") return lessonStart();
  if(d.act==="lstop") return lessonStop();
  if(d.brk!==undefined){ const m=+d.brk; if(m>0){ const pb=document.querySelector('[data-act="pause"]'); setBR(m); if(pb) pb.click(); else render(); toast("☕ استراحة "+m+" دقيقة، المؤقت واقف") } else { setBR(0); render() } return }
  if(d.act==="start"){ if(BR){ setBR(0) } const dv=$("#subj"); if(dv&&dv.value.trim().slice(0,40)!==(L.cur||"")){ L.cur=dv.value.trim().slice(0,40); saveL(); if(!DEMO&&me) api.savePrefs().catch(()=>{}) } if(LS.start) return toast("وقّف تايمر الدروس الأول"); const u=board.find(x=>x.id===me.id); if(u&&!u.running_since){ u.running_since=new Date(Date.now()+skew).toISOString(); loadedAt=Date.now(); setTI("run",u.running_since); cacheSave(); render() } run(async()=>{ try{ await api.start() }catch(e){ setTI(null); throw e } }) }
  if(d.act==="stop"||d.act==="pause"){ logSubj(); if(d.act==="stop"){ setPZ(0); setBR(0) }
    const u=board.find(x=>x.id===me.id), was=!!(u&&u.running_since);
    if(was){ // تحديث فوري على الشاشة، والسيرفر يتزامن في الخلفية
      window.__rs=u.running_since; setPS({uid:me.id,end:new Date(Date.now()+skew).toISOString(),subj:L.cur||""}); const secs=Math.max(0,Math.floor(elapsed())); if(d.act==="pause"){ setPZ(pz()+Math.max(1,secs)); toast("⏸ المؤقت واقف · دوس كمّل لما ترجع") }
      const [h,m,sc]=new Date(Date.now()+skew).toLocaleTimeString("en-GB",{timeZone:TZ,hour12:false}).split(":").map(Number);
      u.running_since=null; u.today=Number(u.today)+Math.min(secs,h*3600+m*60+sc); u.week=Number(u.week)+secs; u.total=Number(u.total)+secs; window.__opt=true; setTI("stop"); cacheSave(); render();
    }
    (async()=>{ for(let i=0;i<300&&busy&&was;i++) await sleep(100); if(was||!busy) run(async()=>{ try{ await api.stop(); setPS(null) } finally{ window.__rs=null; window.__opt=false } }) })() }
  if(d.act==="subjok"){ setSubj($("#subj")?$("#subj").value:L.cur); return }
  if(d.subj!==undefined){ setSubj(d.subj); return }
  if(d.act==="endpause"){ setBR(0); const t=pz(); setPZ(0); render(); toast("✓ الجلسة خلصت واتحفظت · "+clock(t)) }
  if(d.act==="focus"){ document.body.classList.toggle("focus"); render() }
  if(d.act==="notif") Notification.requestPermission().then(()=>{ pushSub(); render() });
  if(d.act==="pic") $("#pic").click();
  if(d.act==="pickImg"){ $("#viewer").style.display="none"; $("#file").click() }
  if(d.act==="newstory"){ compBg=0; compFont=0; const v=$("#viewer"); v.className="sv";
    v.innerHTML=`<div class="sv-wrap cmp"><div class="cmp-top"><button class="sv-x" data-close="1" aria-label="إلغاء">✕</button><button class="cmp-font" data-act="cfont"><b>Aa</b><em id="cfn">${FONTS[0].n}</em></button><span class="sp"></span><button class="gold cmp-post" data-act="postText">نشر ✨</button></div>
      <div class="sv-card txt cmp-card" id="cmpcard" style="background:${BG[0]};${fstyle(FONTS[0])}"><i class="orb o1"></i><i class="orb o2"></i><i class="sheen"></i><div class="ta-wrap"><textarea id="stxt" rows="1" maxlength="280" placeholder="اكتب حاجة تتشاف.."></textarea></div><small class="cnt" id="scnt">0 / 280</small></div>
      <div class="cmp-sw" id="sbg">${BG.map((g,i)=>`<button class="sw ${i?"":"sel"}" data-bg="${i}" style="background:${g}"></button>`).join("")}</div>
      <div class="sv-foot"><button data-act="pickImg">📷 صورة بدل كلام</button></div></div>`;
    v.style.display="flex"; setTimeout(()=>$("#stxt")&&$("#stxt").focus(),350) }
  if(d.act==="cfont"){ compFont=(compFont+1)%FONTS.length; const c=$("#cmpcard"); if(c){ c.setAttribute("style",`background:${BG[compBg]};${fstyle(FONTS[compFont])}`); $("#cfn").textContent=FONTS[compFont].n; fitTa() } }
  if(d.act==="postImg"){ const c=($("#scap").value||"").trim().slice(0,140), f=pendImg; pendImg=null; $("#viewer").style.display="none"; run(async()=>{ await api.addStory(f,c); toast("الستوري اتنشر ✨") }) }
  if(d.act==="postText"){ const t=$("#stxt").value.trim(); if(!t) return toast("اكتب حاجة الأول"); $("#viewer").style.display="none"; run(async()=>{ await api.addTextStory(t,compBg+compFont*100); toast("الستوري اتنشر ✨") }) }
  if(d.bg!==undefined){ compBg=+d.bg; const cc=$("#cmpcard"); if(cc) cc.style.background=BG[compBg]; document.querySelectorAll("#sbg .sw").forEach(x=>x.classList.toggle("sel",x.dataset.bg===d.bg)) }
  if(d.mode){ setTheme(d.mode) }
  if(d.pal){ setPal(d.pal); burst(innerWidth/2,innerHeight/2,["✨","⭐"],10) }
  if(d.cheer){ const c=cheers.find(x=>x.to_id===d.cheer&&x.from_id===me.id); if(c) c.n=+c.n+1; else cheers.push({to_id:d.cheer,from_id:me.id,n:1}); cheerHold=true; cq[d.cheer]=(cq[d.cheer]||0)+1; render(); clearTimeout(cqT); cqT=setTimeout(flushCheers,700) }
  if(d.pray){ const on=!prayerLog.some(x=>x.day===d.day&&x.prayer===d.pray), day=d.day, pr=d.pray;
    prayerLog=prayerLog.filter(x=>!(x.day===day&&x.prayer===pr)); if(on) prayerLog.push({day,prayer:pr}); render(); // فوري، من غير ما يستنى حاجة
    prayPend++; prayChain=prayChain.then(()=>api.pray(day,pr,on)).catch(e=>{ toast(isNet(e)?"محتاج نت":"حصلت مشكلة: "+e.message); prayerLog=prayerLog.filter(x=>!(x.day===day&&x.prayer===pr)); if(!on) prayerLog.push({day,prayer:pr}); render() }).finally(()=>{ if(--prayPend===0) load() }) }
  if(d.story!==undefined) return showStory(+d.story);
  if(d.snav) return showStory(SV.i + (d.snav==="next"?1:-1));
  const cdone = () => chatLoad().then(()=>toast("تم ✓"));
  if(d.cdays){ const raw=($("#cdays").value||"").trim(), v=raw===""?null:Math.round(+raw); if(v!==null&&!(v>=1&&v<=3650)) return toast("اكتب رقم من 1 لـ 3650 أو سيبه فاضي"); api.chatSet({image_keep_days:v}).then(cdone).catch(()=>toast("مقدرناش أحفظ")); return }
  if(d.cpurge){ const n=chatSet.image_keep_days; if(!n) return toast("حدد عدد الأيام الأول"); if(confirm("تمسح كل الصور الأقدم من "+n+" يوم؟ مينفعش ترجعها.")){ toast("جاري المسح.."); api.chatPurge().then(r=>{ chatLoad(); toast(r.purged?"اتمسح "+r.purged+" صورة ✓":"مفيش صور أقدم من "+n+" يوم") }).catch(()=>toast("مقدرناش نمسح، جرب تاني")) } return }
  if(d.cunl){ api.chatSet({unlimited:!chatSet.unlimited}).then(cdone).catch(()=>toast("مقدرناش أحفظ")); return }
  if(d.cen){ api.chatSet({enabled:!chatSet.enabled}).then(cdone).catch(()=>toast("مقدرناش أحفظ")); return }
  if(d.cglim){ const n=Math.round(+($("#cglim").value)); if(!(n>=0&&n<=100)) return toast("اكتب رقم من 0 لـ 100"); api.chatSet({daily_limit:n}).then(cdone).catch(()=>toast("مقدرناش أحفظ")); return }
  if(d.cmute){ const r=chatRules.find(x=>x.user_id===d.cmute)||{}; api.chatRule(d.cmute,{muted:!r.muted}).then(cdone).catch(()=>toast("مقدرناش أحفظ")); return }
  if(d.cul){ const i=document.querySelector('.culim[data-u="'+CSS.escape(d.cul)+'"]'), v=i&&i.value.trim()===""?null:Math.round(+i.value); if(v!==null&&!(v>=0&&v<=100)) return toast("اكتب رقم من 0 لـ 100"); api.chatRule(d.cul,{daily_limit:v}).then(cdone).catch(()=>toast("مقدرناش أحفظ")); return }
  if(d.welx){ try{ localStorage.wmWel="1" }catch{} render(); return }
  if(d.annx!==undefined){ try{ localStorage.wmAnn=d.annx }catch{} render(); return }
  if(d.mren){ const u=board.find(x=>x.id===d.mren); const n=prompt("الاسم الجديد لـ "+(u?u.name:""),u?u.name:""); if(n&&n.trim()) run(async()=>{ await api.adminRename(d.mren,n.trim()); toast("الاسم اتغير ✓") }); return }
  if(d.mav){ const u=board.find(x=>x.id===d.mav); if(confirm("تمسح صورة "+(u?u.name:"العضو")+"؟")) run(async()=>{ await api.adminResetAvatar(d.mav); toast("الصورة اتمسحت ✓") }); return }
  if(d.mrst){ const u=board.find(x=>x.id===d.mrst); if(confirm("هتصفّر كل وقت "+(u?u.name:"العضو")+" نهائياً. متأكد؟")) run(async()=>{ await api.adminResetTime(d.mrst); toast("الوقت اتصفّر ✓") }); return }
  if(d.mdel){ const u=board.find(x=>x.id===d.mdel); const n=prompt("حذف الحساب نهائي (كل وقته وستوريزه ورسايله هتتمسح).\nاكتب اسم العضو للتأكيد: "+(u?u.name:"")); if(u&&n!==null&&n.trim()===u.name.trim()) run(async()=>{ await api.adminWipeFiles(d.mdel); await api.adminDeleteUser(d.mdel); toast("الحساب اتحذف ✓") }); else if(n!==null) toast("الاسم مش مطابق، اتلغى"); return }
  if(d.mstory!==undefined){ const st=stories[+d.mstory]; if(st&&confirm("تمسح الستوري دي؟")) run(async()=>{ await api.delStory(st); toast("الستوري اتمسحت ✓") }); return }
  if(d.cclear){ if(confirm("تمسح كل رسايل الشات؟ مينفعش ترجعها.")) api.chatClear().then(()=>chatLoad()).then(()=>toast("الشات اتمسح ✓")).catch(()=>toast("مقدرناش نمسح")); return }
  if(d.act==="ccam"){ $("#chatcam").click(); return }
  if(d.act==="cgal"){ $("#chatgal").click(); return }
  if(d.act==="csendimg"){ chatSendImg(); return }
  if(d.cedit){ chatEditId=+d.cedit; chatSelId=null; render(); const i=document.querySelector("#cedit input"); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length) } return }
  if(d.cecancel){ chatEditId=null; render(); return }
  if(d.cdel){ chatSelId=null; if(confirm("تمسح الرسالة دي؟")) api.chatDel(+d.cdel).then(()=>chatLoad()).catch(()=>toast("مقدرناش نمسح")); return }
  if(d.act==="svpause"){ svTogglePause(); return }
  if(d.react){ const st=stories[SV.i]; if(st&&st.id){ document.querySelectorAll(".sv-rx button").forEach(x=>x.classList.toggle("sel",x===b)); api.react(st.id,d.react).then(()=>toast("اتبعت "+d.react)).catch(()=>toast("مقدرناش نبعت الرد، جرب تاني")) } return }
  if(d.act==="svviews"){ const vp=$("#svvp"); if(vp){ const on=!vp.classList.contains("on"); vp.classList.toggle("on",on); if(on) svTogglePause(true) } return }
  if(d.close){ $("#viewer").style.display="none"; $("#viewer").className=""; pendChat=null; SV.i=-1 }
  if(d.del){ $("#viewer").style.display="none"; SV.i=-1; run(()=>api.delStory(stories[d.del])) }
});
async function login(){
  try{
    const j = await (await fetch(`${SUPABASE_URL}/auth/v1/settings`,{headers:{apikey:SUPABASE_KEY}})).json();
    if(!j.external?.google) return toast("الدخول بجوجل لسه متفعلش، ادخل بالاسم وكلمة السر");
    if(window.Capacitor?.isNativePlatform?.()){ const {data,error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:"com.waqtelmozakra.app://auth",skipBrowserRedirect:true}}); if(error||!data?.url) throw error||0; location.href=data.url; return }
    await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});
  }catch{ toast("مفيش اتصال، جرب تاني") }
}
async function emailOf(name){
  const n = name.normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase();
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(n));
  return "u"+[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,32)+"@users.example.com";
}
async function account(name,password,mode,gender){
  if(mode==="up"){
    if(gender!=="m"&&gender!=="f") throw {message:"اختار ذكر ولا أنثى الأول"};
    const r = await fetch(`${SUPABASE_URL}/functions/v1/signup`,{method:"POST",headers:{"Content-Type":"application/json",apikey:ANON,Authorization:"Bearer "+ANON},body:JSON.stringify({name,password})});
    const j = await r.json(); if(!r.ok) throw {message:j.error||j.message};
  }
  const {error} = await sb.auth.signInWithPassword({email:await emailOf(name),password});
  if(error) throw {message:"الاسم أو كلمة السر غلط"};
  if(mode==="up"){ try{ await sb.rpc("set_my_gender",{g:gender}) }catch{} }
}
const square = file => new Promise((res,rej)=>{
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const c=document.createElement("canvas"), m=Math.min(img.width,img.height); c.width=c.height=320; c.getContext("2d").drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,320,320); URL.revokeObjectURL(url); c.toBlob(b=>b?res(b):rej({message:"مقدرناش نقرا الصورة"}),"image/jpeg",.85) };
  img.onerror = () => rej({message:"مقدرناش نقرا الصورة، جرب صورة تانية"});
  img.src = url;
});
const shrink = (f,max=1440,q=.82) => new Promise(res => {
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)) return res(f);
  const url=URL.createObjectURL(f), img=new Image();
  img.onload = () => { try{ const k=Math.min(1,max/Math.max(img.width,img.height)); const c=document.createElement("canvas"); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); const g=c.getContext("2d"); g.fillStyle="#000"; g.fillRect(0,0,c.width,c.height); g.drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); c.toBlob(b=>res(b&&b.size<f.size?new File([b],"story.jpg",{type:"image/jpeg"}):f),"image/jpeg",q) }catch{ res(f) } };
  img.onerror = () => { URL.revokeObjectURL(url); res(f) }; img.src=url;
});
document.addEventListener("change", async e => {
  if(e.target.id==="pic"){ const f=e.target.files[0]; e.target.value=""; if(f) run(async()=>{ await api.setAvatar(await square(f)); toast("صورتك اتغيرت ✓") }); return }
  if(e.target.id==="chatcam"||e.target.id==="chatgal"){ const f=e.target.files[0]; e.target.value=""; chatPick(f); return }
  if(e.target.id!=="file" || !e.target.files[0]) return;
  let f=e.target.files[0]; if(f.size>40*1024*1024) return toast("الصورة كبيرة قوي، اختار صورة تانية");
  e.target.value=""; f=await shrink(f); if(f.size>5*1024*1024) return toast("الصورة لسه كبيرة، جرب صورة تانية"); pendImg=f; const u=URL.createObjectURL(f), v=$("#viewer"); v.className="sv";
  v.innerHTML=`<div class="sv-wrap cmp"><div class="cmp-top"><button class="sv-x" data-close="1" aria-label="إلغاء">✕</button><span class="sp"></span><button class="gold cmp-post" data-act="postImg">نشر ✨</button></div><div class="sv-card img"><img class="bgb" src="${u}" alt=""><img class="main" src="${u}" alt=""><div class="sv-cap"><input id="scap" maxlength="140" placeholder="اكتب تعليق.. (اختياري)" autocomplete="off"></div></div></div>`; v.style.display="flex";
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f=new FormData(e.target), mins=(+f.get("h"))*60+(+f.get("m"));
  if(e.target.id==="chatf") return chatSend(f.get("m"));
  if(e.target.id==="cedit") return chatEditSave(+e.target.dataset.id,f.get("m"));
  if(e.target.id==="acc") return run(()=>account(f.get("name"),f.get("password"),e.submitter?.value||"in",f.get("gender")));
  if(e.target.id==="ann"){ const t=String(f.get("t")||"").trim().slice(0,300), on=(e.submitter&&e.submitter.value)!=="off"; if(on&&!t) return toast("اكتب نص الإعلان الأول"); return run(async()=>{ await api.saveCfg({announce:{id:Date.now(),on,text:on?t:(SITE.announce&&SITE.announce.text)||""}}); toast(on?"الإعلان اتنشر 📣":"الإعلان اتوقف ✓") }) }
  if(e.target.id==="cfg"){ const rs=Math.round(+f.get("rs")), ch=Math.round(+f.get("ch")), tm=Math.round(+f.get("tm")); if(!(rs>=1&&rs<=100)) return toast("المكافأة: رقم من ١ لـ ١٠٠"); if(!(ch>=1&&ch<=200)) return toast("التحدي: رقم من ١ لـ ٢٠٠"); if(!(tm>=0&&tm<=600)) return toast("أقل وقت: من ٠ لـ ٦٠٠ دقيقة");
    const pt=k=>{ const a=String(f.get("t_"+k)||"").split("|").map(x=>x.trim()).filter(Boolean).slice(0,3); return a.length===3?a:null }, titles={today:pt("today"),week:pt("week"),total:pt("total")}; if(!titles.today||!titles.week||!titles.total) return toast("كل ألقاب لازم تبقى ٣ ألقاب بينهم |");
    return run(async()=>{ await api.saveCfg({reward_step:rs,challenge_hours:ch,title_min_minutes:tm,titles}); toast("الإعدادات اتحفظت ✓") }) }
  if(e.target.id==="lrt"){ const v=Number(f.get("p")); if(!(v>=0&&v<=100)) return toast("اكتب نسبة من 0 لـ 100"); return run(async()=>{ await api.setLessonRate(v/100); L.lrate=v/100; saveL(); toast("نسبة الدروس بقت "+v+"% ✓") }) }
  if(e.target.id==="adj"){ if(!mins) return toast("اكتب الوقت"); run(async()=>{ await api.adjust(f.get("u"),mins*+f.get("sign"),f.get("d"),f.get("r")); toast("تم ✓") }) }
  else if(e.target.id==="stp") run(async()=>{ await api.adminStop(f.get("u"),mins); toast("تم ✓") });
});
setInterval(()=>{ if(BR&&me){ const l=brLeft(), bc=$("#brc"); if(bc) bc.textContent=clock(l); if(l===0&&!BR.done&&brOn()){ BR.done=1; saveBR(); note("☕ خلصت الاستراحة، يلا كمّل مذاكرة 💪"); render() } } const c=$("#clock"); if(c&&me) c.textContent=clock(pz()+elapsed()); const l=$("#lclock"); if(l&&me&&LS.start){ const r=Math.max(0,(Date.now()+skew-LS.start)/1000); l.textContent=clock(r); const k=$("#lcred"); if(k) k.textContent=clock(r*lr()) } },1000);
// تحديث دوري خفيف (الترتيب والتشجيع بس) بتوقيت عشوائي عشان آلاف المستخدمين ميضربوش السيرفر في نفس اللحظة، وكل ٦ مرات تحديث كامل
(function poll(){ const base=(board&&board.length>100)?150000:90000; setTimeout(()=>{ if(me && !document.hidden && page!=="admin" && $("#viewer").style.display!=="flex"){ pollN++; load(true,pollN%6!==0); if(page==="chat") chatLoad() } poll() }, base+Math.random()*60000) })();
document.addEventListener("visibilitychange",()=>{ if(!document.hidden && page!=="admin" && Date.now()-loadedAt>45000) load(true,Date.now()-loadedAt<6e5) });
try{ const pt=JSON.parse(localStorage.wmp||"null"); if(pt&&pt.t) times=pt.t }catch{}
function loadTimes(){ fetch((()=>{try{const g=JSON.parse(localStorage.wmgeo);if(g&&g.la)return`https://api.aladhan.com/v1/timings?latitude=${g.la}&longitude=${g.lo}${g.lo>25&&g.lo<37&&g.la>21&&g.la<32?"&method=5":""}&timezonestring=${encodeURIComponent(TZ)}`}catch{}return"https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5"})()).then(r=>r.json()).then(j=>{times=j.data.timings; try{ localStorage.wmp=JSON.stringify({t:times,d:cairo()}) }catch{} if(page==="prayer") render()}).catch(()=>{}) }
loadTimes(); window.addEventListener("online",loadTimes);
document.addEventListener("keydown",e=>{ if(page==="timer"&&e.code==="Space"&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)){ const b=document.querySelector('[data-act=start],[data-act=stop]'); if(b){ e.preventDefault(); b.click() } } });

;(function(){ const A=window.Capacitor?.isNativePlatform?.()&&window.Capacitor.Plugins?.App; if(!A?.addListener) return;
  A.addListener("appUrlOpen",async ev=>{ try{ const u=String(ev?.url||""); if(!u.startsWith("com.waqtelmozakra.app://auth")) return;
    const p=new URLSearchParams(u.includes("#")?u.split("#")[1]:(u.split("?")[1]||"")), at=p.get("access_token"), rt=p.get("refresh_token"), code=p.get("code");
    if(at&&rt){ const {error}=await sb.auth.setSession({access_token:at,refresh_token:rt}); if(error) throw error }
    else if(code){ const {error}=await sb.auth.exchangeCodeForSession(code); if(error) throw error }
    else throw 0;
    location.reload() }catch{ toast("الدخول بجوجل فشل، جرب تاني") } }) })();
