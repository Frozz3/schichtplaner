(async()=>{const o=document.getElementById('o');o.textContent='';const w=x=>o.textContent+=x+'\n';
const S='https://search.openfoodfacts.org/search?';let erst=true;
const V=[{q:'hafermilch',page_size:3},{q:'hafermilch countries_tags:"en:germany"',page_size:3},{q:'hafermilch countries:"en:germany"',page_size:3},{q:'hafermilch countries:"en:germany"',langs:'de,en',page_size:3},{q:'hafermilch',langs:'de',page_size:3,boost_phrase:'true'}];
for(const p of V)try{const r=await fetch(S+new URLSearchParams(p)),d=await r.json();w(r.status+' '+JSON.stringify(p)+' '+(d.count??JSON.stringify(d).slice(0,500)));if(d.hits){if(erst){erst=false;const h=d.hits[0];w('Felder: '+Object.keys(h).join(' '));for(const k of Object.keys(h))if(/image|store|quantity|brand|name|categor|countr/.test(k))w('  '+k+': '+JSON.stringify(h[k]).slice(0,350))}
for(const h of d.hits)w('  '+[h.code,JSON.stringify(h.product_name),JSON.stringify(h.brands),h.quantity].join(' | '))}}catch(e){w('FEHLER '+JSON.stringify(p)+e)}
w('FERTIG')})();
