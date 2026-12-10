(()=>{try{
const J=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch{return d}},S=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}},R=()=>{try{render()}catch{}};
let TD=J("wmtd",{tasks:[],exams:[]}),AM=null,AC=null,AN=null;
const today=()=>cairo(),dleft=d=>Math.ceil((new Date(d)-new Date(today()))/864e5);
// ---- تنبيه أخطاء
addEventListener("error",e=>{try{console.warn(e.message)}catch{}});addEventListener("unhandledrejection",e=>{try{console.warn(e.reason)}catch{}});
// ---- الشاشة تفضل صاحية وقت المذاكرة
let WL=null;const wake=async()=>{try{const need=me&&(mine().running_since||LS.start);if(need&&!WL&&navigator.wakeLock&&document.visibilityState==="visible"){WL=await navigator.wakeLock.request("screen");WL.addEventListener("release",()=>{WL=null})}else if(!need&&WL){await WL.release();WL=null}}catch{WL=null}};
setInterval(wake,3000);document.addEventListener("visibilitychange",wake);
// ---- مواقيت الصلاة حسب موقعك
const geo=J("wmgeo",null);

// ---- أسئلة عامة
try{QZ.push(["عاصمة اليابان؟","طوكيو",["كيوتو","أوساكا","سول"]],["كام ناتج ١٢ × ١٢؟","١٤٤",["١٣٢","١٥٤","١٦٤"]],["أكبر كوكب في المجموعة الشمسية؟","المشتري",["زحل","الأرض","المريخ"]],["الغاز اللي النبات بيمتصه في البناء الضوئي؟","ثاني أكسيد الكربون",["الأكسجين","النيتروجين","الهيدروجين"]],["مين مؤلف «ثلاثية القاهرة»؟","نجيب محفوظ",["طه حسين","توفيق الحكيم","يوسف إدريس"]],["كام عدد قارات العالم؟","٧",["٥","٦","٨"]],["أطول نهر في أفريقيا؟","النيل",["الكونغو","النيجر","زامبيزي"]],["وحدة قياس القوة؟","نيوتن",["جول","واط","باسكال"]],["الجذر التربيعي لـ ٨١؟","٩",["٧","٨","١٢"]],["أصغر عدد أولي؟","٢",["١","٣","٠"]])}catch{}
// ---- كروت إضافية
const ADK=[["سبحان الله وبحمده",100],["أستغفر الله وأتوب إليه",100],["لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",10],["اللهم صلِّ وسلِّم على نبينا محمد",10],["بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم",3]];
const adk=()=>{const a=J("wmad",{});return a.d===today()?a:{d:today(),c:{},w:0}};
const timerX=()=>{const live=board.filter(u=>(u.running_since||u.lesson_since)&&u.id!==me.id);
const ex=TD.exams.map((e,i)=>({...e,i,l:dleft(e.date)})).filter(e=>e.l>=0).sort((a,b)=>a.l-b.l);
const P=[`<div class="card"><h2>🟢 بيذاكروا دلوقتي</h2>${live.length?`<div class="cheerlist">${live.map(u=>`<span>${u.running_since?"":"📖 "}${esc(u.name)}</span>`).join("")}</div><small>ذاكر معاهم 💪</small>`:"<small>مفيش حد شغّال دلوقتي، كن أول واحد 🔥</small>"}</div>`,`<div class="card"><h2>📅 الامتحانات</h2>${ex.map(e=>`<div class="row"><div class="n"><b translate="no">${esc(e.n)}</b> <small>باقي ${e.l} يوم</small></div><button data-x="dx" data-i="${e.i}">✕</button></div>`).join("")||"<small>ضيف موعد امتحانك وهنفكرك.</small>"}<button class="gold" data-x="ax" style="margin-top:8px">＋ امتحان</button></div>`,`<div class="card"><h2>✅ مهامي</h2>${TD.tasks.map((t,i)=>`<div class="row"><div class="n" style="${t.done?"opacity:.5;text-decoration:line-through":""}" translate="no">${esc(t.t)}</div><button class="${t.done?"on":""}" data-x="tt" data-i="${i}">${t.done?"✓":"○"}</button><button data-x="dt" data-i="${i}">✕</button></div>`).join("")||"<small>اكتب اللي ناوي تخلصه النهارده.</small>"}<button class="gold" data-x="at" style="margin-top:8px">＋ مهمة</button></div>`,`<div class="card"><h2>🎧 أصوات تركيز</h2><div class="chips">${[["rain","🌧 مطر"],["brown","🌊 عميق"],["white","📻 أبيض"]].map(([k,n])=>`<button class="${AM===k?"on":""}" data-x="snd" data-k="${k}">${n}</button>`).join("")}${AM?'<button data-x="snd" data-k="">⏹ إيقاف</button>':""}</div></div>`];return [feat("live")&&P[0],feat("tasks")&&P[1]+P[2],feat("sounds")&&P[3]].filter(Boolean).join("")};
const prayerX=()=>{const a=adk();return (feat("adhkar")?`<div class="card"><h2>📿 أذكار اليوم</h2>${ADK.map(([t,n],i)=>{const c=a.c[i]||0;return `<div class="row"><div class="n"><small>${t}</small><br><b>${c}/${n}</b></div><button class="${c>=n?"on":""}" data-x="dk" data-i="${i}">${c>=n?"✓":"+١"}</button></div>`}).join("")}<div class="row"><div class="n"><b>📖 ورد القرآن</b><br><small>${a.w||0} صفحة النهارده</small></div><button data-x="wd">＋ صفحة</button></div></div>`:"")+`<div class="card"><small>${geo?"📍 المواقيت حسب موقعك":"المواقيت حالياً للقاهرة."}</small><br><button data-x="geo" style="margin-top:6px">📍 استخدم موقعي</button></div>`};
const profX=()=>`<div class="card"><h2>🔐 الأمان والبيانات</h2><small>اكتب كلمة السر في مكان آمن، مفيش استرجاع تلقائي.</small><div class="tabs"><button data-x="pw">🔑 غيّر كلمة السر</button><button data-x="exp">⬇️ نسخة من بياناتي</button><button data-x="delacc" style="color:#ff5d5d">🗑 احذف حسابي نهائياً</button></div></div>`;
for(const [k,f] of [["timer",timerX],["prayer",prayerX],["profile",profX]]){const o=views[k];views[k]=function(){const h=o.apply(this,arguments);try{return h+f()}catch{return h}}}
// ---- الأحداث
const noise=k=>{if(AN){try{AN.stop()}catch{}AN=null}AM=k||null;if(!k)return;AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();const n=AC.sampleRate*4,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;d[i]=k==="white"?w*.4:(l=(l+.02*w)/1.02)*(k==="rain"?9:12)}const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type=k==="rain"?"highpass":"lowpass";f.frequency.value=k==="rain"?1200:k==="white"?9000:600;g.gain.value=.5;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();AN=s};
document.addEventListener("click",async e=>{const b=e.target.closest("[data-x]");if(!b)return;const x=b.dataset.x,i=+b.dataset.i;
if(x==="at"){const t=(prompt("المهمة؟")||"").trim().slice(0,80);if(t){TD.tasks.push({t,done:false});S("wmtd",TD);syncTD();R()}}
else if(x==="tt"){TD.tasks[i].done=!TD.tasks[i].done;S("wmtd",TD);syncTD();R()}
else if(x==="dt"){TD.tasks.splice(i,1);S("wmtd",TD);syncTD();R()}
else if(x==="ax"){const n=(prompt("اسم الامتحان؟")||"").trim().slice(0,40),d=(prompt("التاريخ (مثال 2027-01-20)؟")||"").trim();if(n&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(new Date(d))){TD.exams.push({n,date:d});S("wmtd",TD);syncTD();R()}else if(n)toast("التاريخ لازم يبقى بالشكل 2027-01-20")}
else if(x==="dx"){TD.exams.splice(i,1);S("wmtd",TD);syncTD();R()}
else if(x==="snd"){noise(b.dataset.k);R()}
else if(x==="dk"){const a=adk();a.c[i]=Math.min(ADK[i][1],(a.c[i]||0)+1);S("wmad",a);R()}
else if(x==="wd"){const a=adk();a.w=(a.w||0)+1;S("wmad",a);R()}
else if(x==="geo"){if(!navigator.geolocation)return toast("جهازك مش بيدعم تحديد الموقع");navigator.geolocation.getCurrentPosition(p=>{S("wmgeo",{la:+p.coords.latitude.toFixed(3),lo:+p.coords.longitude.toFixed(3)});location.reload()},()=>toast("محتاجين إذن الموقع"),{timeout:10000})}
else if(x==="pw"){const p=prompt("كلمة السر الجديدة (٨ حروف على الأقل)");if(!p)return;if(p.length<8)return toast("كلمة السر قصيرة");try{const r=await sb.auth.updateUser({password:p});toast(r.error?"مقدرناش نغيّرها، سجل دخول تاني وجرب":"اتغيّرت كلمة السر ✅")}catch{toast("مفيش اتصال")}}
else if(x==="exp"){const o={stats:L,tasks:TD,me:me&&{name:me.name},at:new Date().toISOString()},blob=new Blob([JSON.stringify(o,null,1)],{type:"application/json"});saveFile(blob,"my-study-data.json")}
});
setInterval(()=>document.documentElement.classList.toggle("nostory",!feat("stories")),1500);
}catch(e){console.warn(e)}})();
