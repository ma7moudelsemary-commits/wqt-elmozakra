// ---------- ألعاب وقت الاستراحة ----------
const gGet=k=>{ try{ return +localStorage["wmg_"+k]||0 }catch{ return 0 } }, gSet=(k,v)=>{ try{ localStorage["wmg_"+k]=v }catch{} };
const G={g:null,m:{},t:{},c:{},q:{},tm:null};
const gShuf=a=>[...a].sort(()=>Math.random()-.5);
const gRender=()=>{ const a=$("#gamearea"); if(a){ a.innerHTML=gHTML(); const f=a.querySelector("[data-gfocus]"); if(f) f.focus() } };
const gStop=()=>{ clearInterval(G.tm); G.tm=null };
const gTop=(t)=>`<div class="gh"><h2>${t}</h2><button data-g="hub">⬅ الألعاب</button></div>`;
function gHTML(){
  if(!G.g) return `<h2>🎮 العب وقت الاستراحة</h2><small>التبويب ده بيتفتح وقت الاستراحة بس · باقي <b id="brc">${clock(brLeft())}</b> · وقت اللعب مش بيتحسب مذاكرة.</small>
  <div class="ghub" style="margin-top:12px"><button data-g="memory"><span>🧠</span>لعبة الذاكرة<small>أفضل: ${gGet("mem")?gGet("mem")+" حركة":"—"}</small></button><button data-g="typing"><span>⌨️</span>سرعة الكتابة<small>أفضل: ${gGet("typ")?gGet("typ")+" حرف/د":"—"}</small></button><button data-g="math"><span>➕</span>حساب سريع<small>أفضل: ${gGet("math")||"—"}</small></button><button data-g="quiz"><span>❓</span>أسئلة وثقافة عامة<small>أفضل: ${gGet("quiz")?gGet("quiz")+"/10":"—"}</small></button></div>`;
  if(G.g==="memory"){ const m=G.m, win=m.done===8; return gTop("🧠 لعبة الذاكرة")+`<div class="gs"><span>حركات: <b>${m.moves}</b></span><span>الوقت: <b id="gtm">${m.t0?Math.floor((Date.now()-m.t0)/1000):0}</b> ث</span><span>أفضل: <b>${gGet("mem")||"—"}</b></span></div>
  <div class="gg">${m.cards.map((c,i)=>`<button class="gc ${c.s?"up":""} ${c.s===2?"ok":""}" data-gc="${i}" aria-label="كارت">${c.s?c.x:"❔"}</button>`).join("")}</div>
  ${win?`<div class="gwin">🎉 كسبت في ${m.moves} حركة!</div>`:`<small style="display:block;text-align:center;margin-top:10px;opacity:.7">لاقي كل الأزواج المتشابهة بأقل حركات</small>`}<button class="gold" data-g="memory" style="width:100%;margin-top:10px">🔄 لعبة جديدة</button>`; }
  if(G.g==="typing"){ const t=G.t; return gTop("⌨️ سرعة الكتابة")+(t.done?`<div class="gbig">${t.cpm}<small> حرف/دقيقة</small></div><div class="gwin">${t.cpm>=gGet("typ")&&t.cpm>0&&t.best?"🏆 رقم قياسي جديد!":"✓ خلصت"}</div><button class="gold" data-g="typing" style="width:100%;margin-top:10px">🔄 جملة جديدة</button>`
    :`<div class="gtype" id="gph">${esc(t.ph)}</div><textarea id="gin" data-gfocus="1" rows="2" placeholder="اكتب الجملة هنا بالظبط.." autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%"></textarea><small id="gst">ابدأ اكتب والوقت هيبدأ لوحده · أفضل: ${gGet("typ")||"—"} حرف/د</small>`); }
  if(G.g==="math"){ const c=G.c; return gTop("➕ حساب سريع")+(c.over?`<div class="gbig">${c.score}</div><div class="gwin">${c.score>=gGet("math")&&c.score>0&&c.best?"🏆 رقم قياسي جديد!":"خلص الوقت ⏱"}</div><button class="gold" data-g="math" style="width:100%;margin-top:10px">🔄 العب تاني</button>`
    :`<div class="gs"><span>النتيجة: <b id="gsc">${c.score}</b></span><span>باقي: <b id="gmt">${Math.max(0,Math.ceil((c.end-Date.now())/1000))}</b> ث</span><span>أفضل: <b>${gGet("math")||"—"}</b></span></div><div class="gbig">${c.a} ${c.op} ${c.b} = ؟</div><form id="gmf" autocomplete="off"><input id="gma" data-gfocus="1" type="number" inputmode="numeric" placeholder="الإجابة" style="width:100%"><button class="gold" style="width:100%;margin-top:8px">تأكيد</button></form>`); }
  if(G.g==="quiz"){ const q=G.q; if(q.i>=q.list.length) return gTop("❓ أسئلة وثقافة عامة")+`<div class="gbig">${q.score} / ${q.list.length}</div><div class="gwin">${q.score>=gGet("quiz")&&q.score>0&&q.best?"🏆 رقم قياسي جديد!":q.score>=8?"ممتاز 👏":"كمّل وهتتحسن 💪"}</div><button class="gold" data-g="quiz" style="width:100%;margin-top:10px">🔄 أسئلة جديدة</button>`;
    const it=q.list[q.i]; return gTop("❓ أسئلة وثقافة عامة")+`<div class="gs"><span>سؤال ${q.i+1} من ${q.list.length}</span><span>صح: <b>${q.score}</b></span></div><div class="gq">${esc(it.q)}</div><div class="gopts">${it.o.map((o,k)=>`<button data-gq="${k}" class="${q.pick==null?"":k===it.a?"good":k===q.pick?"bad":""}" ${q.pick==null?"":"disabled"}>${esc(o)}</button>`).join("")}</div>${q.pick==null?"":`<button class="gold" data-g="next" style="width:100%;margin-top:10px">${q.i+1>=q.list.length?"النتيجة":"التالي ➡"}</button>`}`; }
  return "";
}
const MEM=["📚","✏️","🧠","🕌","⭐","🚀","💡","🏆","🔥","🎯"];
const PHR_EN=["Studying a little every day beats cramming once in a while","Successful marketing starts with understanding the customer's need","Success is the sum of small efforts repeated every day","Whoever starts today beats whoever waits for tomorrow","Good content sells without ever saying buy","Focus on your goal and keep going until you get there"]; const PHR=["المذاكرة كل يوم شوية أحسن من المذاكرة مرة واحدة كتير","التسويق الناجح بيبدأ بفهم احتياج العميل","النجاح مجموع مجهودات صغيرة بتتكرر كل يوم","اللي بيبدأ النهارده أحسن من اللي بيستنى بكرة","المحتوى الكويس بيبيع من غير ما يقول اشتري","ركّز في هدفك وكمّل لحد ما توصل"];
const QZ=[["ما معنى SEO؟","تحسين ظهور الموقع في محركات البحث",["إعلانات مدفوعة على فيسبوك","تصميم شعار الشركة","إرسال رسايل بريد جماعية"]],
["الـ CTA معناها إيه؟","دعوة لاتخاذ إجراء زي «اشترِ الآن»",["مؤشر أداء رئيسي","التكلفة لكل نقرة","تحليل المنافسين"]],
["CPC معناها؟","التكلفة لكل نقرة",["التكلفة لكل ألف ظهور","العائد على الاستثمار","نسبة التحويل"]],
["عناصر المزيج التسويقي الـ4Ps هي؟","المنتج والسعر والمكان والترويج",["الناس والعملية والأدلة والشراكة","المبيعات والأرباح والدعاية والتوزيع","الجودة والسرعة والتكلفة والخدمة"]],
["الجمهور المستهدف (Target Audience) هو؟","الفئة اللي هتوجّه لها منتجك ورسالتك",["كل الناس بدون استثناء","المنافسين فقط","موظفين الشركة"]],
["ROI بيقيس إيه؟","العائد على الاستثمار",["عدد الزوار","سرعة الموقع","عدد المتابعين فقط"]],
["Conversion Rate هو؟","نسبة الزوار اللي نفّذوا الإجراء المطلوب",["عدد مرات ظهور الإعلان","نسبة الخصم على المنتج","عدد الصفحات في الموقع"]],
["A/B Testing يعني؟","مقارنة نسختين لمعرفة الأفضل أداءً",["اختبار سرعة النت","ترتيب الأولويات من A لـ B","مراجعة الحسابات"]],
["SWOT بيحلل إيه؟","نقاط القوة والضعف والفرص والتهديدات",["الأسعار والمبيعات والأرباح","الموردين والعملاء فقط","التكاليف والإيرادات"]],
["CPM معناها؟","التكلفة لكل ألف ظهور",["التكلفة لكل نقرة","التكلفة لكل عميل","متوسط الأرباح الشهرية"]],
["Content Marketing هو؟","التسويق بمحتوى مفيد يجذب الجمهور",["التسويق بالخصومات فقط","الإعلانات في الشوارع","بيع المحتوى للمنافسين"]],
["Retargeting يعني؟","إعادة استهداف ناس زاروا موقعك قبل كده",["تغيير هدف الشركة","استهداف منافسين جداد","إلغاء الحملة الإعلانية"]],
["KPI معناها؟","مؤشر أداء رئيسي",["خطة تسويقية سنوية","نوع من الإعلانات","قناة بيع جديدة"]],
["الـ Lead في التسويق هو؟","عميل محتمل أبدى اهتمام",["عميل اشترى عشر مرات","منافس في السوق","مورّد للمنتج"]],
["Brand Identity يعني؟","الهوية البصرية وشخصية العلامة التجارية",["اسم صاحب الشركة","سعر المنتج","عنوان المقر"]],
["Engagement Rate بيقيس إيه؟","تفاعل الجمهور مع المحتوى",["عدد الموظفين","مبيعات الشهر","سرعة تحميل الصفحة"]]];
function gMem(){ const pick=gShuf(MEM).slice(0,8); G.m={cards:gShuf([...pick,...pick]).map(x=>({x,s:0})),open:[],done:0,moves:0,lock:false,t0:0} }
function gTyp(){ G.t={ph:gShuf(LANG==="en"?PHR_EN:PHR)[0],t0:0,done:false,cpm:0} }
function gMathQ(){ const c=G.c, ops=["+","-","×"], op=ops[Math.floor(Math.random()*3)]; let a,b; if(op==="×"){ a=2+Math.floor(Math.random()*11); b=2+Math.floor(Math.random()*11) } else { a=5+Math.floor(Math.random()*60); b=5+Math.floor(Math.random()*40); if(op==="-"&&b>a) [a,b]=[b,a] } c.a=a; c.b=b; c.op=op; c.ans=op==="+"?a+b:op==="-"?a-b:a*b }
function gMath(){ G.c={score:0,end:Date.now()+30000,over:false}; gMathQ(); G.tm=setInterval(()=>{ const c=G.c, l=Math.ceil((c.end-Date.now())/1000), el=$("#gmt"); if(el) el.textContent=Math.max(0,l); if(l<=0){ gStop(); c.over=true; c.best=c.score>gGet("math"); if(c.best) gSet("math",c.score); gRender() } },250) }
function gQuiz(){ G.q={list:gShuf(QZ).slice(0,10).map(([q,c,w])=>{ const o=gShuf([c,...w]); return {q,o,a:o.indexOf(c)} }),i:0,score:0,pick:null} }
document.addEventListener("click",e=>{
  const o=e.target.closest&&e.target.closest("[data-g],[data-gc],[data-gq]"); if(!o) return;
  const g=o.dataset.g;
  if(g){ gStop(); if(g==="hub") G.g=null; else if(g==="next"){ G.q.i++; G.q.pick=null; if(G.q.i>=G.q.list.length){ G.q.best=G.q.score>gGet("quiz"); if(G.q.best) gSet("quiz",G.q.score) } }
    else { G.g=g; ({memory:gMem,typing:gTyp,math:gMath,quiz:gQuiz})[g]() }
    if(g==="next") G.g="quiz"; gRender(); return }
  if(o.dataset.gq!==undefined){ const q=G.q; if(q.pick!=null) return; q.pick=+o.dataset.gq; if(q.pick===q.list[q.i].a) q.score++; gRender(); return }
  const m=G.m, i=+o.dataset.gc, c=m.cards[i]; if(m.lock||!c||c.s) return;
  if(!m.t0){ m.t0=Date.now(); G.tm=setInterval(()=>{ const t=$("#gtm"); if(t) t.textContent=Math.floor((Date.now()-m.t0)/1000) },500) }
  c.s=1; m.open.push(i); gRender();
  if(m.open.length===2){ m.moves++; const [a,b]=m.open.map(k=>m.cards[k]);
    if(a.x===b.x){ a.s=b.s=2; m.done++; m.open=[]; if(m.done===8){ gStop(); const bb=gGet("mem"); if(!bb||m.moves<bb) gSet("mem",m.moves) } gRender() }
    else { m.lock=true; setTimeout(()=>{ a.s=0; b.s=0; m.open=[]; m.lock=false; gRender() },750) } }
});
document.addEventListener("input",e=>{ if(e.target.id!=="gin"||G.g!=="typing") return; const t=G.t, v=e.target.value; if(!t.t0&&v) t.t0=Date.now();
  const ok=t.ph.startsWith(v), st=$("#gst"); e.target.style.borderColor=ok?"":"#ff5d5d"; if(st) st.textContent=ok?"كمّل..":"فيه غلطة، صحّحها ✋";
  if(v===t.ph){ const mins=(Date.now()-t.t0)/60000; t.cpm=Math.round(t.ph.length/Math.max(mins,.01)); t.best=t.cpm>gGet("typ"); if(t.best) gSet("typ",t.cpm); t.done=true; gRender() } });
document.addEventListener("submit",e=>{ if(e.target.id!=="gmf") return; e.preventDefault(); const c=G.c, v=$("#gma").value; if(v==="") return; if(+v===c.ans){ c.score++ } gMathQ(); gRender() });
