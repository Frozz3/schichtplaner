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
const nsw='switch'in HTMLInputElement.prototype;document.documentElement.classList.toggle('nsw',nsw);
const ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;let gleitet=false,nachher=false;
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

const PFEIL='<svg class="pf" viewBox="0 0 8 14" aria-hidden="true"><path d="m1.500 1.500 5 5.500-5 5.500"/></svg>';
// Umschalter: der helle Knopf gleitet zur Auswahl
const daumen=el=>{const b=el?.querySelector('[aria-pressed=true]');if(!b?.offsetWidth)return;el.style.setProperty('--x',b.offsetLeft+'px');el.style.setProperty('--w',b.offsetWidth+'px');if(!el.classList.contains('an'))requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('an')))};
const wisch=(row,weg)=>`<div class="wisch mitbild">${row}<button class="weg" tabindex="-1" ${weg}>Löschen</button></div>`;
function blatt(ym){
 const[y,m]=ym.split('-').map(Number);
 const e=ym+'-01',a=add(e,-wd(e)),n=Math.ceil((wd(e)+new Date(y,m,0).getDate())/7)*7;let h='';
 for(let i=0;i<n;i++){const s=add(a,i),f=FT(s),l=sch(s,wer),T=ter(s,wer),bo=wer==='ab'&&frei(s);
  h+=`<button class="d${s.slice(0,7)!==ym?' out':''}${bo?' both':''}${f?' hol':''}${s===sel?' sel':''}${s===heute()?' now':''}" data-a="tag" data-s="${s}" aria-label="${esc(lang(s,{weekday:'long',day:'numeric',month:'long'})+(f?', '+f:'')+l.map(x=>', '+name(x.p)+' '+typ(x.t).name).join('')+T.map(e=>', Termin '+(e.p==='ab'?'gemeinsam':name(e.p))+': '+titel(e,s)).join('')+(bo?', beide frei':''))}"><b><span>${+s.slice(8)}</span>${bo?HERZ:''}</b>${l.slice(0,3).map(x=>`<span class="c${wer==='ab'&&x.p==='b'?' o':''}" ${st(typ(x.t).farbe)}>${esc(wer==='ab'?typ(x.t).kz:typ(x.t).name)}</span>`).join('')}${T.length?`<span class="dots">${T.slice(0,3).map(e=>e.k==='geb'?ik('geb',`style="color:var(--${e.p==='ab'?'acc':'p'+e.p})"`):M(e.p)).join('')}</span>`:''}</button>`}
 return h}
function drawKal(){if(gleitet){nachher=true;return}
 const[y,m]=ym.split('-').map(Number);$('mon').innerHTML=`${MON[m-1]} <small>${y}</small>`;
 const sig=name('a')+'|'+name('b'),w=$('who');if(w.dataset.sig!==sig){w.dataset.sig=sig;w.innerHTML=[['ab','Beide'],['a',name('a')],['b',name('b')]].map(([k,n])=>`<button data-a="wer" data-k="${k}">${M(k)}${esc(n)}</button>`).join('')}
 for(const b of w.children)b.setAttribute('aria-pressed',b.dataset.k===wer);daumen(w);
 $('grid').innerHTML=blatt(ym);
 const f=FT(sel),l=sch(sel,wer),T=ter(sel,wer),z=zuzweit(sel),ganz=frei(sel);
 const katn=Object.keys(KAT).filter(k=>S.termine.some(e=>e.k===k));if(kf&&!katn.includes(kf))kf='';
 let next='';for(let i=kf?0:1,c=0,max=kf?15:4;i<(kf?365:60)&&c<max;i++){const s=add(heute(),i);for(const x of ter(s,wer)){if(c>=max)break;if(kf&&x.k!==kf||s!==x.date&&x.to!==x.date&&trifft(x,add(s,-1)))continue;c++;next+=terRow(x,s,true)}}
 let nf='';for(let i=1;i<90;i++){const s=add(heute(),i);if(frei(s)){nf=s;break}}
 $('day').innerHTML=`<h2>${esc(lang(sel,{weekday:'long',day:'numeric',month:'long'}))}</h2>${f?`<p class="mut">${esc(f)}</p>`:''}`+
 (malen!==null?'':`${z.length||ganz?`<div class="zu">${HERZ}<span><strong>${ganz?'Ihr habt beide frei':'Zeit zu zweit'}</strong><br>${ganz?'Den ganzen Tag':z.map(r=>r[0]<=480?'bis '+hm(r[1]):r[1]>=1380?'ab '+hm(r[0]):hm(r[0])+' bis '+hm(r[1])).join(' und ')+' Uhr'}</span></div>`:''}
 <div class="li">${l.map(x=>{const t=typ(x.t),[a,b]=zeit(x);return wisch(`<button class="row" data-a="schicht" data-p="${x.p}" data-t="${esc(x.t)}"><span class="tag${x.p==='b'?' o':''}" ${st(t.farbe)}>${esc(t.kz)}</span><span><strong>${esc(t.name)}</strong><span class="mut">${esc(name(x.p))}${a&&b?`, ${a} bis ${b}`:''}${x.n?'<br>'+esc(x.n):''}</span></span>${PFEIL}</button>`,`data-a="wegS" data-p="${x.p}" data-t="${esc(x.t)}"`)}).join('')}${T.map(x=>terRow(x,sel)).join('')}
 <button class="row tat mitbild" data-a="neu"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span>Termin eintragen</span></button><button class="row tat mitbild" data-a="malen"><svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg><span>Schichten eintragen</span></button></div>
 <h2 style="margin-top:30px">Demnächst</h2>${nf?`<p class="mut">Nächster freier Tag für euch beide: ${esc(lang(nf,{weekday:'long',day:'numeric',month:'long'}))}</p>`:''}${katn.length?`<div class="chips" id="kf"><button class="btn" data-a="kf" data-k="" aria-pressed="${!kf}">Alle</button>${katn.map(k=>`<button class="btn" data-a="kf" data-k="${k}" aria-pressed="${kf===k}">${ik(k)}${KAT[k][0]}</button>`).join('')}</div>`:''}${next?`<div class="li">${next}</div>`:`<p class="mut" style="padding-top:10px">${kf?'Hier steht noch nichts an.':'Keine Termine in den nächsten Wochen.'}</p>`}`)}
const alter=(x,s)=>x.k==='geb'&&x.jahr&&+s.slice(0,4)>x.jahr?'wird '+(+s.slice(0,4)-x.jahr):'';
const terRow=(x,s,dat)=>wisch(`<button class="row" data-a="termin" data-id="${esc(x.id)}" data-s="${s}"><span class="tag t${!dat&&KAT[x.k]?' voll '+x.p:''}">${dat?`${+s.slice(8)}.${+s.slice(5,7)}.`:ik(x.k)||M(x.p)}</span><span><strong>${dat?ik(x.k):''}${esc(titel(x,s))}</strong><span class="mut sub">${x.p==='ab'?`<span class="pill ab">${M('ab')}Gemeinsam</span>`:`<span class="pill" style="background:${esc(pf(x.p))};color:${tx(pf(x.p))}">${esc(name(x.p))}</span>`}${esc([alter(x,s),x.ganz||!x.von?(x.k==='geb'?'':'Ganztägig'):x.von+(x.bis?' bis '+x.bis:''),x.ort].filter(Boolean).join(', '))}</span></span>${PFEIL}</button>`,`data-a="wegT" data-id="${esc(x.id)}" data-s="${s}"`);
function drawTray(){const an=malen!==null&&tab==='kal';$('tray').hidden=!an;$('nav').hidden=an;$('app').classList.toggle('malt',an);if(!an)return;
 $('tray').innerHTML=`<div><div style="display:flex;gap:10px;align-items:center"><div class="seg" style="flex:1">${['a','b'].map(p=>`<button data-a="malP" data-k="${p}" aria-pressed="${malP===p}">${M(p)}${esc(name(p))}</button>`).join('')}</div><button class="tx fett" data-a="fertig">Fertig</button></div>
 <div class="chips">${S.typen.map(t=>`<button data-a="pinsel" data-k="${esc(t.id)}" aria-pressed="${malen===t.id}" ${st(t.farbe)}>${esc(t.name)}</button>`).join('')}<button class="btn" data-a="pinsel" data-k="" aria-pressed="${malen===''}">Löschen</button></div>
 <p class="mut">Schicht wählen, dann die Tage im Kalender antippen.</p></div>`;daumen($('tray').querySelector('.seg'))}
function drawTyp(){$('v-typ').innerHTML=`<div class="top"><h1>Schichten</h1></div><div class="li">${S.typen.map(t=>wisch(`<button class="row" data-a="typ" data-id="${esc(t.id)}"><span class="tag" ${st(t.farbe)}>${esc(t.kz)}</span><span><strong>${esc(t.name)}</strong><span class="mut">${t.von&&t.bis?`${t.von} bis ${t.bis}, ${+t.pause||0} Min. Pause`:t.arbeit?'Ohne feste Zeit':'Zählt als frei'}</span></span>${PFEIL}</button>`,`data-a="wegY" data-id="${esc(t.id)}"`)).join('')}<button class="row tat mitbild" data-a="typneu"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span>Neue Schicht</span></button></div><p class="lf">Tippe eine Schicht an, um Zeiten, Kürzel oder Farbe zu ändern.</p>
 <div class="li" style="margin-top:26px"><button class="row tat mitbild" data-a="folge"><svg viewBox="0 0 24 24"><path d="M17 3l4 4-4 4M21 7H8a4 4 0 0 0-4 4M7 21l-4-4 4-4M3 17h13a4 4 0 0 0 4-4"/></svg><span>Schichtfolge eintragen</span></button></div><p class="lf">Für Schichten, die sich nach einem festen Muster wiederholen.</p>`}
function drawAus(){const n=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();let m=0,w=0,g=0;const c={};for(let i=1;i<=n;i++){const s=ym+'-'+p2(i);if(frei(s))g++;for(const x of sch(s,ausP)){m+=dauer(x);c[x.t]=(c[x.t]||0)+1;if(typ(x.t).arbeit)w++}}
 const mx=Math.max(1,...Object.values(c)),ba=S.typen.filter(t=>c[t.id]).map(t=>`<div class="bar"><span>${esc(t.name)}</span><span><i style="width:${c[t.id]/mx*100}%;background:${esc(t.farbe)}"></i></span><b>${c[t.id]}</b></div>`).join('');$('v-aus').innerHTML=`<div class="top"><h1>${MON[+ym.slice(5)-1]} <small>${ym.slice(0,4)}</small></h1><button class="ic" data-a="mm" data-k="-1" aria-label="Vorheriger Monat"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button class="ic" data-a="mm" data-k="1" aria-label="Nächster Monat"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
 <div class="seg">${['a','b'].map(p=>`<button data-a="ausP" data-k="${p}" aria-pressed="${ausP===p}">${M(p)}${esc(name(p))}</button>`).join('')}</div>
 <div class="li"><div class="zahl"><div><div class="big">${(m/60).toLocaleString('de-DE',{maximumFractionDigits:1})}</div><p>Stunden ohne Pausen</p></div><div><div class="big">${w}</div><p>Schichten</p></div><div><div class="big">${g}</div><p>Tage beide frei</p></div></div></div>
 ${ba?`<div class="li" style="padding:6px 0">${ba}</div>`:'<p class="lf">In diesem Monat sind keine Schichten eingetragen.</p>'}`;daumen($('v-aus').querySelector('.seg'))}
function drawEin(){$('v-ein').innerHTML=`<div class="top"><h1>Einstellungen</h1></div>${['a','b'].map(p=>`<h3 class="lh">${p==='a'?'Erste Person':'Zweite Person'}</h3><div class="li"><label class="z"><span>Name</span><input class="re" id="n${p}" maxlength="20" autocomplete="off" value="${esc(S.namen[p])}"></label><div class="z block"><span>Farbe</span><div class="sw">${PF.map((f,i)=>`<button data-a="pf" data-p="${p}" data-k="${f}" aria-label="Farbe ${i+1}" aria-pressed="${f===pf(p)}" style="background:${f}"></button>`).join('')}</div></div></div>`).join('')}
 <h3 class="lh">Dein Konto</h3><div class="li"><div class="z"><span style="overflow-wrap:anywhere">${esc(mail)}</span></div><button class="row" data-a="pw"><span></span><span style="margin-left:-10px">Passwort ändern</span>${PFEIL}</button></div><p class="lf" id="stand2"></p>
 <div class="li" style="margin-top:26px"><button class="row mitte" data-a="raus">Abmelden</button></div>`}
let mail='';
const NAV=[['kal','Kalender','<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'],['typ','Schichten','<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>'],['aus','Auswertung','<path d="M5 20V11M12 20V4M19 20v-6"/>'],['ein','Einstellungen','<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>']];
function leiste(){const k=tab==='kal';$('li').innerHTML=k?'<button class="tx" data-a="heute">Heute</button>':'';$('kt').textContent=k?`${MON[+ym.slice(5)-1]} ${ym.slice(0,4)}`:NAV.find(n=>n[0]===tab)[1];$('re').innerHTML=(k&&malen===null)||tab==='typ'?`<button class="ic" data-a="${k?'neu':'typneu'}" aria-label="${k?'Neuer Termin':'Schicht hinzufügen'}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>`:''}
function draw(){spanne=null;for(const p of['a','b'])document.documentElement.style.setProperty('--p'+p,pf(p));for(const[k]of NAV)$('v-'+k).hidden=tab!==k;$('app').classList.toggle('gr',tab!=='kal');leiste();$('nav').innerHTML=NAV.map(([k,n,p])=>`<button data-a="tab" data-k="${k}" ${tab===k?'aria-current="page"':''}><svg viewBox="0 0 24 24">${p}</svg>${n}</button>`).join('');({kal:drawKal,typ:drawTyp,aus:drawAus,ein:drawEin})[tab]();drawTray();standZeigen()}

const schalter=(id,an,l,x='')=>`<label class="z" ${x}><span>${l}</span><input type="checkbox" switch id="${id}" ${an?'checked':''}></label>`;
const kopf=(t,ok='Sichern')=>`<div class="sb"><button type="button" class="tx" data-a="ab">Abbrechen</button><h2>${t}</h2><button type="submit" class="tx fett">${ok}</button></div><div class="sk" tabindex="-1"><p id="err" role="alert" hidden></p>`;
const weg=(a,l='Löschen')=>`<div class="li" style="margin-top:26px"><button type="button" class="row mitte" data-a="${a}">${l}</button></div>`;
const wahl=(id,o,v)=>`<div class="seg" id="${id}" data-v="${esc(v)}">${o.map(([k,n])=>`<button type="button" data-a="wahl" data-k="${esc(k)}" aria-pressed="${k===v}">${M(k)}${esc(n)}</button>`).join('')}</div>`;
const PP=()=>[['a',name('a')],['b',name('b')]];
const B={
 termin(a){const e=S.termine.find(x=>x.id===a.id)||{titel:'',p:'ab',date:a.s,to:a.s,ganz:false,von:'18:00',bis:'20:00',wdh:'',ort:'',notiz:''};
  return kopf(a.id?'Termin':'Neuer Termin',a.id?'Sichern':'Hinzufügen')+`<div class="li"><div class="z voll"><input id="e-titel" maxlength="80" placeholder="Titel" aria-label="Titel" enterkeyhint="done" autocomplete="off" value="${esc(e.titel)}"></div><div class="z voll"><input id="e-ort" maxlength="80" placeholder="Ort" aria-label="Ort" enterkeyhint="done" autocomplete="off" value="${esc(e.ort)}"></div></div>
  <div class="li" style="margin-top:22px"><div class="z block"><span>Für wen</span>${wahl('e-p',[['ab','Gemeinsam'],...PP()],e.p)}</div><div class="z block"><span>Kategorie</span><div class="chips" id="e-k" data-v="${esc(e.k||'')}"><button type="button" class="btn" data-a="kat" data-k="" aria-pressed="${!KAT[e.k]}">Keine</button>${Object.entries(KAT).map(([k,[n]])=>`<button type="button" class="btn" data-a="kat" data-k="${k}" aria-pressed="${e.k===k}">${ik(k)}${n}</button>`).join('')}</div></div><label class="z" id="e-jl" ${e.k==='geb'?'':'hidden'}><span>Geburtsjahr</span><input class="re" id="e-jahr" type="text" inputmode="numeric" maxlength="4" placeholder="Optional" value="${esc(e.jahr||'')}"></label></div>
  <div class="li" style="margin-top:22px">${schalter('e-ganz',e.ganz,'Ganztägig')}<div class="z"><span>Beginn</span><input type="date" id="e-date" aria-label="Beginn, Datum" value="${e.date}"><input type="time" id="e-von" aria-label="Beginn, Uhrzeit" value="${e.von||''}" ${e.ganz?'hidden':''}></div><div class="z"><span>Ende</span><input type="date" id="e-to" aria-label="Ende, Datum" value="${e.to||e.date}"><input type="time" id="e-bis" aria-label="Ende, Uhrzeit" value="${e.bis||''}" ${e.ganz?'hidden':''}></div>
  <label class="z"><span>Wiederholen</span><select id="e-wdh">${[['','Nie'],['w','Jede Woche'],['2','Alle zwei Wochen'],['m','Jeden Monat'],['j','Jedes Jahr']].map(([k,n])=>`<option value="${k}" ${k===(e.wdh||'')?'selected':''}>${n}</option>`).join('')}</select></label>${schalter('e-zaehl',e.zaehl,'Zeit seit dem ersten Tag mitzählen',`id="e-zl" ${['m','j'].includes(e.wdh)&&e.k!=='geb'?'':'hidden'}`)}</div>
  <div class="li" style="margin-top:22px"><div class="z voll"><textarea id="e-notiz" maxlength="500" placeholder="Notiz" aria-label="Notiz">${esc(e.notiz)}</textarea></div></div>${a.id?weg('tweg'):''}</div>`},
 typ(a){const t=typ(a.id)||{name:'',kz:'',von:'08:00',bis:'16:00',pause:30,farbe:FARB.find(f=>!S.typen.some(x=>x.farbe===f))||FARB[7],arbeit:true};
  return kopf(a.id?'Schicht':'Neue Schicht',a.id?'Sichern':'Hinzufügen')+`<div class="li"><label class="z"><span>Name</span><input class="re" id="t-name" maxlength="20" placeholder="Zum Beispiel Früh" enterkeyhint="done" autocomplete="off" value="${esc(t.name)}"></label><label class="z"><span>Kürzel</span><input class="re" id="t-kz" maxlength="3" placeholder="F" enterkeyhint="done" autocomplete="off" value="${esc(t.kz)}"></label></div>
  <div class="li" style="margin-top:22px">${schalter('t-arbeit',t.arbeit,'Zählt als Arbeit')}<label class="z"><span>Beginn</span><input type="time" id="t-von" value="${t.von}"></label><label class="z"><span>Ende</span><input type="time" id="t-bis" value="${t.bis}"></label><label class="z"><span>Pause in Minuten</span><input class="re" type="text" inputmode="numeric" maxlength="3" id="t-pause" value="${+t.pause||0}"></label></div>
  <div class="li" style="margin-top:22px"><div class="z block"><span>Farbe</span><div class="sw" id="t-farbe" data-v="${esc(t.farbe)}">${FARB.map((f,i)=>`<button type="button" data-a="farbe" data-k="${f}" aria-label="Farbe ${i+1}" aria-pressed="${f===t.farbe}" style="background:${f}"></button>`).join('')}<label class="eig" aria-pressed="${!FARB.includes(t.farbe)}" ${FARB.includes(t.farbe)?'':`style="background:${esc(t.farbe)}"`}><input type="color" id="t-eigen" aria-label="Eigene Farbe wählen" value="${esc(t.farbe)}"></label></div></div></div><p class="lf">Das bunte Feld ist für eine eigene Farbe.</p>${a.id?weg('yweg'):''}</div>`},
 schicht(a){const x=find(a),[v,b]=zeit(x);return kopf(esc(typ(x.t).name))+`<div class="li"><div class="z"><span>${esc(name(x.p))}</span><span class="mut">${esc(lang(a.s,{weekday:'short',day:'numeric',month:'long'}))}</span></div><label class="z"><span>Beginn</span><input type="time" id="s-von" value="${v}"></label><label class="z"><span>Ende</span><input type="time" id="s-bis" value="${b}"></label></div><p class="lf">Änderungen gelten nur für diesen Tag.</p>
  <div class="li" style="margin-top:22px"><div class="z voll"><textarea id="s-n" maxlength="300" placeholder="Notiz" aria-label="Notiz">${esc(x.n)}</textarea></div></div>${weg('sdel','Schicht entfernen')}</div>`},
 folge(a){return kopf('Schichtfolge','Eintragen')+`<div class="li"><div class="z block"><span>Für wen</span>${wahl('f-p',PP(),ich)}</div></div>
  <div class="li" style="margin-top:22px"><div class="z block"><span>Reihenfolge</span><div class="folge" id="f-folge" data-v="${esc(a.f||'')}"></div></div><div class="z block"><div class="sw">${S.typen.map(t=>`<button type="button" class="lang" style="background:${esc(t.farbe)};color:${tx(t.farbe)}" data-a="fplus" data-k="${esc(t.id)}">${esc(t.name)}</button>`).join('')}<button type="button" class="lang btn" data-a="fplus" data-k="-">Frei</button></div></div><button type="button" class="row mitte" data-a="fmin">Letzte entfernen</button></div><p class="lf">Tippe die Schichten so an, wie sie aufeinander folgen. Danach beginnt es von vorn.</p>
  <div class="li" style="margin-top:22px"><label class="z"><span>Ab wann</span><input type="date" id="f-ab" value="${sel}"></label><label class="z"><span>Wie lange</span><select id="f-w">${[[4,'4 Wochen'],[12,'3 Monate'],[26,'6 Monate'],[52,'1 Jahr'],[104,'2 Jahre']].map(([k,n])=>`<option value="${k}" ${k===12?'selected':''}>${n}</option>`).join('')}</select></label>${schalter('f-er',true,'Vorhandene Schichten ersetzen')}</div></div>`}};
let zuUhr,aktUhr;
const auf=(k,a={})=>{offen={k,a};clearTimeout(zuUhr);const d=$('dlg');d.classList.remove('weggeht','zieht');d.style.transform='';$('form').innerHTML=B[k](a);if(k==='folge')malFolge();if(!d.open)d.showModal();const s=$('form').querySelector('.sk');s.focus({preventScroll:true});s.scrollTop=0;if(!nsw)for(const i of s.querySelectorAll('[switch]'))i.setAttribute('role','switch');for(const x of s.querySelectorAll('.seg'))daumen(x);$('e-k')?.querySelector('[aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})};
const zu=()=>{offen=null;document.activeElement?.blur?.();const d=$('dlg');d.classList.remove('zieht');d.classList.add('weggeht');clearTimeout(zuUhr);zuUhr=setTimeout(()=>{d.close();d.classList.remove('weggeht');d.style.transform=''},ruhig()?0:270)},err=t=>{$('err').textContent=t;$('err').hidden=false;$('form').querySelector('.sk').scrollTop=0};
// Auswahl von unten, wie bei "Löschen?" auf dem iPhone
const aktZu=()=>{const d=$('akt');d.classList.add('weggeht');clearTimeout(aktUhr);aktUhr=setTimeout(()=>{d.close();d.classList.remove('weggeht')},ruhig()?0:240)};
let wahlen=[];const frage=(text,l,ab='Abbrechen')=>{wahlen=l;clearTimeout(aktUhr);const d=$('akt');d.classList.remove('weggeht');d.firstElementChild.innerHTML=`<section><p>${esc(text)}</p>${l.map(([n,,rot],i)=>`<button type="button" data-a="akt" data-k="${i}" class="${rot?'rot':''}">${esc(n)}</button>`).join('')}</section><section><button type="button" class="ab" data-a="aktzu">${ab}</button></section>`;if(!d.open)d.showModal()};
const abbruch=()=>{if(offen?.neu)frage('Deine Änderungen sind noch nicht gesichert.',[['Änderungen verwerfen',zu,1]],'Weiter bearbeiten');else zu()};
function malFolge(){const l=($('f-folge').dataset.v||'').split(',').filter(Boolean);$('f-folge').innerHTML=l.map(k=>k==='-'?'<span class="tag o" style="--f:var(--line)">–</span>':typ(k)?`<span class="tag" ${st(typ(k).farbe)}>${esc(typ(k).kz)}</span>`:'').join('')||'<span class="mut">Noch leer</span>'}
const find=a=>(S.tage[a.s]||[]).find(x=>x.p===a.p&&x.t===a.t);
function loeschT(e,s,direkt){const alle=()=>{offen={k:'',a:{id:e.id,s}};A.tdel()};if(e.wdh)frage('Dieser Termin wiederholt sich.',[['Nur diesen Termin löschen',()=>{offen={k:'',a:{id:e.id,s:beginn(e,s)}};A.tdelt()},1],['Alle Termine löschen',alle,1]]);else if(direkt)alle();else frage('Soll dieser Termin gelöscht werden?',[['Termin löschen',alle,1]])}
// erster Tag des Vorkommens, zu dem der Tag s gehört
const beginn=(e,s)=>{const len=Math.max(0,diff(e.date,e.to||e.date));for(let k=0;k<=len;k++){const t=add(s,-k);if(trifft({...e,to:e.date},t))return t}return s};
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
const rollt={};
const A={
 tab:d=>{const m=document.querySelector('main');if(tab===d.k){if(tab==='kal')A.heute();return m.scrollTo({top:0,behavior:ruhig()?'auto':'smooth'})}rollt[tab]=m.scrollTop;tab=d.k;draw();m.scrollTop=rollt[tab]||0},wer:d=>{wer=d.k;draw()},mm:d=>mm(+d.k),
 tag:d=>{const s=d.s;if(malen===null){sel=s;if(s.slice(0,7)!==ym)ym=s.slice(0,7);return draw()}sel=s;
  tun(()=>{let l=S.tage[s]||[];if(malen==='')l=l.filter(x=>x.p!==malP);else if(l.some(x=>x.p===malP&&x.t===malen))l=l.filter(x=>!(x.p===malP&&x.t===malen));else l=[...l,{p:malP,t:malen}];setz(s,l)})},
 malen:()=>{malen=S.typen[0]?.id??'';if(wer!=='ab')malP=wer;draw();document.querySelector('main').scrollTo({top:0,behavior:ruhig()?'auto':'smooth'})},fertig:()=>{malen=null;draw()},malP:d=>{malP=d.k;if(wer!=='ab')wer=malP;draw()},pinsel:d=>{const x=document.querySelector('#tray .chips').scrollLeft;malen=d.k;draw();document.querySelector('#tray .chips').scrollLeft=x},
 neu:()=>auf('termin',{s:sel}),termin:d=>auf('termin',{id:d.id,s:d.s}),schicht:d=>auf('schicht',{s:sel,p:d.p,t:d.t}),typ:d=>auf('typ',{id:d.id}),typneu:()=>auf('typ'),folge:()=>auf('folge'),zu,
 wahl:(d,b)=>{if(offen)offen.neu=true;b.parentNode.dataset.v=d.k;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);if(b.parentNode.classList.contains('seg'))daumen(b.parentNode)},farbe:(d,b)=>A.wahl(d,b),
 fplus:d=>{offen.neu=true;const f=$('f-folge');f.dataset.v=[f.dataset.v,d.k].filter(Boolean).join(',');malFolge()},fmin:()=>{const f=$('f-folge');f.dataset.v=f.dataset.v.split(',').slice(0,-1).join(',');malFolge()},
 ab:()=>abbruch(),akt:d=>{const f=wahlen[+d.k][1];aktZu();f()},aktzu:()=>aktZu(),heute:()=>{const h=heute(),n=(+h.slice(0,4)-+ym.slice(0,4))*12+(+h.slice(5,7)-+ym.slice(5));if(n)gleite(Math.sign(n),h);else{sel=h;draw()}},
 wegT:d=>{const e=S.termine.find(x=>x.id===d.id);if(!e)return draw();loeschT(e,d.s,true)},tweg:()=>{const e=S.termine.find(x=>x.id===offen.a.id);if(!e)return zu();loeschT(e,offen.a.s,false)},
 wegS:d=>tun(()=>setz(sel,(S.tage[sel]||[]).filter(x=>!(x.p===d.p&&x.t===d.t))),'Schicht entfernt'),wegY:d=>{offen={k:'',a:{id:d.id}};A.yweg()},
 yweg:()=>{const i=offen.a.id,t=typ(i);if(!t)return zu();frage(`„${t.name}“ wird auch an allen Tagen im Kalender gelöscht.`,[['Schicht löschen',()=>{offen={k:'',a:{id:i}};A.ydel()},1]])},
 tdel:()=>{const i=offen.a.id;zu();tun(()=>S.termine=S.termine.filter(x=>x.id!==i),'Termin gelöscht')},tdelt:()=>{const{id,s}=offen.a;zu();tun(()=>{const e=S.termine.find(x=>x.id===id);(e.ex=e.ex||[]).push(s)},'Dieser Tag ist gelöscht')},
 ydel:()=>{const i=offen.a.id;zu();tun(()=>{S.typen=S.typen.filter(x=>x.id!==i);for(const s in S.tage)setz(s,S.tage[s].filter(x=>x.t!==i))},'Schicht gelöscht')},sdel:()=>{const{s,p,t}=offen.a;zu();tun(()=>setz(s,(S.tage[s]||[]).filter(x=>!(x.p===p&&x.t===t))),'Schicht entfernt')},
 undo:()=>{if(undo.length){for(const[k,x]of undo.pop())Abgleich.setze(S,k,x===null?null:JSON.parse(x));S.typen.sort((a,b)=>(a.o??99)-(b.o??99));save();draw()}$('toast').hidden=true}};
document.addEventListener('click',e=>{if(schluck){schluck=false;e.preventDefault();e.stopPropagation();return}if(offeneZeile&&!e.target.closest('dialog')){const w=e.target.closest('.weg');zeileZu();if(!w)return}const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset,b)});
$('prev').onclick=()=>gleite(-1);$('next').onclick=()=>gleite(1);
$('dlg').addEventListener('cancel',e=>{e.preventDefault();abbruch()});$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))abbruch()});$('akt').addEventListener('cancel',e=>{e.preventDefault();aktZu()});$('akt').addEventListener('click',e=>{if(e.target===$('akt')||e.target===$('akt').firstElementChild)aktZu()});
document.addEventListener('change',e=>{if(e.target.id==='e-wdh')katForm();if(e.target.id==='e-ganz')ganzForm(e.target.checked);if(e.target.id==='e-von'){const v=e.target.dataset.alt,b=$('e-bis');if(v&&b.value&&e.target.value){const d=(min(b.value)-min(v)+1440)%1440;b.value=hm(min(e.target.value)+d)}e.target.dataset.alt=e.target.value}if(e.target.id==='e-date'&&$('e-to').value<e.target.value)$('e-to').value=e.target.value;if(e.target.id==='t-arbeit'&&!e.target.checked){$('t-von').value='';$('t-bis').value=''}});
document.addEventListener('focusin',e=>{if(e.target.id==='e-von')e.target.dataset.alt=e.target.value});
document.addEventListener('input',e=>{if(offen&&e.target.closest('#form'))offen.neu=true;if(e.target.id==='t-eigen'){const l=e.target.parentNode;l.dataset.k=e.target.value;l.style.background=e.target.value;A.wahl({k:e.target.value},l);return}const k={na:'a',nb:'b'}[e.target.id];if(k){S.namen[k]=e.target.value.trim()||(k==='a'?'Person 1':'Person 2');save()}});
const ganzForm=g=>{$('e-von').hidden=$('e-bis').hidden=g};
// ---------- Bewegungen ----------
// Monate gleiten zur Seite. Der Nachbarmonat wird erst gezeichnet, wenn man ihn braucht.
const ymPlus=n=>iso(new Date(+ym.slice(0,4),+ym.slice(5)-1+n,1)).slice(0,7);
function nachbar(n,z){const v=$('spur').querySelector(`.neben[data-n="${n}"]`);if(v&&!z)return v;v?.remove();const el=document.createElement('div');el.className='grid neben';el.dataset.n=n;el.style.left=n*100+'%';el.innerHTML=blatt(z||ymPlus(n));$('spur').append(el);return el}
function ruhe(n,ziel){const s=$('spur');s.style.transition='';s.style.transform='';$('pager').style.height='';$('pager').style.transition='';for(const x of s.querySelectorAll('.neben'))x.remove();gleitet=false;const war=nachher;nachher=false;if(n){if(ziel){sel=ziel;ym=ziel.slice(0,7);draw()}else mm(n)}else if(war)draw()}
let fertigU;function gleite(n,ziel){if(gleitet==='fliegt'){clearTimeout(fertigU);fertigJetzt()}if(ruhig())return ruhe(n,ziel);const s=$('spur'),p=$('pager'),el=n?nachbar(n,ziel?.slice(0,7)):$('grid');p.style.height=p.offsetHeight+'px';gleitet='fliegt';p.offsetHeight;p.style.transition='height .34s var(--feder)';s.style.transition='transform .34s var(--feder)';p.style.height=el.offsetHeight+'px';s.style.transform=`translateX(${-n*100}%)`;fertigJetzt=()=>ruhe(n,ziel);fertigU=setTimeout(()=>fertigJetzt(),350)}
let fertigJetzt=()=>{};
// Zeile nach links wischen zeigt "Löschen"
let offeneZeile=null,schluck=false,g=null,langU;
const zeileZu=()=>{if(!offeneZeile)return;const z=offeneZeile;offeneZeile=null;z.classList.add('ruht');z.querySelector('.row').style.transform='';z.style.setProperty('--zug','0px')};
document.addEventListener('touchstart',e=>{clearTimeout(langU);schluck=false;if(e.touches.length>1){if(g?.art)ende();g=null;return}const t=e.target,p=e.touches[0];
 if(offeneZeile&&!offeneZeile.contains(t)){zeileZu();schluck=true;setTimeout(()=>schluck=false,400)}
 const nah=q=>t.closest?.(q);g={x:p.clientX,y:p.clientY,lx:p.clientX,ly:p.clientY,lt:e.timeStamp,vx:0,vy:0,chips:nah('.chips'),wisch:nah('.wisch'),sk:nah('.sk'),sb:nah('.sb'),dlg:nah('#dlg'),pager:nah('#pager'),feld:t.tagName==='TEXTAREA'};
 // auch am Element selbst lauschen: wird es unterwegs neu gezeichnet, kämen die Bewegungen sonst nicht mehr an
 const ab=()=>{t.removeEventListener('touchmove',zug);for(const n of['touchend','touchcancel'])t.removeEventListener(n,fertig)},fertig=x=>{ab();ende(x)};t.addEventListener('touchmove',zug,{passive:false});for(const n of['touchend','touchcancel'])t.addEventListener(n,fertig);
 const d=nah('#grid .d');if(d&&malen===null)langU=setTimeout(()=>{if(g&&!g.art){schluck=true;sel=d.dataset.s;draw();auf('termin',{s:sel})}},480)},{passive:true});
const gesehen=new WeakSet();
function zug(e){if(gesehen.has(e))return;gesehen.add(e);if(!g||e.touches.length>1)return;const p=e.touches[0],dx=p.clientX-g.x,dy=p.clientY-g.y,dt=Math.max(1,e.timeStamp-g.lt);g.vx=(p.clientX-g.lx)/dt;g.vy=(p.clientY-g.ly)/dt;g.lx=p.clientX;g.ly=p.clientY;g.lt=e.timeStamp;
 if(!g.art){if(Math.hypot(dx,dy)<8)return;clearTimeout(langU);const quer=Math.abs(dx)>Math.abs(dy)*1.2,z=g.wisch,sk=g.sk;
  if(g.chips)g.art='x';else if(quer&&z&&(dx<0||z===offeneZeile)){g.art='zeile';g.z=z;g.r=z.querySelector('.row');g.ab=z===offeneZeile?-90:0;if(!g.ab)zeileZu();z.classList.remove('ruht')}
  else if(quer&&g.pager){if(gleitet==='fliegt'){clearTimeout(fertigU);fertigJetzt()}g.art='monat';gleitet='zieht';g.b=$('pager').offsetWidth;$('pager').style.height=$('pager').offsetHeight+'px'}
  else if(!quer&&dy>0&&g.dlg&&(g.sb||sk&&sk.scrollTop<=0&&!g.feld)){g.art='blatt';g.y=p.clientY;$('dlg').classList.add('zieht')}else g.art='x'}
 if(g.art==='x')return;if(e.cancelable)e.preventDefault();
 if(g.art==='zeile'){let v=Math.min(0,g.ab+dx);g.v=v;g.r.style.transform=`translateX(${v}px)`;g.z.style.setProperty('--zug',-v+'px')}
 if(g.art==='monat'){nachbar(dx<0?1:-1);$('spur').style.transform=`translateX(${dx}px)`;g.dx=dx}
 if(g.art==='blatt'){g.dy=Math.max(0,p.clientY-g.y);$('dlg').style.transform=`translateY(${g.dy}px)`}}
document.addEventListener('touchmove',zug,{passive:false});
function ende(){const w=g;g=null;clearTimeout(langU);if(!w||!w.art||w.art==='x')return;schluck=true;setTimeout(()=>schluck=false,60);
 if(w.art==='zeile'){w.z.classList.add('ruht');const b=w.z.offsetWidth;if(w.v<-b*.6){w.r.style.transform='translateX(-100%)';w.z.style.setProperty('--zug',b+'px');const k=w.z.querySelector('.weg');offeneZeile=w.z;setTimeout(()=>{offeneZeile=null;A[k.dataset.a](k.dataset);if($('akt').open){w.r.style.transform='';w.z.style.setProperty('--zug','0px')}},ruhig()?0:200)}
  else if(w.v<-45||w.vx<-.4&&w.v<-12){w.r.style.transform='translateX(-90px)';w.z.style.setProperty('--zug','90px');offeneZeile=w.z}else{offeneZeile=w.z;zeileZu()}}
 if(w.art==='monat'){const x=w.dx||0;gleite(x<-w.b*.35||w.vx<-.3&&x<0?1:x>w.b*.35||w.vx>.3&&x>0?-1:0)}
 if(w.art==='blatt'){$('dlg').classList.remove('zieht');if(w.dy>140||w.vy>.6&&w.dy>20){if(offen?.neu)$('dlg').style.transform='';abbruch()}else $('dlg').style.transform=''}}
document.addEventListener('touchend',ende);document.addEventListener('touchcancel',ende);
document.querySelector('main').addEventListener('scroll',e=>$('app').classList.toggle('unter',e.target.scrollTop>38),{passive:true});
addEventListener('resize',()=>{for(const x of document.querySelectorAll('.seg'))daumen(x)});
// Tastatur: das Feld bleibt sichtbar
window.visualViewport?.addEventListener('resize',()=>{const k=Math.max(0,innerHeight-visualViewport.height);document.documentElement.style.setProperty('--kb',k>80?k+'px':'0px');const a=document.activeElement;if(k>80&&a?.closest('.sk'))a.scrollIntoView({block:'center'});else if(k<=80)scrollTo(0,0)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.closest('#form')&&offen?.k!=='pw'){e.preventDefault();e.target.blur()}});
$('wk').innerHTML=['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<span>${x}</span>`).join('');
A.kf=d=>{const x=$('kf').scrollLeft;kf=d.k;draw();if($('kf'))$('kf').scrollLeft=x};
A.kat=(d,b)=>{A.wahl(d,b);b.scrollIntoView({inline:'center',block:'nearest',behavior:ruhig()?'auto':'smooth'});if(d.k==='geb'){$('e-wdh').value='j';$('e-ganz').checked=true;ganzForm(true)}katForm()};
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
B.pw=()=>kopf('Passwort ändern')+`<div class="li"><div class="z voll"><input type="password" id="p-neu" autocomplete="new-password" placeholder="Neues Passwort" aria-label="Neues Passwort"></div></div><p class="lf">Mindestens 10 Zeichen.</p></div>`;A.pw=()=>auf('pw');
const alt=$('form').onsubmit;$('form').onsubmit=async e=>{if(offen?.k!=='pw')return alt(e);e.preventDefault();const p=$('p-neu').value;if(p.length<10)return err(TXT.passwort);const{error}=await db.auth.updateUser({password:p});if(error)return err('Das hat nicht geklappt. Melde dich einmal ab und wieder an und versuche es dann noch einmal.');zu();meldung('Passwort geändert')};
function meldung(t){$('toast').innerHTML=`<span style="padding:11px 0">${esc(t)}</span>`;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,4000)}
A.raus=()=>frage('Deine Einträge bleiben gespeichert. Zum Anmelden brauchst du E-Mail und Passwort.',[['Abmelden',abmelden,1]]);
const abmelden=async()=>{if(sync.offen()){await sync.jetzt();if(sync.offen())return meldung('Es sind noch Änderungen nicht gesendet. Bitte erst mit dem Internet verbinden.')}sync.ende();sync=null;await db.auth.signOut({scope:'local'});for(const k of[K,K+'-ich'])localStorage.removeItem(k);S=leer();undo=[];tab='kal';zeigStart('login')};

(async()=>{let i;try{i=JSON.parse(localStorage.getItem(K+'-ich'))}catch{}const{data:{session}}=await db.auth.getSession();
 if(i&&(session||navigator.onLine===false)&&(!session||session.user.id===i.uid))los(i,i.mail);
 else if(session){const f=await rein(session);if(f){zeigStart('login');$('k-err').textContent=f;$('k-err').hidden=false}}
 else zeigStart(ios&&!alsApp?'hilfe':link?'neu':'login');
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
}
