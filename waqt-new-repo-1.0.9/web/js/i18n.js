// i18n — عربي/إنجليزي. الافتراضي: عربي لو لغة الجهاز عربي، وإلا إنجليزي. العضو يقدر يبدّل من زرار اللغة فوق.
// الترجمة بتتم وقت العرض: النصوص وplaceholder/title من القاموس في lang-en.js (النص العربي هو المفتاح)، فأي نص مش في القاموس بيفضل عربي ومفيش حاجة بتتكسر.
var LANG=(function(){try{var s=localStorage.wmlang;if(s==="ar"||s==="en")return s;return /^ar/i.test(navigator.language||"")?"ar":"en"}catch(e){return "ar"}})();
var LOC=LANG==="ar"?"ar-EG":"en-US";
var t9n=function(s){return s};
(function(){
  var doc=typeof document!=="undefined"?document:null; if(!doc) return;
  try{ doc.documentElement.lang=LANG; doc.documentElement.dir=LANG==="ar"?"rtl":"ltr" }catch(e){}
  var wire=function(){ var b=doc.getElementById("lang"); if(!b) return; b.textContent=LANG==="en"?"ع":"EN"; b.title="Language / اللغة"; b.onclick=function(){ try{ localStorage.wmlang=LANG==="en"?"ar":"en" }catch(e){} location.reload() } };
  var ready=function(f){ doc.readyState==="loading"?doc.addEventListener("DOMContentLoaded",f):f() };
  if(LANG!=="en"){ ready(wire); return }
  var LT="\u0621-\u064A\u064B-\u065F\u0640\u0671-\u06D3", AR=/[\u0600-\u06FF]/;
  var norm=function(s){ return s.replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d)}).replace(/،/g,",").replace(/؟/g,"?").replace(/؛/g,";") };
  var RX=[[/أهلاً بيك يا /g,"Welcome, "],[/(\d+)\s*من\s*(\d+)/g,"$1 of $2"],[/من (\d+) دقايق/g,"$1 min ago"],[/من (\d+) ساعات/g,"$1 h ago"],
    [new RegExp("(\\d)\\s*س(?![" +LT+ "])","g"),"$1h"],[new RegExp("(\\d)\\s*د(?![" +LT+ "])","g"),"$1m"],[new RegExp("(\\d)\\s*ث(?![" +LT+ "])","g"),"$1s"]];
  var RE=null,D=null,cache={},n=0;
  var build=function(){ D={}; var src=window.EN_DICT||{},ks=[]; for(var k in src){ var nk=norm(k); D[nk]=src[k]; ks.push(nk) }
    ks.sort(function(a,b){return b.length-a.length});
    RE=new RegExp("(^|[^" +LT+ "])("+ks.map(function(k){return k.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&")}).join("|")+")(?![" +LT+ "])","g") };
  t9n=function(s){
    if(typeof s!=="string"||!AR.test(s)) return s;
    var c=cache[s]; if(c!==undefined) return c;
    if(!RE) build();
    var t=norm(s); for(var i=0;i<RX.length;i++) t=t.replace(RX[i][0],RX[i][1]);
    t=t.replace(RE,function(m,p,k){return p+D[k]});
    if(++n>4000){ cache={}; n=0 } cache[s]=t; return t };
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1}, ATTR=["placeholder","title","aria-label","alt"];
  var fixText=function(x){ var v=x.nodeValue; if(!v||!AR.test(v)) return; var p=x.parentNode; if(p&&(SKIP[p.nodeName]||(p.closest&&p.closest(".cap,[translate=no]")))) return; var r=t9n(v); if(r!==v) x.nodeValue=r };
  var fixAttrs=function(e){ for(var i=0;i<ATTR.length;i++){ var v=e.getAttribute(ATTR[i]); if(v&&AR.test(v)){ var r=t9n(v); if(r!==v) e.setAttribute(ATTR[i],r) } } };
  var walk=function(x){ if(x.nodeType===3){ fixText(x); return } if(x.nodeType!==1||SKIP[x.nodeName]) return; fixAttrs(x); for(var c=x.firstChild;c;c=c.nextSibling) walk(c) };
  ["alert","confirm","prompt"].forEach(function(k){ var o=window[k]; if(o) window[k]=function(m,d){ return k==="prompt"?o.call(window,t9n(m),d):o.call(window,t9n(m)) } });
  ready(function(){
    wire(); doc.title=t9n(doc.title);
    [].forEach.call(doc.querySelectorAll('meta[name=description],meta[property="og:title"],meta[property="og:description"]'),function(m){ m.content=t9n(m.content) });
    walk(doc.body);
    if(typeof MutationObserver==="undefined") return;
    new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var m=ms[i];
      if(m.type==="childList"){ for(var j=0;j<m.addedNodes.length;j++) walk(m.addedNodes[j]) }
      else if(m.type==="characterData") fixText(m.target); else if(m.type==="attributes") fixAttrs(m.target) } })
      .observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  });
})();
