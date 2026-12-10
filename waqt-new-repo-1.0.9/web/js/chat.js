// ---------- ثيمات الشات (محفوظة على جهاز كل واحد) ----------
const CT = {
  classic:{n:"كلاسيك"},
  ocean:{n:"محيط",d:["#06202e","#0b3a52","#0d2a3a","#0e6a8f","#12303f","#2bb6e6"],l:["#e3f3fb","#cfe9f6","#eaf6fc","#bfe6fa","#ffffff","#0a8fc2"]},
  royal:{n:"ملكي",d:["#150d2b","#2a1650","#231a40","#5b34b0","#2a1f47","#a47cff"],l:["#f0eafc","#e2d8f8","#f3effc","#e0d2fb","#ffffff","#6a3fc0"]},
  rose:{n:"وردي",d:["#2a0f1a","#4a1a2e","#351622","#b8325f","#3a1b29","#ff7aa8"],l:["#fdeef3","#fadbe6","#fdf1f5","#fbc9da","#ffffff","#c2406f"]},
  emerald:{n:"زمردي",d:["#07231b","#0c3d2f","#0e2c23","#0b7a55","#123328","#3fd6a0"],l:["#e6f6ee","#d3eede","#eaf7f1","#c3ecd8","#ffffff","#0b8a5f"]},
  sunset:{n:"غروب",d:["#2b1208","#4a1d12","#36190e","#b8430f","#3a2016","#ff8a4c"],l:["#fff1e6","#ffdcc4","#fff4ea","#ffd2b0","#ffffff","#d4560f"]},
  gold:{n:"ذهبي",d:["#14100a","#2a1f0a","#231b0b","#8a5a00","#2b2210","#e7c478"],l:["#faf3e0","#f3e4bd","#fbf5e6","#f4dc9c","#ffffff","#a8741a"]},
  night:{n:"أسود",d:["#000000","#000000","#0b0b0b","#1f3a2f","#141414","#00a884"],l:["#fafafa","#ececec","#f5f5f5","#dcf8c6","#ffffff","#00a884"]}
};
let chatTheme="classic"; try{ if(CT[localStorage.wmct]) chatTheme=localStorage.wmct }catch{}
let chatCtOpen=false;
(function(){
  const r=(k,a,l)=>{ const c=l?l:a, rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(","); return `${l?":root[data-theme=light] ":""}.cw.ct-${k}{--cw-bg:linear-gradient(165deg,${c[0]},${c[1]});--cw-me:rgba(${rgb(c[3])},${l?1:.85});--cw-meb:${c[5]};--cw-ac:${c[5]}}` };
  const css=Object.entries(CT).filter(([k,v])=>v.d).map(([k,v])=>r(k,v.d)+"\n"+r(k,v.d,v.l)).join("\n");
  const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
})();
const ctSw = k => { const v=CT[k]; return v.d?`linear-gradient(135deg,${v.d[1]} 40%,${v.d[3]} 40% 70%,${v.d[5]} 70%)`:"linear-gradient(135deg,#0b141a 40%,#005c4b 40% 70%,#00a884 70%)" };
const ctPicker = () => `<div class="ctp${chatCtOpen?" open":""}">${Object.keys(CT).map(k=>`<button data-ct="${k}" class="${chatTheme===k?"sel":""}"><span class="sw" style="background:${ctSw(k)}"></span>${CT[k].n}</button>`).join("")}</div>`;
function setCT(k){ if(!CT[k]) return; chatTheme=k; try{ localStorage.wmct=k }catch{} const w=document.querySelector(".cw"); if(w){ [...w.classList].filter(c=>c.startsWith("ct-")).forEach(c=>w.classList.remove(c)); w.classList.add("ct-"+k) } document.querySelectorAll(".ctp [data-ct]").forEach(b=>b.classList.toggle("sel",b.dataset.ct===k)) }
let chatMsgs = [], chatUrls = {}, chatEditId = null, chatSelId = null, chatUnread = false, chatSet = {daily_limit:5,enabled:true,unlimited:false}, chatRules = [];
const chatSeen = () => { try{ return +localStorage.wmChatSeen||0 }catch{ return 0 } };
function chatMark(){ chatUnread=false; try{ const l=chatMsgs[chatMsgs.length-1]; localStorage.wmChatSeen = l?+new Date(l.created_at):Date.now() }catch{} const b=document.querySelector('[data-page="chat"]'); if(b) b.classList.remove("unread") }
let chatCfgAt=0;
async function chatLoad(stick){
  try{ await sbReady; if(!sb||!navigator.onLine) return; const needCfg=stick||Date.now()-chatCfgAt>120000; const [l0,cf]=await Promise.all([api.chatList(),needCfg?api.chatCfg().catch(()=>null):null]); if(cf) chatCfgAt=Date.now(); const l=l0.reverse(); if(cf){ chatSet=cf.settings; chatRules=cf.rules } const grew = l.length!==chatMsgs.length || (l.length&&chatMsgs.length&&l[l.length-1].id!==chatMsgs[chatMsgs.length-1].id); chatMsgs=l; await chatSign();
    if(page==="chat"){ chatMark(); if(!chatEditId) render(); if(stick||grew) chatScroll() }
    else if(page==="admin"){ render() }
    else { const last=l[l.length-1]; if(last&&last.user_id!==me.id&&+new Date(last.created_at)>chatSeen()){ chatUnread=true; const b=document.querySelector('[data-page="chat"]'); if(b) b.classList.add("unread") } }
  }catch(e){}
}
const chatClock = t => new Date(t).toLocaleTimeString(LOC,{hour:"numeric",minute:"2-digit",timeZone:TZ});
const chatDay = t => { const k=cairo(new Date(t)); return k===cairo()?"النهارده":k===cairo(new Date(Date.now()-864e5))?"إمبارح":new Date(t).toLocaleDateString(LOC,{day:"numeric",month:"long",timeZone:TZ}) };
const chatScroll = () => setTimeout(()=>{ const b=$("#chatbox"); if(b) b.scrollTop=b.scrollHeight },30);
async function chatSign(){
  const now=Date.now(), need=[...new Set(chatMsgs.filter(m=>m.image_path&&!(chatUrls[m.image_path]&&chatUrls[m.image_path].exp>now+6e4)).map(m=>m.image_path))]; if(!need.length) return;
  try{ const us=await api.chatUrls(need); need.forEach((pt,i)=>{ if(us[i]) chatUrls[pt]={url:us[i],exp:now+3500e3} }) }catch(e){}
}
const chatErr = e => /DAILY_LIMIT/.test(e.message||"")?"وصلت للحد اليومي. كمّل بكرة 🙏":/MUTED/.test(e.message||"")?"الأدمن كاتم الشات عنك":/CHAT_OFF/.test(e.message||"")?"الشات مقفول دلوقتي":null;
let pendChat = null;
const toJpeg = (f,max=1280,q=.8) => new Promise((res,rej)=>{
  const url=URL.createObjectURL(f), img=new Image();
  img.onload = () => { try{ const k=Math.min(1,max/Math.max(img.width,img.height)), c=document.createElement("canvas"); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); c.toBlob(b=>b?res(b):rej(),"image/jpeg",q) }catch(e){ rej(e) } };
  img.onerror = () => { URL.revokeObjectURL(url); rej() }; img.src=url;
});
function chatPick(file){
  if(!file) return; if(!navigator.onLine) return toast("الشات محتاج نت");
  if(file.size>40*1024*1024) return toast("الصورة كبيرة قوي، اختار صورة تانية");
  toJpeg(file).then(f=>{
    if(f.size>10*1024*1024) return toast("الصورة لسه كبيرة، جرب صورة تانية");
    pendChat=f; const u=URL.createObjectURL(f), v=$("#viewer"); v.className="cv";
    v.innerHTML=`<img src="${u}" alt=""><div class="cv-bar"><button type="button" data-close="1" aria-label="إلغاء">✕</button><input id="ccap" maxlength="300" placeholder="اكتب تعليق.. (اختياري)" autocomplete="off"><button class="gold" data-act="csendimg">إرسال</button></div>`; v.style.display="flex";
  }).catch(()=>toast("مقدرناش نقرا الصورة، جرب صورة تانية"))
}
function chatSendImg(){
  const f=pendChat; if(!f) return; const cap=(($("#ccap")||{}).value||"").trim().slice(0,300); pendChat=null; $("#viewer").style.display="none"; $("#viewer").className="";
  toast("جاري إرسال الصورة..");
  api.chatSendImg(f,cap).then(()=>chatLoad(true)).catch(e=>{ toast(chatErr(e)||"مقدرناش نبعت الصورة، جرب تاني"); chatLoad() })
}
function chatEditSave(id,text){
  const m=chatMsgs.find(x=>x.id===id); if(!m){ chatEditId=null; return render() }
  const t=(text||"").trim(); if(!t&&!m.image_path&&!m.image_gone) return toast("الرسالة مينفعش تبقى فاضية");
  if(t===(m.body||"")){ chatEditId=null; return render() }
  if(!navigator.onLine) return toast("التعديل محتاج نت");
  api.chatEdit(id,t).then(()=>{ chatEditId=null; return chatLoad() }).then(()=>{ render(); toast("اتعدلت ✓") }).catch(e=>{ toast(chatErr(e)||"مقدرناش نعدّل الرسالة، جرب تاني") })
}
let chatSending=false;
function chatSend(text){
  const t=(text||"").trim(); if(!t||chatSending) return;
  if(!navigator.onLine) return toast("الشات محتاج نت");
  chatSending=true;
  const clr=v=>{ const i=document.querySelector("#chatf textarea"); if(i&&(v===""?true:!i.value)){ i.value=v; i.style.height=""; i.dispatchEvent(new Event("input",{bubbles:true})) } };
  clr("");
  api.chatSend(t).then(()=>{ chatSending=false; chatLoad(true) },e=>{ chatSending=false; clr(t); toast(/DAILY_LIMIT/.test(e.message||"")?"وصلت للحد اليومي. كمّل بكرة 🙏":/MUTED/.test(e.message||"")?"الأدمن كاتم الشات عنك":/CHAT_OFF/.test(e.message||"")?"الشات مقفول دلوقتي":"مقدرناش نبعت الرسالة، جرب تاني"); chatLoad() })
}
const annSeen = () => { try{ return localStorage.wmAnn||"" }catch{ return "" } };
function annHTML(){ const a=SITE.announce||{}; if(!a.on||!String(a.text||"").trim()||String(a.id)===annSeen()) return ""; return `<div class="card ann"><div class="row" style="background:none;padding:0;margin:0"><div class="n"><b>📢 إعلان من الأدمن</b><small style="white-space:pre-wrap">${esc(a.text)}</small></div><button class="gold" data-annx="${esc(a.id)}">تمام ✓</button></div></div>` }
let renderedPage = null;
function render(){
  if(!me){ renderedPage = null; $("#nav").style.display="none"; $("#app").innerHTML=`<div class="card center" style="margin-top:12vh"><h2>ذاكر، نافس صحابك، واكسب مكافآت</h2><form id="acc" style="max-width:340px;margin:16px auto"><input name="name" placeholder="اسمك" required minlength="2" maxlength="30" autocomplete="username"><input name="password" type="password" placeholder="كلمة السر (٨ على الأقل)" required minlength="8" maxlength="72" autocomplete="current-password"><div class="gsel" role="radiogroup" aria-label="النوع"><span>أنا:</span><label><input type="radio" name="gender" value="m"> 👦 ذكر</label><label><input type="radio" name="gender" value="f"> 👧 أنثى</label></div><div class="tabs" style="justify-content:center"><button class="gold" name="mode" value="in">دخول</button><button name="mode" value="up">حساب جديد</button></div></form><p><small>أو</small></p><br><button data-act="login">الدخول بحساب Google</button><p class="lg" style="margin-top:14px"><small>بالدخول إنت موافق على <a href="privacy" target="_blank" rel="noopener">الخصوصية والشروط</a></small></p></div>`; return }
  $("#nav").style.display="flex";
  const tabs = [["timer","⏱ التايمر"],["rank","🏆 الترتيب"],["chat","💬 الشات"],["rewards","🎁 المكافآت"],["prayer","🕌 الصلاة"],["report","📈 إنجازي"],["profile","👤 حسابي"]];
  if(page==="games"&&!gOpen()) page="timer";
  if(gOpen()) tabs.splice(5,0,["games","🎮 العب"]);
  if(me.is_admin) tabs.push(["admin","⚙️ التحكم"]);
  const nv=$("#nav"); if(nv.childElementCount!==tabs.length) nv.innerHTML = tabs.map(([k,n])=>`<button class="${page===k?"on":""}" data-page="${k}"><span class="ic">${n.split(" ")[0]}</span><span>${n.split(" ").slice(1).join(" ")}</span></button>`).join("");
  [...nv.children].forEach(b=>{ b.classList.toggle("on",b.dataset.page===page); if(b.dataset.page==="chat") b.classList.toggle("unread",chatUnread&&page!=="chat") });
  const same = renderedPage===page && $("#app").childElementCount>0, y = scrollY;
  $("#app").classList.toggle("still",same);
  { const nx=document.createElement("main"); nx.innerHTML=annHTML()+(page==="timer"?welHTML():"")+views[page](); same ? morph($("#app"),nx) : $("#app").replaceChildren(...nx.childNodes) }
  renderedPage = page;
  if(same) scrollTo(0,y);
}
let lastSig = "";
const cacheSave = () => { try{ localStorage.wmc = JSON.stringify({at:Date.now(),skew,me,board,prayerLog,cheers,streaks,stats,prefs}) }catch{} };
async function load(draw=true,light=false){
  light = light && !!me && !DEMO;
  try{
    await sbReady; if(!DEMO&&!sb) throw {message:"مفيش اتصال"};
    let has = DEMO, offlineKeep = false;
    if(!DEMO){
      const gs = await sb.auth.getSession(); has = !!gs.data.session;
      // أوفلاين: التوكن منتهي ومش قادر يتجدد → نفضل على الحساب المحفوظ بدل ما نطلّع المستخدم
      if(!has && me && (!navigator.onLine || /fetch|network|failed/i.test(String(gs.error&&(gs.error.message||gs.error.name))))) offlineKeep = true;
    }
    if(has && !offlineKeep) await syncQueue();
    const t0 = Date.now(); if(has && !DEMO && !light) sb.rpc("server_now").then(r=>{ if(r.data){ skew = new Date(r.data).getTime() - (t0 + (Date.now()-t0)/2); cacheSave() } }).catch(()=>{});
    const rest = has ? (light ? Promise.all([api.board(),api.cheers()]).then(([b,c])=>({light:1,b,c})).catch(()=>null) : Promise.all([api.board(),api.prayers(),api.stories(),api.cheers(),api.streaks().catch(()=>[]),api.myStats().catch(()=>null),api.prefs().catch(()=>null),api.siteCfg().catch(()=>null)]).catch(()=>null)) : null;
    if(offlineKeep){ /* نكمل بالبيانات المحفوظة */ }
    else me = has ? ((light&&me)?me:await api.user()) : null;
    if(offlineKeep){ if(navigator.onLine) toast("مش قادر أوصل للسيرفر دلوقتي، شغال على البيانات المحفوظة") }
    else if(me){
      const r = await rest;
      if(r&&r.light){ board=r.b; if(!cheerHold) cheers=r.c; const mu=board.find(x=>x.id===me.id); if(mu&&mu.today>0){ const k=cairo(); L.days[k]=Math.max(L.days[k]||0,mu.today); saveL() } if(Q.run){ const mu2=board.find(x=>x.id===me.id); if(mu2) mu2.running_since=new Date(Q.run.start).toISOString() } applyIntent(); loadedAt=Date.now(); cacheSave() }
      else if(r){ const kc=cheers, kp=prayerLog; let siteC; [board,prayerLog,stories,cheers,streaks,stats,prefs,siteC] = r; stories = groupStories(stories||[]); if(siteC){ SITE={...SITE_DEF,...siteC}; try{ localStorage.wmsite=JSON.stringify(SITE) }catch{} } if(prayPend) prayerLog=kp; streaks = streaks||[]; syncL(); if(!pushOn) pushSub(); if(cheerHold) cheers=kc; const mu=board.find(x=>x.id===me.id); if(mu&&mu.today>0){ const k=cairo(); L.days[k]=Math.max(L.days[k]||0,mu.today); saveL() } if(Q.run){ const mu2=board.find(x=>x.id===me.id); if(mu2) mu2.running_since=new Date(Q.run.start).toISOString() } applyIntent(); loadedAt = Date.now(); if(!DEMO){ cacheSave(); api.lessonRate().then(v=>{ if(v!=null&&v>=0&&v<=1&&v!==L.lrate){ L.lrate=v; saveL(); render() } }).catch(()=>{}) } }
      else if(navigator.onLine) toast("حصلت مشكلة في تحميل البيانات");
    } else { try{ localStorage.removeItem("wmc") }catch{} }
  }catch(e){ if(navigator.onLine) toast("حصلت مشكلة: "+e.message) }
  if(PS&&me&&!DEMO&&Date.now()-loadedAt<8000) flushPS().then(ok=>{ if(ok){ toast("اتقفل تايمر كان لسه شغال بعد الإيقاف ✓"); load(true) } }).catch(()=>{});
  const sig = JSON.stringify([me,board,prayerLog,cheers,stories.map(x=>x.id),SITE]);
  if(draw && (sig!==lastSig || renderedPage===null)) render();
  lastSig = sig;
  live(); loadLogs();
}
let chan=null;
function live(){
  if(DEMO||!me||chan) return;
  chatLoad(true);
  // الشات: نحدّث القائمة من محتوى الحدث نفسه بدل ما كل مستخدم يعمل استعلامات جديدة مع كل رسالة
  sb.channel("chat-"+me.id).on("postgres_changes",{event:"*",schema:"public",table:"messages"},chatRt).subscribe();
  // التشجيع: السيرفر يبعت لكل واحد التشجيع بتاعه بس
  chan=sb.channel("cheers-"+me.id).on("postgres_changes",{event:"INSERT",schema:"public",table:"cheers",filter:"to_id=eq."+me.id},p=>{ if(p.new&&p.new.to_id===me.id){ const fn=(board.find(u=>u.id===p.new.from_id)||{}).name; toast(fn?fn+" "+GN.v(p.new.from_id,"بعتلك","بعتتلك")+" عاش 👏":"حد شجعك 👊"); burst(innerWidth/2,90); clearTimeout(cheerT); cheerT=setTimeout(()=>load(true,true),400+Math.random()*1500) } }).subscribe();
}
let cheerT=null, chatRtT=null;
function chatRt(p){
  const n=p.new, o=p.old; let ch=false;
  if(p.eventType==="INSERT"&&n){ if(!chatMsgs.some(x=>x.id===n.id)){ chatMsgs.push(n); chatMsgs.sort((a,b)=>+new Date(a.created_at)-+new Date(b.created_at)); if(chatMsgs.length>80) chatMsgs=chatMsgs.slice(-80); ch=true } }
  else if(p.eventType==="UPDATE"&&n){ const i=chatMsgs.findIndex(x=>x.id===n.id); if(i>=0){ chatMsgs[i]={...chatMsgs[i],...n}; ch=true } }
  else if(p.eventType==="DELETE"){ if(o&&o.id!=null){ const l=chatMsgs.length; chatMsgs=chatMsgs.filter(x=>x.id!==o.id); ch=chatMsgs.length!==l } else { chatLoad(); return } }
  if(!ch) return;
  clearTimeout(chatRtT); chatRtT=setTimeout(async()=>{
    try{ await chatSign() }catch{}
    const box=$("#chatbox"), nearEnd=!box||box.scrollHeight-box.scrollTop-box.clientHeight<140;
    if(page==="chat"){ chatMark(); if(!chatEditId) render(); if(nearEnd||(chatMsgs[chatMsgs.length-1]||{}).user_id===me.id) chatScroll() }
    else if(page==="admin"){ render() }
    else { const last=chatMsgs[chatMsgs.length-1]; if(last&&last.user_id!==me.id&&+new Date(last.created_at)>chatSeen()){ chatUnread=true; const b=document.querySelector('[data-page="chat"]'); if(b) b.classList.add("unread") } }
  },120);
}
// لما التبويب يتقفل/يتخفي فترة نقفل اتصال الـ realtime عشان نوفّر مكان لمستخدمين تانيين، ونفتحه تاني أول ما يرجع
let hideT=null, hiddenAt=0, pollN=0;
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){ hiddenAt=Date.now(); clearTimeout(hideT); hideT=setTimeout(()=>{ try{ if(sb&&chan){ sb.removeAllChannels(); chan=null } }catch{} },120000) }
  else { clearTimeout(hideT); if(me&&!chan) live(); }
});
window.addEventListener("online",()=>{ toast("رجع النت ✅"); badge(); load() });
window.addEventListener("offline",()=>{ badge(); toast("مفيش نت — كمّل عادي، التايمر والصلاة والتشجيع بيتسجلوا ويتزامنوا لما النت يرجع") });
badge();
if("serviceWorker" in navigator){ const hadSW=!!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener("controllerchange",()=>{ if(hadSW&&!window.__rl&&!(typeof isNative==="function"&&isNative())){ window.__rl=1; location.reload() } }); navigator.serviceWorker.register("sw.js").catch(()=>{}); navigator.serviceWorker.addEventListener("message",e=>{ if(e.data==="updated") toast("فيه تحديث جديد ✨ اقفل الموقع وافتحه تاني") }) }
const BG = ["linear-gradient(135deg,#c9962e,#8a5a00)","linear-gradient(135deg,#3aa8e0,#2442a8)","linear-gradient(135deg,#a47cff,#5a2fb0)","linear-gradient(135deg,#2fc08a,#0b6a55)","linear-gradient(135deg,#ff7aa8,#b8325f)","linear-gradient(135deg,#ff8a4c,#b8321f)",
  "linear-gradient(160deg,#2a1d06,#050505 55%,#4a3510)","linear-gradient(135deg,#0f2027,#203a43,#2c5364)","linear-gradient(135deg,#e8a598,#b76e79,#6d2e46)","linear-gradient(135deg,#0f3d2e,#117a65,#0b3d3a)","linear-gradient(135deg,#4b1d8f,#c0307a,#ff8a4c)","linear-gradient(160deg,#2b2d30,#08080a)"];
// أنماط الخط (زي إنستجرام): بتتخزن مع الخلفية في نفس الرقم = خط×100 + خلفية، فمفيش تعديل على السيرفر
const FONTS = [{n:"عصري",f:"Cairo",w:900,z:1,lh:1.9},{n:"رقعة",f:"'Aref Ruqaa'",w:700,z:1.3,lh:1.95},{n:"كوفي",f:"'Reem Kufi'",w:700,z:1.08,lh:1.85},{n:"قوي",f:"Lalezar",w:400,z:1.28,lh:1.7},{n:"أنيق",f:"'El Messiri'",w:700,z:1.12,lh:1.85},{n:"كلاسيك",f:"Amiri",w:700,z:1.22,lh:1.95}];
const sbg = s => BG[(+s.bg||0)%100] || BG[0], sfont = s => FONTS[Math.floor((+s.bg||0)/100)] || FONTS[0];
const fstyle = f => `font-family:${f.f},Cairo,sans-serif;font-weight:${f.w};--fz:${f.z};--lh:${f.lh}`;
let compBg = 0, compFont = 0, pendImg = null;
const PALS = {
  gold:{n:"ذهبي",g:"#e7c478",g2:"#fff0c2",gr:"231,196,120",d1:"#8a5a00",d2:"#6b4500",dr:"150,105,25",b:"36,66,168"},
  ocean:{n:"محيط",g:"#5ac8fa",g2:"#d6f2ff",gr:"90,200,250",d1:"#0a6a9a",d2:"#07496b",dr:"20,110,160",b:"40,60,170"},
  royal:{n:"ملكي",g:"#b794ff",g2:"#ecdfff",gr:"183,148,255",d1:"#6a3fc0",d2:"#4b2a90",dr:"110,70,190",b:"60,40,160"},
  emerald:{n:"زمردي",g:"#4fd6a0",g2:"#d3fbe9",gr:"79,214,160",d1:"#0b7a55",d2:"#075a3f",dr:"20,120,85",b:"20,90,110"},
  rose:{n:"وردي",g:"#ff8fb8",g2:"#ffe0ec",gr:"255,143,184",d1:"#b8325f",d2:"#8a2347",dr:"190,60,100",b:"120,40,140"},
  fire:{n:"ناري",g:"#ff8a4c",g2:"#ffe2cf",gr:"255,138,76",d1:"#b8430f",d2:"#8a3208",dr:"190,80,20",b:"150,30,40"}
};
let pal = "gold"; try{ if(PALS[localStorage.pal]) pal = localStorage.pal }catch{}
function applyPal(){
  const P = PALS[pal], L = document.documentElement.dataset.theme==="light", st = document.documentElement.style;
  const set = (k,v) => st.setProperty(k,v);
  set("--gold",P.g); set("--gold2",P.g2); set("--gr",P.gr);
  set("--t1",L?P.d1:P.g); set("--t2",L?P.d2:P.g2); set("--h1a",L?P.d1:P.g); set("--h1b",L?P.d2:P.g2);
  set("--line",`rgba(${L?P.dr:P.gr},${L?.28:.2})`);
  set("--o1",`rgba(${P.b},${L?.28:.55})`); set("--o2",`rgba(${P.gr},${L?.4:.5})`);
}
// تغيير الثيم/الوضع لحظي: نوقف الـ transitions لحظة التبديل ونحدّث الأزرار مباشرة بدون إعادة رسم الصفحة
const instant = fn => { const h = document.documentElement; h.classList.add("nt"); fn(); requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.remove("nt"))) };
const markSel = () => { const l = document.documentElement.dataset.theme==="light"; document.querySelectorAll("[data-pal]").forEach(b=>b.classList.toggle("sel",b.dataset.pal===pal)); document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("sel",(b.dataset.mode==="light")===l)) };
const setPal = k => instant(()=>{ pal = k; try{ localStorage.pal = k }catch{} applyPal(); markSel() });
const setTheme = t => instant(()=>{ document.documentElement.dataset.theme = t; try{ localStorage.theme = t }catch{} paintTheme(); applyPal(); markSel() });
function paintTheme(){ const l = document.documentElement.dataset.theme==="light"; $("#theme").textContent = l ? "🌙" : "☀️"; const m=document.querySelector('meta[name=theme-color]'); if(m) m.content = l ? "#f7f3ea" : "#070b18" }
$("#theme").onclick = () => setTheme(document.documentElement.dataset.theme==="light" ? "dark" : "light");
paintTheme(); applyPal();
const calm = false;
function burst(x,y,chars=["✨","⭐","🌟","✨","👏"],n=7){
  if(document.querySelectorAll(".fx").length>24) return;
  for(let i=0;i<n;i++){
    const e=document.createElement("span"); e.className="fx"; e.textContent=chars[i%chars.length]; e.style.left=x+"px"; e.style.top=y+"px"; document.body.appendChild(e);
    const a=Math.random()*Math.PI*2, d=40+Math.random()*70;
    e.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d-40}px)) scale(${.9+Math.random()*.7}) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:650+Math.random()*350,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>e.remove();
  }
}
document.addEventListener("pointerdown",e=>{
  const b=e.target.closest("button"); if(!b||calm) return;
  const r=b.getBoundingClientRect(), d=Math.max(r.width,r.height)*2, i=document.createElement("i");
  i.className="rip"; i.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  b.appendChild(i); i.onanimationend=()=>i.remove();
});
document.addEventListener("click",e=>{ if(e.target.closest("button[data-cheer]")) burst(e.clientX,e.clientY) });
const cq = {}; let cqT = null, cheerHold = false;
async function flushCheers(){
  cqT = null; const jobs = Object.entries(cq); jobs.forEach(([k])=>delete cq[k]);
  try{ await sbReady; if(!DEMO) for(const [to,n] of jobs){
      if(!sb||!navigator.onLine){ Q.ops.push({t:"cheer",to,n}); saveQ(); continue }
      try{ ok(await sb.from("cheers").insert(Array.from({length:n},()=>({to_id:to})))) }catch(e){ if(!isNet(e)) throw e; Q.ops.push({t:"cheer",to,n}); saveQ() } } }
  catch(e){ toast("حصلت مشكلة: "+e.message) }
  if(cqT) return; cheerHold = false; await load();
}
function morph(a,b){
  const A=[...a.childNodes], B=[...b.childNodes];
  B.forEach((y,i)=>{
    const x=A[i];
    if(!x){ a.appendChild(y.cloneNode(true)); return }
    if(x.nodeName!==y.nodeName){ a.replaceChild(y.cloneNode(true),x); return }
    if(x.nodeType===3){ if(x.nodeValue!==y.nodeValue){ x.nodeValue=y.nodeValue; const p=x.parentNode; if(p.classList&&p.classList.contains("tk")){ p.classList.remove("tick"); void p.offsetWidth; p.classList.add("tick") } } return }
    if(x.nodeType!==1) return;
    [...x.attributes].forEach(t=>{ if(!y.hasAttribute(t.name)) x.removeAttribute(t.name) });
    [...y.attributes].forEach(t=>{ if(x.getAttribute(t.name)!==t.value && !(t.name==="class"&&/\btick\b/.test(x.className)&&x.className.replace(/\s*tick/,"")===t.value)) x.setAttribute(t.name,t.value) });
    if(x.nodeName==="IMG"&&x.getAttribute("src")===y.getAttribute("src")) return;
    morph(x,y);
  });
  while(a.childNodes.length>B.length) a.removeChild(a.lastChild);
}
let busy = false, prayPend = 0, prayChain = Promise.resolve();
const run = async fn => {
  if(busy) return; busy = true; document.body.style.cursor = "progress";
  try{ await sbReady; await fn(); await load() }
  catch(e){ if(/_user_id_fkey/.test(e.message)) await load(); else { toast(isNet(e)?"العملية دي محتاجة نت":"حصلت مشكلة: "+e.message); await load() } }
  finally{ busy = false; document.body.style.cursor = "" }
};
