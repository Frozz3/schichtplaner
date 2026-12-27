// Produktsuche für die Einkaufsliste: Namen und Bilder aus der offenen Datenbank Open Food Facts (Lizenz ODbL).
// Gesucht wird beim Tippen, aber erst nach einer kurzen Pause, und jede Suche nur einmal. Was schon geladen ist, filtert das Handy selbst.
window.Waren = (() => {
  const SUCHE = 'https://search.openfoodfacts.org/search?', BILD = 'https://images.openfoodfacts.org/images/products/';
  const LAEDEN = ['Lidl', 'Edeka', 'Rewe', 'Aldi', 'Netto', 'Penny', 'Kaufland', 'dm', 'Rossmann'];
  const glatt = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const roh = t => (String(t).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).slice(0, 6);
  const alle = new Map(), fertig = new Map(); let zeiten = [], lauf = null;

  function marke(b) {
    const l = (Array.isArray(b) ? b : String(b || '').split(',')).map(x => String(x).replace(/^\w\w:/, '').trim()).filter(Boolean);
    const schoen = l.filter(x => /[A-ZÄÖÜ!]/.test(x)).sort((x, y) => x.length - y.length)[0], m = !l[0] ? '' : schoen && schoen.length < 24 ? schoen : l[0].replace(/-/g, ' ');
    return m.replace(/(^| )(\p{Ll})/gu, (_, a, c) => a + c.toUpperCase()).slice(0, 24);
  }
  // Ein lesbarer Name mit Marke, zum Beispiel "Alpro Sojamilch"
  function name(n, b) {
    n = n.replace(/\s+/g, ' ').replace(/[\s,;:-]+$/, '').trim(); if (n.length > 3 && n === n.toUpperCase()) n = n.toLowerCase().replace(/(^|[ -])(\p{L})/gu, (_, a, c) => a + c.toUpperCase());
    n = n[0].toUpperCase() + n.slice(1); const g = ' ' + glatt(n) + ' ', m = glatt(b);
    return m && !g.replace(/ /g, '').includes(m.replace(/ /g, '')) && !g.includes(' ' + m.split(' ')[0] + ' ') ? b + ' ' + n : n;
  }
  function bild(code, images) {
    const f = images?.selected?.front; if (!f) return ''; const l = f.de ? 'de' : Object.keys(f)[0], r = +f[l]?.rev; if (!r || !/^\w\w$/.test(l)) return '';
    const c = code.padStart(13, '0'); return `${BILD}${c.slice(0, 3)}/${c.slice(3, 6)}/${c.slice(6, 9)}/${c.slice(9)}/front_${l}.${r}.200.jpg`;
  }

  // Auf der Packung steht oft ein anderes Wort als im Alltag
  const ANDERS = { hafermilch: 'haferdrink', sojamilch: 'sojadrink', mandelmilch: 'mandeldrink', reismilch: 'reisdrink', klopapier: 'toilettenpapier', kuchenrolle: 'küchentücher', sprudel: 'mineralwasser', wasser: 'mineralwasser' };
  // "Vollmilch" ist Milch, "Milchschokolade" nicht ganz: Im Deutschen zählt das Ende des Wortes. Das letzte Wort darf noch unfertig sein.
  function genau(g, wort) {
    let s = 0; const n = g.split(' ');
    wort.forEach((w, i) => {
      if (s < 0) return; let x = 0;
      for (const v of n) x = Math.max(x, v === w ? 4 : w.length > 3 && v.startsWith(w) && v.length - w.length <= 2 || w.length > 4 && v.length > 3 && w.startsWith(v) && w.length - v.length <= 2 ? 3.6 : w.length > 3 && v.endsWith(w) ? 3.5 : i === wort.length - 1 && v.startsWith(w) ? 3 : w.length > 3 && v.includes(w) ? 1 : 0);
      s = x ? s + x : -1;
    });
    return s > 0 ? s / wort.length : 0;
  }
  function passt(p, wort) { const v = wort.map(w => glatt(ANDERS[w] || w)); return Math.max(genau(p.g, wort), v.some((w, i) => w !== wort[i]) ? genau(p.g, v) || (p.g.replace(/ /g, '').includes(v.join('')) ? 3.4 : 0) : 0); }

  // Sofort, ohne Internet: alles durchsuchen, was schon geladen ist
  function treffer(text) {
    const wort = glatt(text).split(' ').filter(Boolean).slice(0, 6), da = new Set(), l = []; if (!wort.length) return l; const genauso = roh(text);
    for (const p of alle.values()) { const w = passt(p, wort); if (w) l.push([w * 6 + Math.log2(1 + p.s) * 1.3 - Math.min(7, p.n.split(' ').length) * .9 + (genauso.every(x => p.n.toLowerCase().includes(x)) ? 4 : 0), p]); }
    return l.sort((a, b) => b[0] - a[0]).map(x => x[1]).filter(p => !da.has(p.g) && da.add(p.g)).slice(0, 30);
  }
  // Nachladen. Gibt true zurück, wenn etwas geladen wurde
  async function lade(text) {
    const w = roh(text).filter((x, i, a) => x.length > 1 || a.length === 1), k = w.join(' '); if (k.length < 2) return false; if (fertig.has(k)) return false;
    lauf?.abort(); const c = lauf = new AbortController(), t = setTimeout(() => c.abort(Error('zu langsam')), 12000);
    try {
      // Rücksicht auf den Dienst: höchstens 30 Anfragen in der Minute
      zeiten = zeiten.filter(z => z > Date.now() - 60000); if (zeiten.length >= 30) await new Promise((ok, nein) => { setTimeout(ok, zeiten[0] + 60100 - Date.now()); c.signal.addEventListener('abort', () => nein(c.signal.reason)); });
      zeiten.push(Date.now());
      const teil = x => `product_name:${x}* OR product_name:${x}${x.length > 3 ? ` OR product_name:*${x}` : ''} OR brands:${x}*`;
      const q = w.map(x => `(${teil(x)}${ANDERS[glatt(x)] ? ' OR ' + teil(ANDERS[glatt(x)]) : ''})`).join(' ') + ' countries:"en:germany"';
      const r = await fetch(SUCHE + new URLSearchParams({ q, langs: 'de', page_size: 100, sort_by: '-unique_scans_n', fields: 'code,product_name,product_name_de,brands,images,unique_scans_n' }), { signal: c.signal, credentials: 'omit' });
      if (!r.ok) throw Error('Antwort ' + r.status); const d = await r.json(); if (!d.hits) throw Error('keine Antwort');
      for (const h of d.hits) {
        const code = String(h.code || ''), n = String(h.product_name_de || h.product_name || '').trim(), i = bild(code, h.images);
        // Nur Produkte mit Bild und ordentlichem Namen
        if (!/^\d{6,14}$/.test(code) || !i || n.length < 2 || n.length > 60 || /€|\d{7}/.test(n)) continue;
        const v = name(n, marke(h.brands)).slice(0, 70); alle.set(code, { c: code, n: v, g: glatt(v), i, s: +h.unique_scans_n || 0 });
      }
      fertig.set(k, true); return true;
    } finally { clearTimeout(t); if (lauf === c) lauf = null; }
  }
  return { lade, treffer, laeden: LAEDEN, glatt, kennt: c => alle.get(c), da: t => fertig.has(roh(t).filter((x, i, a) => x.length > 1 || a.length === 1).join(' ')) };
})();
