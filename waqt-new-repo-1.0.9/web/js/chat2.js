// ---------- الشات الجديد: غرف + رسائل خاصة + مجموعات + ✓✓ + ردود فعل + صوت وملفات ----------
// بيشتغل فوق chat.js: بيعيد تعريف الواجهة والتحميل والـ realtime بس. الداتابيز جاهزة (chat_overview / chat_ack / ...).
(()=>{try{
if(typeof DEMO!=="undefined"&&DEMO) return;
const A=liveApi, EMO=["👍","❤️","😂","😮","😢","🙏"];
const c2={room:0,ov:{rooms:[],today:0},rx:{},rd:{},urls:{},panel:"",rep:null,rec:null,pl:null,has:false,att:false,loaded:null,dq:{},dlv:{},review:false,extRoom:null,typ:{},typSent:0,div:null};
window.c2=c2;
const U=id=>board.find(b=>b.id===id)||{name:"حد"};
const fdur=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const fsz=n=>!n?"":n<1048576?Math.max(1,Math.round(n/1024))+" ك.ب":(n/1048576).toFixed(1)+" م.ب";
const cur=()=>c2.ov.rooms.find(r=>r.id===c2.room)||(c2.review&&c2.extRoom&&c2.extRoom.id===c2.room?c2.extRoom:null);
const rname=r=>r.kind==="dm"?(r.other!=null?U(r.other).name:(r.members||[]).map(x=>U(x.id).name).join(" ↔ ")):(r.name||"شات");
const prev=m=>m.kind==="voice"?"🎤 رسالة صوتية":m.kind==="file"?"📎 "+(m.fname||"ملف"):m.image?"📷 "+(m.body||"صورة"):(m.body||"");

// ---- API
A.chatList=async()=>{ const rid=page==="admin"?1:c2.room;
  if(c2.review){ const l=ok(await sb.rpc("admin_chat_messages",{p_room:rid})); const rx={}; (l||[]).forEach(m=>{ if(m.reactions&&m.reactions.length) rx[m.id]=m.reactions }); c2.rx=rx; return l }
  return ok(await sb.from("messages").select("id,user_id,body,created_at,image_path,edited_at,image_gone,reply_to,room_id,kind,file_path,file_name,file_size,duration").eq("room_id",rid).order("created_at",{ascending:false}).limit(40)) };
// رقم فريد لكل رسالة: لو نفس الطلب اتبعت تاني (إعادة محاولة أو شبكة بطيئة) السيرفر يرفض النسخة التانية
const newCid=()=>{ try{ return crypto.randomUUID() }catch{ return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{ const r=Math.random()*16|0; return (c==="x"?r:(r&3|8)).toString(16) }) } };
const isDup=e=>!!e&&(e.code==="23505"||/messages_user_client_uidx/.test(e.message||""));
const isNet=e=>!!e&&!e.code&&/fetch|network|load failed|timeout|abort/i.test(String(e.message||e));
// بيرجع true لو اتسجلت دلوقتي، وfalse لو كانت متسجلة قبل كده (نفس الرقم). أي خطأ تاني بيترمي.
// خطأ شبكة بيتعاد مرة واحدة بنفس الرقم، فمهما حصل الرسالة بتتسجل مرة واحدة.
const insMsg=async row=>{ for(let n=0;;n++){ let r; try{ r=await sb.from("messages").insert(row) }catch(e){ r={error:e} }
  if(!r.error) return true; if(isDup(r.error)) return false;
  if(n<1&&isNet(r.error)){ await new Promise(x=>setTimeout(x,1500)); continue } throw r.error } };
A.chatSend=async body=>{ await insMsg({body,room_id:c2.room||1,reply_to:c2.rep||null,client_id:newCid()}) };
A.chatSendImg=async(file,body)=>{ const path=`${me.id}/${Date.now()}.jpg`; ok(await sb.storage.from("chat").upload(path,file,{contentType:"image/jpeg"})); let saved=false; try{ saved=await insMsg({body:body||"",image_path:path,kind:"image",room_id:c2.room||1,reply_to:c2.rep||null,client_id:newCid()}) }catch(e){ try{ await sb.storage.from("chat").remove([path]) }catch{} throw e } if(!saved){ try{ await sb.storage.from("chat").remove([path]) }catch{} } c2.rep=null };
A.chatDel=async id=>{ const m=chatMsgs.find(x=>x.id===id); ok(await sb.from("messages").delete().eq("id",id)); if(m){ if(m.image_path){ try{ await sb.storage.from("chat").remove([m.image_path]) }catch{} } if(m.file_path){ try{ await sb.storage.from("chatfiles").remove([m.file_path]) }catch{} } } };
A.chatClear=async()=>{ const ms=chatMsgs.filter(m=>m.room_id===1), ps=ms.filter(m=>m.image_path).map(m=>m.image_path), fs=ms.filter(m=>m.file_path).map(m=>m.file_path); ok(await sb.from("messages").delete().eq("room_id",1)); if(ps.length){ try{ await sb.storage.from("chat").remove(ps) }catch{} } if(fs.length){ try{ await sb.storage.from("chatfiles").remove(fs) }catch{} } };

// ---- تحميل
c2.loadRx=async()=>{ const ids=chatMsgs.map(m=>m.id); if(!ids.length){ c2.rx={}; return } try{ const l=ok(await sb.from("message_reactions").select("message_id,user_id,emoji").in("message_id",ids)); const o={}; (l||[]).forEach(r=>{ (o[r.message_id]=o[r.message_id]||[]).push({user_id:r.user_id,emoji:r.emoji}) }); c2.rx=o }catch{} };
c2.loadRd=async rid=>{ try{ const l=ok(await sb.from("chat_reads").select("user_id,read_id,delivered_id").eq("room_id",rid)); const o={}; (l||[]).forEach(r=>{ o[r.user_id]={r:r.read_id,d:r.delivered_id} }); c2.rd[rid]=o }catch{} };
c2.setRd=(rid,uid,r,d)=>{ const o=c2.rd[rid]=c2.rd[rid]||{}, p=o[uid]||{r:0,d:0}; o[uid]={r:Math.max(p.r,r||0),d:Math.max(p.d,d||0,r||0)} };
c2.dot=()=>{ chatUnread=c2.ov.rooms.some(r=>r.unread>0&&!(page==="chat"&&c2.room===r.id)); const b=document.querySelector('[data-page="chat"]'); if(b) b.classList.toggle("unread",chatUnread&&page!=="chat") };
c2.soft=()=>{ clearTimeout(c2.st); c2.st=setTimeout(()=>{ if(page==="chat"&&!chatEditId&&!c2.rec) render() },150) };
c2.ack=()=>{ if(c2.review) return; clearTimeout(c2.at); c2.at=setTimeout(async()=>{ try{ const rid=c2.room; if(!rid||page!=="chat"||document.hidden||!sb||!navigator.onLine) return; const mx=Math.max(0,...chatMsgs.filter(m=>m.room_id===rid).map(m=>m.id)); const o=c2.ov.rooms.find(r=>r.id===rid), my=(c2.rd[rid]||{})[me.id]; if(!mx||(my&&my.r>=mx&&(!o||!o.unread))) return; await sb.rpc("chat_ack",{p_room:rid,p_delivered:mx,p_read:mx}); if(o){ o.unread=0; o.read_id=mx } c2.setRd(rid,me.id,mx,mx); c2.dot(); c2.soft() }catch{} },600) };
c2.mkDiv=rid=>{ const ro=c2.ov.rooms.find(r=>r.id===rid), my=(c2.rd[rid]||{})[me.id], rr=my?my.r:((ro&&ro.read_id)||0), f=firstUnread(chatMsgs.filter(m=>m.room_id===rid),rr,me.id); c2.div=(f&&ro&&ro.unread>0)?{rid,id:f.id,n:ro.unread,done:false}:null };
c2.jump=()=>{ const d=c2.div; if(!d||d.done||d.rid!==c2.room) return false; const el=$("#c2new"), box=$("#chatbox"); if(!el||!box) return false; d.done=true; setTimeout(()=>{ box.scrollTop+=el.getBoundingClientRect().top-box.getBoundingClientRect().top-48 },30); return true };
c2.deliver=(rid,mid)=>{ if(c2.review||mid<=(c2.dlv[rid]||0)) return; c2.dq[rid]=Math.max(c2.dq[rid]||0,mid); clearTimeout(c2.dt); c2.dt=setTimeout(()=>{ const q=c2.dq; c2.dq={}; Object.entries(q).forEach(([r,m])=>{ if(page==="chat"&&c2.room==r&&!document.hidden) return; c2.dlv[r]=m; sb.rpc("chat_ack",{p_room:+r,p_delivered:m,p_read:0}).then(()=>{},()=>{}) }) },1500) };

chatMark=()=>{ const b=document.querySelector('[data-page="chat"]'); if(b) b.classList.remove("unread") };
const sign0=chatSign;
chatSign=async function(){ await sign0(); const now=Date.now(), need=[...new Set(chatMsgs.filter(m=>m.file_path&&!(c2.urls[m.file_path]&&c2.urls[m.file_path].exp>now+6e4)).map(m=>m.file_path))]; if(!need.length) return; try{ const l=ok(await sb.storage.from("chatfiles").createSignedUrls(need,3600)); need.forEach((p,i)=>{ if(l[i]&&l[i].signedUrl) c2.urls[p]={url:l[i].signedUrl,exp:now+3500e3} }) }catch{} };

chatLoad=async function(stick){
  try{ await sbReady; if(!sb||!navigator.onLine) return;
    const rid=page==="admin"?1:c2.room, needCfg=stick||Date.now()-chatCfgAt>120000;
    const [ov,cf,l0]=await Promise.all([c2.review?{data:c2.ov}:sb.rpc("chat_overview"),needCfg?A.chatCfg().catch(()=>null):null,rid?A.chatList():null]);
    if(ov.data) c2.ov=ov.data; if(cf){ chatCfgAt=Date.now(); chatSet=cf.settings; chatRules=cf.rules }
    let grew=false;
    if(l0){ const l=l0.slice().reverse(), first=c2.loaded!==rid; grew=c2.loaded!==rid||l.length!==chatMsgs.length||(l.length&&chatMsgs.length&&l[l.length-1].id!==chatMsgs[chatMsgs.length-1].id); chatMsgs=l; c2.loaded=rid; await (c2.review?chatSign():Promise.all([chatSign(),c2.loadRx(),c2.loadRd(rid)])); if(first&&!c2.review) c2.mkDiv(rid) }
    c2.ov.rooms.forEach(r=>{ if(r.unread>0&&r.last&&!(page==="chat"&&c2.room===r.id)) c2.deliver(r.id,r.last.id) });
    c2.dot();
    if(page==="chat"){ c2.ack(); if(!chatEditId) render(); if(rid&&(stick||grew)&&!c2.jump()) chatScroll() } else if(page==="admin") render();
  }catch(e){}
};
chatRt=function(p){
  const n=p.new,o=p.old; let ch=false;
  if(p.eventType==="INSERT"&&n){
    const rid=n.room_id, ro=c2.ov.rooms.find(r=>r.id===rid), reviewing=c2.review&&c2.room===rid, open=(page==="chat"&&c2.room===rid)||(page==="admin"&&rid===1);
    if(!ro&&!reviewing){ if(ro===undefined&&chatMsgs.length===0) {} return } // رسالة مش في محادثاتنا ومش بنراجعها دلوقتي: نتجاهلها عشان مانعملش تحميل لكل رسالة في الموقع
    if(n.user_id!==me.id) c2.deliver(rid,n.id);
    if(!ro&&reviewing){ if(!chatMsgs.some(x=>x.id===n.id)){ chatMsgs.push(n); chatMsgs.sort((a,b)=>+new Date(a.created_at)-+new Date(b.created_at)); if(chatMsgs.length>80) chatMsgs=chatMsgs.slice(-80) } ch=true; }
    if(c2.typ[n.user_id]){ delete c2.typ[n.user_id]; c2.typUi() }
    if(ro) ro.last={id:n.id,user_id:n.user_id,body:(n.body||"").slice(0,80),kind:n.kind,image:!!n.image_path,fname:n.file_name,at:n.created_at};
    if(ro&&n.user_id!==me.id&&!(page==="chat"&&c2.room===rid&&!document.hidden)) ro.unread=(ro.unread||0)+1;
    if(open&&!chatMsgs.some(x=>x.id===n.id)){ chatMsgs.push(n); chatMsgs.sort((a,b)=>+new Date(a.created_at)-+new Date(b.created_at)); if(chatMsgs.length>80) chatMsgs=chatMsgs.slice(-80) }
    ch=true;
  }
  else if(p.eventType==="UPDATE"&&n){ const i=chatMsgs.findIndex(x=>x.id===n.id); if(i>=0){ chatMsgs[i]={...chatMsgs[i],...n}; ch=true } }
  else if(p.eventType==="DELETE"){ if(o&&o.id!=null){ const l=chatMsgs.length; chatMsgs=chatMsgs.filter(x=>x.id!==o.id); ch=chatMsgs.length!==l } else { chatLoad(); return } }
  if(!ch) return;
  clearTimeout(chatRtT); chatRtT=setTimeout(async()=>{
    try{ await chatSign() }catch{}
    const box=$("#chatbox"), near=!box||box.scrollHeight-box.scrollTop-box.clientHeight<140;
    c2.dot();
    if(page==="chat"){ if(c2.room) c2.ack(); if(!chatEditId&&!c2.rec) render(); if(c2.room&&(near||(chatMsgs[chatMsgs.length-1]||{}).user_id===me.id)) chatScroll() } else if(page==="admin") render();
  },120);
};
c2.rxRt=p=>{ const n=p.new,o=p.old, d=p.eventType==="DELETE", mid=d?(o&&o.message_id):(n&&n.message_id), uid=d?(o&&o.user_id):(n&&n.user_id); if(mid==null||!chatMsgs.some(m=>m.id===mid)) return; const a=(c2.rx[mid]||[]).filter(x=>x.user_id!==uid); if(!d) a.push({user_id:uid,emoji:n.emoji}); c2.rx[mid]=a; c2.soft() };
c2.rdRt=p=>{ const n=p.new; if(!n||n.room_id==null) return; c2.setRd(n.room_id,n.user_id,n.read_id,n.delivered_id); if(page==="chat"&&c2.room===n.room_id) c2.soft() };
// ---- قناة واحدة للغرفة المفتوحة بس: رسايلها + القراءة + التفاعلات + «بيكتب». بتتقفل أول ما تخرج منها.
let rc=null, rcId=0;
const alive=ch=>!!(ch&&sb&&sb.getChannels().includes(ch));
const wantRoom=()=>page==="chat"?c2.room:page==="admin"?1:0;
const typIds=()=>{ const t=Date.now(); return Object.keys(c2.typ).filter(u=>c2.typ[u]>t&&u!==me.id) };
const typNames=()=>typIds().map(u=>U(u).name), typGs=()=>typIds().map(u=>GN.of(u));
c2.typUi=()=>{ const el=document.getElementById("c2sub"); if(!el) return; const t=typText(typNames(),typGs()); el.textContent=t||el.dataset.o||""; el.classList.toggle("typ",!!t) };
const roomSub=()=>{ if(!sb||!me) return; const rid=wantRoom();
  if(rc&&(rcId!==rid||!alive(rc))){ try{ sb.removeChannel(rc) }catch{} rc=null; rcId=0; c2.typ={} }
  if(!rid||rc) return; rcId=rid;
  rc=sb.channel("room-"+rid)
    .on("postgres_changes",{event:"INSERT",schema:"public",table:"messages",filter:"room_id=eq."+rid},chatRt)
    .on("postgres_changes",{event:"UPDATE",schema:"public",table:"messages",filter:"room_id=eq."+rid},chatRt)
    .on("postgres_changes",{event:"DELETE",schema:"public",table:"messages"},chatRt)
    .on("postgres_changes",{event:"*",schema:"public",table:"chat_reads",filter:"room_id=eq."+rid},c2.rdRt)
    .on("postgres_changes",{event:"*",schema:"public",table:"message_reactions"},c2.rxRt)
    .on("broadcast",{event:"typing"},p=>{ const u=p&&p.payload&&p.payload.u; if(!u||u===me.id) return; c2.typ[u]=Date.now()+5000; c2.typUi(); setTimeout(c2.typUi,5200) })
    .subscribe() };
// ---- نبضة الغرف الخاصة والجماعية: قناة واحدة صغيرة (جدول room_pulse) عشان النقطة الحمرا والعدّاد يتحدثوا لحظياً من غير اشتراك في كل الرسايل
let pc=null, pcKey="";
c2.pulse=p=>{ const n=p&&p.new; if(!n) return; if(page==="chat"&&c2.room===n.room_id) return; const ro=c2.ov.rooms.find(r=>r.id===n.room_id); if(!ro||(ro.last&&ro.last.id>=n.last_id)) return;
  ro.last={id:n.last_id,user_id:n.user_id,body:n.body,kind:n.kind,image:n.kind==="image",at:n.at};
  if(n.user_id!==me.id){ ro.unread=(ro.unread||0)+1; c2.deliver(n.room_id,n.last_id); if(page!=="chat") toast("💬 "+U(n.user_id).name+": "+(n.body||"").slice(0,40)) }
  c2.dot(); if(page==="chat"&&!c2.room) c2.soft() };
const pulseSub=()=>{ if(!sb||!me) return; const ids=c2.ov.rooms.filter(r=>r.kind!=="global").map(r=>r.id).slice(0,100), key=ids.join(",");
  if(pc&&(key!==pcKey||!alive(pc))){ try{ sb.removeChannel(pc) }catch{} pc=null; pcKey="" }
  if(!ids.length||pc) return; pcKey=key;
  pc=sb.channel("pulse-"+me.id).on("postgres_changes",{event:"INSERT",schema:"public",table:"room_pulse",filter:"room_id=in.("+key+")"},c2.pulse).on("postgres_changes",{event:"UPDATE",schema:"public",table:"room_pulse",filter:"room_id=in.("+key+")"},c2.pulse).subscribe() };
setInterval(()=>{ roomSub(); pulseSub() },2000);
live=function(){
  if(!me||chan) return; chatLoad(true); roomSub(); pulseSub();
  chan=sb.channel("cheers-"+me.id).on("postgres_changes",{event:"INSERT",schema:"public",table:"cheers",filter:"to_id=eq."+me.id},p=>{ if(p.new&&p.new.to_id===me.id){ const fn=(board.find(u=>u.id===p.new.from_id)||{}).name; toast(fn?fn+" "+GN.v(p.new.from_id,"بعتلك","بعتتلك")+" عاش 👏":"حد شجعك 👊"); burst(innerWidth/2,90); clearTimeout(cheerT); cheerT=setTimeout(()=>load(true,true),400+Math.random()*1500) } }).subscribe();
};

// ---- علامات الإرسال/التسليم/القراءة
c2.tick=m=>{ const rid=m.room_id, rd=c2.rd[rid]||{}, ro=c2.ov.rooms.find(r=>r.id===rid)||{}; let ot;
  if(ro.kind==="dm") ot=[ro.other]; else if(ro.kind==="group") ot=(ro.members||[]).map(x=>x.id).filter(i=>i!==me.id); else ot=Object.keys(rd).filter(i=>i!==me.id);
  if(!ot.length) return "s";
  const f=k=>{ const v=ot.map(i=>rd[i]&&rd[i][k]>=m.id); return ro.kind==="global"?v.some(Boolean):v.every(Boolean) };
  return f("r")?"r":f("d")?"d":"s" };
c2.seen=m=>{ const rd=c2.rd[m.room_id]||{}; return Object.keys(rd).filter(i=>i!==me.id&&rd[i].r>=m.id).map(i=>U(i).name) };

// ---- الواجهة
const IC={clip:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M16.5 6.5v9a4.5 4.5 0 0 1-9 0V5a3 3 0 0 1 6 0v9.5a1.5 1.5 0 0 1-3 0V6.5H9.5v8a3 3 0 0 0 6 0V5a4.5 4.5 0 0 0-9 0v10.5a6 6 0 0 0 12 0v-9h-2z"/></svg>',mic:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12h-2z"/></svg>'};
const tk=m=>{ if(m.user_id!==me.id) return ""; const s=c2.tick(m); return `<span class="tk2 ${s}">${s==="s"?"✓":"✓✓"}</span>` };
const quote=m=>{ if(!m.reply_to) return ""; const q=chatMsgs.find(x=>x.id===m.reply_to); return `<div class="rq">${q?`<b>${esc(U(q.user_id).name)}</b>${esc(prev({kind:q.kind,image:!!q.image_path,fname:q.file_name,body:q.body}))}`:"<b>رسالة قديمة</b>"}</div>` };
const rxHTML=m=>{ if(!feat("chat_react")) return ""; const a=c2.rx[m.id]||[]; if(!a.length) return ""; const g={}; a.forEach(x=>{ (g[x.emoji]=g[x.emoji]||[]).push(x.user_id) }); return `<div class="rxs">${Object.entries(g).map(([e,u])=>`<button type="button" class="${u.includes(me.id)?"mine":""}" data-c2="rx" data-a="${m.id}" data-e="${esc(e)}" ${c2.review?"disabled":""}>${esc(e)}${u.length>1?" "+u.length:""}</button>`).join("")}</div>` };
const bodyHTML=m=>{
  if(m.kind==="voice"){ const pl=c2.pl&&c2.pl.id===m.id; return `<div class="vp" data-vp="${m.id}"><button type="button" data-c2="vplay" data-a="${m.id}">${pl&&!c2.pl.a.paused?"⏸":"▶"}</button><div class="vbar"><i style="width:${pl?c2.pl.pct:0}%"></i></div><small>${fdur(m.duration||0)}</small></div>` }
  if(m.kind==="file"){ const u=c2.urls[m.file_path]; return `<button type="button" class="fl" data-c2="dl" data-a="${m.id}" ${u?"":"disabled"}>📎<span>${esc(m.file_name||"ملف")}</span><small>${fsz(m.file_size)}</small></button>` }
  const u=m.image_path&&chatUrls[m.image_path]&&chatUrls[m.image_path].url, gone=!m.image_path&&!!m.image_gone;
  const img=gone?'<div class="gone">🖼 الصورة اتمسحت</div>':m.image_path?(u?`<img class="cimg" src="${esc(u)}" alt="صورة" data-cimg="${esc(m.image_path)}" loading="lazy" decoding="async">`:`<div class="cimg" style="display:grid;place-items:center;font-size:1.6rem">📷</div>`):"";
  const body=chatEditId===m.id?`<form class="cedit" id="cedit" data-id="${m.id}" autocomplete="off"><input name="m" maxlength="300" value="${esc(m.body)}" placeholder="${m.image_path?"اكتب تعليق..":"اكتب رسالتك.."}" enterkeyhint="done"><button class="gold">حفظ</button><button type="button" data-cecancel="1">إلغاء</button></form>`:(m.body?`<div class="cap">${esc(m.body)}</div>`:"");
  return img+body };
const actsHTML=(m,ro)=>{ if(chatSelId!==m.id||chatEditId===m.id) return ""; const mine=m.user_id===me.id, adm=!!me.is_admin, ed=!c2.review&&mine&&(m.kind==="text"||m.kind==="image"), sn=!c2.review&&mine&&ro.kind!=="dm"?c2.seen(m):null;
  const rx=(c2.review||!feat("chat_react"))?"":`<div class="macts rxp">${EMO.map(e=>`<button type="button" data-c2="rx" data-a="${m.id}" data-e="${e}">${e}</button>`).join("")}</div>`;
  const rp=c2.review?"":`<button type="button" data-c2="reply" data-a="${m.id}">↩️ رد</button>`;
  return `${rx}<div class="macts">${rp}${ed?`<button type="button" data-cedit="${m.id}">✏️ تعديل</button>`:""}${mine||adm?`<button type="button" data-cdel="${m.id}">🗑 مسح</button>`:""}${!mine&&!c2.review?`<button type="button" data-crep="${m.id}">🚩 إبلاغ</button><button type="button" data-cblk="${m.user_id}">🚫 حظر</button>`:""}</div>${sn?`<small class="seen">👁 ${sn.length?"شافها: "+esc(sn.slice(0,8).join("، "))+(sn.length>8?" +"+(sn.length-8):""):"لسه محدش شافها"}</small>`:""}` };
const usersOpt=(ex,chk)=>board.filter(u=>u.id!==me.id&&!ex.includes(u.id));
const listView=(can,sub)=>{
  const rooms=[...c2.ov.rooms].sort((a,b)=>(b.kind==="global")-(a.kind==="global")||(+new Date(b.last&&b.last.at||0))-(+new Date(a.last&&a.last.at||0)));
  const day=cairo();
  const rows=rooms.map(r=>{ const l=r.last, o=r.kind==="dm"?U(r.other):null, who=l?(l.user_id===me.id?"إنت: ":(r.kind==="dm"?"":U(l.user_id).name+": ")):"";
    return `<div class="c2r" role="button" data-c2="open" data-a="${r.id}"><span class="c2av">${o?av(o):r.kind==="group"?"👥":"💬"}</span><span class="c2n"><b>${esc(rname(r))}${r.kind==="group"?` <small>· ${(r.members||[]).length} عضو</small>`:""}</b><small>${l?esc(who+prev(l)):"ابدأ المحادثة 👋"}</small></span><span class="c2m"><small>${l?(cairo(new Date(l.at))===day?chatClock(l.at):chatDay(l.at)):""}</small>${r.unread>0?`<i class="c2b">${r.unread>99?"99+":r.unread}</i>`:""}</span></div>` }).join("");
  const us=board.filter(u=>u.id!==me.id);
  const panel=c2.panel==="dm"?`<div class="c2p"><b>اختار حد تكلمه</b>${memberTotal>board.length?'<input id="dmq" placeholder="🔎 دوّر بالاسم">':""}${us.map(u=>`<div class="c2u" role="button" data-c2="pickdm" data-a="${esc(u.id)}">${av(u)}<span>${esc(u.name)}</span></div>`).join("")||"<small>مفيش أعضاء</small>"}<button type="button" data-c2="closep">إلغاء</button></div>`
    :c2.panel==="grp"?`<form class="c2p" id="c2grp" autocomplete="off"><b>مجموعة جديدة</b><input name="n" maxlength="40" placeholder="اسم المجموعة" required>${memberTotal>board.length?'<input id="dmq" placeholder="🔎 دوّر بالاسم">':""}${us.map(u=>`<label class="c2u">${av(u)}<span>${esc(u.name)}</span><input type="checkbox" name="u" value="${esc(u.id)}"></label>`).join("")}<div class="tabs"><button class="gold">إنشاء</button><button type="button" data-c2="closep">إلغاء</button></div></form>`:"";
  return `<div class="card cw ct-${chatTheme}"><div class="cwh"><h2>💬 الشات</h2><button type="button" class="ctb" data-act="ctog" aria-label="ثيم الشات">🎨</button></div>${ctPicker()}${feat("chat_dm")?'<div class="tabs" style="margin:8px 0"><button class="gold" data-c2="newdm">✉️ رسالة خاصة</button><button data-c2="newgrp">👥 مجموعة جديدة</button></div>':""}${panel}<div class="c2list">${rows||'<small class="cnote">جاري التحميل..</small>'}</div><small>${esc(sub)}</small></div>` };
const roomView=(can,why,sub)=>{
  const ro=cur()||{kind:"global",name:"الشات العام"}, rid=c2.room, adm=!!me.is_admin;
  const msgs=chatMsgs.filter(m=>m.room_id===rid&&!(window.isBlocked&&isBlocked(m.user_id)));
  let list="", pv=null;
  msgs.forEach(m=>{ const mine=m.user_id===me.id, dk=cairo(new Date(m.created_at));
    if(!pv||cairo(new Date(pv.created_at))!==dk) list+=`<div class="dsep"><span>${chatDay(m.created_at)}</span></div>`;
    if(c2.div&&c2.div.rid===rid&&c2.div.id===m.id) list+=`<div class="newdiv" id="c2new"><span>⬇ ${c2.div.n>99?"99+":c2.div.n} رسالة جديدة</span></div>`;
    list+=`<div class="msg bub${mine?" me":""}${chatSelId===m.id?" sel":""}" data-mid="${m.id}"><div class="mh">${(!mine||ro.kind==="dm")?`<b class="snd${mine?" me":""}">${mine?"إنت":esc(U(m.user_id).name)}</b>`:""}<small>${m.edited_at?"معدّلة · ":""}${chatClock(m.created_at)} ${tk(m)}</small></div>${quote(m)}${bodyHTML(m)}${rxHTML(m)}${actsHTML(m,ro)}</div>`; pv=m });
  const oid=ro.other!=null?ro.other:(ro.kind==="dm"&&ro.members&&ro.members[0]?ro.members[0].id:null), o=oid!=null?U(oid):null, gm=(ro.members||[]), meM=gm.find(x=>x.id===me.id), gadm=!c2.review&&(adm||(meM&&meM.role==="admin"));
  const subTxt=o?(o.running_since?"🟢 "+GN.v(oid,"بيذاكر","بتذاكر"):o.lesson_since?"📖 في درس":""):ro.kind==="group"?gm.length+" عضو":"", tt=typText(typNames(),typGs());
  const head=`<div class="c2h"><button type="button" class="ctb" data-c2="back" aria-label="رجوع">➜</button><span class="c2av">${o?av(o):ro.kind==="group"?"👥":"💬"}</span><span class="c2n"><b>${esc(rname(ro))}</b><small id="c2sub" data-o="${esc(subTxt)}" class="${tt?"typ":""}">${esc(tt||subTxt)}</small></span>${ro.kind==="group"?'<button type="button" class="ctb" data-c2="info" aria-label="المجموعة">⋮</button>':'<button type="button" class="ctb" data-act="ctog" aria-label="ثيم الشات">🎨</button>'}</div>${ctPicker()}`;
  let panel="";
  if(c2.panel==="info"&&ro.kind==="group") panel=`<div class="c2p"><b>${esc(ro.name)}</b>${gm.map(x=>`<div class="c2u">${av(U(x.id))}<span>${esc(U(x.id).name)}${x.role==="admin"?" <small>· أدمن</small>":""}</span>${gadm&&x.id!==me.id?`<button type="button" data-c2="grm" data-a="${esc(x.id)}">إزالة</button>`:""}</div>`).join("")}<div class="tabs">${gadm?'<button data-c2="gaddp">➕ إضافة</button><button data-c2="gren">✏️ الاسم</button><button data-c2="glv">🚪 خروج</button>':""}<button type="button" data-c2="closep">إغلاق</button></div></div>`;
  if(c2.panel==="gadd"&&ro.kind==="group"){ const us=usersOpt(gm.map(x=>x.id)); panel=`<form class="c2p" id="c2gadd" autocomplete="off"><b>إضافة أعضاء</b>${us.map(u=>`<label class="c2u">${av(u)}<span>${esc(u.name)}</span><input type="checkbox" name="u" value="${esc(u.id)}"></label>`).join("")||"<small>كل الأعضاء موجودين</small>"}<div class="tabs"><button class="gold">إضافة</button><button type="button" data-c2="closep">إلغاء</button></div></form>` }
  const rq=c2.rep?chatMsgs.find(x=>x.id===c2.rep):null, repbar=(!c2.review&&rq)?`<div class="repbar"><div>↩️ <b>${esc(U(rq.user_id).name)}</b> ${esc(prev({kind:rq.kind,image:!!rq.image_path,fname:rq.file_name,body:rq.body}))}</div><button type="button" data-c2="cancelrep" aria-label="إلغاء">✕</button></div>`:"";
  const att=(!c2.review&&c2.att)?`<div class="attm"><button type="button" data-c2="gal">🖼 صورة من المعرض</button><button type="button" data-c2="cam">📷 كاميرا</button><button type="button" data-c2="file">📎 ملف</button></div>`:"";
  const form=c2.review?'<div class="c2note">👁 وضع المراجعة: تقدر تشوف وتمسح بس، من غير ما يبان للطرفين</div>':c2.rec?`<div class="chatf rec"><button type="button" class="wi" data-c2="micx" aria-label="إلغاء">🗑</button><span class="rdot"></span><b id="c2t">${fdur(Math.floor((Date.now()-c2.rec.t0)/1000))}</b><span style="flex:1"></span><button type="button" class="gold wsend" data-c2="micok">إرسال ➤</button></div>`
    :`<form class="chatf${c2.has?" has":""}" id="chatf" autocomplete="off">${feat("chat_voice")?`<button type="button" class="wi" data-c2="att" aria-label="مرفقات" ${can?"":"disabled"}>${IC.clip}</button>`:""}<textarea name="m" rows="1" maxlength="300" placeholder="${can?"اكتب رسالتك..":why}" ${can?"":"disabled"} enterkeyhint="send"></textarea>${feat("chat_voice")?`<button type="button" class="wi mic" data-c2="mic" aria-label="تسجيل صوت" ${can?"":"disabled"}>${IC.mic}</button>`:""}<button class="gold wsend" ${can?"":"disabled"}>إرسال</button></form>`;
  return `<div class="card cw c2room ct-${chatTheme}">${head}${panel}<div class="chatbox" id="chatbox">${list||'<small class="cnote">لسه مفيش رسايل. ابدأ إنت 👋</small>'}</div>${repbar}${att}${form}<small>${esc(sub)}</small></div>` };
views.chat=function(){
  if(c2.room&&c2.loaded!==c2.room&&Date.now()-(c2.ldAt||0)>3000){ c2.ldAt=Date.now(); setTimeout(()=>chatLoad(true),0) }
  const adm=!!me.is_admin, mr=chatRules.find(x=>x.user_id===me.id)||{}, lim=mr.daily_limit==null?chatSet.daily_limit:mr.daily_limit, unl=!!chatSet.unlimited, left=unl?Infinity:Math.max(0,lim-(c2.ov.today||0));
  const off=!adm&&!chatSet.enabled, muted=!adm&&!!mr.muted, can=adm||(!off&&!muted&&left>0);
  const why=off?"الشات مقفول دلوقتي":muted?"الأدمن كاتم الشات عنك":"خلصت رسايل النهارده، ارجع بكرة";
  const sub=adm?(chatSet.enabled?"إنت أدمن بلا حد":"⚠️ الشات مقفول على الباقيين"):off||muted?why:unl?"ابعت براحتك، بدون حد ♾":`باقي لك ${left} من ${lim} رسايل النهارده (الحد لكل الرسايل: عامة وخاصة)`;
  return c2.room?roomView(can,why,sub):listView(can,sub) };

// ---- أوامر
const goBack=()=>{ stopPl(); if(c2.rec) recStop(false); const wasReview=c2.review; c2.room=0; c2.div=null; c2.typ={}; c2.review=false; c2.extRoom=null; c2.panel=""; c2.att=false; c2.rep=null; chatSelId=null; chatEditId=null; if(wasReview) page="admin"; render(); roomSub(); chatLoad() };
window.addEventListener("popstate",()=>{ if(c2.room&&page==="chat") goBack() });
const openRoom=id=>{ try{ history.pushState({c2:1},"") }catch{} c2.room=id; c2.div=null; c2.typ={}; c2.review=false; c2.extRoom=null; c2.panel=""; c2.att=false; c2.rep=null; chatSelId=null; chatEditId=null; c2.loaded=null; chatMsgs=[]; render(); roomSub(); chatLoad(true) };
window.openReviewRoom=meta=>{ try{ history.pushState({c2:1},"") }catch{} c2.review=true; c2.extRoom=meta; c2.room=meta.id; c2.div=null; c2.typ={}; c2.panel=""; c2.att=false; c2.rep=null; chatSelId=null; chatEditId=null; c2.loaded=null; chatMsgs=[]; page="chat"; render(); roomSub(); chatLoad(true) };
setInterval(()=>{ if(c2.review&&page==="chat"&&c2.room&&navigator.onLine) chatLoad() },6000);
const rpc=async(fn,args,errs)=>{ const r=await sb.rpc(fn,args); if(r.error){ const k=Object.keys(errs||{}).find(x=>(r.error.message||"").includes(x)); toast((errs&&errs[k])||"مقدرناش نكمل، جرب تاني"); return null } return r.data===null?true:r.data };
const stopPl=()=>{ if(c2.pl){ try{ c2.pl.a.pause() }catch{} c2.pl=null } };
const paint=()=>{ const p=c2.pl; if(!p) return; const el=document.querySelector(`[data-vp="${p.id}"]`); if(!el) return; el.querySelector("i").style.width=p.pct+"%"; el.querySelector("button").textContent=p.a.paused?"▶":"⏸" };
function vplay(mid){ const m=chatMsgs.find(x=>x.id===mid), u=m&&c2.urls[m.file_path]&&c2.urls[m.file_path].url; if(!u) return toast("استنى لحظة والصوت يجهز");
  if(c2.pl&&c2.pl.id===mid){ const a=c2.pl.a; if(a.paused) a.play().catch(()=>{}); else a.pause(); return }
  stopPl(); const a=new Audio(u); c2.pl={id:mid,a,pct:0}; a.ontimeupdate=()=>{ if(c2.pl&&c2.pl.a===a){ c2.pl.pct=a.duration?a.currentTime/a.duration*100:0; paint() } }; a.onplay=paint; a.onpause=paint; a.onended=()=>{ if(c2.pl&&c2.pl.a===a){ c2.pl=null; c2.soft() } }; a.play().catch(()=>{ c2.pl=null; toast("مقدرناش أشغل الصوت على جهازك") }) }
let sendingBlob=false;
async function sendBlob(blob,kind,dur,name){
  if(sendingBlob) return; if(!navigator.onLine) return toast("الشات محتاج نت"); if(blob.size>20*1024*1024) return toast("الملف كبير (الحد ٢٠ ميجا)"); sendingBlob=true;
  const ty=(blob.type||"application/octet-stream").split(";")[0], ext=kind==="voice"?(ty.includes("mp4")?"m4a":ty.includes("ogg")?"ogg":"webm"):((name.split(".").pop()||"bin").replace(/[^a-z0-9]/gi,"").slice(0,8)||"bin"), path=`${me.id}/${Date.now()}-${Math.random().toString(36).slice(2,7)}.${ext}`;
  toast(kind==="voice"?"جاري إرسال الصوت..":"جاري رفع الملف..");
  try{ ok(await sb.storage.from("chatfiles").upload(path,blob,{contentType:ty}));
    let saved=false; try{ saved=await insMsg({room_id:c2.room||1,kind,body:kind==="voice"?"🎤 رسالة صوتية":("📎 "+name).slice(0,300),file_path:path,file_name:kind==="voice"?null:name.slice(0,120),file_size:blob.size,duration:dur||null,reply_to:c2.rep||null,client_id:newCid()}) }catch(e){ try{ await sb.storage.from("chatfiles").remove([path]) }catch{} throw e }
    if(!saved){ try{ await sb.storage.from("chatfiles").remove([path]) }catch{} } c2.rep=null; await chatLoad(true)
  }catch(e){ toast(chatErr(e)||"مقدرناش نبعت، جرب تاني"); chatLoad() }finally{ sendingBlob=false } }
async function recStart(){
  if(!navigator.mediaDevices||!window.MediaRecorder) return toast("المتصفح مش بيدعم تسجيل الصوت");
  try{ const s=await navigator.mediaDevices.getUserMedia({audio:true}), mt=["audio/webm;codecs=opus","audio/mp4","audio/webm","audio/ogg"].find(t=>MediaRecorder.isTypeSupported(t))||"", mr=new MediaRecorder(s,mt?{mimeType:mt}:{}), r={mr,s,ch:[],t0:Date.now(),mt:mr.mimeType||mt||"audio/webm"};
    mr.ondataavailable=e=>{ if(e.data&&e.data.size) r.ch.push(e.data) }; mr.start(); c2.rec=r; stopPl();
    r.iv=setInterval(()=>{ const sec=Math.floor((Date.now()-r.t0)/1000), el=$("#c2t"); if(el) el.textContent=fdur(sec); if(sec>=300) recStop(true) },500); render()
  }catch(e){ toast("لازم تسمح بالميكروفون") } }
function recStop(send){ const r=c2.rec; if(!r) return; c2.rec=null; clearInterval(r.iv); const dur=Math.round((Date.now()-r.t0)/1000);
  r.mr.onstop=()=>{ r.s.getTracks().forEach(t=>t.stop()); if(send&&dur>=1&&r.ch.length) sendBlob(new Blob(r.ch,{type:r.mt}),"voice",dur,"") };
  try{ r.mr.stop() }catch{ r.s.getTracks().forEach(t=>t.stop()) } render() }

const fi=document.createElement("input"); fi.type="file"; fi.id="c2file"; fi.hidden=true; document.body.appendChild(fi);
fi.addEventListener("change",()=>{ const f=fi.files[0]; fi.value=""; if(f) sendBlob(f,"file",0,f.name||"ملف") });
document.addEventListener("input",e=>{ const t=e.target; if(t.matches&&t.matches("#chatf textarea")){ const h=!!t.value.trim(); if(h!==c2.has){ c2.has=h; const f=t.closest(".chatf"); if(f) f.classList.toggle("has",h) } } });
document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&page==="chat"&&c2.room) c2.ack() });
document.addEventListener("click",async e=>{
  const t=e.target.closest("[data-c2]"); if(!t) return; const a=t.dataset.c2, v=t.dataset.a, em=t.dataset.e, rid=c2.room;
  if(a==="open") return openRoom(+v);
  if(a==="back"){ if(history.state&&history.state.c2) history.back(); else goBack(); return }
  if((a==="newdm"||a==="newgrp")&&!feat("chat_dm")) return toast("المدير قافل الرسايل الخاصة والمجموعات دلوقتي");
  if(a==="newdm"||a==="newgrp"){ c2.panel=c2.panel===(a==="newdm"?"dm":"grp")?"":(a==="newdm"?"dm":"grp"); return render() }
  if(a==="closep"){ c2.panel=""; return render() }
  if(a==="pickdm"){ const id=await rpc("chat_open_dm",{p_other:v}); if(id&&id!==true) openRoom(id); return }
  if(a==="info"){ c2.panel=c2.panel==="info"?"":"info"; return render() }
  if(a==="gaddp"){ c2.panel="gadd"; return render() }
  if(a==="grm"){ if(confirm("تشيل "+U(v).name+" من المجموعة؟")&&await rpc("chat_group_remove",{p_room:rid,p_user:v})){ await chatLoad(true) } return }
  if(a==="gren"){ const n=(prompt("اسم المجموعة الجديد؟",(cur()||{}).name||"")||"").trim(); if(n&&await rpc("chat_group_rename",{p_room:rid,p_name:n})){ await chatLoad(true) } return }
  if(a==="glv"){ if(confirm("تخرج من المجموعة؟")&&await rpc("chat_group_leave",{p_room:rid})){ c2.room=0; c2.panel=""; await chatLoad(true) } return }
  if(a==="reply"){ c2.rep=+v; chatSelId=null; render(); const i=document.querySelector("#chatf textarea"); if(i) i.focus(); return }
  if(a==="cancelrep"){ c2.rep=null; return render() }
  if(a==="rx"){ if(c2.review||!feat("chat_react")) return; const mid=+v, mine=(c2.rx[mid]||[]).find(x=>x.user_id===me.id), keep=(c2.rx[mid]||[]).filter(x=>x.user_id!==me.id); chatSelId=null;
    if(mine&&mine.emoji===em){ c2.rx[mid]=keep; render(); const r=await sb.from("message_reactions").delete().match({message_id:mid,user_id:me.id}); if(r.error){ toast("مقدرناش نشيل التفاعل"); chatLoad() } }
    else { c2.rx[mid]=[...keep,{user_id:me.id,emoji:em}]; render(); const r=await sb.from("message_reactions").upsert({message_id:mid,user_id:me.id,emoji:em},{onConflict:"message_id,user_id"}); if(r.error){ toast("مقدرناش نبعت التفاعل، جرب تاني"); chatLoad() } }
    return }
  if(a==="att"&&!feat("chat_voice")) return;
  if(a==="att"){ c2.att=!c2.att; return render() }
  if(a==="gal"){ $("#chatgal").click(); c2.att=false; return render() }
  if(a==="cam"){ $("#chatcam").click(); c2.att=false; return render() }
  if(a==="file"){ fi.click(); c2.att=false; return render() }
  if(a==="mic"){ if(!feat("chat_voice")) return toast("المدير قافل الرسايل الصوتية والملفات دلوقتي"); return recStart() }
  if(a==="micx") return recStop(false);
  if(a==="micok") return recStop(true);
  if(a==="vplay") return vplay(+v);
  if(a==="dl"){ const m=chatMsgs.find(x=>x.id===+v), u=m&&c2.urls[m.file_path]&&c2.urls[m.file_path].url; if(!u) return toast("استنى لحظة والملف يجهز"); const l=document.createElement("a"); l.href=u; l.download=m.file_name||"file"; l.target="_blank"; l.rel="noopener"; document.body.appendChild(l); l.click(); l.remove(); return }
});
document.addEventListener("submit",async e=>{
  const id=e.target.id; if(id!=="c2grp"&&id!=="c2gadd") return; e.preventDefault(); const f=new FormData(e.target), ids=f.getAll("u");
  if(!ids.length) return toast("اختار عضو واحد على الأقل");
  if(id==="c2grp"){ const r=await rpc("chat_create_group",{p_name:String(f.get("n")||"").trim(),p_members:ids},{BAD_NAME:"اكتب اسم للمجموعة",NO_MEMBERS:"اختار عضو واحد على الأقل",TOO_MANY:"الأعضاء كتير قوي"}); if(r&&r!==true) openRoom(r) }
  else if(await rpc("chat_group_add",{p_room:c2.room,p_members:ids})){ c2.panel="info"; await chatLoad(true) }
});
document.addEventListener("input",e=>{ const t=e.target; if(!(t.matches&&t.matches("#chatf textarea"))||!t.value.trim()||c2.review||!rc||rc.state!=="joined") return;
  const now=Date.now(); if(now-c2.typSent<3000) return; const ro=cur(); if(ro&&ro.kind==="global"&&(memberTotal||board.length)>25) return; // الشات العام الكبير: من غير «بيكتب» عشان ميتقلش
  c2.typSent=now; try{ rc.send({type:"broadcast",event:"typing",payload:{u:me.id}}) }catch{} });
// القايمة والنقطة الحمرا: استعلام واحد خفيف بتوقيت عشوائي، ومش شغال وإنت جوه غرفة (القناة بتغطيها) ولا والتطبيق مقفول
(function ovPoll(){ const lst=page==="chat"&&!c2.room; setTimeout(()=>{ try{ if(me&&sb&&!document.hidden&&navigator.onLine&&page!=="admin"&&!(page==="chat"&&c2.room)&&!c2.rec) chatLoad() }catch{} ovPoll() }, lst?15000+Math.random()*10000:50000+Math.random()*30000) })();
document.addEventListener("visibilitychange",()=>{ if(document.hidden||!me||!sb) return; roomSub(); if(page!=="admin"&&!(page==="chat"&&c2.room)) chatLoad() });
}catch(e){console.warn(e)}})();
