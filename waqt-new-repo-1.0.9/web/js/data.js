// ---------- Supabase ----------
const liveApi = {
  async user(){ const {data:{session}} = await sb.auth.getSession(); if(!session) return null; const p = ok(await sb.from("profiles").select("*").eq("id",session.user.id).maybeSingle()); if(!p){ await sb.auth.signOut({scope:"local"}); toast("الحساب ده اتمسح، سجل دخول تاني") } return p },
  async board(){ return ok(await sb.rpc("leaderboard")) },
  async start(){ if(sb&&navigator.onLine){ await syncQueue(); await flushPS(true); try{ ok(await sb.rpc("start_timer")); return }catch(e){ if(!isNet(e)) throw e } } offStart() },
  async stop(){
    for(let i=0;i<80&&syncing;i++) await sleep(100); // استنى أي مزامنة شغالة (مثلاً أول ما النت يرجع) عشان متحصلش سباق
    if(sb&&navigator.onLine) await Promise.race([syncQueue(),sleep(8000)]);
    if(Q.run){ offStop(); if(sb&&navigator.onLine) syncQueue().then(()=>load()); return } // التايمر ابتدا أوفلاين ولسه السيرفر ما عرفوش: نسجل الجلسة كاملة بدل ما نبعت stop لتايمر مش موجود
    if(sb&&navigator.onLine){ try{ ok(await sb.rpc("stop_timer",{subj:L.cur||null})); return }catch(e){ if(/no running timer/i.test(String(e&&e.message))) return; if(!isNet(e)) throw e } }
    offStop() },
  async adjust(target,minutes,on_day,reason){ ok(await sb.rpc("admin_adjust",{target,minutes,on_day,reason})) },
  async adminStop(target,keep_minutes){ ok(await sb.rpc("admin_stop",{target,keep_minutes})) },
  async adminPrayers(target,from_day,to_day){ return ok(await sb.rpc("admin_get_prayers",{target,from_day,to_day})) },
  async adminSetPrayer(target,p_day,p_prayer,p_on){ ok(await sb.rpc("admin_set_prayer",{target,p_day,p_prayer,p_on})) },
  async prayers(){ return ok(await sb.from("prayers").select("day,prayer").gte("day",lastDays()[6])) },
  async pray(day,prayer,on){
    try{ if(!sb||!navigator.onLine) throw {message:"fetch"}; await syncQueue(); ok(on ? await sb.from("prayers").upsert({user_id:me.id,day,prayer}) : await sb.from("prayers").delete().match({user_id:me.id,day,prayer})) }
    catch(e){ if(!isNet(e)) throw e; Q.ops.push({t:"pray",day,prayer,on}); saveQ(); prayerLog=prayerLog.filter(x=>!(x.day===day&&x.prayer===prayer)); if(on) prayerLog.push({day,prayer}); cacheSave() }
  },
  async stories(){ const l = ok(await sb.from("stories").select("*").order("created_at",{ascending:false})); if(!l.length) return []; const withP = l.filter(s=>s.path), u = withP.length ? ok(await sb.storage.from("stories").createSignedUrls(withP.map(s=>s.path),3600)) : []; let k = 0; return l.map(s=> s.path ? {...s,url:u[k++].signedUrl} : s) },
  async addTextStory(body,bg){ const r = await sb.from("stories").insert({body,bg}); if(r.error && bg>=100 && !isNet(r.error)) ok(await sb.from("stories").insert({body,bg:bg%100})); else ok(r) },
  async addStory(file,caption){ const path = `${me.id}/${Date.now()}.${file.type.split("/")[1]}`; ok(await sb.storage.from("stories").upload(path,file)); ok(await sb.from("stories").insert({path,caption})) },
  async markView(id){ try{ await sb.from("story_views").upsert({story_id:id},{onConflict:"story_id,viewer_id",ignoreDuplicates:true}) }catch{} },
  async chatList(){ let r=await sb.from("messages").select("id,user_id,body,created_at,image_path,edited_at,image_gone").order("created_at",{ascending:false}).limit(80); if(r.error&&!isNet(r.error)) r=await sb.from("messages").select("id,user_id,body,created_at").order("created_at",{ascending:false}).limit(80); return ok(r) },
  async chatUrls(paths){ const l=ok(await sb.storage.from("chat").createSignedUrls(paths,3600)); return l.map(x=>x.signedUrl) },
  async chatCfg(){ const st=ok(await sb.from("chat_settings").select("daily_limit,enabled,unlimited,image_keep_days").eq("id",1).maybeSingle()), rules=ok(await sb.from("chat_user_rules").select("user_id,muted,daily_limit")); return {settings:st||{daily_limit:5,enabled:true,unlimited:false},rules:rules||[]} },
  async chatSet(patch){ ok(await sb.from("chat_settings").update(patch).eq("id",1)) },
  async chatRule(user_id,patch){ const r=chatRules.find(x=>x.user_id===user_id)||{}; ok(await sb.from("chat_user_rules").upsert({user_id,muted:!!r.muted,daily_limit:r.daily_limit??null,...patch})) },
  async chatSend(body){ ok(await sb.from("messages").insert({body})) },
  async chatSendImg(file,body){ const path=`${me.id}/${Date.now()}.jpg`; ok(await sb.storage.from("chat").upload(path,file,{contentType:"image/jpeg"})); const r=await sb.from("messages").insert({body:body||"",image_path:path}); if(r.error){ try{ await sb.storage.from("chat").remove([path]) }catch{} } ok(r) },
  async chatEdit(id,body){ const r=ok(await sb.from("messages").update({body}).eq("id",id).select("id")); if(!r||!r.length) throw {message:"EDIT_DENIED"} },
  async chatPurge(){ const r=await sb.functions.invoke("purge-chat-images",{body:{}}); if(r.error) throw {message:"PURGE_FAIL"}; return r.data||{} },
  async chatDel(id){ const m=chatMsgs.find(x=>x.id===id); ok(await sb.from("messages").delete().eq("id",id)); if(m&&m.image_path){ try{ await sb.storage.from("chat").remove([m.image_path]) }catch{} } },
  async react(id,emoji){ ok(await sb.from("story_views").upsert({story_id:id,emoji},{onConflict:"story_id,viewer_id"})) },
  async storyViews(id){ return ok(await sb.from("story_views").select("viewer_id,emoji,created_at").eq("story_id",id).order("created_at",{ascending:false})) },
  async delStory(s){ ok(await sb.from("stories").delete().eq("id",s.id)); if(s.path) await sb.storage.from("stories").remove([s.path]) },
  async lessonRate(){ const r = ok(await sb.from("app_settings").select("value").eq("key","lesson_rate").maybeSingle()); return r ? Number(r.value) : null },
  async setLessonRate(v){ ok(await sb.rpc("admin_set_lesson_rate",{rate:v})) },
  async siteCfg(){ const r=ok(await sb.from("site_config").select("cfg").eq("id",1).maybeSingle()); return r?r.cfg:null },
  async saveCfg(patch){ const cur=(await liveApi.siteCfg())||{}; const r=ok(await sb.from("site_config").update({cfg:{...cur,...patch}}).eq("id",1).select()); if(!r||!r.length) throw {message:"مقدرناش نحفظ الإعدادات"} },
  async adminRename(t,n){ ok(await sb.rpc("admin_rename",{target:t,new_name:n})) },
  async adminResetAvatar(t){ ok(await sb.rpc("admin_reset_avatar",{target:t})) },
  async adminResetTime(t){ ok(await sb.rpc("admin_reset_time",{target:t})) },
  async adminDeleteUser(t){ ok(await sb.rpc("admin_delete_user",{target:t})) },
  async chatClear(){ const ps=chatMsgs.filter(m=>m.image_path).map(m=>m.image_path); ok(await sb.from("messages").delete().gt("id",0)); if(ps.length){ try{ await sb.storage.from("chat").remove(ps) }catch{} } },
  async adminWipeFiles(uid){ for(const b of ["stories","avatars","chat"]){ try{ const box=sb.storage.from(b), l=(await box.list(uid,{limit:1000})).data||[]; if(l.length) await box.remove(l.map(o=>uid+"/"+o.name)) }catch{} } },
  async adminLog(){ return ok(await sb.from("admin_log").select("at,admin_id,action,target,detail").order("at",{ascending:false}).limit(25)) },
  async cheers(){ return ok(await sb.rpc("cheer_summary")) },
  async streaks(){ return ok(await sb.rpc("user_streaks")) },
  async myStats(){ return ok(await sb.rpc("my_stats")) },
  async prefs(){ return ok(await sb.from("prefs").select("daily_goal,subject").maybeSingle()) },
  async savePrefs(){ try{ if(!sb||!navigator.onLine) throw {message:"fetch"}; ok(await sb.from("prefs").upsert({user_id:me.id,daily_goal:L.goal,subject:L.cur||null,updated_at:new Date().toISOString()})) }catch(e){ if(!isNet(e)) throw e; Q.prefs=true; saveQ() } },
  async setName(new_name){ ok(await sb.rpc("set_name",{new_name})) },
  async cheer(to_id){ ok(await sb.from("cheers").insert({to_id})) },
  async setAvatar(blob){
    const box = sb.storage.from("avatars"), path = `${me.id}/${Date.now()}.jpg`;
    const old = ok(await box.list(me.id));
    ok(await box.upload(path,blob,{contentType:"image/jpeg"}));
    ok(await sb.rpc("set_avatar",{url:box.getPublicUrl(path).data.publicUrl}));
    if(old.length) await box.remove(old.map(o=>`${me.id}/${o.name}`));
  }
};
const api = DEMO ? demoApi : liveApi;

// ---------- طابور الأوفلاين: كل حاجة بتتسجل محلياً وتتزامن أول ما النت يرجع ----------
let Q = {uid:null,run:null,q:[],ops:[],prefs:false}; try{ Object.assign(Q,JSON.parse(localStorage.wmq)) }catch{}
const pend = () => Q.q.length + Q.ops.length + (Q.run?1:0) + (Q.prefs?1:0);
const saveQ = () => { if(me) Q.uid = me.id; try{ localStorage.wmq = JSON.stringify(Q) }catch{} badge() };
const isNet = e => !navigator.onLine || /fetch|network|load failed|timeout|abort|offline/i.test(String(e&&(e.message||e)));
function badge(){
  let b = document.getElementById("offb");
  if(!b){ b = document.createElement("div"); b.id = "offb"; b.style.cssText = "position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99;padding:5px 14px;border-radius:99px;font:600 .8rem Cairo,system-ui,sans-serif;background:#3a2a00;color:#ffd77a;border:1px solid #c9962e;display:none;pointer-events:none"; document.body.appendChild(b) }
  const off = !navigator.onLine, n = pend();
  b.textContent = off ? "📴 أوفلاين"+(n?` · ${n} في انتظار المزامنة`:"") : `⏳ بيتزامن ${n}...`;
  b.style.display = (off || n) ? "block" : "none";
}
function localMe(fn){ const u = board.find(x=>x.id===me.id); if(u){ fn(u); cacheSave() } }
function offStart(){
  const u = mine(), ms = u.running_since ? new Date(u.running_since).getTime() : Date.now()+skew;
  Q.run = {start:ms}; saveQ(); localMe(x=>{ x.running_since = new Date(ms).toISOString() });
  toast("شغال أوفلاين ✓ الوقت هيتسجل أول ما النت يرجع");
}
function offStop(){
  const u = mine(), startIso = Q.run ? new Date(Q.run.start).toISOString() : (window.__rs||u.running_since); if(!startIso) return;
  const end = new Date(Date.now()+skew), secs = Math.max(0,Math.floor((end-new Date(startIso))/1000));
  const [h,m,sc] = end.toLocaleTimeString("en-GB",{timeZone:TZ,hour12:false}).split(":").map(Number), sod = h*3600+m*60+sc;
  Q.q.push({start:startIso,end:end.toISOString(),subj:L.cur||"",srv:!Q.run}); Q.run = null; saveQ();
  localMe(x=>{ x.running_since=null; if(window.__opt) return; x.total=Number(x.total)+secs; x.week=Number(x.week)+secs; x.today=Number(x.today)+Math.min(secs,sod) });
  toast("اتحفظ أوفلاين ✓ هيتزامن لما النت يرجع");
}
// إيقاف معلّق: وقت الضغط على «إيقاف/إنهاء» بيتسجل على الجهاز فوراً، وأول ما الموقع يفتح (أو قبل أي بداية جديدة)
// بنقفل تايمر السيرفر على الوقت ده بالظبط. ده بيمنع إن التايمر يفضل يعد لو الموقع اتقفل قبل ما الطلب يوصل.
let PS = null; try{ PS = JSON.parse(localStorage.wmps||"null") }catch{}
const setPS = v => { PS = v; try{ v ? localStorage.wmps = JSON.stringify(v) : localStorage.removeItem("wmps") }catch{} };
async function flushPS(force){
  if(!PS||DEMO||!sb||!me||!navigator.onLine) return false;
  if(PS.uid!==me.id||Date.now()-new Date(PS.end)>864e5){ setPS(null); return false }
  if(!force){ const rs = mine().running_since; if(!rs||new Date(rs)>new Date(PS.end)){ setPS(null); return false } }
  try{ const r = await sb.rpc("stop_timer_at",{end_ts:PS.end,subj:PS.subj||null}); if(r.error){ if(!isNet(r.error)) setPS(null); return false } setPS(null); return true }catch(e){ return false }
}
// نية العضو (ابدأ / إيقاف): السيرفر بيرد على الترتيب من كاش عمره لحد ١٠ ثواني، فلو سألناه بعد الضغط على طول بيرجّع الحالة القديمة
// وبتكتب فوق اللي عملناه (التايمر يفضل يعد بعد الإيقاف، أو مايعدّش بعد البداية). فبنثبّت الحالة اللي العضو عملها لحد ما السيرفر يوافقها (أو ٣٠ ثانية).
let TI = null;
const setTI = (want,start) => { TI = want ? {want,start:start||null,at:Date.now(),uid:me&&me.id} : null };
function applyIntent(){
  if(!TI||!me) return;
  if(TI.uid!==me.id||Date.now()-TI.at>30000){ TI = null; return }
  const u = board.find(x=>x.id===me.id); if(!u) return;
  if(TI.want==="stop"){ if(u.running_since) u.running_since = null; else TI = null }
  else if(!u.running_since) u.running_since = TI.start || new Date(Date.now()+skew).toISOString(); else TI = null;
}
let syncing = false;
async function syncQueue(){
  if(DEMO||!sb||!me||syncing||!navigator.onLine||!pend()) return;
  if(Q.uid && Q.uid!==me.id){ Q = {uid:me.id,run:null,q:[],ops:[],prefs:false}; saveQ(); return }
  syncing = true; let changed = false;
  try{
    while(Q.q.length){ const it = Q.q[0];
      const r = it.lesson ? await sb.rpc("log_lesson_session",{started:it.start,ended:it.end,subj:it.subj||null}) : it.srv ? await sb.rpc("stop_timer_at",{end_ts:it.end,subj:it.subj||null}) : await sb.rpc("log_offline_session",{started:it.start,ended:it.end,subj:it.subj||null});
      if(r.error && isNet(r.error)) throw r.error;
      if(r.error) toast("السيرفر رفض تسجيل جلسة: "+(r.error.message||""));
      else if(r.data==="overlap") toast("جلسة اتعارضت مع وقت متسجل قبل كده فاتتجاهلت");
      else if(r.data==="invalid") toast("جلسة قصيرة أو قديمة أوي فاتتجاهلت");
      Q.q.shift(); saveQ(); changed = true }
    if(Q.run && !Q.run.local){ const r = await sb.rpc("start_timer_at",{at_ts:new Date(Q.run.start).toISOString()}); if(r.error && isNet(r.error)) throw r.error; if(r.error){ Q.run.local = true; saveQ() } else { Q.run = null; saveQ(); changed = true } }
    while(Q.ops.length){ const o = Q.ops[0]; let r;
      if(o.t==="pray") r = o.on ? await sb.from("prayers").upsert({user_id:me.id,day:o.day,prayer:o.prayer}) : await sb.from("prayers").delete().match({user_id:me.id,day:o.day,prayer:o.prayer});
      else if(o.t==="cheer") r = await sb.from("cheers").insert(Array.from({length:o.n||1},()=>({to_id:o.to})));
      if(r && r.error && isNet(r.error)) throw r.error;
      Q.ops.shift(); saveQ(); changed = true }
    if(Q.prefs){ const r = await sb.from("prefs").upsert({user_id:me.id,daily_goal:L.goal,subject:L.cur||null,updated_at:new Date().toISOString()}); if(r.error && isNet(r.error)) throw r.error; Q.prefs = false; saveQ(); changed = true }
  }catch(e){}
  syncing = false; badge();
  if(changed && !pend()) toast("اتزامن كل اللي سجلته أوفلاين ✅");
}

const mine = () => board.find(u=>u.id===me.id) || {today:0,week:0,total:0};
const extra = u => u.running_since ? (Date.now()-loadedAt)/1000 : 0;
let skew = 0;
// إيقاف مؤقت: الوقت اللي اتذاكر قبل الإيقاف بيتحفظ عادي، والجلسة بتكمل من نفس الرقم لما ترجع
let PZ = null; try{ PZ = JSON.parse(localStorage.wmpz) }catch{}
const pz = () => (PZ && me && PZ.uid===me.id && Date.now()-PZ.t<216e5) ? PZ.acc : 0;
const setPZ = acc => { PZ = acc>0 ? {acc,t:Date.now(),uid:me&&me.id} : null; try{ PZ ? localStorage.wmpz = JSON.stringify(PZ) : localStorage.removeItem("wmpz") }catch{} };
// استراحة: بتوقف المؤقت وتعد تنازلي، وتنبّهك لما تخلص
let BR=null; try{ BR=JSON.parse(localStorage.wmbr||"null") }catch{}
const saveBR=()=>{ try{ BR?localStorage.wmbr=JSON.stringify(BR):localStorage.removeItem("wmbr") }catch{} };
const setBR=m=>{ BR=m>0?{until:Date.now()+m*60000,uid:me&&me.id}:null; saveBR() };
const brOn=()=>!!(BR&&me&&BR.uid===me.id);
const gOpen=()=>feat("games")&&brOn()&&brLeft()>0;
const brLeft=()=>brOn()?Math.max(0,Math.ceil((BR.until-Date.now())/1000)):0;
const brkHTML=()=> brOn()
  ? (brLeft()>0 ? `<div class="brk"><b>☕ استراحة · باقي <span id="brc">${clock(brLeft())}</span></b><small>المؤقت واقف. استمتع بوقتك وارجع كمّل.</small><button data-brk="0">إلغاء الاستراحة</button><button data-page="games">🎮 العب في الاستراحة</button></div>` : `<div class="brk"><b>☕ خلصت الاستراحة 💪</b><small>دوس كمّل وارجع للمذاكرة.</small><button data-brk="0">تمام</button></div>`)
  : `<div class="brk"><small>☕ محتاج تفصل شوية؟ خد استراحة وهوقف المؤقت لحد ما ترجع:</small><div class="chips">${[5,10,15,30].map(m=>`<button data-brk="${m}">${m} دقيقة</button>`).join("")}</div></div>`;
const elapsed = () => { const s = mine().running_since; return s ? Math.max(0,(Date.now()+skew-new Date(s))/1000) : 0 };
