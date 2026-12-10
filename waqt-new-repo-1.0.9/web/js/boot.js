// ---------- شهادة ١٠ ساعات ----------
function certCard(u){ const t=u.today+extra(u), got=(L.certs||{})[cairo()]||t>=CERT_S;
  return got?`<div class="card certc"><h2>🏅 شهادتك جاهزة!</h2><small>ذاكرت ١٠ ساعات النهارده، مبروك 🎉</small><button class="gold" data-cert="${cairo()}" style="margin-top:8px">🎓 شوف الشهادة</button></div>`
  :`<div class="card"><h2>🎓 شهادة ١٠ ساعات</h2><div class="bar"><i style="width:${Math.min(100,t/CERT_S*100)}%"></i></div><small>ذاكر ١٠ ساعات في اليوم وخد شهادة باسمك · فاضل ${hm(CERT_S-t)}</small></div>` }
function certList(){ const ks=Object.keys(L.certs||{}); if(!ks.length) return ""; const arr=ks.map(k=>({k,a:achInfo(k)})).filter(x=>x.a).sort((x,y)=>String(y.a.day).localeCompare(String(x.a.day)));
  return `<div class="card"><h2>🏅 شهاداتي (${arr.length})</h2><div class="cheerlist" style="justify-content:flex-start">${arr.map(x=>`<button data-cert="${esc(x.k)}">${x.a.icon} ${esc(x.a.short)}</button>`).join("")}</div></div>` }
const TOT_ICONS=["🌱","📘","✏️","🔥","⭐","🚀","💡","🎯","🥉","🏅","🥈","⚡","🦅","🦁","🥇","🏆","💎","🌟","🐉","👑"];
const STK=[3,7,14,30,60,100];
const GF=()=>!!(me&&me.gender==="f"), gx=s=>LANG==="en"?s:GF()?s.replace(/بطل /g,"بطلة ").replace(/إتمامه/g,"إتمامها").replace(/مواظبته/g,"مواظبتها"):s;
function weekStart(){ const d=new Date(cairo()+"T12:00:00"); d.setDate(d.getDate()-((d.getDay()+1)%7)); return d.toISOString().slice(0,10) }
const arN=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
// بيرجّع بيانات الشهادة لأي إنجاز من مفتاحه
function achInfo(k){ const r=achInfo0(k); if(r&&LANG==="en"){ r.tid=r.title; r.title=t9n(r.title); r.line=t9n(r.line); r.short=t9n(r.short) } return r }
function achInfo0(k){
  const v=(L.certs||{})[k], day=typeof v==="string"?v:(/^\d{4}-/.test(k)?k:cairo());
  if(/^\d{4}-\d\d-\d\d$/.test(k)) return {icon:"🏅",short:"١٠ ساعات في يوم "+k.slice(5),title:gx("بطل اليوم · ١٠ ساعات"),line:gx("تقديرًا لإتمامه ١٠ ساعات مذاكرة في يوم واحد"),seal:"10h",day:k,tier:4};
  let m;
  if(m=/^tot:(\d+)$/.exec(k)){ const n=+m[1], h=n*rstep(); return {icon:TOT_ICONS[n-1]||"🏆",short:h+" ساعة مذاكرة",title:`مكافأة الـ ${arN(h)} ساعة`,line:gx(`تقديرًا لإتمامه ${arN(h)} ساعة مذاكرة تراكمية`),seal:h+"h",day,tier:n<=3?1:n<=7?2:n<=11?3:n<=15?4:n<=18?5:6} }
  if(m=/^stk:(\d+)$/.exec(k)){ const n=+m[1]; return {icon:"🔥",short:n+" يوم متواصل",title:`${arN(n)} يوم مذاكرة متواصل`,line:gx(`تقديرًا لمواظبته على المذاكرة ${arN(n)} يوم متتالي`),seal:n+"d",day,tier:n>=100?6:n>=60?5:n>=30?4:n>=14?3:n>=7?2:1} }
  if(m=/^wk:(.+)$/.exec(k)){ const h=Number(SITE.challenge_hours)>0?Number(SITE.challenge_hours):20; return {icon:"⚔️",short:"تحدي الأسبوع "+m[1].slice(5),title:gx("بطل تحدي الأسبوع"),line:gx(`تقديرًا لإتمامه تحدي الأسبوع: ${arN(h)} ساعة مذاكرة`),seal:h+"h",day,tier:3} }
  return null }
function checkAch(u,t){
  L.certs=L.certs||{}; const C=L.certs, today=cairo(), got=[]; let add=0;
  const give=(k,key)=>{ if(!C[k]){ C[k]=today; add++; got.push(k) } };
  if(t>=CERT_S&&!C[today]){ C[today]=1; add++; got.push(today) }
  const tot=(u.total||0)+extra(u), st=rstep(); for(let i=1;i<=20;i++){ if(tot>=i*st*3600) give("tot:"+i); else break }
  const sk=streak(); for(const n of STK) if(sk>=n) give("stk:"+n);
  const WT=(Number(SITE.challenge_hours)>0?Number(SITE.challenge_hours):20)*3600; if((u.week||0)+extra(u)>=WT) give("wk:"+weekStart());
  if(!add) return; saveL();
  if(add===1||got.length<=2||L.achInit){ const a=achInfo(got[got.length-1]); if(a){ note("🏅 إنجاز جديد: "+a.title+" · شهادتك جاهزة"); burst(innerWidth/2,innerHeight/3,["🏅","✨","🎉","⭐"],10) } }
  L.achInit=1; saveL(); if(page==="timer"||page==="profile"||page==="rewards") render() }
function certHash(str){ let h=2166136261; for(const c of str){ h^=c.codePointAt(0); h=Math.imul(h,16777619) } return (h>>>0).toString(36).toUpperCase().padStart(6,"0").slice(-6) }
const TIERS=[null,
 {n:"برونزية",en:"BRONZE",t:"شهادة تقدير",bg:["#3a2414","#1a0e07","#0a0503"],m:["#ffe2c2","#cd8a4b","#6e3d12"],acc:"#e0a56a",dk:"#4a2808",rib:"#8a3b1c"},
 {n:"فضية",en:"SILVER",t:"شهادة تميّز",bg:["#2a3446","#121926","#06090f"],m:["#ffffff","#cdd5e2","#76839a"],acc:"#d6deea",dk:"#3a4558",rib:"#2a4f8a"},
 {n:"ذهبية",en:"GOLD",t:"شهادة امتياز",bg:["#1d2f6b","#0d1633","#050813"],m:["#fff3c9","#e9c46a","#b8801f"],acc:"#e9c46a",dk:"#5a3a00",rib:"#9a1f2e"},
 {n:"بلاتينية",en:"PLATINUM",t:"شهادة شرف",bg:["#14506e","#082a40","#030d16"],m:["#ffffff","#bfe9ff","#5f9fc4"],acc:"#bfe9ff",dk:"#0f3a55",rib:"#1c6aa8"},
 {n:"ماسية",en:"DIAMOND",t:"شهادة عظمة",bg:["#4a1f94","#1e0b4a","#07021a"],m:["#ffffff","#9fe8ff","#c58bff"],acc:"#b9a4ff",dk:"#2a0f5e",rib:"#7a1fb8"},
 {n:"ملكية",en:"ROYAL",t:"الشهادة الملكية",bg:["#5a0c22","#2a0510","#0a0105"],m:["#fff6d6","#ffd25a","#c4871a"],acc:"#ffd25a",dk:"#4a0a14",rib:"#d41f4a"}];
async function certImg(name,a){ const day=a.day, T=TIERS[Math.max(1,Math.min(6,a.tier||3))], tr=Math.max(1,Math.min(6,a.tier||3));
  try{ await Promise.all(['900 60px Cairo','700 60px Amiri','700 60px "Aref Ruqaa"'].map(f=>document.fonts.load(f,"ابج abc").catch(()=>{}))) }catch{}
  const TT=t9n(T.t), RT=LANG==="en"?"ltr":"rtl"; if(name==="طالب مجتهد") name=t9n(name);
  const W=1600,H=1130,c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
  const EM='"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji"';
  const metal=(y0,y1)=>{ const g=x.createLinearGradient(0,y0,0,y1); g.addColorStop(0,T.m[0]); g.addColorStop(.5,T.m[1]); g.addColorStop(1,T.m[2]); return g };
  const bg=x.createRadialGradient(W/2,H*.4,80,W/2,H/2,W*.75); bg.addColorStop(0,T.bg[0]); bg.addColorStop(.55,T.bg[1]); bg.addColorStop(1,T.bg[2]); x.fillStyle=bg; x.fillRect(0,0,W,H);
  // زخرفة الخلفية: كل ما المستوى يعلى بتزيد
  if(tr>=4){ x.save(); x.globalAlpha=.07+tr*.012; x.strokeStyle=T.m[1]; x.lineWidth=1.5; for(let r=60;r<1100;r+=34){ x.beginPath(); x.arc(W/2,H/2+20,r,0,7); x.stroke() } x.restore() }
  if(tr>=6){ x.save(); x.globalAlpha=.07; x.strokeStyle=T.m[1]; x.lineWidth=1.5; for(let gx=-100;gx<W+100;gx+=110) for(let gy=-60;gy<H+100;gy+=110){ x.beginPath(); x.moveTo(gx,gy-40); x.lineTo(gx+40,gy); x.lineTo(gx,gy+40); x.lineTo(gx-40,gy); x.closePath(); x.stroke() } x.restore() }
  let sd=7; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647; const ns=90+tr*45; for(let i=0;i<ns;i++){ x.fillStyle=`rgba(255,248,225,${.12+rnd()*.5})`; x.beginPath(); x.arc(rnd()*W,rnd()*H,.6+rnd()*1.8,0,7); x.fill() }
  const spark=(cx,cy,r)=>{ x.beginPath(); for(let i=0;i<8;i++){ const an=i*Math.PI/4-Math.PI/2, rr=i%2?r*.26:r; x.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr) } x.closePath(); x.fill() };
  if(tr>=3){ x.fillStyle=T.m[0]; x.globalAlpha=.85; for(let i=0;i<tr*2;i++){ const left=rnd()<.5; spark(left?110+rnd()*150:W-260+rnd()*150,200+rnd()*660,7+rnd()*12) } x.globalAlpha=1 }
  // الإطار
  x.lineWidth=12; x.strokeStyle=metal(0,H); x.strokeRect(36,36,W-72,H-72);
  if(tr>=6){ x.lineWidth=5; x.strokeRect(50,50,W-100,H-100) }
  x.lineWidth=3; x.strokeStyle=T.acc; x.globalAlpha=.8; x.strokeRect(tr>=6?72:64,tr>=6?72:64,W-(tr>=6?144:128),H-(tr>=6?144:128)); x.globalAlpha=1;
  if(tr>=4){ x.setLineDash([2,10]); x.lineWidth=3; x.strokeStyle=T.m[1]; x.strokeRect(84,84,W-168,H-168); x.setLineDash([]) }
  for(const [cx,cy,sx,sy] of [[64,64,1,1],[W-64,64,-1,1],[64,H-64,1,-1],[W-64,H-64,-1,-1]]){ x.save(); x.translate(cx,cy); x.scale(sx,sy); x.fillStyle=metal(0,90); x.beginPath(); x.moveTo(0,-22); x.lineTo(22,0); x.lineTo(0,22); x.lineTo(-22,0); x.closePath(); x.fill(); x.strokeStyle=T.acc; x.lineWidth=3; for(const r of tr>=4?[60,84,108]:[60,84]){ x.beginPath(); x.arc(0,0,r,0,Math.PI/2); x.stroke() } x.restore() }
  if(tr>=5){ const gem=(cx,cy,col)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(cx,cy-16); x.lineTo(cx+12,cy); x.lineTo(cx,cy+16); x.lineTo(cx-12,cy); x.closePath(); x.fill(); x.strokeStyle="rgba(255,255,255,.85)"; x.lineWidth=2; x.stroke() }; const cols=tr>=6?["#e0204c","#ffd25a","#e0204c"]:["#6fe3ff","#c58bff","#6fe3ff"]; [[W/2,36],[W/2,H-36],[36,H/2],[W-36,H/2]].forEach(([gx,gy],i)=>gem(gx,gy,cols[i%3])); [[W/4,36],[3*W/4,36],[W/4,H-36],[3*W/4,H-36]].forEach(([gx,gy])=>gem(gx,gy,cols[1])) }
  x.textAlign="center"; x.textBaseline="alphabetic";
  // التاج أو النجمة
  if(tr>=6){ x.save(); x.shadowColor="rgba(255,210,90,.7)"; x.shadowBlur=26; x.fillStyle=metal(100,190); x.beginPath(); x.moveTo(W/2-62,184); x.lineTo(W/2-72,118); x.lineTo(W/2-34,146); x.lineTo(W/2,104); x.lineTo(W/2+34,146); x.lineTo(W/2+72,118); x.lineTo(W/2+62,184); x.closePath(); x.fill(); x.shadowBlur=0; for(const [px,py,col] of [[W/2-72,114,"#e0204c"],[W/2,100,"#e0204c"],[W/2+72,114,"#e0204c"]]){ x.fillStyle=col; x.beginPath(); x.arc(px,py,9,0,7); x.fill() } x.restore() }
  else { x.fillStyle=metal(120,190); spark(W/2,150,tr>=4?52:42); if(tr>=4){ spark(W/2-92,160,20); spark(W/2+92,160,20) } }
  x.direction=RT; x.font=`900 ${LANG==="en"?(TT.length>22?62:TT.length>16?76:92):(T.t.length>12?100:118)}px Cairo,${EM},sans-serif`; x.fillStyle=metal(190,300); x.shadowColor=T.acc; x.shadowBlur=14+tr*5; x.fillText(TT,W/2,300); x.shadowBlur=0;
  x.direction="ltr"; x.font=`600 34px Cairo,sans-serif`; x.fillStyle=T.acc; if("letterSpacing" in x) x.letterSpacing="10px"; x.fillText(T.en+" CERTIFICATE",W/2,358); if("letterSpacing" in x) x.letterSpacing="0px";
  x.strokeStyle=T.acc; x.globalAlpha=.75; x.lineWidth=2.5; x.beginPath(); x.moveTo(430,398); x.lineTo(W/2-26,398); x.moveTo(W/2+26,398); x.lineTo(W-430,398); x.stroke(); x.globalAlpha=1; x.fillStyle=metal(380,416); x.beginPath(); x.moveTo(W/2,382); x.lineTo(W/2+16,398); x.lineTo(W/2,414); x.lineTo(W/2-16,398); x.fill();
  x.direction=RT; x.font=`600 46px Cairo,${EM},sans-serif`; x.fillStyle="#d8def2"; x.fillText(t9n("تُمنح هذه الشهادة إلى"),W/2,486);
  const ar=/[؀-ۿ]/.test(name); x.direction=ar?"rtl":"ltr"; let fs=150; const fam=()=>ar?`700 ${fs}px "Aref Ruqaa",Amiri,Cairo,${EM},serif`:`italic 700 ${fs}px Amiri,"Aref Ruqaa",Georgia,${EM},serif`;
  x.font=fam(); while(x.measureText(name).width>1180&&fs>24){ fs-=4; x.font=fam() }
  x.fillStyle=metal(540,680); x.shadowColor="rgba(0,0,0,.55)"; x.shadowBlur=14; x.shadowOffsetY=5; x.fillText(name,W/2,640); x.shadowBlur=0; x.shadowOffsetY=0;
  const nw=Math.min(1150,Math.max(420,x.measureText(name).width+100)); x.strokeStyle=metal(660,680); x.lineWidth=3; x.beginPath(); x.moveTo(W/2-nw/2,676); x.lineTo(W/2+nw/2,676); x.stroke();
  x.direction=RT; let lf=48; const lfn=()=>{ x.font=`600 ${lf}px Cairo,${EM},sans-serif` }; lfn(); while(x.measureText(a.line).width>1320&&lf>24){ lf-=2; lfn() } x.fillStyle="#eef1fb"; x.fillText(a.line,W/2,764);
  x.font=`700 40px Cairo,${EM},sans-serif`; x.fillStyle=T.acc; x.fillText(a.icon+" "+a.title,W/2,826);
  // الختم
  const sx=W/2, sy=950;
  if(tr>=3){ x.save(); x.translate(sx,sy); const rays=tr>=5?36:24; x.globalAlpha=.14+tr*.02; x.fillStyle=T.m[1]; for(let i=0;i<rays;i++){ x.rotate(Math.PI*2/rays); x.beginPath(); x.moveTo(0,0); x.lineTo(-10,-(150+tr*8)); x.lineTo(10,-(150+tr*8)); x.closePath(); x.fill() } x.restore() }
  x.save(); x.fillStyle=T.rib; if(tr>=2){ for(const sg of [-1,1]){ x.beginPath(); x.moveTo(sx+sg*30,sy+60); x.lineTo(sx+sg*84,sy+60); x.lineTo(sx+sg*66,sy+100); x.lineTo(sx+sg*52,sy+84); x.lineTo(sx+sg*30,sy+100); x.closePath(); x.fill() } } x.restore();
  if(tr>=4){ x.save(); x.fillStyle=metal(sy-150,sy+150); for(const sg of [-1,1]) for(let k=0;k<8;k++){ const ph=(28+k*13)*Math.PI/180, px=sx+sg*128*Math.sin(ph), py=sy+128*Math.cos(ph)*.9; x.save(); x.translate(px,py); x.rotate(Math.atan2(-Math.sin(ph),sg*Math.cos(ph))+(k%2?.45:-.45)*sg); x.beginPath(); x.ellipse(0,0,19,7,0,0,7); x.fill(); x.restore() } x.restore() }
  x.save(); const sg2=x.createRadialGradient(sx-20,sy-24,10,sx,sy,100); sg2.addColorStop(0,T.m[0]); sg2.addColorStop(.55,T.m[1]); sg2.addColorStop(1,T.m[2]); x.shadowColor="rgba(0,0,0,.5)"; x.shadowBlur=22; x.shadowOffsetY=8; x.fillStyle=sg2; const pts=tr>=4?48:32; x.beginPath(); for(let i=0;i<pts;i++){ const an=i*Math.PI*2/pts, r=i%2?96:108; x.lineTo(sx+Math.cos(an)*r,sy+Math.sin(an)*r) } x.closePath(); x.fill(); x.shadowBlur=0; x.shadowOffsetY=0;
  x.strokeStyle=T.dk; x.lineWidth=4; x.beginPath(); x.arc(sx,sy,78,0,7); x.stroke(); if(tr>=3){ x.lineWidth=2; x.beginPath(); x.arc(sx,sy,70,0,7); x.stroke() }
  x.fillStyle=T.dk; spark(sx,sy-26,26); x.direction="ltr"; x.font=`900 ${a.seal.length>3?44:52}px Cairo,Arial,sans-serif`; x.fillText(a.seal,sx,sy+52); x.restore();
  if(tr>=5){ x.fillStyle=T.m[0]; x.globalAlpha=.9; spark(sx-170,sy-40,16); spark(sx+170,sy-40,16); spark(sx-210,sy+20,10); spark(sx+210,sy+20,10); x.globalAlpha=1 }
  // الفئة
  const dt=new Date(day+"T12:00:00").toLocaleDateString(LOC,{day:"numeric",month:"long",year:"numeric"});
  x.fillStyle="#d8def2"; x.font=`600 34px Cairo,${EM},sans-serif`; x.fillText(dt,330,940); x.strokeStyle=T.acc; x.globalAlpha=.6; x.lineWidth=2; x.beginPath(); x.moveTo(170,956); x.lineTo(490,956); x.stroke(); x.globalAlpha=1; x.font="500 26px Cairo,sans-serif"; x.fillStyle="rgba(216,222,242,.7)"; x.fillText(t9n("التاريخ"),330,996);
  x.fillStyle=T.acc; x.font=`700 40px "Aref Ruqaa",Cairo,sans-serif`; x.fillText(t9n("وقت المذاكرة"),W-330,940); x.strokeStyle=T.acc; x.globalAlpha=.6; x.beginPath(); x.moveTo(W-490,956); x.lineTo(W-170,956); x.stroke(); x.globalAlpha=1; x.font="500 24px Cairo,sans-serif"; x.fillStyle="rgba(216,222,242,.7)"; x.direction="ltr"; x.fillText("No. WM-"+day.replace(/-/g,"")+"-"+certHash(name+day+(a.tid||a.title)),W-330,996);
  return c;
}
let certCv=null;
document.addEventListener("click",async e=>{
  const o=e.target.closest&&e.target.closest("[data-cert],[data-certx]"); if(!o) return;
  let ov=$("#cert"); if(!ov){ ov=document.createElement("div"); ov.id="cert"; document.body.appendChild(ov) }
  const a=o.dataset.certx;
  if(a==="close"){ ov.classList.remove("on"); ov.innerHTML=""; certCv=null; return }
  if(a==="dl"&&certCv){ certCv.toBlob(b=>{ saveFile(b,t9n("شهادة-وقت-المذاكرة")+".png") }); return }
  if(a==="share"&&certCv){ certCv.toBlob(async b=>{ const f=new File([b],"certificate.png",{type:"image/png"}); try{ if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:t9n("شهادة وقت المذاكرة")}); else toast("المشاركة مش مدعومة هنا، استخدم حفظ") }catch{} }); return }
  const day=o.dataset.cert; ov.classList.add("on"); ov.innerHTML='<div style="color:#fff">جاري تجهيز الشهادة..</div>';
  try{ const ai=achInfo(day); if(!ai) throw 0; certCv=await certImg((mine().name||me.name||"").trim()||"طالب مجتهد",ai);
    ov.innerHTML=`<img alt="الشهادة" src="${certCv.toDataURL("image/png")}"><div class="cb"><button class="gold" data-certx="dl">⬇ حفظ كصورة</button><button data-certx="share">📤 مشاركة</button><button data-certx="close">✕ إغلاق</button></div>` }catch(err){ ov.innerHTML='<div style="color:#fff">مقدرناش نجهز الشهادة</div><button data-certx="close">إغلاق</button>' }
});
// ---------- تشغيل التطبيق (لازم يكون آخر حاجة بعد تعريف كل الدوال) ----------
(()=>{ try{ if(DEMO) return; const c=JSON.parse(localStorage.wmc||"null"); if(c&&c.me){ me=c.me; board=c.board||[]; prayerLog=c.prayerLog||[]; cheers=c.cheers||[]; streaks=c.streaks||[]; stats=c.stats||null; prefs=c.prefs||null; loadedAt=c.at||Date.now(); skew=+c.skew||0; if(PS&&PS.uid===me.id){ const gu=board.find(x=>x.id===me.id); if(gu&&gu.running_since&&new Date(gu.running_since)<=new Date(PS.end)) gu.running_since=null } render(); lastSig=JSON.stringify([me,board,prayerLog,cheers,[]]) } }catch{} })();
load();
