// ===== حط بيانات مشروعك هنا (لو فاضية الموقع بيشتغل في وضع التجربة) =====
const SUPABASE_URL = "https://oxpicwvlxniaxipqekbt.supabase.co";
const SUPABASE_KEY = "sb_publishable_3wJtCVt-VnUAahPm6UFy6w_3zKM6o11";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94cGljd3ZseG5pYXhpcHFla2J0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDY5NDUsImV4cCI6MjExMTk4Mjk0NX0.MJqUXd9wLNh8CxcFL54GKDMs4VmF-s-C8lMlBrT4jXc";
// =====================================================================
const DEMO = !SUPABASE_URL;
let sb = null;
const isNative = () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const sbReady = DEMO ? Promise.resolve() : new Promise(r=>{ const e=document.createElement("script"); e.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2"; e.onload=()=>{ sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY); r() }; e.onerror=()=>r(); document.head.appendChild(e) });
const PR = {Fajr:"الفجر",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"};
let memberTotal = 0;
const PQ = {Subh:"الصبح (قضاء الفجر)"};
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// منطقة العضو الزمنية: بنقراها من الجهاز (وبتتبعت للسيرفر في global.js). اليوم والترتيب والسلسلة كلها بتتحسب بيها
let TZ = (()=>{ try{ const z=Intl.DateTimeFormat().resolvedOptions().timeZone; if(z){ new Intl.DateTimeFormat("en",{timeZone:z}); return z } }catch{} return "Africa/Cairo" })();
const cairo = (d = new Date()) => d.toLocaleDateString("en-CA", {timeZone:TZ});
const hm = s => s>0&&s<60 ? `${Math.floor(s)}ث` : `${Math.floor(s/3600)}س ${Math.floor(s%3600/60)}د`;
const clock = s => [s/3600, s%3600/60, s%60].map(n => String(Math.floor(n)).padStart(2,"0")).join(":");
const toast = m => { const t=$("#toast"); t.textContent=m; t.style.display="block"; setTimeout(()=>t.style.display="none",3500); };
const av = u => u.avatar && /^https:/.test(u.avatar) ? `<img class="av" src="${esc(u.avatar)}" alt="" referrerpolicy="no-referrer">` : `<div class="av">${esc((u.name||"؟")[0])}</div>`;
const ok = r => { if (r.error) throw r.error; return r.data; };
const lastDays = () => [...Array(7)].map((_,i) => cairo(new Date(Date.now() - i*864e5)));

var GN = {of:()=>"",v:(id,m)=>m,fem:s=>s,on:false}; // بيتملي في gender.js
let me = null, board = [], page = "timer", period = "today", loadedAt = Date.now(), times = null, stories = [];
const SITE_DEF = {announce:{id:0,on:false,text:""}, reward_step:10, challenge_hours:20, title_min_minutes:1, titles:null};
let SITE = {...SITE_DEF}; try{ const c=JSON.parse(localStorage.wmsite||"null"); if(c) SITE={...SITE_DEF,...c} }catch{}
const feat = k => !(SITE.features && SITE.features[k]===false);
const rstep = () => { const v=Number(SITE.reward_step); return v>=1&&v<=100?v:10 };

// ---------- وضع التجربة (بيانات على الجهاز ده بس) ----------
const read = () => { try { return JSON.parse(localStorage.wm) } catch { return null } };
let D = read() || {start:null, log:[], prayers:[], stories:[]};
const save = () => { try { localStorage.wm = JSON.stringify(D) } catch {} };
const demoApi = {
  async user(){ return {id:"me", name:"أنت", is_admin:true} },
  async board(){
    const t = cairo(), now = new Date(t), w = new Date(now - ((now.getUTCDay()+1)%7)*864e5).toISOString().slice(0,10);
    const all = [...D.log, ...(D.start ? [{day:cairo(new Date(D.start)), s:(Date.now()-D.start)/1000}] : [])];
    const sum = f => Math.max(0, Math.floor(all.filter(f).reduce((a,x)=>a+x.s,0)));
    return [
      {id:"me",name:"أنت",today:sum(x=>x.day===t),week:sum(x=>x.day>=w),total:sum(()=>true),running_since:D.start},
      {id:"a",name:"طالب تجريبي ١",today:5400,week:30000,total:95000},
      {id:"b",name:"طالب تجريبي ٢",today:2700,week:41000,total:260000}];
  },
  async start(){ D.start ||= Date.now(); save() },
  async stop(){ if(D.start){ D.log.push({day:cairo(new Date(D.start)), s:(Date.now()-D.start)/1000}); D.start=null; save() } },
  async adjust(id,m,day){ if(id!=="me") throw {message:"في التجربة عدّل وقتك أنت بس"}; D.log.push({day,s:m*60}); save() },
  async adminStop(id,m){ if(id!=="me"||!D.start) throw {message:"مفيش تايمر شغال"}; D.log.push({day:cairo(new Date(D.start)), s:Math.min(m*60,(Date.now()-D.start)/1000)}); D.start=null; save() },
  async prayers(){ return D.prayers },
  async pray(day,p,on){ D.prayers = D.prayers.filter(x=>!(x.day===day&&x.prayer===p)); if(on) D.prayers.push({day,prayer:p}); save() },
  async stories(){ return D.stories.filter(s=>Date.now()-s.t<864e5) },
  async addStory(file,caption){ const url = await new Promise(r=>{const f=new FileReader(); f.onload=()=>r(f.result); f.readAsDataURL(file)}); D.stories.unshift({id:Date.now(),t:Date.now(),user_id:"me",url,caption}); save() },
  async delStory(s){ D.stories = D.stories.filter(x=>x.id!==s.id); save() },
  async addTextStory(body,bg){ D.stories.unshift({id:Date.now(),t:Date.now(),user_id:"me",body,bg}); save() },
  async cheers(){ return D.cheers||[] }, async streaks(){ return [] }, async myStats(){ return null }, async prefs(){ return null }, async savePrefs(){},
  async chatList(){ return [] }, async chatCfg(){ return {settings:{daily_limit:5,enabled:true,unlimited:false},rules:[]} }, async chatSet(){}, async chatRule(){}, async chatSend(){}, async chatSendImg(){}, async chatEdit(){}, async chatPurge(){ return {purged:0} }, async chatDel(){}, async markView(){}, async react(){}, async storyViews(){ return [] },
  async cheer(){}, async setAvatar(){}, async setName(){}, async lessonRate(){ return null }, async setLessonRate(){},
  async siteCfg(){ return null }, async saveCfg(){}, async adminRename(){}, async adminPrayers(){ return [] }, async searchUsers(){ return [] }, async adminSetPrayer(){}, async adminResetAvatar(){}, async adminResetTime(){}, async adminDeleteUser(){}, async chatClear(){}, async adminLog(){ return [] }, async adminWipeFiles(){},
};
const typText = (names,gs) => !names.length ? "" : names.length===1 ? names[0]+(gs&&gs[0]==="f"?" بتكتب…":" بيكتب…") : names.length===2 ? names[0]+" و"+names[1]+" بيكتبوا…" : names.length+" بيكتبوا…";
const firstUnread = (msgs, readId, meId) => msgs.find(m => m.id>readId && m.user_id!==meId) || null;
