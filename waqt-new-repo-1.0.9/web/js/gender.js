// التمييز بين الولد والبنت في الكلام:
// (١) مخاطبة العضو: لو العضو «أنثى» كل نص موجّه ليها بيتحوّل للمؤنث وقت العرض (ذاكر ← ذاكري، إنت ← إنتي، متأكد؟ ← متأكدة؟).
//     نفس فكرة i18n.js: النص العربي هو الأصل (مذكّر) والتحويل بيحصل وقت العرض، فمفيش نص بيتكسر ولو كلمة مش في القائمة بتفضل زي ما هي.
// (٢) الكلام عن ناس تانيين: GN.of(id) / GN.v(id, مذكّر, مؤنث) بتختار الصيغة حسب نوع الشخص (بيذاكر / بتذاكر، وصل / وصلت).
//     أنواع الناس التانيين بتتجاب من دالة user_genders في السيرفر (supabase/gender-everywhere.sql) أو من profiles لو الدالة لسه متشغلتش.
// القاعدة المهمة: كل ناتج مؤنث بينتهي بـ «ي/ة»، فلو النص اتحوّل قبل كده التحويل التاني مبيعملش حاجة (آمن مع MutationObserver).
(()=>{try{
const G=(typeof GN!=="undefined"&&GN)||(window.GN={});
const TK="\u064B-\u0652", LT="\u0621-\u064A\u0671-\u06D3\u0640";
const esc=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&");
// حروف الكلمة مع السماح بتشكيل اختياري بينها (إلا لو الكلمة مكتوبة بشدّة: بنطابقها زي ما هي)
const loose=w=>w.replace(/[\u064B-\u0652]/g,"").split("").map(esc).join("["+TK+"]*");
const SUF="(ه|ها|هم|لي|له|لها|ني)?";
const B="(^|[^"+LT+"])";            // قبل الكلمة: مش حرف
const E="(?![" +LT+ "])";           // بعد الكلمة: مش حرف

// أوامر مذكّرة ← مؤنث بإضافة «ي» (ومعاها الضمير: اعمله ← اعمليه). الاستثناءات في SPECIAL.
const IMP=["ابعت","احفظ","اختار","ادخل","ارجع","اسأل","استخدم","استمتع","اعمل","اكتب","امسح","انشر","تابع","جرب","حدد","خد","دوس","ذاكر","شوف","ضيف","افتح","اقفل","اكسب","اطلب","ساعد","حاول","اتأكد","نافس","العب","ارفع","انسخ","احسب","اضغط","اعرف","شيل","حط","قول","انضم","شارك","ابحث","اقرا","اطبع","استنى","ابدأ","انزل","اطلع","اسمع","اتفرج","اعرض","ارسم","اشحن","احذف","اضبط","اشرح"];
const SPECIAL={"ابدأ":"ابدأي","استنى":"استني"};
// أوامر فيها شدّة: بنطابقها بالشدّة بالظبط عشان مانلخبطش كلمات تانية (غير ≠ غيّر)
const IMP_S=["كمّل","وقّف","غيّر","عدّل","فعّل","شجّع","ركّز","نزّل","ثبّت","دوّر","صفّر","شغّل","خلّص"];
// المضارع للمخاطب (ت…): تقدر ← تقدري. بنسمح بـ «ه» قبلها (هتقدر) بس مش «ب» (بتذاكر دي للغايب المؤنث وبتتعرض عن ناس تانيين)
const IP=["تقدر","تعمل","تشوف","تفتح","تختار","تكتب","تسجل","تخلص","تخرج","تفصل","تسمح","تذاكر","ترجع","تشيل","تكلم","تمسح","تستخدم","تقفل","تحسب","تضيف","تدخل","تبعت","تحط","تروح","تعرف","تحب","تبدأ","تشارك","تنسخ","تحفظ","تغيّر","تبحث"];
const IP_FEM={"تبدأ":"تبدأي"};
// ضمائر ولواحق
const PRON=["إنت","انت","أنت"];
const SFX=[["ليك","ليكي"],["بيك","بيكي"],["معاك","معاكي"],["عليك","عليكي"],["فيك","فيكي"],["بتاعك","بتاعتك"]];
// عبارات (مذكّر ← مؤنث): الأطول الأول. بتتطابق بحدود الكلمة.
const PH=[
  ["كن أول واحد","كوني أول واحدة"],["كن أول","كوني أول"],
  ["بتذاكر إيه","بتذاكري إيه"],["بتعمل كود","بتعملي كود"],["بتعمل","بتعملي"],["متضيعش","متضيعيش"],
  ["محتاج تفصل","محتاجة تفصلي"],["موافق على","موافقة على"],["مستعد","مستعدة"],
  ["سجل دخول","سجلي دخول"],["سجّل دخول","سجّلي دخول"],["سجل صلاتك","سجلي صلاتك"],["سجّل صلاتك","سجّلي صلاتك"],
  ["اتأكد إنك","اتأكدي إنك"],["متأكد","متأكدة"]
];

const RULES=[];
PH.forEach(p=>RULES.push([new RegExp(B+"([وف]?)("+loose(p[0])+")"+E,"g"),(m,a,pre)=>a+pre+p[1]]));
const mk=(list,fem,pre,sfx)=>list.forEach(w=>{
  const f=fem[w]||w+"ي";
  RULES.push([new RegExp(B+"("+pre+")("+loose(w)+")"+(sfx?SUF:"")+E,"g"),(m,a,p,x,s)=>a+p+f+(s||"")]);
});
mk(IMP,SPECIAL,"[وف]?",true);
IMP_S.forEach(w=>RULES.push([new RegExp(B+"([وف]?)("+esc(w)+")"+SUF+E,"g"),(m,a,p,x,s)=>a+p+w+"ي"+(s||"")]));
mk(IP,IP_FEM,"[وف]?ه?|[وف]?",true);
PRON.forEach(w=>RULES.push([new RegExp(B+"([وفبل]?)("+loose(w)+")"+E,"g"),(m,a,p)=>a+p+"إنتي"]));
SFX.forEach(s=>RULES.push([new RegExp(B+"([وفبل]?)("+loose(s[0])+")"+E,"g"),(m,a,p)=>a+p+s[1]]));

const AR=/[\u0600-\u06FF]/, cache=Object.create(null); let n=0;
const fem=s=>{
  if(typeof s!=="string"||!AR.test(s)) return s;
  const c=cache[s]; if(c!==undefined) return c;
  let t=s; for(let i=0;i<RULES.length;i++) t=t.replace(RULES[i][0],RULES[i][1]);
  if(++n>4000){ for(const k in cache) delete cache[k]; n=0 }
  return cache[s]=t;
};

// ---------- نوع الناس التانيين
const MAP=(()=>{ try{ return JSON.parse(localStorage.wmg||"{}")||{} }catch{ return {} } })();
const saveMap=()=>{ try{ localStorage.wmg=JSON.stringify(MAP) }catch{} };
const of=id=>{
  try{ if(typeof me!=="undefined"&&me&&id===me.id) return me.gender==="f"?"f":me.gender==="m"?"m":"";
    if(MAP[id]) return MAP[id];
    const u=typeof board!=="undefined"&&board.find(x=>x.id===id); return u&&(u.gender==="f"||u.gender==="m")?u.gender:"" }catch{ return "" } };
Object.assign(G,{fem,of,v:(id,m,f)=>of(id)==="f"?f:m,
  /** بيحدّث نوع الأعضاء الظاهرين. بيرجع true لو فيه تغيير. */
  load:async()=>{
    if(typeof DEMO!=="undefined"&&DEMO) return false;
    if(typeof sb==="undefined"||!sb||typeof me==="undefined"||!me||!navigator.onLine) return false;
    const ids=(typeof board!=="undefined"?board:[]).map(u=>u.id).slice(0,400); let rows=null;
    if(G.rpcOK!==false){ try{ const r=await sb.rpc("user_genders",{p_ids:ids.length?ids:null}); if(!r.error&&Array.isArray(r.data)) rows=r.data; else G.rpcOK=false }catch{ G.rpcOK=false } }
    if(!rows&&ids.length){ try{ const r=await sb.from("profiles").select("id,gender").in("id",ids); if(!r.error&&Array.isArray(r.data)) rows=r.data }catch{} }
    if(!rows) return false; let ch=false;
    rows.forEach(x=>{ if((x.gender==="m"||x.gender==="f")&&MAP[x.id]!==x.gender){ MAP[x.id]=x.gender; ch=true } });
    if(ch) saveMap(); return ch }
});

// ---------- تحويل الشاشة لما العضو أنثى
const doc=typeof document!=="undefined"?document:null; if(!doc) return;
const on=()=>{ try{ return LANG==="ar"&&typeof me!=="undefined"&&!!me&&me.gender==="f"}catch{ return false } };
const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1}, ATTR=["placeholder","title","aria-label","alt"];
const PROTECT=".cap,.snd,.sv-cap,[translate=no],[data-nogn]";
const fixText=x=>{ const v=x.nodeValue; if(!v||!AR.test(v)) return; const p=x.parentNode; if(p&&(SKIP[p.nodeName]||(p.closest&&p.closest(PROTECT)))) return; const r=fem(v); if(r!==v) x.nodeValue=r };
const fixAttrs=e=>{ if(e.closest&&e.closest(PROTECT)) return; for(let i=0;i<ATTR.length;i++){ const v=e.getAttribute(ATTR[i]); if(v&&AR.test(v)){ const r=fem(v); if(r!==v) e.setAttribute(ATTR[i],r) } } };
const walk=x=>{ if(x.nodeType===3){ fixText(x); return } if(x.nodeType!==1||SKIP[x.nodeName]) return; fixAttrs(x); for(let c=x.firstChild;c;c=c.nextSibling) walk(c) };
let mo=null, active=false;
const start=()=>{
  if(active) return; active=true; walk(doc.body); doc.title=fem(doc.title);
  if(typeof MutationObserver==="undefined") return;
  mo=new MutationObserver(ms=>{ for(let i=0;i<ms.length;i++){ const m=ms[i];
    if(m.type==="childList"){ for(let j=0;j<m.addedNodes.length;j++) walk(m.addedNodes[j]) }
    else if(m.type==="characterData") fixText(m.target); else if(m.type==="attributes") fixAttrs(m.target) } });
  mo.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
};
const stop=()=>{ if(!active) return; active=false; if(mo){ mo.disconnect(); mo=null } try{ if(typeof render==="function") render() }catch{} };
["alert","confirm","prompt"].forEach(k=>{ const o=window[k]; if(o) window[k]=function(m,d){ const t=on()?fem(m):m; return k==="prompt"?o.call(window,t,d):o.call(window,t) } });

let lastLoad=0, busy=false;
const tick=async()=>{
  try{ if(on()) start(); else stop();
    if(typeof me!=="undefined"&&me&&!busy&&Date.now()-lastLoad>(Object.keys(MAP).length?300000:15000)){
      busy=true; lastLoad=Date.now(); const ch=await G.load(); busy=false;
      // لو اتعرفت أنواع جديدة نعيد الرسم، بس مش وإنت بتكتب
      const ae=doc.activeElement; if(ch&&typeof render==="function"&&!(ae&&/^(INPUT|TEXTAREA)$/.test(ae.tagName))) render() } }catch{ busy=false }
};
const ready=f=>doc.readyState==="loading"?doc.addEventListener("DOMContentLoaded",f):f();
ready(()=>{ setInterval(tick,1500); tick() });
}catch(e){console.warn(e)}})();
