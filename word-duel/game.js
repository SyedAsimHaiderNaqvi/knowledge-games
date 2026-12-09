
function rnd(){try{var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}catch(e){return Math.random()}}
function timed(url,ms){var c=window.AbortController?new AbortController():null,t=setTimeout(function(){c&&c.abort()},ms);
  return fetch(url,c?{signal:c.signal}:{}).then(function(r){clearTimeout(t);return r.ok?r.json():null}).catch(function(){clearTimeout(t);return null})}

/* words already used on this device are pushed to the back of the pool */
function seenSet(){try{return JSON.parse(localStorage.getItem("wd_seen")||"[]")}catch(e){return[]}}
function markSeen(ws){try{localStorage.setItem("wd_seen",JSON.stringify(seenSet().concat(ws).slice(-600)))}catch(e){}}
function fresh(a){var s=seenSet();a=shuf(a);return a.filter(function(x){return s.indexOf(x.w)<0}).concat(a.filter(function(x){return s.indexOf(x.w)>=0}))}
/* live words from the Datamuse API (free, no key). Falls back to the built-in list if offline. */
var TOPICS={bio:"biology",ict:"internet,computer",com:"commerce,trade,money",sci:"science,physics,chemistry",cs:"programming,software",bus:"business,management",gk:"geography,history",gz:"social media,internet,pop culture",pk:"pakistan,south asia",hl:"health,fitness"};
var BAD=/^(PENIS|VAGIN|BITCH|WHORE|PORNO|BOOBS|DILDO|NAZIS|SLUTS|CUNTS|FUCKS|SHITS|RAPES|RAPED)$/;
function fetchWords(key){
  var url="https://api.datamuse.com/words?sp=%3F%3F%3F%3F%3F&md=d&max=250&topics="+encodeURIComponent(TOPICS[key]);
  return timed(url,6000).then(function(a){
    var have={},out=[];ALL(true).forEach(function(x){have[x.w]=1});
    (a||[]).forEach(function(o){
      var w=(o.word||"").toUpperCase();
      if(!/^[A-Z]{5}$/.test(w)||have[w]||BAD.test(w)||!o.defs||!o.defs.length)return;
      have[w]=1;
      var p=o.defs[0].split("\t"),d=(p[1]||p[0]).replace(/\s*\(.*?\)\s*/g," ").trim();
      if(d.length<8||new RegExp(w.slice(0,4),"i").test(d))return;
      if(d.length>110)d=d.slice(0,107)+"…";
      out.push({w:w,c:d.charAt(0).toUpperCase()+d.slice(1),k:W[key].n});
    });
    return out;
  });
}
function loadOnline(){
  var school=["bio","ict","com","sci","cs","bus"],keys=sel.subj==="mix"?shuf(Object.keys(TOPICS)).slice(0,4):sel.subj==="sch"?shuf(school).slice(0,4):[sel.subj];
  return Promise.all(keys.map(fetchWords)).then(function(r){return [].concat.apply([],r)}).catch(function(){return[]});
}
var $=function(i){return document.getElementById(i)};
var esc=function(s){return s.replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var sel={mode:"cpu",subj:"mix",lvl:"medium"},G,T,K={};
var OPT={mode:[["cpu","🤖 Vs CPU (solo or team)"],["tvt","👯 Team vs team"]],subj:[["mix","🎲 Everything"],["sch","🎓 School subjects"],["bio","🧬 Biology"],["ict","💻 ICT"],["com","📈 Commerce"],["sci","⚗️ Science"],["cs","🖥️ Computer Sci"],["bus","🏢 Business"],["gk","🌍 General Knowledge"],["gz","📱 Gen Z & Social"],["pk","🇵🇰 Pakistan"],["hl","💪 Health & Life"]],lvl:[["easy","Easy"],["medium","Medium"],["hard","Hard"]]};
function seg(k){var b=$("s-"+k);b.innerHTML="";OPT[k].forEach(function(o){var d=document.createElement("button");d.textContent=o[1];d.className=sel[k]===o[0]?"on":"";d.onclick=function(){sel[k]=o[0];setup()};b.appendChild(d)})}
function setup(){seg("mode");seg("subj");seg("lvl");var c=sel.mode==="cpu";$("lvlw").hidden=!c;$("n2w").hidden=c;$("l1").textContent=c?"Your team name":"Team A name"}
function show(id){["setup","pass","play","res","end"].forEach(function(x){$(x).hidden=x!==id});window.scrollTo(0,0)}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function ALL(f){var K=["bio","ict","com","sci","cs","bus"].concat(f?["gk","gz","pk","hl"]:[]);return [].concat.apply([],K.map(function(k){return items(k)}))}
function items(k){return W[k].l.map(function(s){var p=s.split("|");return{w:p[0],c:p[1],k:W[k].n}})}
function toast(m){var t=$("toast");t.textContent=m;t.className="toast on";setTimeout(function(){t.className="toast"},1300)}

function start(){
  var go=$("go");go.disabled=true;go.textContent="Shuffling fresh words…";
  loadOnline().then(function(on){
    go.disabled=false;go.textContent="Start 5 rounds";
    var cpu=sel.mode==="cpu",base=sel.subj==="mix"?ALL(true):sel.subj==="sch"?ALL(false):items(sel.subj);
    var pool=fresh(base.concat(shuf(on).slice(0,150)));
    G={cpu:cpu,lvl:sel.lvl,r:0,turn:0,score:[0,0],hist:[],used:[],names:[$("n1").value.trim()||(cpu?"Team You":"Team A"),cpu?"🤖 CPU ("+sel.lvl+")":($("n2").value.trim()||"Team B")],pool:pool,res:[]};
    round();
  });
}
function round(){
  var i=G.r*(G.cpu?1:2),a=G.pool[i],b=G.cpu?a:G.pool[i+1];
  G.items=[a,b];G.res=[];G.turn=0;G.used.push(a);if(!G.cpu)G.used.push(b);markSeen(G.cpu?[a.w]:[a.w,b.w]);
  if(G.cpu)turn();else pass();
}
function pass(){
  show("pass");$("pt").textContent=G.names[G.turn]+", you’re up!";$("pc").textContent="Round "+(G.r+1)+" of 5 · Category: "+G.items[G.turn].k+". Pass the keyboard.";
}
function turn(){
  var it=G.items[G.turn];T={it:it,rows:[],cur:"",hint:false,done:false,lock:false};K={};
  show("play");
  $("hd").textContent="Round "+(G.r+1)+"/5 · "+G.names[G.turn]+" · "+it.k;
  $("sc").innerHTML=[0,1].map(function(i){return '<div class="'+(i===G.turn||G.cpu&&i===0?"me":"")+'">'+esc(G.names[i])+"<b>"+G.score[i]+"</b></div>"}).join("");
  var b=$("board");b.innerHTML="";
  for(var r=0;r<6;r++){var row=document.createElement("div");row.className="row";for(var c=0;c<5;c++){var t=document.createElement("div");t.className="t";row.appendChild(t)}b.appendChild(row)}
  $("hint").hidden=true;$("hb").hidden=false;
  var kb=$("kb");kb.innerHTML="";
  ["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"].forEach(function(r,ri){
    var d=document.createElement("div");d.className="kr";
    if(ri===2)d.appendChild(key("ENTER","w"));
    r.split("").forEach(function(l){d.appendChild(key(l,""))});
    if(ri===2)d.appendChild(key("⌫","w"));
    kb.appendChild(d)});
  starter();
}
function starter(){
  var all=ALL(true),w=T.it.w,skip=G.pool.slice(0,G.cpu?5:10).map(function(x){return x.w});
  var c=all.filter(function(x){return x.k===T.it.k&&skip.indexOf(x.w)<0}).map(function(x){var s=0;ev(x.w,w).forEach(function(v){s+=v});return{w:x.w,s:s}}).sort(function(a,b){return b.s-a.s}).slice(0,4);
  if(!c.length)return;
  var p=c[Math.floor(rnd()*c.length)],r=ev(p.w,w),row=$("stb");
  $("stl").textContent="🎁 Free starter word from this topic (doesn’t use a try)";row.innerHTML="";
  r.forEach(function(s,i){var t=document.createElement("div");t.className="t";t.textContent=p.w[i];t.dataset.s=s;row.appendChild(t);
    var kk=document.querySelector('.k[data-k="'+p.w[i]+'"]');if(kk&&(K[p.w[i]]===undefined||s>K[p.w[i]])){K[p.w[i]]=s;kk.dataset.s=s}});
}
function key(l,c){var b=document.createElement("button");b.className="k "+c;b.textContent=l;b.dataset.k=l;b.onclick=function(){press(l)};return b}
function press(l){if(!T||T.done||T.lock)return;if(l==="ENTER")sub();else if(l==="⌫"||l==="BACKSPACE")del();else if(T.cur.length<5&&T.rows.length<6){T.cur+=l;draw()}}
function del(){T.cur=T.cur.slice(0,-1);draw()}
function draw(){var row=$("board").children[T.rows.length];if(!row)return;for(var i=0;i<5;i++){var t=row.children[i];t.textContent=T.cur[i]||"";t.className="t"+(T.cur[i]?" f":"")}}
function ev(g,w){var r=[0,0,0,0,0],u={},i;for(i=0;i<5;i++){if(g[i]===w[i])r[i]=2;else u[w[i]]=(u[w[i]]||0)+1}
  for(i=0;i<5;i++){if(r[i]!==2&&u[g[i]]>0){r[i]=1;u[g[i]]--}}return r}
function sub(){
  if(T.cur.length<5){toast("Need 5 letters");return}
  var g=T.cur,r=ev(g,T.it.w),row=$("board").children[T.rows.length];
  T.rows.push(r);T.cur="";T.lock=true;
  r.forEach(function(s,i){setTimeout(function(){var t=row.children[i];t.className="t";t.dataset.s=s;
    var kk=document.querySelector('.k[data-k="'+g[i]+'"]');if(kk&&(K[g[i]]===undefined||s>K[g[i]])){K[g[i]]=s;kk.dataset.s=s}},i*140)});
  setTimeout(function(){T.lock=false;
    if(g===T.it.w)finish(true);else if(T.rows.length>=6)finish(false)},5*140+250);
}
function pts(solved,n,h){return solved?Math.max(10,100-(n-1)*15-(h?20:0)):0}
function finish(ok){
  T.done=true;var n=T.rows.length;
  G.res[G.turn]={rows:T.rows,pts:pts(ok,n,T.hint),ok:ok,n:n,hint:T.hint};
  toast(ok?["Genius!","Superb!","Brilliant!","Nice!","Phew!","Close one!"][n-1]:"The word was "+T.it.w);
  setTimeout(function(){
    if(G.cpu){G.res[1]=cpu();result()}
    else if(G.turn===0){G.turn=1;pass()}else result();
  },1400);
}
function cpu(){
  var L={easy:[.25,4,6],medium:[.1,3,5],hard:[.03,2,4]}[G.lvl],fail=rnd()<L[0],n=fail?6:L[1]+Math.floor(rnd()*(L[2]-L[1]+1)),rows=[];
  for(var i=0;i<n;i++){var r;
    if(i===n-1&&!fail)r=[2,2,2,2,2];
    else{var gr=Math.min(4,Math.floor(i*4/n)+(rnd()<.5?1:0));r=[];for(var k=0;k<5;k++)r.push(k<gr?2:(rnd()<.5?1:0));r=shuf(r)}
    rows.push(r)}
  return{rows:rows,pts:pts(!fail,n,false),ok:!fail,n:n,hint:false};
}
function grid(rows){return rows.map(function(r){return r.map(function(s){return s===2?"🟩":s===1?"🟨":"⬛"}).join("")}).join("<br>")}
function result(){
  show("res");var a=G.res[0],b=G.res[1];G.score[0]+=a.pts;G.score[1]+=b.pts;
  var w=a.pts>b.pts?0:b.pts>a.pts?1:-1;
  $("rh").textContent=w<0?"Round "+(G.r+1)+": it’s a draw!":"Round "+(G.r+1)+": "+G.names[w]+" wins!";
  $("rs").innerHTML=[a,b].map(function(x,i){return '<div class="side"><p class="mute">'+esc(G.names[i])+"</p><b"+(w===i?' class="win"':"")+">"+x.pts+"</b><p>"+(x.ok?"Solved in "+x.n:"Not solved")+(x.hint?" · clue used":"")+'</p><div class="emo">'+grid(x.rows)+"</div></div>"}).join("");
  var ws=G.cpu?[G.items[0]]:G.items;
  $("rw").innerHTML=ws.map(function(it){return '<p style="margin-top:12px"><b>'+it.w+"</b>: "+it.c+"</p>"}).join("");
  $("rn").textContent=G.r===4?"See final result":"Next round";
}
function next(){G.r++;if(G.r>=5)end();else round()}
function end(){
  show("end");var s=G.score,w=s[0]>s[1]?0:s[1]>s[0]?1:-1;
  $("ee").textContent=w<0?"🤝":G.cpu?(w===0?"🏆":"🤖"):"🏆";
  $("et").textContent=w<0?"It’s a tie!":G.cpu?(w===0?"You beat the CPU!":"The CPU wins this time"):G.names[w]+" wins!";
  $("ex").textContent=G.cpu&&w!==0?"Try again, or drop the CPU a level to warm up.":"Great game. Check the words below and use them in your next test.";
  $("es").innerHTML=[0,1].map(function(i){return '<div class="side"><p class="mute">'+esc(G.names[i])+"</p><b>"+s[i]+"</b></div>"}).join("");
  $("el").innerHTML=G.used.map(function(it){return "<li><b>"+it.w+"</b>: "+it.c+"</li>"}).join("");
}
$("go").onclick=start;$("ps").onclick=turn;$("rn").onclick=next;$("again").onclick=function(){show("setup")};
$("hb").onclick=function(){if(!T||T.done||T.hint)return;T.hint=true;$("hint").hidden=false;$("hint").textContent="💡 "+T.it.c;$("hb").hidden=true};
document.addEventListener("keydown",function(e){
  if($("play").hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  var k=e.key;if(k==="Enter"||k==="Backspace"){e.preventDefault();press(k==="Enter"?"ENTER":"BACKSPACE")}else if(/^[a-zA-Z]$/.test(k))press(k.toUpperCase())});
setup();
