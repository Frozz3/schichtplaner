'use strict';
{
const $=i=>document.getElementById(i),K='schichtplaner';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(x=>(x%36).toString(36)).join('');
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const D=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)},add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((D(b)-D(a))/864e5),wd=s=>(D(s).getDay()+6)%7;
const lang=(s,o)=>D(s).toLocaleDateString('de-DE',o),MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const min=t=>{const[a,b]=t.split(':').map(Number);return a*60+b},hm=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60);
const FARB=['#ffe066','#ffc53d','#ff9f1c','#ff7a59','#e03131','#ffb3c7','#f783ac','#e8467c','#c2255c','#d9b8ff','#b07cf0','#8338ec','#5546c4','#1c4fa8','#2f86d6','#4dabf7','#a5d8ff','#99e9d0','#22a99a','#0b7f70','#2f8f3a','#8fbf3f','#b2e05f','#d8cbb8','#b06a3b','#8c8499','#3d3548'];
const tx=f=>{const n=parseInt(f.slice(1),16);return ((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000>140?'#241832':'#fff'};
const st=f=>`style="--f:${esc(f)};background:${esc(f)};color:${tx(f)}"`;
const PF=['#a832b8','#0b7f70','#c2410c','#1d4ed8','#be123c','#4d7c0f'],pf=p=>S.farben?.[p]||PF[p==='a'?0:1],M=p=>`<i class="m ${p}" aria-hidden="true"></i>`;
const HERZ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>';
const heute=()=>iso(new Date());
const KAT={geb:['Geburtstag','<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 16c2 0 2-1.500 4-1.500s2 1.500 4 1.500 2-1.500 4-1.500 2 1.500 4 1.500M12 11V7.500M12 4v.01"/>'],wir:['Wir zwei','<path d="M12 20C6 15.500 3 12.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-3 6.500-9 11z"/>'],fam:['Familie','<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M16.500 14.500c3 0 4.500 2 4.500 5.500"/>'],aus:['Ausgehen','<path d="M5 4h14l-7 8zM12 12v8M8 20h8"/>'],ess:['Essen','<path d="M4 3v4a3 3 0 0 0 6 0V3M7 3v18M18 21V3c-2.500 2-3.500 5-3.500 9H18"/>'],arb:['Arbeit','<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>'],arz:['Arzt','<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>'],spo:['Sport','<path d="M6 7v10M3 9.500v5M18 7v10M21 9.500v5M6 12h12"/>'],rei:['Reise','<rect x="5" y="8" width="14" height="12" rx="2"/><path d="M9 8V4h6v4M10 12v4M14 12v4"/>'],erl:['Erledigen','<path d="m5 12 5 5L20 7"/>']};
const ik=(k,x='')=>KAT[k]?`<svg class="k" viewBox="0 0 24 24" aria-hidden="true" ${x}>${KAT[k][1]}</svg>`:'';

const fc={};function FT(s){const y=+s.slice(0,4);if(!fc[y]){const a=y%19,b=y/100|0,c=y%100,e=(b-(b/4|0)-((8*b+13)/25|0)+19*a+15)%30,g=e-((e/28|0)*(1-(29/(e+1)|0)*((21-a)/11|0))),j=(y+(y/4|0)+g+2-b+(b/4|0))%7,l=g-j,m=3+((l+40)/44|0),t=l+28-31*(m/4|0),o=y+'-'+p2(m)+'-'+p2(t);
 fc[y]={[y+'-01-01']:'Neujahr',[add(o,-2)]:'Karfreitag',[add(o,1)]:'Ostermontag',[y+'-05-01']:'Tag der Arbeit',[add(o,39)]:'Himmelfahrt',[add(o,50)]:'Pfingstmontag',[y+'-10-03']:'Tag der Deutschen Einheit',[y+'-10-31']:'Reformationstag',[y+'-12-25']:'1. Weihnachtstag',[y+'-12-26']:'2. Weihnachtstag'}}return fc[y][s]}

const leer=()=>({v:2,namen:{},farben:{},typen:[],tage:{},termine:[]});
// Zustand und bestätigter Serverstand liegen in EINEM Eintrag, damit sie nie auseinanderlaufen
let S=leer(),meta=null,ich='a',sync=null,status='laedt';
let sel=heute(),ym=sel.slice(0,7),wer='ab',tab='kal',malen=null,malP='a',ausP='a',offen=null,undo=[],tt,kf='';
const sichern=()=>{try{localStorage.setItem(K,JSON.stringify({S,meta,haushalt:hh}))}catch{}},save=()=>{sichern();sync?.geaendert()};let hh='';
// Rückgängig merkt sich nur die eigenen Einträge, damit Änderungen vom anderen Handy stehen bleiben
const tun=(f,txt)=>{const v=Abgleich.flach(S);f();const n=Abgleich.flach(S),d=[];for(const[k,x]of v)if(n.get(k)!==x)d.push([k,x]);for(const k of n.keys())if(!v.has(k))d.push([k,null]);if(d.length){undo.push(d);if(undo.length>40)undo.shift()}save();draw();if(txt)toast(txt)};
function toast(t){$('toast').innerHTML=`<span>${esc(t)}</span><button data-a="undo">Rückgängig</button>`;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)}
const typ=i=>S.typen.find(t=>t.id===i),name=p=>p==='ab'?'Beide':S.namen[p]||(p==='a'?'Person 1':'Person 2');
const sch=(s,p)=>(S.tage[s]||[]).filter(x=>typ(x.t)&&(p==='ab'||!p||x.p===p)).sort((a,b)=>a.p<b.p?-1:a.p>b.p?1:0);
const zeit=x=>{const t=typ(x.t);return[x.von||t.von,x.bis||t.bis]};
const dauer=x=>{const t=typ(x.t),[a,b]=zeit(x);if(!t.arbeit||!a||!b)return 0;let m=min(b)-min(a);if(m<=0)m+=1440;return Math.max(0,m-(+t.pause||0))};
// "Frei" gilt nur in dem Zeitraum, für den beide schon Schichten eingetragen haben
let spanne=null;const geplant=s=>{if(!spanne){spanne={};for(const d in S.tage)for(const x of S.tage[d]){const z=spanne[x.p]||(spanne[x.p]=[d,d]);if(d<z[0])z[0]=d;if(d>z[1])z[1]=d}}return['a','b'].every(p=>spanne[p]&&s>=spanne[p][0]&&s<=spanne[p][1])};
const frei=s=>geplant(s)&&!sch(s,'ab').some(x=>typ(x.t).arbeit);
function trifft(e,s){if(s<e.date||(e.ex||[]).includes(s))return false;const len=Math.max(0,diff(e.date,e.to||e.date));if(s<=add(e.date,len))return true;if(!e.wdh)return false;
 for(let k=0;k<=len;k++){const t=add(s,-k);if(t<=e.date)continue;if((e.ex||[]).includes(t))continue;const n=diff(e.date,t);
  if(e.wdh==='w'&&n%7===0||e.wdh==='2'&&n%14===0||e.wdh==='m'&&t.slice(8)===e.date.slice(8)||e.wdh==='j'&&t.slice(5)===e.date.slice(5))return true}return false}
// "6 Monate zusammen": zählt bei Terminen mit "zaehl" die Zeit seit dem ersten Tag
const titel=(e,s)=>{if(!e.zaehl)return e.titel;const a=D(e.date),b=D(s),n=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()-(b.getDate()<a.getDate()?1:0);if(n<1)return e.titel;const j=Math.floor(n/12),m=n%12;return[j&&`${j} ${j===1?'Jahr':'Jahre'}`,m&&`${m} ${m===1?'Monat':'Monate'}`].filter(Boolean).join(' und ')+' '+e.titel};
const ter=(s,p)=>S.termine.filter(e=>(p==='ab'||e.p==='ab'||e.p===p)&&trifft(e,s)).sort((a,b)=>(a.ganz?'':a.von)<(b.ganz?'':b.von)?-1:1);
function zuzweit(s){if(!geplant(s))return[];const b=[];for(const[t,o]of[[add(s,-1),-1440],[s,0]])for(const x of sch(t,'ab')){if(!typ(x.t).arbeit)continue;const[a,e]=zeit(x);if(!a||!e){if(!o)b.push([0,1440]);continue}let A=min(a),E=min(e);if(E<=A)E+=1440;b.push([A+o,E+o])}
 b.sort((x,y)=>x[0]-y[0]);let p=480,r=[];for(const[a,e]of b){if(a-p>=120)r.push([p,Math.min(a,1380)]);p=Math.max(p,e)}if(1380-p>=120)r.push([p,1380]);return r.filter(x=>x[1]-x[0]>=120)}

function drawKal(){
 const[y,m]=ym.split('-').map(Number);$('mon').innerHTML=`${MON[m-1]} <small>${y}</small>`;
 $('who').innerHTML=[['ab','Beide'],['a',name('a')],['b',name('b')]].map(([k,n])=>`<button data-a="wer" data-k="${k}" aria-pressed="${wer===k}">${M(k)}${esc(n)}</button>`).join('');
 const e=ym+'-01',a=add(e,-wd(e)),n=Math.ceil((wd(e)+new Date(y,m,0).getDate())/7)*7;let h='';
 for(let i=0;i<n;i++){const s=add(a,i),f=FT(s),l=sch(s,wer),T=ter(s,wer),bo=wer==='ab'&&frei(s);
  h+=`<button class="d${s.slice(0,7)!==ym?' out':''}${bo?' both':''}${f?' hol':''}${s===sel?' sel':''}${s===heute()?' now':''}" data-a="tag" data-s="${s}" aria-label="${esc(lang(s,{weekday:'long',day:'numeric',month:'long'})+(f?', '+f:'')+l.map(x=>', '+name(x.p)+' '+typ(x.t).name).join('')+T.map(e=>', Termin '+(e.p==='ab'?'gemeinsam':name(e.p))+': '+titel(e,s)).join('')+(bo?', beide frei':''))}"><b><span>${+s.slice(8)}</span>${bo?HERZ:''}</b>${l.slice(0,3).map(x=>`<span class="c${wer==='ab'&&x.p==='b'?' o':''}" ${st(typ(x.t).farbe)}>${esc(wer==='ab'?typ(x.t).kz:typ(x.t).name)}</span>`).join('')}${T.length?`<span class="dots">${T.slice(0,3).map(e=>e.k==='geb'?ik('geb',`style="color:var(--${e.p==='ab'?'acc':'p'+e.p})"`):M(e.p)).join('')}</span>`:''}</button>`}
 $('grid').innerHTML=h;
 standZeigen();const f=FT(sel),l=sch(sel,wer),T=ter(sel,wer),z=zuzweit(sel),ganz=frei(sel);
 const katn=Object.keys(KAT).filter(k=>S.termine.some(e=>e.k===k));if(kf&&!katn.includes(kf))kf='';
 let next='';for(let i=kf?0:1,c=0,max=kf?15:4;i<(kf?365:60)&&c<max;i++){const s=add(heute(),i);for(const x of ter(s,wer)){if(c>=max)break;if(kf&&x.k!==kf||s!==x.date&&x.to!==x.date&&trifft(x,add(s,-1)))continue;c++;next+=terRow(x,s,true)}}
 let nf='';for(let i=1;i<90;i++){const s=add(heute(),i);if(frei(s)){nf=s;break}}
 $('day').innerHTML=`<h2>${esc(lang(sel,{weekday:'long',day:'numeric',month:'long'}))}</h2>${f?`<p class="mut">${esc(f)}</p>`:''}`+
 (malen!==null?'':`${z.length||ganz?`<div class="zu">${HERZ}<span><strong>${ganz?'Ihr habt beide frei':'Zeit zu zweit'}</strong><br>${ganz?'Den ganzen Tag':z.map(r=>r[0]<=480?'bis '+hm(r[1]):r[1]>=1380?'ab '+hm(r[0]):hm(r[0])+' bis '+hm(r[1])).join(' und ')+' Uhr'}</span></div>`:''}
 ${l.map(x=>{const t=typ(x.t),[a,b]=zeit(x);return`<button class="row" data-a="schicht" data-p="${x.p}" data-t="${esc(x.t)}"><span class="tag${x.p==='b'?' o':''}" ${st(t.farbe)}>${esc(t.kz)}</span><span><strong>${esc(t.name)}</strong><span class="mut">${esc(name(x.p))}${a&&b?`, ${a} bis ${b}`:''}${x.n?'<br>'+esc(x.n):''}</span></span></button>`}).join('')}
 ${T.map(x=>terRow(x,sel)).join('')}${!l.length&&!T.length?'<p class="mut" style="padding:12px 0">Noch nichts eingetragen.</p>':''}
 <div class="acts"><button class="btn main" data-a="neu">Termin eintragen</button><button class="btn" data-a="malen">Schichten eintragen</button></div>
 <h2>Demnächst</h2>${nf?`<p class="mut">Nächster freier Tag für euch beide: ${esc(lang(nf,{weekday:'long',day:'numeric',month:'long'}))}</p>`:''}${katn.length?`<div class="chips" id="kf"><button class="btn" data-a="kf" data-k="" aria-pressed="${!kf}">Alle</button>${katn.map(k=>`<button class="btn" data-a="kf" data-k="${k}" aria-pressed="${kf===k}">${ik(k)}${KAT[k][0]}</button>`).join('')}</div>`:''}${next||`<p class="mut">${kf?'Hier steht noch nichts an.':'Keine Termine in den nächsten Wochen.'}</p>`}`)}
const alter=(x,s)=>x.k==='geb'&&x.jahr&&+s.slice(0,4)>x.jahr?'wird '+(+s.slice(0,4)-x.jahr):'';
const terRow=(x,s,dat)=>`<button class="row" data-a="termin" data-id="${esc(x.id)}" data-s="${s}"><span class="tag t${!dat&&KAT[x.k]?' voll '+x.p:''}">${dat?`${+s.slice(8)}.${+s.slice(5,7)}.`:ik(x.k)||M(x.p)}</span><span><strong>${dat?ik(x.k):''}${esc(titel(x,s))}</strong><span class="mut sub">${x.p==='ab'?`<span class="pill ab">${M('ab')}Gemeinsam</span>`:`<span class="pill" style="background:${esc(pf(x.p))};color:${tx(pf(x.p))}">${esc(name(x.p))}</span>`}${esc([alter(x,s),x.ganz||!x.von?(x.k==='geb'?'':'Ganztägig'):x.von+(x.bis?' bis '+x.bis:''),x.ort].filter(Boolean).join(', '))}</span></span></button>`;
function drawTray(){$('tray').hidden=malen===null||tab!=='kal';if($('tray').hidden)return;
 $('tray').innerHTML=`<div><div style="display:flex;gap:10px;align-items:center"><div class="seg" style="flex:1">${['a','b'].map(p=>`<button data-a="malP" data-k="${p}" aria-pressed="${malP===p}">${esc(name(p))}</button>`).join('')}</div><button class="btn main" data-a="fertig">Fertig</button></div>
 <div class="chips">${S.typen.map(t=>`<button data-a="pinsel" data-k="${esc(t.id)}" aria-pressed="${malen===t.id}" ${st(t.farbe)}>${esc(t.name)}</button>`).join('')}<button class="btn" data-a="pinsel" data-k="" aria-pressed="${malen===''}">Löschen</button></div>
 <p class="mut">Schicht wählen, dann die Tage im Kalender antippen.</p></div>`}
function drawTyp(){$('v-typ').innerHTML=`<div class="top"><h1>Schichten</h1></div><p class="mut">Tippe eine Schicht an, um Zeiten, Kürzel oder Farbe zu ändern.</p>${S.typen.map(t=>`<button class="row" data-a="typ" data-id="${esc(t.id)}"><span class="tag" ${st(t.farbe)}>${esc(t.kz)}</span><span><strong>${esc(t.name)}</strong><span class="mut">${t.von&&t.bis?`${t.von} bis ${t.bis}, ${+t.pause||0} Min. Pause`:t.arbeit?'Ohne feste Zeit':'Zählt als frei'}</span></span></button>`).join('')}
 <button class="btn" data-a="typneu">Neue Schicht</button> <button class="btn main" data-a="folge">Schichtfolge eintragen</button>`}
function drawAus(){const n=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();let m=0,w=0,g=0;const c={};for(let i=1;i<=n;i++){const s=ym+'-'+p2(i);if(frei(s))g++;for(const x of sch(s,ausP)){m+=dauer(x);c[x.t]=(c[x.t]||0)+1;if(typ(x.t).arbeit)w++}}
 const mx=Math.max(1,...Object.values(c));$('v-aus').innerHTML=`<div class="top"><h1>${MON[+ym.slice(5)-1]} <small>${ym.slice(0,4)}</small></h1><button class="ic" data-a="mm" data-k="-1" aria-label="Vorheriger Monat"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button class="ic" data-a="mm" data-k="1" aria-label="Nächster Monat"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
 <div class="seg">${['a','b'].map(p=>`<button data-a="ausP" data-k="${p}" aria-pressed="${ausP===p}">${esc(name(p))}</button>`).join('')}</div>
 <div class="zahl"><div><div class="big">${(m/60).toLocaleString('de-DE',{maximumFractionDigits:1})}</div><p>Stunden ohne Pausen</p></div><div><div class="big">${w}</div><p>Schichten</p></div><div><div class="big">${g}</div><p>Tage beide frei</p></div></div>
 ${S.typen.filter(t=>c[t.id]).map(t=>`<div class="bar"><span>${esc(t.name)}</span><span><i style="width:${c[t.id]/mx*100}%;background:${esc(t.farbe)}"></i></span><b>${c[t.id]}</b></div>`).join('')||'<p class="mut">In diesem Monat sind keine Schichten eingetragen.</p>'}`}
function drawEin(){$('v-ein').innerHTML=`<div class="top"><h1>Einstellungen</h1></div><h2>Eure Namen</h2><label for="na">Erste Person<input id="na" maxlength="20" value="${esc(S.namen.a)}"></label><label for="nb">Zweite Person<input id="nb" maxlength="20" value="${esc(S.namen.b)}"></label>
 ${['a','b'].map(p=>`<h2 style="margin-top:28px">Farbe für ${esc(name(p))}</h2><div class="sw" style="margin-top:10px">${PF.map((f,i)=>`<button data-a="pf" data-p="${p}" data-k="${f}" aria-label="Farbe ${i+1}" aria-pressed="${f===pf(p)}" style="background:${f};margin:0"></button>`).join('')}</div>`).join('')}
 <h2 style="margin-top:32px">Abgleich</h2><p class="mut" id="stand2" style="margin-top:6px"></p>
 <h2 style="margin-top:32px">Dein Konto</h2><p class="mut" style="margin-top:6px;overflow-wrap:anywhere">${esc(mail)}</p><button class="btn" data-a="pw">Passwort ändern</button> <button class="btn" data-a="raus">Abmelden</button>`}
let mail='';
const NAV=[['kal','Kalender','<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'],['typ','Schichten','<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>'],['aus','Auswertung','<path d="M5 20V11M12 20V4M19 20v-6"/>'],['ein','Einstellungen','<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>']];
function draw(){spanne=null;for(const p of['a','b'])document.documentElement.style.setProperty('--p'+p,pf(p));for(const[k]of NAV)$('v-'+k).hidden=tab!==k;$('nav').innerHTML=NAV.map(([k,n,p])=>`<button data-a="tab" data-k="${k}" ${tab===k?'aria-current="page"':''}><svg viewBox="0 0 24 24">${p}</svg>${n}</button>`).join('');({kal:drawKal,typ:drawTyp,aus:drawAus,ein:drawEin})[tab]();drawTray();standZeigen()}

const wahl=(id,o,v)=>`<div class="seg" id="${id}" data-v="${esc(v)}">${o.map(([k,n])=>`<button type="button" data-a="wahl" data-k="${esc(k)}" aria-pressed="${k===v}">${M(k)}${esc(n)}</button>`).join('')}</div>`;
const PP=()=>[['a',name('a')],['b',name('b')]];
const B={
 termin(a){const e=S.termine.find(x=>x.id===a.id)||{titel:'',p:'ab',date:a.s,to:a.s,ganz:false,von:'18:00',bis:'20:00',wdh:'',ort:'',notiz:''};
  return`<h2>${a.id?'Termin ändern':'Neuer Termin'}</h2><label>Titel<input id="e-titel" maxlength="80" value="${esc(e.titel)}"></label><div class="f">Kategorie<div class="chips" id="e-k" data-v="${esc(e.k||'')}"><button type="button" class="btn" data-a="kat" data-k="" aria-pressed="${!KAT[e.k]}">Keine</button>${Object.entries(KAT).map(([k,[n]])=>`<button type="button" class="btn" data-a="kat" data-k="${k}" aria-pressed="${e.k===k}">${ik(k)}${n}</button>`).join('')}</div></div>
  <label id="e-jl" ${e.k==='geb'?'':'hidden'}>Geburtsjahr, wenn du das Alter sehen willst<input id="e-jahr" type="text" inputmode="numeric" maxlength="4" value="${esc(e.jahr||'')}"></label><div class="f">Für wen${wahl('e-p',[['ab','Gemeinsam'],...PP()],e.p)}</div>
  <div class="two"><label>Von<input type="date" id="e-date" value="${e.date}"></label><label>Bis<input type="date" id="e-to" value="${e.to||e.date}"></label></div><label class="ck"><input type="checkbox" id="e-ganz" ${e.ganz?'checked':''}>Ganztägig</label>
  <div class="two" id="e-z" ${e.ganz?'hidden':''}><label>Beginn<input type="time" id="e-von" value="${e.von||''}"></label><label>Ende<input type="time" id="e-bis" value="${e.bis||''}"></label></div>
  <label>Wiederholen<select id="e-wdh">${[['','Nie'],['w','Jede Woche'],['2','Alle zwei Wochen'],['m','Jeden Monat'],['j','Jedes Jahr']].map(([k,n])=>`<option value="${k}" ${k===(e.wdh||'')?'selected':''}>${n}</option>`).join('')}</select></label><label class="ck" id="e-zl" ${['m','j'].includes(e.wdh)&&e.k!=='geb'?'':'hidden'}><input type="checkbox" id="e-zaehl" ${e.zaehl?'checked':''}>Zeit seit dem ersten Tag mitzählen</label>
  <label>Ort<input id="e-ort" maxlength="80" value="${esc(e.ort)}"></label><label>Notiz<textarea id="e-notiz" maxlength="500">${esc(e.notiz)}</textarea></label>${ende(a.id&&(e.wdh?`<button type="button" class="btn red" data-a="tdelt">Nur diesen Tag löschen</button><button type="button" class="btn red" data-a="tdel">Alle löschen</button>`:`<button type="button" class="btn red" data-a="tdel">Löschen</button>`))}`},
 typ(a){const t=typ(a.id)||{name:'',kz:'',von:'08:00',bis:'16:00',pause:30,farbe:FARB.find(f=>!S.typen.some(x=>x.farbe===f))||FARB[7],arbeit:true};
  return`<h2>${a.id?'Schicht ändern':'Neue Schicht'}</h2><div class="two" style="grid-template-columns:2fr 1fr"><label>Name<input id="t-name" maxlength="20" value="${esc(t.name)}"></label><label>Kürzel<input id="t-kz" maxlength="3" value="${esc(t.kz)}"></label></div>
  <label class="ck"><input type="checkbox" id="t-arbeit" ${t.arbeit?'checked':''}>Zählt als Arbeit</label><div class="two"><label>Beginn<input type="time" id="t-von" value="${t.von}"></label><label>Ende<input type="time" id="t-bis" value="${t.bis}"></label></div>
  <label>Pause in Minuten<input type="number" inputmode="numeric" min="0" max="240" id="t-pause" value="${+t.pause||0}"></label><div class="f">Farbe<div class="sw" id="t-farbe" data-v="${esc(t.farbe)}">${FARB.map((f,i)=>`<button type="button" data-a="farbe" data-k="${f}" aria-label="Farbe ${i+1}" aria-pressed="${f===t.farbe}" style="background:${f}"></button>`).join('')}<label class="eig" aria-pressed="${!FARB.includes(t.farbe)}" ${FARB.includes(t.farbe)?'':`style="background:${esc(t.farbe)}"`}><input type="color" id="t-eigen" aria-label="Eigene Farbe wählen" value="${esc(t.farbe)}"></label></div><span class="mut">Das bunte Feld ist für eine eigene Farbe.</span></div>${ende(a.id&&'<button type="button" class="btn red" data-a="ydel">Löschen</button>')}`},
 schicht(a){const x=find(a),[v,b]=zeit(x);return`<h2>${esc(typ(x.t).name)}, ${esc(name(x.p))}</h2><p class="mut">${esc(lang(a.s,{weekday:'long',day:'numeric',month:'long'}))}. Änderungen gelten nur für diesen Tag.</p><div class="two"><label>Beginn<input type="time" id="s-von" value="${v}"></label><label>Ende<input type="time" id="s-bis" value="${b}"></label></div><label>Notiz<textarea id="s-n" maxlength="300">${esc(x.n)}</textarea></label>${ende('<button type="button" class="btn red" data-a="sdel">Entfernen</button>')}`},
 folge(a){return`<h2>Schichtfolge eintragen</h2><p class="mut">Tippe die Schichten in der Reihenfolge an, in der sie sich wiederholen.</p><div class="f">Für wen${wahl('f-p',PP(),'a')}</div><div class="folge" id="f-folge" data-v="${esc(a.f||'')}"></div>
  <div class="sw">${S.typen.map(t=>`<button type="button" style="width:auto;padding:0 14px;font-weight:700;background:${esc(t.farbe)};color:${tx(t.farbe)}" data-a="fplus" data-k="${esc(t.id)}">${esc(t.name)}</button>`).join('')}<button type="button" class="btn" style="width:auto" data-a="fplus" data-k="-">Frei</button><button type="button" class="btn red" style="width:auto" data-a="fmin">Letzte entfernen</button></div>
  <div class="two"><label>Ab wann<input type="date" id="f-ab" value="${sel}"></label><label>Wie lange<select id="f-w">${[[4,'4 Wochen'],[12,'3 Monate'],[26,'6 Monate'],[52,'1 Jahr'],[104,'2 Jahre']].map(([k,n])=>`<option value="${k}" ${k===12?'selected':''}>${n}</option>`).join('')}</select></label></div>
  <label class="ck"><input type="checkbox" id="f-er" checked>Vorhandene Schichten in dieser Zeit ersetzen</label>${ende('','Eintragen')}`}};
const ende=(x,t='Speichern')=>`<p id="err" role="alert" style="color:var(--acc);font-weight:600" hidden></p><div class="end"><button type="submit" class="btn main">${t}</button><button type="button" class="btn" data-a="zu">Abbrechen</button></div>${x?`<div class="end">${x}</div>`:''}`;
const auf=(k,a={})=>{offen={k,a};$('form').innerHTML=B[k](a);if(k==='folge')malFolge();if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
const zu=()=>{offen=null;$('dlg').close()},err=t=>{$('err').textContent=t;$('err').hidden=false};
function malFolge(){const l=($('f-folge').dataset.v||'').split(',').filter(Boolean);$('f-folge').innerHTML=l.map(k=>k==='-'?'<span class="tag o" style="--f:var(--line)">–</span>':typ(k)?`<span class="tag" ${st(typ(k).farbe)}>${esc(typ(k).kz)}</span>`:'').join('')||'<span class="mut">Noch leer</span>'}
const find=a=>(S.tage[a.s]||[]).find(x=>x.p===a.p&&x.t===a.t);
const setz=(s,l)=>{if(l.length)S.tage[s]=l;else delete S.tage[s]};
$('form').onsubmit=ev=>{ev.preventDefault();const{k,a}=offen,v=i=>$(i).value.trim();
 if(k==='termin'){if(!v('e-titel'))return err('Bitte einen Titel eingeben.');if(!v('e-date'))return err('Bitte ein Datum wählen.');const kat=$('e-k').dataset.v,jj=new Date().getFullYear();let jahr=0;if(kat==='geb'){const x=v('e-jahr');if(x&&!(/^\d{4}$/.test(x)&&+x>=1900&&+x<=jj))return err('Bitte das Geburtsjahr mit vier Ziffern eingeben, zum Beispiel 1967.');jahr=+x||(+v('e-date').slice(0,4)<jj-1?+v('e-date').slice(0,4):0)}const to=v('e-to')||v('e-date');if(to<v('e-date'))return err('Das Ende liegt vor dem Anfang.');const g=$('e-ganz').checked;
  const n={titel:v('e-titel'),p:$('e-p').dataset.v,date:v('e-date'),to,ganz:g,von:g?'':v('e-von'),bis:g?'':v('e-bis'),wdh:v('e-wdh'),ort:v('e-ort'),notiz:v('e-notiz'),zaehl:$('e-zaehl').checked&&['m','j'].includes(v('e-wdh'))&&kat!=='geb'||undefined,k:kat||undefined,jahr:jahr||undefined};zu();if(!a.id){sel=n.date;ym=sel.slice(0,7)}
  tun(()=>{const e=S.termine.find(x=>x.id===a.id);e?Object.assign(e,n):S.termine.push({id:uid(),ex:[],...n})},'Termin gespeichert')}
 if(k==='typ'){if(!v('t-name'))return err('Bitte einen Namen eingeben.');const n={name:v('t-name'),kz:v('t-kz')||v('t-name')[0],von:v('t-von'),bis:v('t-bis'),pause:Math.max(0,+v('t-pause')||0),farbe:$('t-farbe').dataset.v,arbeit:$('t-arbeit').checked};zu();tun(()=>{const t=typ(a.id);t?Object.assign(t,n):S.typen.push({id:uid(),o:Math.max(-1,...S.typen.map(x=>x.o??0))+1,...n})},'Schicht gespeichert')}
 if(k==='schicht'){const x=find(a),b=v('s-von'),c=v('s-bis'),n=v('s-n');zu();if(!x||!typ(x.t))return meldung('Die Schicht wurde inzwischen gelöscht');const t=typ(x.t);tun(()=>{delete x.von;delete x.bis;if(b!==t.von)x.von=b;if(c!==t.bis)x.bis=c;if(n)x.n=n;else delete x.n},'Gespeichert')}
 if(k==='folge'){const f=$('f-folge').dataset.v.split(',').filter(Boolean),ab=v('f-ab'),w=+v('f-w'),p=$('f-p').dataset.v,er=$('f-er').checked;if(!f.length)return err('Tippe zuerst mindestens eine Schicht an.');if(!ab)return err('Bitte ein Startdatum wählen.');zu();sel=ab;ym=ab.slice(0,7);tab='kal';
  tun(()=>{for(let i=0;i<w*7;i++){const s=add(ab,i),l=(S.tage[s]||[]).filter(x=>!(er&&x.p===p)),t=f[i%f.length];if(t!=='-'&&!l.some(x=>x.p===p&&x.t===t))l.push({p,t});setz(s,l)}},'Schichtfolge eingetragen')}};
const mm=n=>{const d=new Date(+ym.slice(0,4),+ym.slice(5)-1+n,1);ym=iso(d).slice(0,7);const h=heute();sel=ym===h.slice(0,7)?h:ym+'-01';draw()};
const A={
 tab:d=>{tab=d.k;draw();document.querySelector('main').scrollTop=0},wer:d=>{wer=d.k;draw()},mm:d=>mm(+d.k),
 tag:d=>{const s=d.s;if(malen===null){sel=s;if(s.slice(0,7)!==ym)ym=s.slice(0,7);return draw()}sel=s;
  tun(()=>{let l=S.tage[s]||[];if(malen==='')l=l.filter(x=>x.p!==malP);else if(l.some(x=>x.p===malP&&x.t===malen))l=l.filter(x=>!(x.p===malP&&x.t===malen));else l=[...l,{p:malP,t:malen}];setz(s,l)})},
 malen:()=>{malen=S.typen[0]?.id??'';if(wer!=='ab')malP=wer;draw();document.querySelector('main').scrollTop=0},fertig:()=>{malen=null;draw()},malP:d=>{malP=d.k;if(wer!=='ab')wer=malP;draw()},pinsel:d=>{const x=document.querySelector('#tray .chips').scrollLeft;malen=d.k;draw();document.querySelector('#tray .chips').scrollLeft=x},
 neu:()=>auf('termin',{s:sel}),termin:d=>auf('termin',{id:d.id,s:d.s}),schicht:d=>auf('schicht',{s:sel,p:d.p,t:d.t}),typ:d=>auf('typ',{id:d.id}),typneu:()=>auf('typ'),folge:()=>auf('folge'),zu,
 wahl:(d,b)=>{b.parentNode.dataset.v=d.k;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)},farbe:(d,b)=>A.wahl(d,b),
 fplus:d=>{const f=$('f-folge');f.dataset.v=[f.dataset.v,d.k].filter(Boolean).join(',');malFolge()},fmin:()=>{const f=$('f-folge');f.dataset.v=f.dataset.v.split(',').slice(0,-1).join(',');malFolge()},
 tdel:()=>{const i=offen.a.id;zu();tun(()=>S.termine=S.termine.filter(x=>x.id!==i),'Termin gelöscht')},tdelt:()=>{const{id,s}=offen.a;zu();tun(()=>{const e=S.termine.find(x=>x.id===id);(e.ex=e.ex||[]).push(s)},'Dieser Tag ist gelöscht')},
 ydel:()=>{const i=offen.a.id;zu();tun(()=>{S.typen=S.typen.filter(x=>x.id!==i);for(const s in S.tage)setz(s,S.tage[s].filter(x=>x.t!==i))},'Schicht gelöscht')},sdel:()=>{const{s,p,t}=offen.a;zu();tun(()=>setz(s,(S.tage[s]||[]).filter(x=>!(x.p===p&&x.t===t))),'Schicht entfernt')},
 undo:()=>{if(undo.length){for(const[k,x]of undo.pop())Abgleich.setze(S,k,x===null?null:JSON.parse(x));S.typen.sort((a,b)=>(a.o??99)-(b.o??99));save();draw()}$('toast').hidden=true}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset,b)});
$('prev').onclick=()=>mm(-1);$('next').onclick=()=>mm(1);$('heute').onclick=()=>{sel=heute();ym=sel.slice(0,7);draw()};
$('dlg').addEventListener('cancel',()=>offen=null);$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))zu()});
document.addEventListener('change',e=>{if(e.target.id==='e-wdh')katForm();if(e.target.id==='e-ganz')$('e-z').hidden=e.target.checked;if(e.target.id==='e-date'&&$('e-to').value<e.target.value)$('e-to').value=e.target.value;if(e.target.id==='t-arbeit'&&!e.target.checked){$('t-von').value='';$('t-bis').value=''}});
document.addEventListener('input',e=>{if(e.target.id==='t-eigen'){const l=e.target.parentNode;l.dataset.k=e.target.value;l.style.background=e.target.value;A.wahl({k:e.target.value},l);return}const k={na:'a',nb:'b'}[e.target.id];if(k){S.namen[k]=e.target.value.trim()||(k==='a'?'Person 1':'Person 2');save()}});
let x0,y0;$('grid').addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});$('grid').addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0;if(Math.abs(x)>60&&Math.abs(y)<50)mm(x<0?1:-1)});
$('wk').innerHTML=['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<span>${x}</span>`).join('');
A.kf=d=>{const x=$('kf').scrollLeft;kf=d.k;draw();if($('kf'))$('kf').scrollLeft=x};
A.kat=(d,b)=>{A.wahl(d,b);if(d.k==='geb'){$('e-wdh').value='j';$('e-ganz').checked=true;$('e-z').hidden=true}katForm()};
const katForm=()=>{const g=$('e-k').dataset.v==='geb';$('e-jl').hidden=!g;$('e-zl').hidden=g||!['m','j'].includes($('e-wdh').value)};
A.pf=d=>tun(()=>{(S.farben=S.farben||{})[d.p]=d.k},'Farbe geändert');A.ausP=d=>{ausP=d.k;draw()};

// Kein Zoomen, auch nicht mit zwei Fingern oder Doppeltippen
for(const e of['gesturestart','gesturechange','dblclick'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});

// ---------- Anmeldung und Abgleich ----------
const URL_='https://kywxgdvamncbopivlxzm.supabase.co',KEY='sb_publishable_2IjPljNFAf17vuWv8VpFYg_XLiKD6_q';
const db=window.supabase.createClient(URL_,KEY,{auth:{detectSessionInUrl:false}});
function standZeigen(){const n=sync?sync.offen():0,t=status==='ok'&&!n?'Alles gespeichert und abgeglichen.':status==='offline'?`Kein Internet.${n?` ${n===1?'Eine Änderung wird':n+' Änderungen werden'} nachgeschickt.`:''}`:status==='fehler'?`Der Abgleich klappt gerade nicht.${n?' Deine Änderungen sind auf diesem Gerät gespeichert.':''} Neuer Versuch läuft von selbst.`:'Wird abgeglichen.';
 $('stand').textContent=t;$('stand').hidden=!['offline','fehler'].includes(status);if($('stand2'))$('stand2').textContent=t}
const vonAussen=()=>{sichern();const e=document.activeElement;if(tab==='ein'&&e?.tagName==='INPUT')return;const c=document.querySelector('#tray .chips')?.scrollLeft||0;draw();const x=document.querySelector('#tray .chips');if(x)x.scrollLeft=c};
function los(m,email){hh=m.haushalt;ich=m.person;malP=ausP=ich;mail=email||'';let d;try{d=JSON.parse(localStorage.getItem(K))}catch{}
 if(d&&d.haushalt===hh&&d.S?.v===2){S=d.S;meta=d.meta}else{S=leer();meta=null}
 $('start').hidden=true;$('app').hidden=false;draw();sync?.ende();
 sync=Abgleich.starte({db,haushalt:hh,hole:()=>S,speichere:{laden:()=>meta,sichern:x=>{meta=x;sichern()}},gezeigt:vonAussen,zustand:(s,e)=>{status=s;if(e)console.warn('Abgleich',e.message||e);standZeigen()}})}
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),alsApp=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const link=(location.hash.match(/^#einladung-([A-Za-z0-9-]{12,16})$/)||[])[1]||'';
const feld=(id,l,x)=>`<label for="${id}">${l}<input id="${id}" ${x}></label>`;
function zeigStart(art){$('app').hidden=true;$('start').hidden=false;const kopf='<img src="icon-192.png" alt=""><h1>';
 $('startin').innerHTML=art==='hilfe'?`${kopf}Schichtplaner installieren</h1><ol><li>Öffne diese Seite in <strong>Safari</strong>.</li><li>Tippe auf <strong>Teilen</strong>, das Quadrat mit dem Pfeil. Manchmal steckt es hinter den drei Punkten.</li><li>Wähle <strong>Zum Home-Bildschirm</strong> und dann <strong>Hinzufügen</strong>.</li><li>Öffne die App über das neue Symbol${link?' und gib dort diesen Einladungscode ein':''}.</li></ol>${link?`<div class="code">${esc(link)}</div><button class="btn main" data-a="kopier">Code kopieren</button>`:''}<button class="btn" data-a="start" data-k="${link?'neu':'login'}">Ohne Installieren weiter</button>`
 :art==='neu'?`${kopf}Einladung annehmen</h1><p class="mut">Der Code gilt nur einmal. Danach meldest du dich mit E-Mail und Passwort an.</p><form id="k-neu" novalidate>${feld('k-code','Einladungscode',`autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(link)}"`)}${feld('k-name','Dein Name im Kalender','maxlength="20" autocomplete="given-name"')}${feld('k-mail','E-Mail','type="email" autocomplete="username" autocapitalize="none"')}${feld('k-pw','Neues Passwort, mindestens 10 Zeichen','type="password" autocomplete="new-password"')}<p id="k-err" role="alert" style="color:var(--acc);font-weight:600" hidden></p><button class="btn main" type="submit">Konto anlegen</button><button class="btn" type="button" data-a="start" data-k="login">Ich habe schon ein Konto</button></form>`
 :`${kopf}Schichtplaner</h1><form id="k-login" novalidate>${feld('k-mail','E-Mail','type="email" autocomplete="username" autocapitalize="none"')}${feld('k-pw','Passwort','type="password" autocomplete="current-password"')}<p id="k-err" role="alert" style="color:var(--acc);font-weight:600" hidden></p><button class="btn main" type="submit">Anmelden</button><button class="btn" type="button" data-a="start" data-k="neu">Ich habe einen Einladungscode</button></form>`}
A.start=d=>zeigStart(d.k);A.kopier=async(d,b)=>{try{await navigator.clipboard.writeText(link);b.textContent='Kopiert'}catch{b.textContent='Halte den Code gedrückt, um ihn zu kopieren'}};
const TXT={code:'Der Code stimmt nicht oder wurde schon benutzt.',email:'Bitte prüfe die E-Mail-Adresse.',passwort:'Das Passwort braucht mindestens 10 Zeichen.',vorhanden:'Für diese E-Mail gibt es schon ein Konto.',server:'Das hat nicht geklappt. Bitte versuche es gleich noch einmal.',netz:'Keine Verbindung zum Internet.'};
async function anmelden(email,password,name_){const{data,error}=await db.auth.signInWithPassword({email,password});if(error)return error.status===400?'E-Mail oder Passwort stimmt nicht.':error.status?TXT.server:TXT.netz;return rein(data.session,name_)}
async function rein(s,name_){const{data,error}=await db.from('planer_mitglied').select('haushalt,person').eq('user_id',s.user.id).maybeSingle();if(error)return TXT.server;if(!data)return'Dieses Konto gehört zu keinem Kalender.';
 try{localStorage.setItem(K+'-ich',JSON.stringify({...data,mail:s.user.email,uid:s.user.id}))}catch{}los(data,s.user.email);if(name_){await sync.jetzt();S.namen[data.person]=name_;save();draw()}return''}
document.addEventListener('submit',async e=>{if(!['k-neu','k-login'].includes(e.target.id))return;e.preventDefault();const w=i=>$(i).value,k=t=>{const x=$('k-err');if(x){x.textContent=t;x.hidden=!t}},b=e.target.querySelector('[type=submit]');k('');b.disabled=true;
 try{const m=w('k-mail').trim(),p=w('k-pw');if(e.target.id==='k-login')return k(await anmelden(m,p));const n=w('k-name').trim();if(!n)return k('Bitte gib deinen Namen ein.');if(p.length<10)return k(TXT.passwort);
  let r;try{r=await fetch(URL_+'/functions/v1/planer-konto',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({code:w('k-code'),email:m,passwort:p})})}catch{return k(TXT.netz)}
  const d=await r.json().catch(()=>({}));if(!r.ok)return k(TXT[d.fehler]||TXT.server);k(await anmelden(m,p,n))}catch{k(TXT.server)}finally{b.disabled=false}});
B.pw=()=>`<h2>Passwort ändern</h2><label for="p-neu">Neues Passwort, mindestens 10 Zeichen<input type="password" id="p-neu" autocomplete="new-password"></label>${ende('')}`;A.pw=()=>auf('pw');
const alt=$('form').onsubmit;$('form').onsubmit=async e=>{if(offen?.k!=='pw')return alt(e);e.preventDefault();const p=$('p-neu').value;if(p.length<10)return err(TXT.passwort);const{error}=await db.auth.updateUser({password:p});if(error)return err('Das hat nicht geklappt. Melde dich einmal ab und wieder an und versuche es dann noch einmal.');zu();meldung('Passwort geändert')};
function meldung(t){$('toast').innerHTML=`<span style="padding:11px 0">${esc(t)}</span>`;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,4000)}
A.raus=async()=>{if(sync.offen()){await sync.jetzt();if(sync.offen())return meldung('Es sind noch Änderungen nicht gesendet. Bitte erst mit dem Internet verbinden.')}sync.ende();sync=null;await db.auth.signOut({scope:'local'});for(const k of[K,K+'-ich'])localStorage.removeItem(k);S=leer();undo=[];tab='kal';zeigStart('login')};

(async()=>{let i;try{i=JSON.parse(localStorage.getItem(K+'-ich'))}catch{}const{data:{session}}=await db.auth.getSession();
 if(i&&(session||navigator.onLine===false)&&(!session||session.user.id===i.uid))los(i,i.mail);
 else if(session){const f=await rein(session);if(f){zeigStart('login');$('k-err').textContent=f;$('k-err').hidden=false}}
 else zeigStart(ios&&!alsApp?'hilfe':link?'neu':'login');
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
}
