(function(){
const API="https://freij-dhafra-api.ashraf-ismailco.workers.dev/api/";
const $=(s,r)=> (r||document).querySelector(s), app=$("#app");
const G=FD_GAMES.list, GM={}; G.forEach(g=>GM[g.id]=g);
let S={token:localStorage.fd_t||"",name:localStorage.fd_n||"",pts:0,optin:null}, cur=null, poll=0, room=null, nowOff=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ico=(k,px)=>FD_SPR.img(k,px);
const ND="٠١٢٣٤٥٦٧٨٩", ar=n=>String(n).replace(/\d/g,d=>ND[d]);
async function api(p,b){ const r=await fetch(API+p,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.assign({token:S.token},b||{}))}); let j={}; try{j=await r.json()}catch(e){} if(r.status===401&&S.token&&p!=="register"){ logout(true); throw new Error("auth"); } if(!r.ok) throw new Error(j.error||"حدث خطأ، حاول مرة ثانية"); return j; }
function toast(t){ const d=document.createElement("div"); d.className="toast"; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),2600); }
function logout(silent){ localStorage.removeItem("fd_t"); S.token=""; stopAll(); if(!silent) toast("تم تسجيل الخروج"); go("#/"); }
function stopAll(){ clearInterval(poll); poll=0; if(cur){cur.stop();cur=null;} room=null; $(".count")&&$(".count").remove(); }
function topbar(back){ return '<div class="top">'+(back?'<button class="back" id="bk">‹ رجوع</button>':ico("fort",30))+'<b>فريج الظفرة</b><span class="sp"></span>'+(S.token?'<span class="chip">'+ico("star",16)+' <span id="pts">'+ar(S.pts)+'</span></span>':'')+'</div>'; }
function go(h){ if(location.hash===h) route(); else location.hash=h; }
window.addEventListener("hashchange",route);
async function route(){ stopAll(); const h=location.hash||"#/"; const m=h.match(/^#\/c\/(\w+)/);
  if(!S.token){ if(m) sessionStorage.fd_next=h; return reg(); }
  if(sessionStorage.fd_next){ const n=sessionStorage.fd_next; sessionStorage.removeItem("fd_next"); if(n!==h){ location.hash=n; return; } }
  try{ const me=await api("me"); S.pts=me.points; S.optin=me.optin; S.name=me.name; }catch(e){ if(e.message==="auth") return; }
  if(m) return card(m[1]);
  if(h.startsWith("#/g/")) return solo(h.slice(4));
  if(h.startsWith("#/r/")) return roomView(h.slice(4));
  if(h==="#/lb") return lb();
  if(h==="#/cards") return cards();
  home();
}
function hero(){ return '<div class="hero"><svg viewBox="0 0 360 120" class="hsvg" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8d58a"/><stop offset="1" stop-color="#f1a65a"/></linearGradient></defs><rect width="360" height="120" fill="url(#hg)"/><circle cx="280" cy="38" r="22" fill="#fff3c4" opacity=".9"/><path d="M0 100 Q60 60 130 88 T260 78 T360 90 V120 H0Z" fill="#d9954a"/><path d="M0 112 Q90 84 170 104 T360 100 V120 H0Z" fill="#b9692c"/><g fill="#6b3a12"><rect x="52" y="52" width="6" height="40"/><rect x="70" y="48" width="44" height="44" rx="2"/><rect x="66" y="42" width="10" height="10"/><rect x="108" y="42" width="10" height="10"/><rect x="85" y="68" width="14" height="24" rx="7" fill="#f8d58a"/></g><g stroke="#2d6a35" stroke-width="3" fill="none" stroke-linecap="round"><path d="M200 94 V60"/><path d="M200 62 Q185 52 176 60"/><path d="M200 62 Q215 52 224 60"/><path d="M200 66 Q184 64 178 74"/><path d="M200 66 Q216 64 222 74"/></g></svg><h1>فريج الظفرة</h1><p>العب مع أهل الفريج، واكسب نقاط، وتعرّف على تراث الظفرة ومنتجاتها</p></div>'; }
function reg(){ app.innerHTML=topbar()+hero()+'<div class="wrap"><div class="card"><h2>سجّل وابدأ اللعب</h2><input id="nm" placeholder="الاسم" autocomplete="name" maxlength="40"><input id="ph" type="tel" inputmode="tel" dir="ltr" placeholder="رقم الجوال (05xxxxxxxx)" autocomplete="tel" style="text-align:right"><div class="err" id="er"></div><button class="btn" id="go">ابدأ</button><p class="hint">نستخدم الاسم والرقم لحفظ نقاطك والتعرف عليك عند رجوعك، ويظهر اسمك في لوحة المتصدرين. ولا نتواصل معك بأي رسائل إلا إذا وافقت أنت على ذلك بنفسك بعد اللعب.</p></div></div>';
  $("#go").onclick=async()=>{ const b=$("#go"); b.disabled=true; $("#er").textContent=""; try{ const r=await api("register",{name:$("#nm").value,phone:$("#ph").value,src:sessionStorage.fd_src||""}); S.token=r.token; S.name=r.name; localStorage.fd_t=r.token; localStorage.fd_n=r.name; route(); }catch(e){ $("#er").textContent=e.message; b.disabled=false; } }; }
async function home(){ app.innerHTML=topbar()+hero()+'<div class="wrap"><div class="card"><h2>أهلاً '+esc(S.name)+'</h2><div class="row"><button class="btn cu" id="mk">'+ico("trophy",22)+' ابدأ غرفة مع الأصدقاء</button></div><div class="row" style="margin-top:10px"><input id="cd" dir="ltr" placeholder="رمز الغرفة" maxlength="6" style="text-align:center;margin:0;text-transform:uppercase"><button class="btn ghost" id="jn">انضم</button></div><div class="err" id="er"></div></div><div class="card"><h2>العب لوحدك</h2><div class="grid" id="gg"></div></div><div class="card"><h2>بطاقات التراث</h2><p class="hint">امسح رمز QR من بطاقات المهرجان أو افتحها من هنا، وجاوب على أسئلة عن تراث الظفرة.</p><button class="btn ghost" id="cb">افتح البطاقات</button></div><div class="card"><h2>المتصدرون</h2><div class="lb" id="lb"></div><button class="btn ghost" id="lbb" style="margin-top:10px">كل الترتيب</button></div><div class="card"><button class="btn ghost" id="op">'+(S.optin===1?"تواصل المنتجين: مفعّل (تغيير)":"تواصل منتجي الظفرة معك (اختياري)")+'</button><button class="btn ghost" id="lo" style="margin-top:10px">تسجيل الخروج</button></div></div>';
  $("#gg").innerHTML=G.map(g=>'<button class="gc" data-g="'+g.id+'"><div class="i">'+ico(g.icon,44)+'</div><b>'+g.name+'</b><small>'+g.desc+'</small></button>').join("");
  document.querySelectorAll(".gc").forEach(b=>b.onclick=()=>go("#/g/"+b.dataset.g));
  $("#mk").onclick=()=>roomMake(); $("#jn").onclick=async()=>{ try{ const r=await api("room/join",{code:$("#cd").value.trim().toUpperCase()}); go("#/r/"+r.code); }catch(e){ $("#er").textContent=e.message; } };
  $("#cb").onclick=()=>go("#/cards"); $("#lbb").onclick=()=>go("#/lb"); $("#lo").onclick=()=>logout(); $("#op").onclick=()=>optinSheet(true);
  try{ const l=await fetch(API+"leaderboard",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token:S.token})}).then(r=>r.json()); $("#lb").innerHTML=(l.top||[]).slice(0,5).map((p,i)=>'<div><span>'+ar(i+1)+'. '+esc(p.name)+'</span><b>'+ar(p.pts)+'</b></div>').join("")||'<p class="hint">كن أول المتصدرين</p>'; }catch(e){} }
async function lb(){ app.innerHTML=topbar(1)+'<div class="wrap"><div class="card"><h2>المتصدرون</h2><div id="a"></div></div><div class="card"><h2>نقاط اليوم</h2><div id="b"></div></div></div>'; $("#bk").onclick=()=>go("#/");
  const l=await fetch(API+"leaderboard",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token:S.token})}).then(r=>r.json());
  const row=(p,i)=>'<div class="rank"><span class="n">'+ar(i+1)+'</span><span>'+esc(p.name)+'</span><span class="s">'+ar(p.pts)+'</span></div>';
  $("#a").innerHTML=(l.top||[]).map(row).join("")||'<p class="hint">لا نتائج بعد</p>'; $("#b").innerHTML=(l.today||[]).map(row).join("")||'<p class="hint">لا نتائج اليوم</p>'; }
// ---- solo
function solo(id){ const g=GM[id]; if(!g) return go("#/");
  app.innerHTML=topbar(1)+'<div class="stage"><h2 style="margin:6px 0">'+g.name+'</h2><div id="host"></div></div>'; $("#bk").onclick=()=>go("#/");
  const host=$("#host"); host.innerHTML='<div class="card"><p class="hint">'+g.how+'</p><button class="btn" id="st">ابدأ (٤٥ ثانية)</button></div>';
  $("#st").onclick=()=>{ cur=FD_GAMES.run(host,g,{dur:45000,onEnd:async s=>{ let r={}; try{ r=await api("solo/score",{game:g.id,score:s}); }catch(e){} if(r.points!=null) S.pts=r.points; endSheet(g,s,r,()=>solo(id),null); }}); };
}
function endSheet(g,s,r,again,roomRank){ const m=document.createElement("div"); m.className="modal"; m.innerHTML='<div class="sheet"><div class="big">'+ico("trophy",64)+'</div><h2 style="text-align:center">نتيجتك: '+ar(s)+'</h2><p class="hint" style="text-align:center">'+(r.best&&s>=r.best?"رقم قياسي جديد!":(r.best?"أفضل نتيجة لك: "+ar(r.best):""))+(roomRank||"")+'</p><div id="oi"></div><button class="btn" id="ag">'+(roomRank!==null&&again?"العب مرة ثانية":"أنهِ")+'</button><button class="btn ghost" id="hm" style="margin-top:10px">الرئيسية</button></div>'; document.body.appendChild(m);
  $("#ag").onclick=()=>{ m.remove(); again&&again(); }; $("#hm").onclick=()=>{ m.remove(); go("#/"); };
  if(S.optin==null||S.optin===undefined) optinInline($("#oi"),m); }
// ---- opt-in
const INT=[["dates","التمور"],["honey","العسل"],["camel","منتجات الإبل"],["crafts","الحِرف اليدوية"],["farms","المزارع"],["tours","الجولات السياحية"]];
function optinBody(){ return '<h3 style="margin:10px 0 6px">هل تريد أن يتواصل معك منتجون من الظفرة؟</h3><p class="hint">اختر ما يهمك ليصلك عرض مناسب فقط.</p><div class="ints">'+INT.map(i=>'<label><input type="checkbox" value="'+i[0]+'"> '+i[1]+'</label>').join("")+'</div><label class="cons"><input type="checkbox" id="cs"> أوافق على مشاركة اسمي ورقم جوالي مع منتجين ومنظمين من منطقة الظفرة ليتواصلوا معي بخصوص منتجاتهم وعروضهم. وأعرف أن بإمكاني سحب موافقتي في أي وقت من الشاشة الرئيسية.</label><div class="row"><button class="btn" id="oy" disabled>نعم، تواصلوا معي</button><button class="btn ghost" id="on">لا، شكراً</button></div>'; }
function optinWire(root,done){ const cs=$("#cs",root), oy=$("#oy",root); cs.onchange=()=>oy.disabled=!cs.checked;
  const send=async yes=>{ try{ await api("optin",{yes:yes,interests:[...root.querySelectorAll(".ints input:checked")].map(x=>x.value)}); S.optin=yes?1:0; toast(yes?"تم، شكراً لك":"تم حفظ اختيارك"); done&&done(); }catch(e){ toast(e.message); } };
  oy.onclick=()=>send(true); $("#on",root).onclick=()=>send(false); }
function optinInline(box,m){ box.innerHTML='<div class="opt">'+optinBody()+'</div>'; optinWire(box,()=>{ box.innerHTML=""; }); }
function optinSheet(){ const m=document.createElement("div"); m.className="modal"; m.innerHTML='<div class="sheet"><div id="ob">'+optinBody()+'</div>'+(S.optin===1?'<button class="btn ghost" id="wd" style="margin-top:10px">سحب موافقتي</button>':'')+'<button class="btn ghost" id="cl" style="margin-top:10px">إغلاق</button></div>'; document.body.appendChild(m); const box=$("#ob",m); optinWire(box,()=>m.remove()); $("#cl",m).onclick=()=>m.remove(); const w=$("#wd",m); if(w) w.onclick=async()=>{ try{ await api("optin",{yes:false,interests:[]}); S.optin=0; toast("تم سحب موافقتك"); m.remove(); home(); }catch(e){ toast(e.message); } }; }
// ---- cards
async function cards(){ app.innerHTML=topbar(1)+'<div class="wrap"><div class="card"><h2>بطاقات التراث</h2><div id="cl"></div></div></div>'; $("#bk").onclick=()=>go("#/"); const r=await api("card/list"); $("#cl").innerHTML=r.cards.map(c=>'<button class="rank" style="width:100%;border:0;text-align:right" data-c="'+c.id+'"><span class="n">'+ico("fort",26)+'</span><span><b>'+esc(c.title)+'</b><br><small>'+esc(c.sub)+'</small></span></button>').join(""); document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>go("#/c/"+b.dataset.c)); }
async function card(id){ let c; try{ c=await api("card/get",{card:id}); }catch(e){ app.innerHTML=topbar(1)+'<div class="wrap"><div class="card"><h2>'+esc(e.message)+'</h2></div></div>'; $("#bk").onclick=()=>go("#/"); return; }
  let i=0; const ans=[]; const show=()=>{ const q=c.qs[i]; app.innerHTML=topbar(1)+'<div class="wrap"><div class="card"><h2>'+esc(c.title)+'</h2><p class="hint">'+esc(c.sub)+'</p><div class="prog"><i style="width:'+(i/c.qs.length*100)+'%"></i></div><p><b>سؤال '+ar(i+1)+' من '+ar(c.qs.length)+'</b></p><p class="q">'+esc(q.t)+'</p><div id="op"></div></div></div>'; $("#bk").onclick=()=>go("#/"); $("#op").innerHTML=q.o.map((o,k)=>'<button class="opt1" data-k="'+k+'">'+esc(o)+'</button>').join(""); document.querySelectorAll(".opt1").forEach(b=>b.onclick=()=>{ ans.push(q.o[+b.dataset.k]); i++; if(i<c.qs.length) show(); else fin(); }); };
  const fin=async()=>{ let r; try{ r=await api("card/answer",{card:id,answers:ans}); }catch(e){ toast(e.message); return; } S.pts+=r.awarded||0; app.innerHTML=topbar(1)+'<div class="wrap"><div class="card"><div class="big" style="text-align:center">'+ico("trophy",64)+'</div><h2 style="text-align:center">'+ar(r.score)+' من '+ar(r.total)+'</h2><p class="hint" style="text-align:center">'+(r.awarded?"ربحت "+ar(r.awarded)+" نقطة":"النقاط تُمنح أول مرة فقط")+'</p><div id="rs">'+c.qs.map((q,k)=>'<div class="rr '+(r.res[k]?"ok":"no")+'"><b>'+esc(q.t)+'</b><br>الإجابة: '+esc(r.correct[k])+'</div>').join("")+'</div><p class="hint">المصادر: '+esc(c.src||"")+'</p><div id="oi"></div><button class="btn" id="hm">الرئيسية</button></div></div>'; $("#bk").onclick=()=>go("#/"); $("#hm").onclick=()=>go("#/"); if(r.optin==null) optinInline($("#oi")); };
  show(); }
// ---- rooms
async function roomMake(){ const gid=G[0].id; try{ const r=await api("room/create",{game:gid}); go("#/r/"+r.code); }catch(e){ toast(e.message); } }
const SY=[["star","star"],["heart","heart"],["smile","smile"],["clap","clap"],["fire","fire"]];
function roomView(code){ app.innerHTML=topbar(1)+'<div class="stage" id="rv"></div>'; $("#bk").onclick=()=>go("#/"); let phaseKey="",gameRun=null,round=-1;
  const tick=async()=>{ let st; try{ st=await api("room/state",{code}); }catch(e){ if(e.message!=="auth"){ clearInterval(poll); $("#rv").innerHTML='<div class="card"><h2>'+esc(e.message)+'</h2></div>'; } return; }
    nowOff=st.now-Date.now(); room=st.room; const r=st.room, host=r.host===st.me, g=GM[r.game]||G[0];
    if(r.phase==="play"||r.phase==="countdown"){ const left=r.startAt-(Date.now()+nowOff);
      if(round!==r.round){ round=r.round; phaseKey="";
        if(gameRun){gameRun.stop();gameRun=null;}
        $("#rv").innerHTML='<h2 style="margin:6px 0">'+g.name+'</h2><div class="live" id="lv"></div><div id="host"></div><div class="feed" id="fd"></div><div class="syms" id="sy"></div>';
        $("#sy").innerHTML=SY.map(s=>'<button data-s="'+s[1]+'" aria-label="'+s[0]+'">'+ico(s[0],30)+'</button>').join(""); document.querySelectorAll("#sy button").forEach(b=>b.onclick=()=>api("room/react",{code,symbol:b.dataset.s}).catch(()=>{}));
        const cd=document.createElement("div"); cd.className="count"; cd.id="cdn"; document.body.appendChild(cd);
        const h=$("#host"); h.innerHTML='<canvas class="gcanvas" width="360" height="480"></canvas>';
        const t0=r.startAt; const wait=()=>{ const l=t0-(Date.now()+nowOff); const cn=$("#cdn"); if(!cn) return; if(l>0){ cn.innerHTML=ar(Math.ceil(l/1000))+'<small>'+g.how+'</small>'; setTimeout(wait,100); } else { cn.remove(); let sent=0; gameRun=FD_GAMES.run(h,g,{dur:r.dur,onScore:(s,done)=>{ api("room/score",{code,score:s}).catch(()=>{}); },onEnd:()=>{ cur=null; }}); cur=gameRun; } }; wait(); }
      updLive(st); }
    else if(r.phase==="results"){ if(gameRun){ gameRun.stop(); gameRun=null; cur=null; } $(".count")&&$(".count").remove(); if(phaseKey!=="res"+r.round){ phaseKey="res"+r.round; round=-1; results(st,g,host); } else resLive(st); }
    else { if(phaseKey!=="lobby"){ phaseKey="lobby"; round=-1; lobby(st,g,host); } else lobbyLive(st,host); }
    msgs(st); };
  const updLive=st=>{ const l=$("#lv"); if(!l) return; l.innerHTML=[...st.players].sort((a,b)=>b.score-a.score).map(p=>'<div class="pl '+(p.id===st.me?"me ":"")+(p.online?"":"off")+'">'+esc(p.name)+'<b>'+ar(p.score)+'</b></div>').join(""); };
  const msgs=st=>{ const f=$("#fd"); if(f) f.innerHTML=(st.msgs||[]).slice(-6).map(m=>'<span>'+ico(m.symbol,18)+' '+esc(m.name)+'</span>').join(""); };
  const plist=st=>'<div class="lb">'+st.players.map(p=>'<div><span>'+esc(p.name)+(p.id===st.room.host?" (المضيف)":"")+'</span><b class="'+(p.online?"":"off")+'">'+(p.online?"متصل":"غير متصل")+'</b></div>').join("")+'</div>';
  const lobby=(st,g,host)=>{ $("#rv").innerHTML='<div class="card"><h2>الغرفة</h2><div class="codebox">'+esc(code)+'</div><p class="hint" style="text-align:center">أعطِ الرمز لأصدقائك ليدخلوا معك</p><div id="pl"></div></div><div class="card"><h2>اللعبة</h2><div id="gs"></div><p class="hint" id="gh"></p><button class="btn" id="stb">'+(host?"ابدأ للجميع":"بانتظار المضيف...")+'</button></div>'; $("#pl").innerHTML=plist(st); $("#gh").textContent=g.how;
    $("#gs").innerHTML=host?'<div class="grid">'+G.map(x=>'<button class="gc'+(x.id===g.id?" sel":"")+'" data-g="'+x.id+'">'+ico(x.icon,30)+'<b>'+x.name+'</b></button>').join("")+'</div>':'<div class="gc">'+ico(g.icon,44)+'<b>'+g.name+'</b></div>';
    document.querySelectorAll("#gs [data-g]").forEach(b=>b.onclick=async()=>{ try{ await api("room/game",{code,game:b.dataset.g}); phaseKey=""; tick(); }catch(e){ toast(e.message); } });
    const sb=$("#stb"); sb.disabled=!host; sb.onclick=async()=>{ sb.disabled=true; try{ await api("room/start",{code}); tick(); }catch(e){ toast(e.message); sb.disabled=false; } }; };
  const lobbyLive=(st,host)=>{ const p=$("#pl"); if(p) p.innerHTML=plist(st); if(!host&&room&&GM[room.game]&&$("#gh")&&$("#gh").textContent!==GM[room.game].how){ phaseKey=""; } };
  const results=(st,g,host)=>{ const ps=[...st.players].sort((a,b)=>b.score-a.score); const mine=ps.findIndex(p=>p.id===st.me)+1; $("#rv").innerHTML='<div class="card"><h2>نتائج الجولة</h2><div id="rk"></div><p class="hint">مجموع النقاط في الغرفة مجموع الجولات.</p><div id="oi"></div><button class="btn" id="nx">'+(host?"جولة جديدة":"بانتظار المضيف...")+'</button><button class="btn ghost" id="hm" style="margin-top:10px">الرئيسية</button></div>'; resLive(st);
    $("#nx").disabled=!host; $("#nx").onclick=async()=>{ phaseKey=""; try{ await api("room/start",{code}); tick(); }catch(e){ toast(e.message); } }; $("#hm").onclick=()=>go("#/");
    if(st.optin==null) optinInline($("#oi")); api("me").then(m=>{ S.pts=m.points; const e=$("#pts"); if(e) e.textContent=ar(m.points); }).catch(()=>{}); };
  const resLive=st=>{ const k=$("#rk"); if(!k) return; k.innerHTML=[...st.players].sort((a,b)=>b.score-a.score).map((p,i)=>'<div class="rank"><span class="n">'+ar(i+1)+'</span><span>'+esc(p.name)+'</span><span class="s">'+ar(p.score)+'</span></div>').join(""); };
  tick(); poll=setInterval(tick,1000); }
// visit ping
(function(){ try{ const q=new URLSearchParams(location.search); if(q.get("src")) sessionStorage.fd_src=q.get("src").slice(0,20); const c=q.get("c"); if(c&&!location.hash) location.hash="#/c/"+c; if(navigator.webdriver) return; let v=localStorage.fd_v; if(!v){ v=Array.from(crypto.getRandomValues(new Uint8Array(10))).map(x=>(x%36).toString(36)).join("")+"ab"; localStorage.fd_v=v; } if(!sessionStorage.fd_pinged){ sessionStorage.fd_pinged=1; fetch(API+"visit",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({vid:v})}).catch(()=>{}); } }catch(e){} })();
if(document.fonts&&document.fonts.load) document.fonts.load("700 16px Tajawal"); 
route();
})();
