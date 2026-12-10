(()=>{try{
const J=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch{return d}},R=()=>{try{render()}catch{}};
// ---- مزامنة المهام والامتحانات مع السيرفر
let pulled=null,pt=null;
window.syncTD=()=>{clearTimeout(pt);pt=setTimeout(async()=>{try{if(DEMO||!sb||!me||!navigator.onLine)return;await sb.from("user_data").upsert({user_id:me.id,tasks:TD.tasks,exams:TD.exams,updated_at:new Date().toISOString()})}catch{}},600)};
setInterval(async()=>{try{if(DEMO||!sb||!me||pulled===me.id||!navigator.onLine)return;pulled=me.id;const r=await sb.from("user_data").select("tasks,exams").maybeSingle();if(r.data){const t=r.data.tasks||[],e=r.data.exams||[];if(t.length||e.length||!(TD.tasks.length||TD.exams.length)){TD.tasks=t;TD.exams=e}else syncTD();try{localStorage.wmtd=JSON.stringify(TD)}catch{}R()}else if(TD.tasks.length||TD.exams.length)syncTD();
 if(!localStorage.wmrec){localStorage.wmrec=1;setTimeout(()=>toast("🆘 اعمل كود استرجاع من حسابي عشان متضيعش حسابك"),2500)}}catch{pulled=null}},2000);
// ---- غرف المذاكرة
let RO=[];const loadRooms=async()=>{try{if(DEMO||!sb||!me||!navigator.onLine)return;const a=await sb.from("rooms").select("id,name,code"),b=await sb.from("room_members").select("room_id,user_id");if(a.error||b.error)return;const n=JSON.stringify([a.data,b.data]);RO=(a.data||[]).map(r=>({...r,m:(b.data||[]).filter(x=>x.room_id===r.id).map(x=>x.user_id)}));if(n!==loadRooms.s){loadRooms.s=n;if(page==="timer")R()}}catch{}};
setInterval(()=>{if(me&&(page==="timer"||!loadRooms.s))loadRooms()},15000);setTimeout(loadRooms,3500);
const roomX=()=>!feat("rooms")?"":`<div class="card"><h2>👥 غرف المذاكرة</h2>${RO.map(r=>`<div style="margin-bottom:10px"><b>${esc(r.name)}</b> <small>· الكود: ${esc(r.code)}</small><div class="cheerlist" style="margin:6px 0">${r.m.map(id=>{const u=board.find(x=>x.id===id)||{name:"حد"};return `<span>${u.running_since?"🟢 ":"⚪ "}${esc(u.name)}</span>`}).join("")}</div><button data-x="lr" data-i="${r.id}">خروج</button></div>`).join("")||"<small>اعمل غرفة وابعت الكود لصحابك، وشوفوا بعض وهم بيذاكروا.</small>"}<div class="tabs" style="margin-top:8px"><button class="gold" data-x="cr">＋ غرفة جديدة</button><button data-x="jr">🔑 ادخل بكود</button></div></div>`;
const ot=views.timer;views.timer=function(){const h=ot.apply(this,arguments);try{return h+roomX()}catch{return h}};
// ---- كود الاسترجاع
const op=views.profile;views.profile=function(){const h=op.apply(this,arguments);return h+`<div class="card"><h2>🆘 كود استرجاع الحساب</h2><small>لو نسيت كلمة السر هتستخدم الكود ده. اعمله واحفظه في مكان آمن (كل مرة بتعمل كود جديد القديم بيبطل).</small><br><button class="gold" data-x="mk" style="margin-top:8px">اعمل كود جديد</button></div>`};
document.addEventListener("click",async e=>{const b=e.target.closest("[data-x]");if(!b)return;const x=b.dataset.x;try{
if(x==="cr"){const n=(prompt("اسم الغرفة؟")||"").trim();if(!n)return;const r=await sb.rpc("create_room",{rname:n});if(r.error)return toast(/too many/.test(r.error.message)?"وصلت للحد الأقصى من الغرف":"مقدرناش نعمل الغرفة");toast("الغرفة اتعملت ✅ كودها: "+r.data);loadRooms.s=null;loadRooms()}
else if(x==="jr"){const c=(prompt("كود الغرفة؟")||"").trim();if(!c)return;const r=await sb.rpc("join_room",{rcode:c});if(r.error)return toast(/full/.test(r.error.message)?"الغرفة ممتلئة":"الكود غلط");toast("دخلت غرفة "+r.data+" ✅");loadRooms.s=null;loadRooms()}
else if(x==="lr"){if(!confirm("تخرج من الغرفة؟"))return;await sb.from("room_members").delete().match({room_id:+b.dataset.i,user_id:me.id});loadRooms.s=null;loadRooms()}
else if(x==="mk"){if(!confirm("هتعمل كود جديد والقديم هيبطل. متأكد؟"))return;const r=await sb.rpc("set_recovery_code");if(r.error)return toast("مقدرناش نعمل الكود");const c=r.data.match(/.{1,5}/g).join("-");try{await navigator.clipboard.writeText(c)}catch{}alert("كود الاسترجاع بتاعك:\n\n"+c+"\n\nاحفظه دلوقتي (اتنسخ للحافظة). مش هيظهر تاني.")}
else if(x==="rec"){const n=(prompt("اسمك المسجل؟")||"").trim();if(!n)return;const c=(prompt("كود الاسترجاع؟")||"").trim();if(!c)return;const p=prompt("كلمة السر الجديدة (٨ على الأقل)");if(!p||p.length<8)return toast("كلمة السر قصيرة");await sbReady;const r=await sb.rpc("recover_password",{em:await emailOf(n),code:c,new_pw:p});toast(r.data===true?"اتغيّرت كلمة السر ✅ ادخل بيها":"الاسم أو الكود غلط (بعد ٥ محاولات غلط بيتقفل ١٥ دقيقة)")}
}catch(err){toast("مفيش اتصال، جرب تاني")}});
// زرار "نسيت كلمة السر" في شاشة الدخول
new MutationObserver(()=>{const f=document.getElementById("acc");if(f&&!document.getElementById("recb")){const p=document.createElement("p");p.id="recb";p.innerHTML='<button type="button" data-x="rec" style="margin-top:10px">🆘 نسيت كلمة السر؟</button>';f.after(p)}}).observe(document.getElementById("app"),{childList:true});
}catch(e){console.warn(e)}})();
