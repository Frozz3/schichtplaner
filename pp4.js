(async()=>{const o=document.getElementById('o');o.textContent='';const w=x=>o.textContent+=x+'\n';
const S='https://search.openfoodfacts.org/search?',P='https://prices.openfoodfacts.org/api/v1/prices?',F='code,product_name,product_name_de,generic_name_de,brands,quantity,product_quantity,product_quantity_unit,images,unique_scans_n,categories';let erst=true;
for(const q of['hafermilch','milch','spaghetti barilla','tofu','butter','klopapier','bananen','ja! milch'])try{const r=await fetch(S+new URLSearchParams({q:q.replace(/[^\p{L}\p{N} ]/gu,' ')+' countries:"en:germany"',langs:'de',page_size:50,boost_phrase:'true',fields:F})),d=await r.json();w('### '+q+' '+r.status+' '+d.count);
const p=await(await fetch(P+new URLSearchParams({product_code__in:d.hits.map(h=>h.code).join(','),location__osm_address_country_code:'DE',currency:'EUR',date__gte:'2025-06-27',order_by:'-date',size:100}))).json();const c={};for(const x of p.items)(c[x.product_code]=c[x.product_code]||[]).push(x);
w('Preise '+p.total+' zu '+Object.keys(c).length+' Produkten');
if(erst){erst=false;const h=d.hits.find(h=>Object.keys(h.images?.selected||{}).length);w(JSON.stringify(h).slice(0,1800))}
d.hits.slice(0,14).forEach((h,i)=>w([i,h.product_name_de||h.product_name,(h.brands||[]).at(-1),h.quantity,h.unique_scans_n,h._score?.toFixed(1),(c[h.code]||[]).slice(0,2).map(x=>x.price+' '+x.location?.osm_name+' '+x.date).join('; ')].join(' | ')))}catch(e){w('FEHLER '+q+e)}
w('FERTIG')})();
