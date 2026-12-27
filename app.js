{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),TOT=7200,MAX=16;
const KEY="turnier3";
// p: Personen {n,on}; map: Platz im Plan -> Person; t0: Beginn des Plans in Sekunden
const neu=()=>({p:Array.from({length:10},(_,i)=>({n:"",on:i<8})),v:"A",map:[],drawn:0,t0:0,run:0,at:0,acc:0,started:0,edit:0,res:{},hist:[],voice:1,warn:1});
let S=neu(),B=[],last="",view="play",stumm=false;
const ok=o=>o&&Array.isArray(o.p)&&o.p.length>=10&&Array.isArray(o.map)&&(!o.map.length||M[o.map.length]?.[o.v]);
try{const o=JSON.parse(localStorage.getItem(KEY));if(ok(o))S={...neu(),...o};else{const a=JSON.parse(localStorage.getItem("turnier2"));a?.p?.slice(0,10).forEach((x,i)=>S.p[i].n=String(x.n||""))}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const raw=i=>S.p[i].n.trim()||"Spieler "+(i+1),nm=i=>raw(S.map[i-1]),en=i=>esc(nm(i));
const da=()=>S.p.map((x,i)=>x.on?i:-1).filter(i=>i>=0),now=()=>S.acc+(S.run?(Date.now()-S.at)/1000:0);
const mm=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+":"+String(s%60).padStart(2,"0")};
// Plan in Sekunden. Nach einer Änderung während des Turniers auf die Restzeit angepasst.
function build(){B=[];if(!S.map.length)return;
 let b=blocks(S.map.length,S.v).map(x=>({L:x.L*60,p:x.p,ph:x.ph}));const g=GAP*60;
 if(S.t0){const R=TOT-S.t0,sum=k=>b.slice(0,k).reduce((a,x)=>a+x.L,0)+(k-1)*g;let m=b.length;while(m>1&&sum(m)>R*1.1)m--;b=b.slice(0,m);const q=Math.max(.1,(R-(m-1)*g)/b.reduce((a,x)=>a+x.L,0));b.forEach(x=>x.L=Math.floor(x.L*q/30)*30)}
 let t=S.t0;B=b.map(x=>{const k=x.ph.length,u=Math.floor(x.L/k/60)*60||x.L/k,o={s:t,e:t+x.L,p:x.p,ph:x.ph.map((y,i)=>({t:y.t,d:y.d,s:t+i*u,e:i==k-1?t+x.L:t+(i+1)*u}))};t+=x.L+g;return o})}
function where(t){for(let i=0;i<B.length;i++){if(t<B[i].s)return{k:"gap",i,j:0};if(t<B[i].e)return{k:"play",i,j:B[i].ph.findIndex(x=>t<x.e)}}return{k:"end",i:B.length-1,j:B[B.length-1].ph.length-1}}
const f=m=>say(m,nm," und "),satz=(b,j,p=1)=>[p&&b.p&&"Padel: "+f(b.p),b.ph[j].t&&"Tischtennis: "+f(b.ph[j].t),b.ph[j].d&&"Darts: "+f(b.ph[j].d)].filter(Boolean).join(". ")+".";
// Alle Signale. key passt zu where(), damit Ansage und Gong zusammengehören.
function signale(){const a=[];if(S.t0)a.push({t:S.t0-GAP*60,k:3,key:"gap0_0",titel:"Neue Auslosung",text:"Als Nächstes: "+satz(B[0],0)});
 B.forEach((b,i)=>{b.ph.forEach((x,j)=>a.push(j?{t:x.s,k:1,key:`play${i}_${j}`,titel:"Wechsel an Platte und Scheibe",text:(b.p?"Padel spielt weiter. ":"")+satz(b,j,0)}:{t:x.s,k:1,key:`play${i}_0`,titel:`Runde ${i+1} läuft`,text:(i||S.t0?"Los geht's. ":"Es geht los. "+satz(b,0))}));
  if(S.warn&&b.e-b.s>=480)a.push({t:b.e-120,k:1,key:"warn"+i,titel:"Noch 2 Minuten",text:"Noch zwei Minuten bis zum Wechsel."});
  a.push(i<B.length-1?{t:b.e,k:3,key:`gap${i+1}_0`,titel:"Die Zeit ist um",text:"Als Nächstes: "+satz(B[i+1],0)}:{t:b.e,k:3,key:`end${i}_${b.ph.length-1}`,titel:"Turnier beendet",text:"Das Turnier ist vorbei. Tragt bitte die letzten Ergebnisse ein."})});
 return a.sort((x,y)=>x.t-y.t)}
const ansage=key=>{const e=S.voice&&signale().find(e=>e.key==key);if(e)Geraet.sag((e.k>2&&key.startsWith("gap")&&key!="gap0_0"?"Die Zeit ist um. ":"")+e.text,e.k>2?2300:900)};
async function tonAn(){const r=await Geraet.start(now(),signale(),B[B.length-1].e,an=>an!=!!S.run&&$("go").click());stumm=r===false;$("wake").hidden=!stumm}
// ---------- Zeichnen
let scheibe='<svg viewBox="-52 -52 104 104" aria-hidden="true"><circle r="51" fill="#0b1c3d"/>';
{const seg=(a,b,i)=>{const p=(r,k)=>{const w=(k*18-9)*Math.PI/180;return(r*Math.sin(w)).toFixed(1)+" "+(-r*Math.cos(w)).toFixed(1)};return`M${p(a,i)}A${a} ${a} 0 0 1 ${p(a,i+1)}L${p(b,i+1)}A${b} ${b} 0 0 0 ${p(b,i)}Z`};
for(let i=0;i<20;i++)for(const[a,b,c,d]of[[42,8,"#1b1b1b","#f4ecd6"],[42,38,"#d8262f","#11875a"],[27,23,"#d8262f","#11875a"]])scheibe+=`<path d="${seg(a,b,i)}" fill="${i%2?d:c}"/>`}
scheibe+='<circle r="7" fill="#11875a"/><circle r="3.2" fill="#d8262f"/></svg>';
const seite=x=>`<div class="s">${x.map(i=>`<span class="c">${en(i)}</span>`).join("")}</div>`;
const dl=(i,a)=>$(i).innerHTML=a.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("");dl("rul",RULES);dl("pts",PTS);
const teams=()=>{const f=S.map.length&&M[S.map.length][S.v].f;if(!f)return null;let k=0;return f.map(s=>Array.from({length:s},()=>++k))};
const teile=(y,p)=>[p&&"Padel "+say(p,en),y.t&&"Tischtennis "+say(y.t,en),y.d&&"Darts "+say(y.d,en)].filter(Boolean);
function spiele(){const T=teams(),t=now(),a=[];if(!S.started)return a;
 B.forEach((b,i)=>{const add=(s,x,m,q)=>{if(!m||t<x.s)return;const z=m=="Rundlauf"?S.map.map((_,k)=>[k+1]):m;if(z.length<2||T?.some(g=>z.flat().every(p=>g.includes(p))))return;a.push({id:s+i+"_"+x.s,s:m=="Rundlauf"?m:{p:"Padel",t:"Tischtennis",d:"Darts"}[s],i,m:z,q,zu:t>=x.e})};add("p",b,b.p,2);b.ph.forEach(x=>{add("t",x,x.t,1);add("d",x,x.d,1)})});return a}
const ICON={play:'<path d="M7 4l13 8-13 8z"/>',plan:'<path d="M4 6h16M4 12h16M4 18h10"/>',tab:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',set:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'};
function nav(){const offen=spiele().filter(m=>m.zu&&S.res[m.id]===undefined).length;
 document.querySelector("nav").innerHTML=[["play","Spielen"],["plan","Ablauf"],["tab","Tabelle"],["set","Einstellungen"]].map(([k,l])=>`<button data-view="${k}"${k==view?' aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${l}${k=="tab"&&offen?`<i aria-label="${offen} Ergebnisse fehlen">${offen}</i>`:""}</button>`).join("");
 for(const k in ICON)$("v-"+k).hidden=k!=view}
function setup(){const l=da(),n=l.length,o=M[n];if(o&&!o[S.v])S.v="A";
 $("num").innerHTML=[4,5,6,7,8,9,10].map(i=>`<button data-n="${i}" aria-pressed="${i==n}">${i}</button>`).join("");
 $("who").innerHTML=S.p.map((x,i)=>x.n.trim()||x.on?`<button data-p="${i}" aria-pressed="${!!x.on}">${esc(raw(i))}</button>`:"").join("");
 const vs=o?Object.keys(o):[];$("vbox").hidden=vs.length<2;
 $("var").innerHTML=vs.map((v,i)=>`<button data-v="${v}" aria-pressed="${v==S.v}">${o[v].t}<small>${o[v].l}${i?"":", empfohlen"}</small></button>`).join("");
 $("desc").textContent=o?o[S.v].d:n<4?"Es müssen mindestens 4 Personen da sein.":"Der Plan geht bis 10 Personen.";$("load").textContent=o?"Pro Person: "+o[S.v].l:"";
 $("mix").disabled=!o;$("mix").textContent=S.edit?"Restzeit neu auslosen":"Auslosen";$("keep").hidden=!S.edit}
function live(){const t=now(),w=where(t),b=B[w.i],x=b.ph[w.j],T=teams();
 $("rt").textContent=!S.started?"Bereit zum Start":w.k=="end"?"Turnier beendet":w.k=="gap"?`Wechsel, gleich Runde ${w.i+1} von ${B.length}`:`Runde ${w.i+1} von ${B.length}${S.run?"":", angehalten"}`;
 $("teams").innerHTML=!S.started&&T?T.map((g,i)=>`Team ${"ABCDE"[i]}: ${g.map(en).join(" + ")}`).join("<br>"):"";
 const F=m=>`<div class="f">${Array.isArray(m)&&m.length==2?m.map(seite).join(""):""}</div>`;
 $("sp").innerHTML='<h3>Padel <b id="c1"></b></h3>'+F(b.p);$("st").innerHTML=`<h3>${x.t=="Rundlauf"?"Rundlauf, alle":"Tischtennis"} <b id="c2"></b></h3>`+F(x.t);$("sd").innerHTML=`<h3>Darts <b id="c3"></b></h3><div class="dw">${scheibe}${x.d?seite(x.d.flat()):""}</div>`;
 $("sp").className=b.p?"":"off";$("st").className=x.t?"":"off";$("sd").className=x.d?"":"off";
 const y=b.ph[w.j+1],z=B[w.i+1];$("nx").innerHTML=w.k!="play"?"":y?"Danach, Padel läuft weiter: "+teile(y).join(", "):z?"Nächste Runde: "+teile(z.ph[0],z.p).join(", "):"";
 $("go").textContent=S.run?"Pause":S.started?"Fortsetzen":"Start";$("go").hidden=w.k=="end";$("jump").hidden=!S.started;$("skip").disabled=w.k=="end";
 $("again").hidden=S.started&&w.k!="end";$("again").textContent=S.started?"Neues Turnier":"Zurück zur Auswahl";$("wake").hidden=!(S.run&&stumm)}
function plan(){const w=B.length&&where(now()),n=S.map.length;$("phead").textContent=n?`${n} Personen, ${M[n][S.v].t}. Zeiten ab dem Start in Minuten.`:"Hier steht der ganze Ablauf, sobald ausgelost ist.";
 $("pl").innerHTML=B.map((b,i)=>`<article class="${S.started&&i==w.i?"on":""}"><h3>Runde ${i+1}, ${mm(b.s)} bis ${mm(b.e)}</h3>${b.p?`<p><b>Padel</b> ${say(b.p,en)}</p>`:""}${b.ph.filter(y=>y.t||y.d).map(y=>`<p>${b.ph.length>1?`<b>${mm(y.s)}</b> `:""}${teile(y).join(", ")}</p>`).join("")}</article>`).join("")}
function tabelle(){const a=spiele(),P={},add=(ids,g,q)=>ids.forEach(p=>{P[p]=P[p]||[0,0];P[p][1]+=q;if(g)P[p][0]+=q});$("re").hidden=a.length>0;
 S.hist.forEach(h=>h.m.forEach((s,k)=>add(s,k==h.w,h.q)));a.forEach(m=>{const r=S.res[m.id];if(r!==undefined)m.m.forEach((s,k)=>add(s.map(i=>S.map[i-1]),k==r,m.q))});
 $("res").innerHTML=a.slice().reverse().map(m=>`<div><small>Runde ${m.i+1}, ${m.s}${m.zu?"":", läuft"}</small><span class="row">${m.m.map((s,k)=>`<button data-r="${m.id}" data-k="${k}" aria-pressed="${S.res[m.id]===k}">${s.map(en).join(" + ")}</button>`).join("")}</span></div>`).join("");
 const T=teams(),quote=S.hist.length>0;$("hn").textContent=T?"Team":"Name";
 const Q=(T?T.map((g,i)=>[`Team ${"ABCDE"[i]}: ${g.map(en).join(" + ")}`,g.map(i=>S.map[i-1])]):S.map.map(p=>[esc(raw(p)),[p]])).map(([l,ids])=>{const g=ids.reduce((a,p)=>[a[0]+(P[p]?.[0]||0),a[1]+(P[p]?.[1]||0)],[0,0]);return{l,g,q:quote?g[1]?g[0]/g[1]:0:g[0]}}).sort((a,b)=>b.q-a.q);
 $("tab").innerHTML=Q.map(r=>`<tr><td>${1+Q.filter(y=>y.q>r.q).length}</td><td>${r.l}</td><td>${r.g[0]}${quote?` von ${r.g[1]}`:""}</td></tr>`).join("")}
function einst(){$("voice").checked=!!S.voice;$("warn").checked=!!S.warn;$("chg2").disabled=!S.started||where(now()).k=="end";$("rst").disabled=!S.drawn;$("rst").textContent="Turnier abbrechen";$("add").hidden=S.p.length>=MAX}
const namen=()=>$("ppl").innerHTML=S.p.map((x,i)=>`<input type="text" id="n${i}" data-i="${i}" aria-label="Name ${i+1}" placeholder="Spieler ${i+1}" maxlength="18" autocomplete="off" value="${esc(x.n)}">`).join("");
function draw(){const s=!S.drawn||S.edit;$("setup").hidden=!s;$("live").hidden=!!s;if(s)setup();else live();plan();tabelle();einst();nav();uhren()}
function uhren(){if(!B.length||$("live").hidden)return;const t=now(),w=where(t),b=B[w.i],x=b.ph[w.j],e=w.k=="end",g=w.k=="gap"?mm(b.s-t):0;$("c1").textContent=e||!b.p?"":g||mm(b.e-t);const u=e?"":g||mm(x.e-t);$("c2").textContent=x.t?u:"";$("c3").textContent=x.d?u:""}
let warnKey="";
function tick(){if(!B.length)return;const t=now(),w=where(t),key=`${w.k}${w.i}_${w.j}`;
 if(key!=last){const erst=last=="";last=key;if(S.run&&!erst)ansage(key);if(w.k=="end"&&S.run){S.acc=t;S.run=0;Geraet.ruhe()}draw();save()}
 else if(S.run){uhren();if(!document.hidden)Geraet.abgleich(t);const r=B[w.i].e-t;if(S.warn&&w.k=="play"&&r<=120&&r>110&&warnKey!=key&&B[w.i].e-B[w.i].s>=480){warnKey=key;ansage("warn"+w.i)}}}
const springe=t=>{const lief=S.run;S.acc=Math.max(0,t);S.at=Date.now();warnKey="";tick();draw();save();if(lief)tonAn().then(()=>S.run||Geraet.ruhe())};
const wechsel=v=>{view=v;draw();document.querySelector("main").scrollTop=0};
// ---------- Bedienung
document.querySelector("nav").onclick=e=>{const b=e.target.closest("[data-view]");if(b){wechsel(b.dataset.view);document.querySelector(`[data-view="${view}"]`).focus({preventScroll:true})}};
$("num").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;const n=+b.dataset.n;let c=da().length;
 const r=S.p.map((x,i)=>i).sort((a,b)=>!S.p[a].n.trim()-!S.p[b].n.trim()||a-b);for(const i of r)if(c<n&&!S.p[i].on){S.p[i].on=true;c++}for(const i of r.reverse())if(c>n&&S.p[i].on){S.p[i].on=false;c--}setup();save();document.querySelector(`[data-n="${n}"]`).focus()};
$("who").onclick=e=>{const b=e.target.closest("[data-p]");if(b){const i=b.dataset.p;S.p[i].on=!S.p[i].on;setup();save();document.querySelector(`[data-p="${i}"]`)?.focus()}};
let vAlt=null;
$("var").onclick=e=>{const b=e.target.closest("[data-v]");if(b){S.v=b.dataset.v;setup();if(!S.edit)save();document.querySelector(`[data-v="${S.v}"]`).focus()}};
$("mix").onclick=()=>{const a=da();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
 if(S.edit){const neuV=S.v,t=now();S.v=vAlt;spiele().forEach(m=>{const r=S.res[m.id];if(r!==undefined)S.hist.push({m:m.m.map(s=>s.map(i=>S.map[i-1])),w:r,q:m.q})});S.v=neuV;S.res={};S.t0=Math.min(TOT-300,Math.ceil(t)+GAP*60);S.acc=t;S.at=Date.now();S.edit=0}
 S.map=a;S.drawn=1;build();last="";tick();draw();save();if(S.run){tonAn();ansage("gap0_0")}document.querySelector("main").scrollTop=0};
$("keep").onclick=()=>{S.edit=0;S.v=vAlt;S.p.forEach((x,i)=>x.on=S.map.includes(i));draw();save()};
$("go").onclick=()=>{if(S.run){S.acc=now();S.run=0;Geraet.stop()}else{const f=!S.started;S.started=1;S.run=1;S.at=Date.now();tonAn();if(f)ansage("play0_0")}draw();save()};
$("wake").onclick=()=>tonAn();
$("skip").onclick=()=>{const w=where(now()),b=B[w.i];springe(w.k=="gap"?b.s:b.ph[w.j].e)};
$("back").onclick=()=>{const t=now(),w=where(t),b=B[w.i],v=B[w.i-1],l=v&&v.ph[v.ph.length-1].s;springe(w.k=="gap"?v?l:S.t0:w.k=="end"||t-b.ph[w.j].s>5||(!w.i&&!w.j)?b.ph[w.j].s:w.j?b.ph[w.j-1].s:l)};
const ende=()=>{Geraet.stop();S={...neu(),p:S.p,v:S.v,voice:S.voice,warn:S.warn};B=[];last="";save();wechsel("play")};
$("again").onclick=ende;
$("rst").onclick=e=>{if(e.target.textContent!="Wirklich abbrechen? Ergebnisse gehen verloren"){e.target.textContent="Wirklich abbrechen? Ergebnisse gehen verloren";return}ende()};
$("chg2").onclick=()=>{S.edit=1;vAlt=S.v;S.p.forEach((x,i)=>x.on=S.map.includes(i));wechsel("play")};
$("res").onclick=e=>{const b=e.target.closest("[data-r]");if(b){const k=+b.dataset.k,r=b.dataset.r;if(S.res[r]===k)delete S.res[r];else S.res[r]=k;tabelle();nav();save();document.querySelector(`[data-r="${r}"][data-k="${k}"]`)?.focus()}};
$("ppl").oninput=e=>{S.p[+e.target.dataset.i].n=e.target.value;save()};
$("ppl").onchange=()=>{if(S.run)tonAn()};
$("add").onclick=()=>{S.p.push({n:"",on:false});namen();einst();save();$("n"+(S.p.length-1)).focus()};
$("voice").onchange=e=>{S.voice=+e.target.checked;save()};$("warn").onchange=e=>{S.warn=+e.target.checked;save();if(S.run)tonAn()};
$("snd").onclick=()=>{Geraet.test(!S.run);Geraet.sag("Der Ton ist an. Sperre jetzt das Handy. In zehn Sekunden kommt der Gong.",900)};
$("sinfo").textContent=Geraet.nativ?"Der Gong kommt als Mitteilung, auch bei gesperrtem Handy, zusammen mit den nächsten Paarungen. Die Stimme spricht nur, solange die App offen ist. Stummschalter und „Nicht stören“ müssen aus sein.":"Der Gong läuft wie Musik weiter, wenn der Bildschirm aus ist. Die Stimme spricht zuverlässig nur, solange die App offen ist. Während des Tests kein Turnier laufen lassen.";
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.run){Geraet.wach();tick();if(!Geraet.laeuft()){stumm=true;$("wake").hidden=false}}});
// ---------- Start
if(S.edit)S.edit=0,S.map.length&&S.p.forEach((x,i)=>x.on=S.map.includes(i));
build();namen();tick();draw();if(S.run)Geraet.nativ?tonAn():(stumm=true,draw());setInterval(tick,250);
window.claude?.hot?.snapshot(()=>S);window.claude?.hot?.ready?.(d=>{if(ok(d)){S={...neu(),...d,edit:0};build();last="";namen();tick();draw()}});
if("serviceWorker"in navigator&&!Geraet.nativ&&/^https?:$/.test(location.protocol)&&document.querySelector("link[rel=manifest]"))navigator.serviceWorker.register("sw.js").catch(()=>{});
}
