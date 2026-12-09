
function rnd(){try{var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}catch(e){return Math.random()}}
function timed(url,ms){var c=window.AbortController?new AbortController():null,t=setTimeout(function(){c&&c.abort()},ms);
  return fetch(url,c?{signal:c.signal}:{}).then(function(r){clearTimeout(t);return r.ok?r.json():null}).catch(function(){clearTimeout(t);return null})}

/* questions already answered on this device are pushed to the back of the deck */
var SEEN=(function(){try{return JSON.parse(localStorage.getItem("fc_seen")||"[]")}catch(e){return[]}})();
function markSeen(s){SEEN.push(s);if(SEEN.length>1500)SEEN.shift();try{localStorage.setItem("fc_seen",JSON.stringify(SEEN))}catch(e){}}
function fresh(a){a=shuf(a);var m={};SEEN.forEach(function(x){m[x]=1});return a.filter(function(x){return!m[x.s]}).concat(a.filter(function(x){return m[x.s]}))}
/* live true/false questions from Open Trivia DB (free, no key, 1 request per 5s). Falls back to built-in cards. */
var CAT={bio:[17,27],ict:[18,30],com:[9],sci:[17,19],cs:[18,19],bus:[9],gk:[9,22,23,27],gz:[12,14,15,11],hl:[17,9],pk:[]};
var EMO={9:"🌍",11:"🎬",12:"🎵",14:"📺",15:"🎮",17:"🔬",18:"💻",19:"➗",22:"🗺️",23:"📜",27:"🐾",30:"📟"};
var ONLINE=[],ONSEEN={};
function dec(s){try{return decodeURIComponent(s)}catch(e){return s}}
function subjCats(){
  var keys=sel.subj==="sch"?["bio","ict","com","sci","cs","bus"]:sel.subj==="mix"?Object.keys(CAT):[sel.subj],c=[];
  keys.forEach(function(k){(CAT[k]||[]).forEach(function(x){if(c.indexOf(x)<0)c.push(x)})});return c;
}
function onlinePool(){var c=subjCats();return ONLINE.filter(function(x){return c.indexOf(x.cat)>-1})}
function fetchCards(cat){
  return timed("https://opentdb.com/api.php?amount=50&type=boolean&encode=url3986&category="+cat,6000).then(function(d){
    if(!d||d.response_code!==0||!d.results)return;
    d.results.forEach(function(q){
      var s=dec(q.question).replace(/^true or false:?\s*/i,"").trim(),a=dec(q.correct_answer)==="True";
      if(s.length<12||s.length>170||ONSEEN[s])return;ONSEEN[s]=1;
      ONLINE.push({t:a?1:0,s:s,w:"The answer is "+(a?"True":"False")+". (Open Trivia DB)",k:(EMO[cat]||"🌍")+" "+dec(q.category).replace(/^.*?: /,""),cat:cat});
    });
  });
}
function pickCat(){var c=subjCats();return c.length?c[Math.floor(rnd()*c.length)]:0}
function topup(){
  var c=pickCat();if(!c||!G)return;var before=ONLINE.length;
  fetchCards(c).then(function(){var cs=subjCats();ONLINE.slice(before).filter(function(x){return cs.indexOf(x.cat)>-1}).forEach(function(x){
    G.deck.splice(G.di+1+Math.floor(rnd()*Math.max(1,G.deck.length-G.di)),0,x)})});
}
var $=function(i){return document.getElementById(i)};
var esc=function(s){return s.replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var sel={mode:"cpu",subj:"mix",lvl:"medium"},G,R,tm;
var OPT={mode:[["cpu","🤖 Vs CPU (solo or team)"],["tvt","👯 Team vs team"]],subj:[["mix","🎲 Everything"],["sch","🎓 School subjects"],["bio","🧬 Biology"],["ict","💻 ICT"],["com","📈 Commerce"],["sci","⚗️ Science"],["cs","🖥️ Computer Science"],["bus","🏢 Business Studies"],["gk","🌍 General Knowledge"],["gz","📱 Gen Z & Social"],["pk","🇵🇰 Pakistan"],["hl","💪 Health & Life"]],lvl:[["easy","Easy"],["medium","Medium"],["hard","Hard"]]};
function seg(k){var b=$("s-"+k);b.innerHTML="";OPT[k].forEach(function(o){var d=document.createElement("button");d.textContent=o[1];d.className=sel[k]===o[0]?"on":"";d.onclick=function(){sel[k]=o[0];setup()};b.appendChild(d)})}
function setup(){seg("mode");seg("subj");seg("lvl");var c=sel.mode==="cpu";$("lvlw").hidden=!c;$("n2w").hidden=c;$("l1").textContent=c?"Your team name":"Team A name"}
function show(id){["setup","pass","play","res"].forEach(function(x){$(x).hidden=x!==id});window.scrollTo(0,0)}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function mk(k){return B[k].l.map(function(s){var p=s.split("|");return{t:+p[0],s:p[1],w:p[2],k:B[k].e+" "+B[k].n}})}
function pool(){var S=["bio","ict","com","sci","cs","bus"],F=["gk","gz","pk","hl"];if(sel.subj==="sch")return [].concat.apply([],S.map(function(k){return mk(k)}));if(sel.subj==="mix")return [].concat.apply([],S.concat(F).map(function(k){return mk(k)}));return mk(sel.subj)}
function start(){
  var go=$("go"),c=pickCat();go.disabled=true;go.textContent="Shuffling fresh cards…";
  (c?fetchCards(c):Promise.resolve()).then(function(){
    go.disabled=false;go.textContent="Let’s swipe";
    var cpu=sel.mode==="cpu";
    G={cpu:cpu,lvl:sel.lvl,subj:sel.subj,deck:fresh(pool().concat(onlinePool())),di:0,cur:0,rs:[],cp:null,names:[$("n1").value.trim()||(cpu?"Team You":"Team A"),cpu?"🤖 CPU ("+sel.lvl+")":($("n2").value.trim()||"Team B")]};
    if(cpu)round();else pass();
    setTimeout(topup,5500);
  });
}
function pass(){show("pass");$("pt").textContent=G.names[G.cur]+", you’re up!"}
function round(){
  R={t:60,s:0,st:0,best:0,ok:0,n:0,busy:false,end:false,last:Date.now(),miss:[]};
  show("play");$("who").textContent=G.names[G.cur];hud();card();
  clearInterval(tm);tm=setInterval(tick,100);
}
function tick(){var n=Date.now();R.t-=(n-R.last)/1000;R.last=n;if(R.t<=0){R.t=0;hud();endRound()}else hud()}
function mult(){return 1+Math.min(4,Math.floor(R.st/3))}
function hud(){$("sc").textContent=R.s;$("mu").textContent="x"+mult();$("tm").textContent=Math.ceil(R.t);var b=$("tb");b.style.width=(R.t/60*100)+"%";b.style.background=R.t>15?"var(--fact)":"var(--cap)"}
function card(){
  if(G.di>=G.deck.length){G.deck=shuf(G.deck);G.di=0}
  var c=G.deck[G.di],e=$("cd");R.c=c;
  $("ct").textContent=c.k;$("cs").textContent=c.s;
  e.style.transition="none";e.style.transform="";e.style.opacity=1;e.querySelectorAll(".ov").forEach(function(o){o.style.opacity=0});
  R.busy=false;
}
function ans(ch){
  if(!R||R.busy||R.end)return;R.busy=true;
  var c=R.c,ok=ch===c.t,fb=$("fb");R.n++;G.di++;markSeen(c.s);
  if(ok){R.s+=10*mult();R.st++;R.ok++;if(R.st>R.best)R.best=R.st;fb.className="fb ok";fb.innerHTML="✅ <b>"+(c.t?"Fact":"Cap")+"!</b> "+c.w}
  else{R.st=0;R.t-=3;R.miss.push(c);fb.className="fb no";fb.innerHTML="❌ <b>That was "+(c.t?"a fact":"cap")+".</b> "+c.w;var p=$("pen");p.style.transition="none";p.style.opacity=1;setTimeout(function(){p.style.transition="opacity .6s";p.style.opacity=0},50)}
  hud();
  var e=$("cd"),d=ch?1:-1;e.style.transition="transform .18s,opacity .18s";e.style.transform="translateX("+d*480+"px) rotate("+d*22+"deg)";e.style.opacity=0;
  setTimeout(function(){if(!R.end)card()},190);
}
function endRound(){
  if(R.end)return;R.end=true;clearInterval(tm);
  G.rs[G.cur]={s:R.s,ok:R.ok,n:R.n,best:R.best,miss:R.miss};
  setTimeout(function(){
    if(G.cpu){G.cp=sim();result()}else if(G.cur===0){G.cur=1;pass()}else result();
  },500);
}
function sim(){
  var L={easy:[5,.65],medium:[3.5,.8],hard:[2.5,.9]}[G.lvl],t=0,s=0,st=0,ok=0;
  while(true){t+=L[0]*(.7+rnd()*.6);if(t>=60)break;if(rnd()<L[1]){s+=10*(1+Math.min(4,Math.floor(st/3)));st++;ok++}else{st=0;t+=3}}
  return{s:s,ok:ok};
}
function result(){
  show("res");var a=G.rs[0],b=G.cpu?G.cp:G.rs[1],w=a.s>b.s?0:b.s>a.s?1:-1;
  $("rh").textContent=w<0?"It’s a tie!":G.cpu?(w===0?"You beat the CPU! 🏆":"CPU wins this one 🤖"):G.names[w]+" wins! 🏆";
  $("rx").textContent=G.cpu?"You got "+a.ok+" right out of "+a.n+" · best streak "+a.best:"";
  $("rs").innerHTML=[a,b].map(function(x,i){return '<div class="side"><p class="mute">'+esc(G.names[i])+"</p><b"+(w===i?' class="win"':"")+">"+x.s+"</b><p>"+x.ok+" correct"+(x.best!==undefined?" · streak "+x.best:"")+"</p></div>"}).join("");
  var bt="";
  if(G.cpu){try{var k="fcbest_"+G.subj,old=+localStorage.getItem(k)||0;if(a.s>old){localStorage.setItem(k,a.s);bt=old?"🔥 New personal best!":"First score saved. Beat it next time!"}else bt="Personal best: "+old}catch(e){}}
  $("rb").textContent=bt;
  var m=[].concat(a.miss,G.cpu?[]:b.miss).slice(0,6);
  $("rv").hidden=!m.length;
  $("rl").innerHTML=m.map(function(c){return "<li><b>"+(c.t?"Fact":"Cap")+":</b> "+esc(c.s)+" <span class=\"mute\">"+esc(c.w)+"</span></li>"}).join("");
}
function pr(x){return x}
/* swipe handling */
(function(){
  var e=$("cd"),sx=0,dx=0,dr=false;
  e.addEventListener("pointerdown",function(ev){if(!R||R.busy)return;dr=true;sx=ev.clientX;dx=0;e.style.transition="none";try{e.setPointerCapture(ev.pointerId)}catch(x){}});
  e.addEventListener("pointermove",function(ev){if(!dr)return;dx=ev.clientX-sx;e.style.transform="translateX("+dx+"px) rotate("+dx/18+"deg)";var o=Math.min(1,Math.abs(dx)/90);e.querySelector(".ov.r").style.opacity=dx>0?o:0;e.querySelector(".ov.l").style.opacity=dx<0?o:0});
  function up(){if(!dr)return;dr=false;if(Math.abs(dx)>90)ans(dx>0?1:0);else{e.style.transition="transform .2s";e.style.transform="";e.querySelectorAll(".ov").forEach(function(o){o.style.opacity=0})}}
  e.addEventListener("pointerup",up);e.addEventListener("pointercancel",up);
})();
document.addEventListener("keydown",function(e){if($("play").hidden)return;if(e.key==="ArrowRight")ans(1);else if(e.key==="ArrowLeft")ans(0)});
$("bf").onclick=function(){ans(1)};$("bc").onclick=function(){ans(0)};
$("go").onclick=start;$("ps").onclick=round;
$("again").onclick=function(){G.deck=fresh(pool().concat(onlinePool()));G.di=0;G.cur=0;G.rs=[];if(G.cpu)round();else pass()};
$("chg").onclick=function(){show("setup")};
setup();
