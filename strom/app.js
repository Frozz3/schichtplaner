'use strict';
if(document.body.dataset.app!=='strom'){
 // Der Schichtplaner hat aus seinem Speicher geantwortet, weil er diese Adresse noch nicht kannte. Seine neue Version lässt sie durch.
 const w=navigator.serviceWorker,neu=()=>location.reload();w?.addEventListener('controllerchange',neu);w?.getRegistrations().then(l=>Promise.all(l.map(r=>r.update().catch(()=>{}))));setTimeout(neu,6000);
}else{
const $=i=>document.getElementById(i),K='strom',R=window.Rechner,{f,datum}=R;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),heute=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,I=d=>`<svg class="s" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const BLITZ=I('<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>'),LISTE=I('<path d="M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01"/>'),EURO=I('<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500a4.500 4.500 0 1 0 0 7M7.500 11h5M7.500 13.500h5"/>'),ACHTUNG=I('<path d="M12 3.500 2.500 20h19zM12 10v4.500M12 17.300v.01"/>'),PLUS=I('<path d="M12 5v14M5 12h14"/>');
const TABS=[['ueb','Übersicht',BLITZ],['abl','Ablesungen',LISTE],['tar','Tarif',EURO]],leer=()=>({v:1,ab:{},tarif:null});
const MO=['Jan','Feb','März','Apr','Mai','Juni','Juli','Aug','Sep','Okt','Nov','Dez'];
let S=leer(),meta=null,sync=null,status='laedt',uid='',mail='',tab='ueb',offen=null,zuUhr,aktUhr,meldU;
const sichern=()=>{try{localStorage.setItem(K,JSON.stringify({uid,S,meta}))}catch{meldung('Der Speicher auf diesem Gerät ist voll')}};
const save=()=>{sichern();sync?.geaendert();standZeigen()};
const meldung=(t,zurueck)=>{const x=$('toast');clearTimeout(meldU);x.innerHTML=`<span>${esc(t)}</span>${zurueck?'<button>Rückgängig</button>':''}`;x.hidden=false;if(zurueck)x.querySelector('button').onclick=()=>{x.hidden=true;zurueck()};meldU=setTimeout(()=>x.hidden=true,zurueck?6000:2600)};
const tun=(wie,t)=>{const alt=JSON.stringify(S);wie();save();draw();if(t)meldung(t,()=>{S=JSON.parse(alt);save();draw()})};

// ---------- Ansichten ----------
function draw(){$('nav').innerHTML=TABS.map(([k,n,i])=>`<button data-a="tab" data-k="${k}"${k===tab?' aria-current="page"':''}>${i}${n}</button>`).join('');
 for(const[k,n]of TABS){$('v-'+k).hidden=k!==tab;if(k===tab)$('kt').textContent=k==='ueb'?'Strom':n}
 $('ein').hidden=tab==='tar';$('re').innerHTML='';({ueb:drawUeb,abl:drawAbl,tar:drawTar})[tab]();standZeigen();unter()}
const unter=()=>$('app').classList.toggle('unter',document.querySelector('main').scrollTop>38);
const leerBild=(t,p,b='')=>`<div class="karte leer">${BLITZ}<h2>${t}</h2><p class="mut">${p}</p>${b}</div>`;
function drawUeb(){const l=R.liste(S.ab),j=R.jahr(S.ab,S.tarif),a=R.abschnitte(l);let h='<h1>Strom</h1><p class="mut" id="stand" role="status" hidden></p>';
 if(!S.tarif)h+=leerBild('Tarif fehlt noch','Mit deinen Preisen rechnet die App aus, ob du etwas zurückbekommst oder nachzahlst.','<button class="btn main" data-a="tab" data-k="tar">Tarif eintragen</button>');
 else if(!j)h+=leerBild('Noch zu wenig Ablesungen','Für die Hochrechnung braucht es mindestens zwei Zählerstände an verschiedenen Tagen.');
 else h+=`<div class="karte saldo"><p class="mut">${j.saldo>=0?'Voraussichtliches Guthaben':'Voraussichtliche Nachzahlung'}</p><b class="${j.saldo>=0?'gut':'nach'}">${f(Math.abs(j.saldo),0)} €</b><p class="mut">Abrechnung bis ${datum(j.ende)}: etwa ${f(j.kosten,0)} € Kosten, ${f(j.abschlaege,0)} € Abschläge.</p></div>
 <div class="karte vier">${[['Pro Tag',f(j.proTag,2),'kWh im Schnitt'],['Seit '+datum(j.basis),f(j.verbrauch),'kWh verbraucht'],['Hochrechnung',f(j.hoch,0),'kWh im ganzen Jahr'],['Zählerstand',f(j.letzte.s),'kWh am '+datum(j.letzte.d)]].map(([t,z,e])=>`<div><p>${t}</p><strong>${z}</strong><p>${e}</p></div>`).join('')}</div>
 <div class="karte"><h2>Verbrauch im Abrechnungsjahr</h2><p class="lese" id="l-jahr"></p><div class="dia" id="d-jahr"></div></div>`;
 if(a.length)h+='<div class="karte"><h2>Verbrauch pro Tag</h2><p class="lese" id="l-tag"></p><div class="dia" id="d-tag"></div></div>';
 $('v-ueb').innerHTML=h;if(j)diaJahr(j,l);if(a.length)diaTag(a.slice(-12))}
// glatte Schritte für die Achse
const schritte=max=>{const r=max/4,z=10**Math.floor(Math.log10(r)),s=[1,2,2.5,5,10].map(x=>x*z).find(x=>x>=r),l=[];for(let i=0;i*s<max*1.0001||i<2;i++)l.push(i*s);if(l[l.length-1]<max)l.push(l.length*s);return l};
function monate(von,bis,x,breit){const l=[];let[y,m]=von.split('-').map(Number);if(+von.slice(8)>1)m++;for(;;){if(m>12){m=1;y++}const d=`${y}-${p2(m)}-01`;if(d>bis)break;l.push([x(d),MO[m-1]]);m++}const n=Math.max(1,Math.ceil(l.length*36/breit));return l.filter((_,i)=>i%n===0)}
function rahmen(id,H,von,bis,max,rechts){const el=$(id),W=el.clientWidth||340,li=38,ob=10,un=24,y1=schritte(max),top=y1[y1.length-1],n=R.zwischen(von,bis)||1,x=d=>li+R.zwischen(von,d)/n*(W-li-rechts),y=v=>H-un-v/top*(H-un-ob);
 return{el,W,H,x,y,un,ob,li,rechts,grund:y1.map(v=>`<line class="netz" x1="${li}" x2="${W-rechts}" y1="${y(v)}" y2="${y(v)}"/><text x="${li-7}" y="${y(v)+4}" text-anchor="end">${v.toLocaleString('de-DE')}</text>`).join('')+monate(von,bis,x,W-li-rechts).map(([a,t])=>`<text x="${a}" y="${H-6}"${a>W-rechts-16?' text-anchor="end"':''}>${t}</text>`).join('')}}
function diaJahr(j,l){const plan=S.tarif.plan,max=Math.max(j.hoch,j.verbrauch,plan,1),end=j.verbrauch+j.proTag*j.rest,k=rahmen('d-jahr',250,j.beginn,j.ende,max,84),{x,y,W}=k;
 const pk=[{d:j.basis,v:0,s:j.basisStand},...l.filter(a=>a.d>j.basis).map(a=>({d:a.d,v:a.s-j.basisStand,s:a.s}))];
 // Namen stehen direkt an den Linien. Liegen sie zu dicht, rücken sie auseinander
 let yh=y(end)+4,yp=y(plan)+4;if(plan>0&&Math.abs(yh-yp)<32){const m=(yh+yp)/2,o=yh<=yp?-16:16;yh=m+o;yp=m-o}const nm=(t,w,yy)=>`<text class="name" x="${W-78}" y="${yy-3}">${t}</text><text x="${W-78}" y="${yy+11}">${f(w,0)} kWh</text>`;
 k.el.innerHTML=`<svg viewBox="0 0 ${W} ${k.H}" height="${k.H}" role="img" aria-label="Verbraucht sind ${f(j.verbrauch)} Kilowattstunden, hochgerechnet ${f(j.hoch,0)} im Jahr. Geplant sind ${f(plan,0)}.">${k.grund}${plan>0?`<line class="plan" x1="${x(j.beginn)}" y1="${y(0)}" x2="${x(j.ende)}" y2="${y(plan)}"/>${nm('Plan',plan,yp)}`:''}<line class="hoch" x1="${x(j.letzte.d)}" y1="${y(j.verbrauch)}" x2="${x(j.ende)}" y2="${y(end)}"/>${nm('Erwartet',end,yh)}<path class="ist" d="M${pk.map(p=>x(p.d)+' '+y(p.v)).join('L')}"/>${pk.map(p=>`<circle cx="${x(p.d)}" cy="${y(p.v)}" r="5"/>`).join('')}<g class="zeig"></g></svg>`;
 const ruhe=`Bis ${datum(j.letzte.d)}: ${f(j.verbrauch)} kWh`;$('l-jahr').textContent=ruhe;
 tippen(k,pk.map(p=>x(p.d)),i=>{const p=pk[i];$('l-jahr').textContent=i<0?ruhe:`Bis ${datum(p.d)}: ${f(p.v)} kWh`;return i<0?'':`<line class="faden" x1="${x(p.d)}" x2="${x(p.d)}" y1="${k.ob}" y2="${k.H-k.un}"/><circle cx="${x(p.d)}" cy="${y(p.v)}" r="7"/>`})}
function diaTag(a){const k=rahmen('d-tag',190,a[0].von,a[a.length-1].bis,Math.max(...a.map(q=>q.proTag),1),4),{x,y}=k,n=a.length-1,satz=(q,z)=>`${z?'Zuletzt ':''}${f(q.proTag,2)} kWh, ${datum(q.von)} bis ${datum(q.bis)}`;
 const balken=i=>a.map((q,m)=>{const x0=x(q.von)+1,b=Math.max(2,x(q.bis)-x(q.von)-2),v=Math.max(0,q.proTag),h=y(0)-y(v),r=Math.min(4,b/2,h);return`<rect class="b${m===(i<0?n:i)?' jetzt':''}" x="${x0}" y="${y(v)}" width="${b}" height="${h}" rx="${r}"/>${h>r?`<rect class="b${m===(i<0?n:i)?' jetzt':''}" x="${x0}" y="${y(0)-r}" width="${b}" height="${r}"/>`:''}`}).join('');
 k.el.innerHTML=`<svg viewBox="0 0 ${k.W} ${k.H}" height="${k.H}" role="img" aria-label="${satz(a[n],1)}">${k.grund}<g class="zeig">${balken(-1)}</g></svg>`;$('l-tag').textContent=satz(a[n],1);
 tippen(k,a.map(q=>(x(q.von)+x(q.bis))/2),i=>{$('l-tag').textContent=i<0?satz(a[n],1):satz(a[i],i===n);return balken(i)},px=>a.findIndex(q=>px>=x(q.von)&&px<=x(q.bis)))}
// Antippen oder darüberfahren zeigt den nächsten Wert
function tippen(k,xs,zeig,treffer){const s=k.el.firstElementChild,g=s.querySelector('.zeig');let alt=-1;const an=i=>{if(i!==alt){alt=i;g.innerHTML=zeig(i)}},bei=e=>{const b=s.getBoundingClientRect(),px=(e.clientX-b.left)*k.W/b.width;let i=treffer?treffer(px):-1;if(i<0){let m=1e9;xs.forEach((x,n)=>{const d=Math.abs(x-px);if(d<m){m=d;i=n}})}an(i)};
 s.addEventListener('pointerdown',bei);s.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)bei(e)});s.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')an(-1)})}
function drawAbl(){const l=R.liste(S.ab),a=new Map(R.abschnitte(l).map(x=>[x.bis,x]));
 $('v-abl').innerHTML='<h1>Ablesungen</h1><p class="mut" id="stand" role="status" hidden></p>'+(l.length?`<div class="li">${l.reverse().map(x=>{const s=a.get(x.d);return`<div class="wisch"><button class="row" data-a="aendern" data-d="${x.d}"><span><strong>${datum(x.d)}</strong><small>${s?`${f(s.kwh)} kWh in ${s.tage} ${s.tage===1?'Tag':'Tagen'}, ${f(s.proTag,2)} pro Tag`:'Erste Ablesung'}</small></span><b>${f(x.s)}</b></button><button class="weg" tabindex="-1" data-a="loeschen" data-d="${x.d}">Löschen</button></div>`}).join('')}</div><p class="lf">Tippe auf eine Ablesung, um sie zu ändern.</p>`:leerBild('Keine Ablesungen','Trag deinen ersten Zählerstand ein.'))}
const FELD=[['arbeit','Arbeitspreis','ct/kWh'],['grund','Grundpreis','€/Monat'],['abschlag','Abschlag','€/Monat'],['plan','Geplanter Verbrauch','kWh/Jahr']];
const tarifNeu=()=>({beginn:R.liste(S.ab)[0]?.d||heute(),arbeit:0,grund:0,abschlag:0,anzahl:12,plan:0});
function drawTar(){const t=S.tarif||tarifNeu(),z=k=>{const[,n,e]=FELD.find(x=>x[0]===k);return`<label class="z"><span>${n}</span><input class="re" inputmode="decimal" enterkeyhint="done" autocomplete="off" data-f="${k}" value="${t[k]?R.eingabe(t[k]):''}" placeholder="0"><i>${e}</i></label>`};
 $('v-tar').innerHTML=`<h1>Tarif</h1><p class="lh" style="margin-top:0">Preise</p><div class="li">${z('arbeit')}${z('grund')}</div><p class="lh">Abschlag und Abrechnung</p><div class="li">${z('abschlag')}<div class="z"><span>Abschläge im Jahr</span><div class="stufe"><button data-a="stufe" data-k="-1" aria-label="Ein Abschlag weniger">−</button><b>${t.anzahl}</b><button data-a="stufe" data-k="1" aria-label="Ein Abschlag mehr">+</button></div></div>${z('plan')}<label class="z"><span>Abrechnungsbeginn</span><input type="date" id="t-beginn" value="${t.beginn}"></label></div><p class="lf">Das Abrechnungsjahr wechselt von selbst mit der ersten Ablesung nach dem Stichtag.</p>
 <p class="lh">Sicherung</p><div class="li"><button class="row tat" data-a="export">Sicherung speichern</button><button class="row tat" data-a="import">Sicherung einspielen</button></div><p class="lf">Auch Sicherungen aus der alten iPhone-App lassen sich hier einspielen.</p>
 <p class="lh">Konto</p><div class="li"><div class="z"><span style="overflow-wrap:anywhere">${esc(mail)}</span></div><button class="row rot" data-a="abmelden">Abmelden</button></div><p class="lf" id="stand2"></p>`}
const setzeTarif=(k,w)=>{S.tarif={...(S.tarif||tarifNeu()),[k]:w};save()};
document.addEventListener('input',e=>{const k=e.target.dataset?.f;if(k){const w=e.target.value.trim()===''?0:R.lies(e.target.value);if(w!==null)setzeTarif(k,w)}if(e.target.id==='e-s'||e.target.id==='e-d')pruefForm()});
document.addEventListener('change',e=>{if(e.target.id==='t-beginn'){if(R.tag(e.target.value))setzeTarif('beginn',e.target.value);else e.target.value=(S.tarif||tarifNeu()).beginn}if(e.target.id==='e-d')pruefForm();if(e.target.dataset?.f){const w=(S.tarif||tarifNeu())[e.target.dataset.f];e.target.value=w?R.eingabe(w):''}});

// ---------- Fenster ----------
const eing=()=>{const s=R.lies($('e-s').value),d=$('e-d').value;return s!==null&&R.tag(d)&&d<=heute()?{s,d}:null};
const satz=h=>h.art==='vorhanden'?`Für diesen Tag gibt es schon ${f(h.s)} kWh. Der Wert wird ersetzt.`:h.art==='kleiner'?`Kleiner als am ${datum(h.d)} (${f(h.s)} kWh).`:h.art==='groesser'?`Größer als am ${datum(h.d)} (${f(h.s)} kWh).`:`Das wären ${f(h.jetzt)} kWh pro Tag statt sonst ${f(h.sonst)}. Vielleicht ein Tippfehler?`;
function pruefForm(){const n=eing(),ohne=offen?.d,d=$('e-d').value,l=R.liste(S.ab).filter(x=>x.d!==ohne),v=l.filter(x=>x.d<d).pop(),h=n?R.pruefe(n.d,n.s,S.ab,ohne):[];$('e-ok').disabled=!n;
 $('e-vor').textContent=d>heute()?'Das Datum liegt in der Zukunft.':v?`Davor: ${f(v.s)} kWh am ${datum(v.d)}`:'';
 const kwh=n&&v?n.s-v.s:-1,t=v&&n?R.zwischen(v.d,n.d):0;$('e-info').innerHTML=(kwh>=0?`<div class="li"><div class="z"><span>Seitdem verbraucht</span><b>${f(kwh)} kWh</b></div><div class="z"><span>Pro Tag</span><b>${f(kwh/t,2)} kWh</b></div></div>`:'')+(h.length?`<div class="li" style="margin-top:14px" role="status">${h.map(x=>`<div class="hin">${ACHTUNG}<span>${satz(x)}</span></div>`).join('')}</div>`:'');return h}
function auf(d){offen={d,anfang:d?R.eingabe(S.ab[d]):''};clearTimeout(zuUhr);const x=$('dlg');x.classList.remove('weggeht','zieht');x.style.transform='';
 $('form').innerHTML=`<div class="sb"><button type="button" class="tx" data-a="ab">Abbrechen</button><h2>${d?'Ablesung ändern':'Zählerstand'}</h2><button type="submit" class="tx fett" id="e-ok">Sichern</button></div><div class="sk"><div class="li"><label class="gross"><input id="e-s" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="0" aria-label="Zählerstand in Kilowattstunden" value="${offen.anfang}"><span>kWh</span></label><label class="z"><span>Abgelesen am</span><input type="date" id="e-d" max="${heute()}" value="${d||heute()}"></label></div><p class="lf" id="e-vor"></p><div id="e-info"></div>${d?`<div class="li" style="margin-top:14px"><button type="button" class="row rot" data-a="loeschen" data-d="${d}">Ablesung löschen</button></div>`:''}</div>`;
 if(!x.open)x.showModal();$('e-s').focus();pruefForm()}
const zu=()=>{offen=null;document.activeElement?.blur?.();const d=$('dlg');d.classList.remove('zieht');d.classList.add('weggeht');clearTimeout(zuUhr);zuUhr=setTimeout(()=>{d.close();d.classList.remove('weggeht');d.style.transform=''},ruhig()?0:270)};
const aktZu=()=>{const d=$('akt');d.classList.add('weggeht');clearTimeout(aktUhr);aktUhr=setTimeout(()=>{d.close();d.classList.remove('weggeht')},ruhig()?0:240)};
let wahlen=[];const frage=(text,l,ab='Abbrechen')=>{wahlen=l;clearTimeout(aktUhr);const d=$('akt');d.classList.remove('weggeht');d.firstElementChild.innerHTML=`<section><p>${esc(text)}</p>${l.map(([n,,rot],i)=>`<button type="button" data-a="akt" data-k="${i}" class="${rot?'rot':''}">${esc(n)}</button>`).join('')}</section><section><button type="button" class="ab" data-a="aktzu">${ab}</button></section>`;if(!d.open)d.showModal()};
const abbruch=()=>{if(offen&&$('e-s').value.trim()!==offen.anfang)frage('Der Zählerstand ist noch nicht gesichert.',[['Verwerfen',zu,1]],'Weiter bearbeiten');else zu()};
$('form').onsubmit=e=>{e.preventDefault();const n=eing();if(!n)return;const h=pruefForm(),alt=offen.d,ok=()=>{zu();tun(()=>{if(alt)delete S.ab[alt];S.ab[n.d]=n.s},'Zählerstand gesichert')};if(h.length)frage(h.map(satz).join('\n'),[['Trotzdem sichern',ok]],'Zurück');else ok()};
const A={tab:d=>{const g=tab===d.k;tab=d.k;zeileWeg();draw();document.querySelector('main').scrollTo({top:0,behavior:g&&!ruhig()?'smooth':'auto'});unter()},neu:()=>auf(),aendern:d=>{if(S.ab[d.d]!==undefined)auf(d.d)},ab:abbruch,aktzu:aktZu,akt:d=>{const w=wahlen[d.k];aktZu();w?.[1]()},
 loeschen:d=>{const s=S.ab[d.d];if(s===undefined)return;zeileZu();frage(`${f(s)} kWh vom ${datum(d.d)} löschen?`,[['Löschen',()=>{if(offen)zu();tun(()=>{delete S.ab[d.d]},'Ablesung gelöscht')},1]])},
 stufe:d=>{const n=(S.tarif||tarifNeu()).anzahl+ +d.k;if(n<1||n>12)return;setzeTarif('anzahl',n);document.querySelector('.stufe b').textContent=n},
 export:async()=>{const n=`Strom-${heute()}.json`,b=new File([R.alsDatei(S.ab,S.tarif)],n,{type:'application/json'});if(navigator.canShare?.({files:[b]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[b]})}catch(e){if(e.name!=='AbortError')meldung('Das Speichern hat nicht geklappt')}return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)},
 import:()=>{$('datei').value='';$('datei').click()},
 abmelden:()=>{const n=sync?.offen()||0;frage(n?`${n===1?'Eine Änderung ist':n+' Änderungen sind'} noch nicht übertragen und ${n===1?'geht':'gehen'} beim Abmelden verloren.`:'Deine Daten bleiben in deinem Konto gespeichert.',[['Abmelden',async()=>{sync?.ende();sync=null;try{await db.auth.signOut({scope:'local'})}catch{}for(const k of[K,K+'-ich',K+'-auth'])localStorage.removeItem(k);S=leer();meta=null;tab='ueb';zeigStart()},1]])}};
$('datei').onchange=async e=>{const x=e.target.files[0];if(!x)return;let d;try{d=R.ausDatei(await x.text())}catch{return frage('Diese Datei ist keine lesbare Strom-Sicherung.',[],'OK')}const n=Object.keys(d.ab).length,m=Object.keys(S.ab).length;
 frage(`Die Sicherung enthält ${n} Ablesungen. Sie ersetzt deine jetzigen ${m}${d.tarif?' und den Tarif':''}.`,[['Alles ersetzen',()=>tun(()=>{S.ab=d.ab;if(d.tarif)S.tarif=d.tarif},'Sicherung eingespielt'),1]])};
document.addEventListener('click',e=>{if(schluck){e.preventDefault();e.stopPropagation();return}const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset,b)},true);
$('dlg').addEventListener('cancel',e=>{e.preventDefault();abbruch()});$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))abbruch()});$('akt').addEventListener('cancel',e=>{e.preventDefault();aktZu()});$('akt').addEventListener('click',e=>{if(e.target===$('akt')||e.target===$('akt').firstElementChild)aktZu()});

// ---------- Wischen ----------
let offeneZeile=null,schluck=false,g=null;
function zeileWeg(){offeneZeile=null}
const zeileZu=()=>{if(!offeneZeile)return;const z=offeneZeile;offeneZeile=null;z.classList.add('ruht');z.querySelector('.row').style.transform='';z.style.setProperty('--zug','0px')};
document.addEventListener('touchstart',e=>{schluck=false;if(e.touches.length>1){g=null;return}const t=e.target,p=e.touches[0],nah=q=>t.closest?.(q);if(offeneZeile&&!offeneZeile.contains(t)&&!nah('dialog')){zeileZu();schluck=true;setTimeout(()=>schluck=false,400)}
 g={x:p.clientX,y:p.clientY,lx:p.clientX,ly:p.clientY,lt:e.timeStamp,vx:0,vy:0,wisch:nah('.wisch'),sk:nah('.sk'),sb:nah('.sb'),dlg:nah('#dlg')}},{passive:true});
document.addEventListener('touchmove',e=>{if(!g||e.touches.length>1)return;const p=e.touches[0],dx=p.clientX-g.x,dy=p.clientY-g.y,dt=Math.max(1,e.timeStamp-g.lt);g.vx=(p.clientX-g.lx)/dt;g.vy=(p.clientY-g.ly)/dt;g.lx=p.clientX;g.ly=p.clientY;g.lt=e.timeStamp;
 if(!g.art){if(Math.hypot(dx,dy)<8)return;const quer=Math.abs(dx)>Math.abs(dy)*1.2,z=g.wisch;if(quer&&z&&(dx<0||z===offeneZeile)){g.art='zeile';g.z=z;g.r=z.querySelector('.row');g.ab=z===offeneZeile?-90:0;if(!g.ab)zeileZu();z.classList.remove('ruht')}else if(!quer&&dy>0&&g.dlg&&(g.sb||g.sk&&g.sk.scrollTop<=0)){g.art='blatt';g.y=p.clientY;$('dlg').classList.add('zieht')}else g.art='x'}
 if(g.art==='x')return;if(e.cancelable)e.preventDefault();
 if(g.art==='zeile'){g.v=Math.min(0,g.ab+dx);g.r.style.transform=`translateX(${g.v}px)`;g.z.style.setProperty('--zug',-g.v+'px')}else{g.dy=Math.max(0,p.clientY-g.y);$('dlg').style.transform=`translateY(${g.dy}px)`}},{passive:false});
function ende(){const w=g;g=null;if(!w||!w.art||w.art==='x')return;schluck=true;setTimeout(()=>schluck=false,60);
 if(w.art==='zeile'){w.z.classList.add('ruht');offeneZeile=w.z;if(w.v<-45||w.vx<-.4&&w.v<-12){w.r.style.transform='translateX(-90px)';w.z.style.setProperty('--zug','90px')}else zeileZu()}
 else{$('dlg').classList.remove('zieht');$('dlg').style.transform='';if(w.dy>140||w.vy>.6&&w.dy>20)abbruch()}}
document.addEventListener('touchend',ende);document.addEventListener('touchcancel',ende);
document.querySelector('main').addEventListener('scroll',unter,{passive:true});let breite=innerWidth;addEventListener('resize',()=>{if(innerWidth!==breite){breite=innerWidth;if(!$('app').hidden&&tab==='ueb')drawUeb(),standZeigen()}});
window.visualViewport?.addEventListener('resize',()=>{const k=Math.max(0,innerHeight-visualViewport.height);document.documentElement.style.setProperty('--kb',k>80?k+'px':'0px');const a=document.activeElement;if(k>80&&a?.closest('main'))a.scrollIntoView({block:'center'});else if(k<=80)scrollTo(0,0)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.closest('#form,main')){e.preventDefault();e.target.blur()}});

// ---------- Anmeldung und Abgleich ----------
const URL_='https://kywxgdvamncbopivlxzm.supabase.co',KEY='sb_publishable_2IjPljNFAf17vuWv8VpFYg_XLiKD6_q';
const mitFrist=(u,o={})=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);o.signal?.addEventListener('abort',()=>c.abort());return fetch(u,{...o,signal:c.signal}).finally(()=>clearTimeout(t))};
const db=window.supabase.createClient(URL_,KEY,{auth:{detectSessionInUrl:false,storageKey:K+'-auth'},global:{fetch:mitFrist}});
const nochAngemeldet=()=>!!localStorage.getItem(K+'-auth'),keinNetz=e=>navigator.onLine===false||/fetch|load failed|network|abort|timed? ?out|verbindung/i.test(`${e?.name} ${e?.message||e}`);
function standZeigen(){const n=sync?sync.offen():0,t=status==='ok'&&!n?'Alles gespeichert und abgeglichen.':status==='offline'?`Kein Internet.${n?` ${n===1?'Eine Änderung wird':n+' Änderungen werden'} nachgeschickt.`:''}`:status==='fehler'?`Der Abgleich klappt gerade nicht.${n?' Deine Änderungen sind auf diesem Gerät gespeichert.':''} Neuer Versuch läuft von selbst.`:'Wird abgeglichen.';for(const x of document.querySelectorAll('#stand')){x.textContent=t;x.hidden=!['offline','fehler'].includes(status)}if($('stand2'))$('stand2').textContent=t}
const ladeWeg=()=>{const l=$('lade');if(l.hidden||l.classList.contains('fort'))return;l.classList.add('fort');setTimeout(()=>{if(l.classList.contains('fort'))l.hidden=true},230)};
const lade=(t,jetzt)=>{const l=$('lade');l.hidden=false;l.classList.remove('fort');l.classList.toggle('jetzt',!!jetzt);if($('lt').textContent!==t)$('lt').textContent=t};
let erstes=false;
function los(i){uid=i.uid;mail=i.mail||'';let d;try{d=JSON.parse(localStorage.getItem(K))}catch{}if(d&&d.uid===uid&&d.S?.v===1){S={...leer(),...d.S};meta=d.meta}else{S=leer();meta=null}
 erstes=!meta;if(erstes)lade('Deine Zählerstände werden geladen');else ladeWeg();$('start').hidden=true;$('app').hidden=false;draw();sync?.ende();
 sync=Abgleich.starte({db,keinNetz,uid,angemeldet:async()=>{const{data:{session},error}=await db.auth.getSession();if(session)return;if(!nochAngemeldet()){sync?.ende();sync=null;if(offen)zu();zeigStart();throw Error('abgemeldet')}throw error||Error('keine Verbindung')},hole:()=>S,speichere:{laden:()=>meta,sichern:x=>{meta=x;sichern()}},gezeigt:()=>{sichern();if(tab==='tar'&&document.activeElement?.tagName==='INPUT')return;draw()},
  zustand:(s,e)=>{status=s;if(erstes){if(s==='ok'){erstes=false;ladeWeg()}else if(s!=='laedt')lade(s==='offline'?'Kein Internet. Deine Zählerstände kommen, sobald die Verbindung wieder da ist.':'Das klappt gerade nicht. Neuer Versuch läuft von selbst.',true)}if(e)console.warn('Abgleich',e.message||e);standZeigen()}})}
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),alsApp=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
function zeigStart(hilfe){erstes=false;ladeWeg();$('app').hidden=true;$('start').hidden=false;const kopf='<img src="icon-192.png" alt=""><h1>';
 $('startin').innerHTML=hilfe?`${kopf}Strom installieren</h1><ol><li>Öffne diese Seite in <strong>Safari</strong>.</li><li>Tippe auf <strong>Teilen</strong>, das Quadrat mit dem Pfeil. Manchmal steckt es hinter den drei Punkten.</li><li>Wähle <strong>Zum Home-Bildschirm</strong> und dann <strong>Hinzufügen</strong>.</li><li>Öffne die App über das neue Symbol.</li></ol><button class="btn" data-a="login">Ohne Installieren weiter</button>`
 :`${kopf}Strom</h1><p class="mut">Melde dich mit denselben Daten an wie beim Schichtplaner.</p><form id="k-login" novalidate><label for="k-mail">E-Mail<input id="k-mail" type="email" autocomplete="username" autocapitalize="none"></label><label for="k-pw">Passwort<input id="k-pw" type="password" autocomplete="current-password"></label><p id="k-err" role="alert" style="color:var(--rot);font-weight:600" hidden></p><button class="btn main" type="submit">Anmelden</button></form>`}
A.login=()=>zeigStart();
const rein=s=>{const i={uid:s.user.id,mail:s.user.email};try{localStorage.setItem(K+'-ich',JSON.stringify(i))}catch{}los(i)};
document.addEventListener('submit',async e=>{if(e.target.id!=='k-login')return;e.preventDefault();const b=e.target.querySelector('[type=submit]'),k=t=>{const x=$('k-err');if(x){x.textContent=t;x.hidden=!t}};k('');b.disabled=true;b.textContent='Wird angemeldet …';
 try{const{data,error}=await db.auth.signInWithPassword({email:$('k-mail').value.trim(),password:$('k-pw').value});if(error)k(error.status===400?'E-Mail oder Passwort stimmt nicht.':error.status?'Das hat nicht geklappt. Bitte versuche es gleich noch einmal.':'Keine Verbindung zum Internet.');else rein(data.session)}catch{k('Keine Verbindung zum Internet.')}finally{b.disabled=false;b.textContent='Anmelden'}});
(async()=>{let i;try{i=JSON.parse(localStorage.getItem(K+'-ich'))}catch{}if(i?.uid&&nochAngemeldet()){los(i);dienst();return}const{data:{session}}=await db.auth.getSession();if(session)rein(session);else zeigStart(ios&&!alsApp);dienst()})();
// Die App startet immer aus dem Speicher des Handys. Eine neue Version lädt im Hintergrund und erscheint gleich, solange noch nichts angefasst wurde, sonst beim nächsten Öffnen
function dienst(){if(!('serviceWorker'in navigator))return;const w=navigator.serviceWorker,vorher=!!w.controller;let ruhe=true;for(const e of['pointerdown','keydown'])addEventListener(e,()=>ruhe=false,{once:true,capture:true});
 w.addEventListener('controllerchange',()=>{if(vorher&&ruhe&&!offen)location.reload()});w.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine!==false)r.update().catch(()=>{})})).catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
}
