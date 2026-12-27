// Echte Produkte und Preise für die Einkaufsliste.
// Produkte: Open Food Facts. Preise: Open Prices, dort melden Leute Preise aus deutschen Läden. Beides offen unter ODbL.
// Gesucht wird nur auf Knopfdruck, nicht bei jedem Buchstaben. So wollen es die Betreiber.
window.Waren = (() => {
  const SUCHE = 'https://search.openfoodfacts.org/search?', PREISE = 'https://prices.openfoodfacts.org/api/v1/', BILD = 'https://images.openfoodfacts.org/images/products/';
  const KOPF = { 'X-User-Agent': 'Schichtplaner/1.0 (github.com/Frozz3/schichtplaner)' };
  const LAEDEN = [['Lidl', /\blidl\b/i], ['Edeka', /\bedeka\b|marktkauf|e[- ]?center/i], ['Rewe', /\brewe\b|nahkauf/i], ['Aldi', /\baldi\b/i], ['Netto', /\bnetto\b/i], ['Penny', /\bpenny\b/i], ['Kaufland', /kaufland/i], ['dm', /\bdm\b/i], ['Rossmann', /rossmann/i]];
  const hole = async (u, ms = 12000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { headers: KOPF, signal: c.signal, credentials: 'omit' }); if (!r.ok) throw Error('Antwort ' + r.status); return await r.json(); } finally { clearTimeout(t); } };
  const glatt = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%,.]+/g, ' ').trim();
  const vorTagen = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function marke(b) {
    const l = (Array.isArray(b) ? b : String(b || '').split(',')).map(x => String(x).replace(/^\w\w:/, '').trim()).filter(Boolean);
    const schoen = l.filter(x => /[A-ZÄÖÜ!]/.test(x)).sort((x, y) => x.length - y.length)[0];
    return (schoen || (l[0] || '').replace(/-/g, ' ').replace(/(^| )(\p{L})/gu, (_, a, c) => a + c.toUpperCase())).slice(0, 30);
  }
  // "1000g", 500 ml, 6pcs -> "1 kg", "500 ml", "6 Stück"
  function menge(text, zahl, einheit) {
    let q = +zahl || 0, e = String(einheit || '').toLowerCase(), t = String(text || '').trim();
    t = t.replace(/^(\d+)\s*rolls?$/i, '$1 Rollen').replace(/^\d+\s*(pkg|pack|unit)s?$/i, '');
    if (/^\d+(?:[.,]0)?\s*(pcs)?$/i.test(t)) { const n = parseInt(t); return { g: n > 1 ? n + ' Stück' : '', q: 0, e: '' }; }
    if (!q || !e) { const m = t.replace(',', '.').match(/^(?:ca\.? ?)?(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l|liter)\b\.?$/i); if (m) { q = +m[1]; e = m[2].toLowerCase(); if (e === 'liter') e = 'l'; if (e === 'kg' || e === 'l') { q *= 1000; e = e === 'kg' ? 'g' : 'ml'; } if (e === 'cl') { q *= 10; e = 'ml'; } } }
    if (!(q > 0) || !['g', 'ml'].includes(e)) return { g: t.slice(0, 24), q: 0, e: '' };
    // Mehrfachpackungen wie "6 x 1,5 l" so zeigen, wie sie auf der Packung stehen
    const z = q >= 1000 ? (q / 1000).toLocaleString('de-DE', { maximumFractionDigits: 2 }) + (e === 'g' ? ' kg' : ' l') : q.toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' ' + e;
    return { g: /\d\s*[x×*]\s*\d/i.test(t) ? t.replace(/\s*[x*]\s*/i, ' × ').slice(0, 24) : z, q, e };
  }
  function bild(code, images) {
    const f = images?.selected?.front; if (!f) return ''; const l = f.de ? 'de' : Object.keys(f)[0], r = f[l]?.rev; if (!r) return '';
    const c = code.padStart(13, '0'); return `${BILD}${c.slice(0, 3)}/${c.slice(3, 6)}/${c.slice(6, 9)}/${c.slice(9)}/front_${l}.${r}.200.jpg`;
  }
  const laden = o => { const n = [o?.osm_brand, o?.osm_name].filter(Boolean).join(' '); for (const [k, r] of LAEDEN) if (r.test(n)) return k; return ''; };

  // Auf der Packung steht oft ein anderes Wort als im Alltag
  const ANDERS = { hafermilch: 'haferdrink', sojamilch: 'sojadrink', mandelmilch: 'mandeldrink', reismilch: 'reisdrink', klopapier: 'toilettenpapier', kuchenrolle: 'küchentücher', sprudel: 'mineralwasser', wasser: 'mineralwasser' };
  // Wie gut passt der Name? "Vollmilch" ist Milch, "Milchschokolade" nicht: Im Deutschen zählt das Ende des Wortes.
  function passt(p, wort) { const v = wort.map(w => glatt(ANDERS[w] || w)); return Math.max(genau(p, wort), v.some((w, i) => w !== wort[i]) ? genau(p, v) || (glatt(p.n).replace(/ /g, '').includes(v.join('')) ? 3.5 : 0) : 0); }
  function genau(p, wort) {
    const n = glatt(p.n).split(' '), b = glatt(p.b).split(' '); let s = 0;
    for (const w of wort) {
      let x = 0; for (const v of n) x = Math.max(x, v === w ? 4 : w.length > 3 && v.startsWith(w) && v.length - w.length <= 2 || w.length > 4 && w.startsWith(v) && v.length > 3 && w.length - v.length <= 2 ? 3.6 : w.length > 3 && v.endsWith(w) ? 3.5 : w.length > 3 && v.includes(w) ? 1 : 0);
      for (const v of b) if (v === w || w.length > 3 && v.startsWith(w)) x = Math.max(x, 3.5);
      if (!x) return 0; s += x;
    }
    return s / wort.length;
  }

  // Preise je Laden, neuester zuerst. Alte Angebote zählen nicht, dann gilt der normale Preis.
  async function preise(codes) {
    const r = {}; codes = codes.filter(c => /^\d{6,14}$/.test(c));
    for (let i = 0; i < codes.length; i += 80) {
      const d = await hole(PREISE + 'prices?' + new URLSearchParams({ product_code__in: codes.slice(i, i + 80).join(','), location__osm_address_country_code: 'DE', currency: 'EUR', date__gte: vorTagen(365), order_by: '-date', size: 100 }));
      for (const x of d.items || []) {
        const l = laden(x.location), alt = x.date < vorTagen(7); let p = +x.price, a = !!x.price_is_discounted;
        if (!l || !x.date || !(p > 0 && p < 500)) continue;
        if (a && alt) { if (!(+x.price_without_discount > 0)) continue; p = +x.price_without_discount; a = false; }
        const c = r[x.product_code] = r[x.product_code] || {}; if (!c[l]) c[l] = a ? [Math.round(p * 100), x.date, 'a'] : [Math.round(p * 100), x.date];
      }
    }
    return r;
  }

  async function suche(text) {
    const wort = glatt(text).split(' ').filter(Boolean).slice(0, 6); if (!wort.length) return [];
    const zweit = text.split(/\s+/).map(t => ANDERS[glatt(t)] || t).join(' ');
    const fragen = zweit === text ? [text] : [text, zweit], erg = await Promise.allSettled(fragen.flatMap(frage));
    if (erg.every(e => e.status === 'rejected')) throw erg[0].reason;
    return ordne(erg, wort);
  }
  function frage(text) {
    const wort = glatt(text).split(' ').filter(Boolean).slice(0, 6);
    const q = text.replace(/[^\p{L}\p{N}, ]/gu, ' ').replace(/,/g, ' ').trim() + ' countries:"en:germany"', felder = 'code,product_name,product_name_de,brands,quantity,product_quantity,product_quantity_unit,images,unique_scans_n';
    const off = x => hole(SUCHE + new URLSearchParams({ q, langs: 'de', page_size: 60, fields: felder, ...x })).then(d => { if (!d.hits) throw Error('keine Treffer'); return d.hits.map(h => ({ c: String(h.code || ''), n: h.product_name_de || h.product_name || '', b: marke(h.brands), ...menge(h.quantity, h.product_quantity, h.product_quantity_unit), i: bild(String(h.code || ''), h.images), s: +h.unique_scans_n || 0 })); });
    const lang = [...wort].sort((a, b) => b.length - a.length)[0], roh = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).find(x => glatt(x) === lang) || lang;
    const mitPreis = hole(PREISE + 'products?' + new URLSearchParams({ product_name__like: roh, price_count__gte: 1, order_by: '-price_count', size: 80 })).then(d => (d.items || []).map(h => ({ c: String(h.code || ''), n: h.product_name || '', b: marke(h.brands), ...menge('', h.product_quantity, h.product_quantity_unit), i: String(h.image_url || '').startsWith(BILD) ? h.image_url.replace(/\.400\.jpg$/, '.200.jpg') : '', s: +h.unique_scans_n || 0 })));
    return [off({ boost_phrase: 'true' }), off({ sort_by: '-unique_scans_n' }), mitPreis];
  }
  async function ordne(erg, wort) {
    const m = new Map(); for (const e of erg) if (e.status === 'fulfilled') for (const p of e.value) { if (!/^\d{6,14}$/.test(p.c) || !p.n) continue; const v = m.get(p.c); if (!v) m.set(p.c, p); else for (const k of ['b', 'g', 'i']) if (!v[k] && p[k]) { v[k] = p[k]; if (k === 'g') { v.q = p.q; v.e = p.e; } } }
    let l = [...m.values()].map(p => ({ ...p, n: p.n.replace(/\s+/g, ' ').trim().slice(0, 60), w: passt(p, wort) })).filter(p => p.w);
    let pr = {}; try { pr = await preise(l.sort((a, b) => b.w - a.w || b.s - a.s).slice(0, 160).map(p => p.c)); } catch { }
    const frisch = vorTagen(90);
    for (const p of l) { p.pr = pr[p.c] || {}; const d = Object.values(p.pr).map(x => x[1]).sort().at(-1); p.w = p.w * 6 + Math.log2(1 + p.s) * 1.3 + (d ? d > frisch ? 10 : 6 : 0) + (p.g ? 3 : 0) + (p.i ? 3 : 0) + (p.b ? 1 : 0) - Math.min(6, p.n.split(' ').length) * .9; }
    return l.sort((a, b) => b.w - a.w).slice(0, 30);
  }
  return { suche, preise, laeden: LAEDEN.map(l => l[0]), glatt };
})();
