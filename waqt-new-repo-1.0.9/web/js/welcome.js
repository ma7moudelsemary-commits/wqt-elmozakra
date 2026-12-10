// شاشة ترحيب قصيرة للعضو الجديد (٣ خطوات) + زرار «كيف يشتغل؟» في حسابي
(()=>{try{
const S=[
 ["⏱","ابدأ التايمر وذاكر","دوس «ابدأ» لما تفتح الكتاب، ودوس «وقّف» لما تخلص. وقتك بيتسجل على حسابك."],
 ["🏆","نافس صحابك","وقتك بيدخل في الترتيب. شجّع زمايلك بـ «عاش 👏» واكسب ألقاب ومكافآت كل ما تذاكر أكتر."],
 ["💬","ومعاك الباقي","شات مع صحابك، ومواقيت الصلاة والأذكار، وتقرير بإنجازك. كله من الشريط اللي تحت."]
];
const key=()=>"wmWelcome:"+(me&&me.id);
const seen=()=>{ try{ return !!localStorage[key()] }catch{ return true } };
const mark=()=>{ try{ localStorage[key()]="1" }catch{} };
let i=0,shown=false,back=null;
function paint(){
  const [ic,t,d]=S[i],last=i===S.length-1,box=document.getElementById("welcome"); if(!box) return;
  box.querySelector(".wl-ic").textContent=ic;
  box.querySelector("h2").textContent=t;
  box.querySelector("p").textContent=d;
  box.querySelector(".wl-dots").innerHTML=S.map((_,k)=>`<i class="${k===i?"on":""}"></i>`).join("");
  box.querySelector('[data-wl="skip"]').style.visibility=last?"hidden":"visible";
  const nx=box.querySelector('[data-wl="next"]'); nx.textContent=last?"ابدأ أول جلسة":"التالي"; nx.focus();
}
function open(){
  if(document.getElementById("welcome")) return;
  i=0; back=document.activeElement;
  const box=document.createElement("div");
  box.id="welcome"; box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); box.setAttribute("aria-labelledby","wl-t");
  box.innerHTML='<div class="wl-card"><div class="wl-ic" aria-hidden="true"></div><h2 id="wl-t"></h2><p></p><div class="wl-dots" aria-hidden="true"></div><div class="wl-act"><button type="button" data-wl="skip">تخطّي</button><button type="button" class="gold" data-wl="next"></button></div></div>';
  document.body.appendChild(box); paint();
}
function close(go){
  const box=document.getElementById("welcome"); if(box) box.remove();
  mark();
  if(go&&me){ page="timer"; try{ render() }catch{} window.scrollTo(0,0) }
  else if(back&&back.focus) try{ back.focus() }catch{}
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-wl]"), a=e.target.closest('[data-act="welcome"]'), lg=e.target.closest('[data-act="legal"]');
  if(a){ open(); return }
  if(lg){ window.open("privacy","_blank","noopener"); return }
  if(!b) return;
  if(b.dataset.wl==="skip") close(false);
  else if(i<S.length-1){ i++; paint() }
  else close(true);
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&document.getElementById("welcome")) close(false) });
window.openWelcome=open;
// أول مرة بس، ولعضو جديد (لسه معندوش وقت مسجّل)
const R=render;
render=function(){
  const r=R.apply(this,arguments);
  try{
    if(me&&!DEMO&&!shown&&page==="timer"&&!seen()){
      shown=true;
      if(((mine()||{}).total||0)>0) mark(); else setTimeout(()=>{ if(me&&!seen()) open() },600);
    }
  }catch{}
  return r;
};
}catch(e){ console.warn(e) }})();
