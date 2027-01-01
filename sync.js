// Abgleich mit der Datenbank.
// Jede Schicht, jeder Termin und jede Einstellung ist ein eigener Eintrag. "basis" ist der Stand, den der Server zuletzt
// bestätigt hat. Was davon abweicht, ist noch nicht gesendet. So gehen auch Eintragungen ohne Netz nicht verloren.
window.Abgleich = (() => {
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(typeof v === 'string' ? v.replace(/\p{Cs}/gu, '\ufffd') : v);

  // App-Zustand -> einzelne Einträge
  function flach(S) {
    const m = new Map();
    for (const t of S.typen) { const { id, ...r } = t; m.set('typ|' + id, canon(r)); }
    for (const e of S.termine) { const { id, ...r } = e; m.set('termin|' + id, canon(r)); }
    for (const s in S.tage) for (const x of S.tage[s]) m.set('schicht|' + s + '_' + x.p + '_' + x.t, canon({ s, ...x }));
    for (const { id, ...r } of S.kauf || []) m.set('kauf|' + id, canon(r));
    for (const id in S.waren || {}) m.set('ware|' + id, canon(S.waren[id]));
    for (const p of ['a', 'b']) { if (S.namen[p]) m.set('einst|name-' + p, canon({ v: S.namen[p] })); if (S.farben?.[p]) m.set('einst|farbe-' + p, canon({ v: S.farben[p] })); }
    return m;
  }
  // einzelnen Eintrag in den App-Zustand übernehmen (d === null: gelöscht)
  function setze(S, key, d) {
    const i = key.indexOf('|'), art = key.slice(0, i), id = key.slice(i + 1);
    if (art === 'typ') { S.typen = S.typen.filter(t => t.id !== id); if (d) { S.typen.push({ id, ...d }); } }
    if (art === 'termin') { S.termine = S.termine.filter(t => t.id !== id); if (d) S.termine.push({ ex: [], ...d, id }); }
    if (art === 'schicht') {
      const [s, p, ...r] = id.split('_'), t = r.join('_'), l = (S.tage[s] || []).filter(x => !(x.p === p && x.t === t));
      if (d) { const { s: _, ...x } = d; l.push({ ...x, p, t }); }
      if (l.length) S.tage[s] = l; else delete S.tage[s];
    }
    if (art === 'kauf') { S.kauf = (S.kauf || []).filter(x => x.id !== id); if (d) S.kauf.push({ ...d, id }); }
    if (art === 'ware') { S.waren = S.waren || {}; if (d) S.waren[id] = d; else delete S.waren[id]; }
    if (art === 'einst') { const [w, p] = id.split('-'); const z = w === 'name' ? S.namen : w === 'farbe' ? (S.farben = S.farben || {}) : null; if (z) { if (d) z[p] = d.v; else delete z[p]; } }
  }
  const offen = (S, basis) => { const j = flach(S), r = []; for (const [k, v] of j) if (basis[k] !== v) r.push([k, v]); for (const k in basis) if (!j.has(k)) r.push([k, null]); return r; };

  // Einkaufsliste und Produkte liegen in einer eigenen Tabelle. Unbekannte Arten bleiben unberührt, sonst würde eine alte App sie löschen.
  const TAB = { typ: 'planer_eintrag', termin: 'planer_eintrag', schicht: 'planer_eintrag', einst: 'planer_eintrag', kauf: 'planer_einkauf', ware: 'planer_einkauf' };

  // Prüft jeden Eintrag vom Server, bevor er in die App darf: Daten, Uhrzeiten, Farben und Personen müssen genau die erwartete Form haben.
  // So kann ein kaputter oder böswilliger Eintrag weder die App lahmlegen noch die Seite verändern. Freie Texte werden erst beim Anzeigen entschärft.
  const oder = f => v => v === undefined || v === null || f(v), text = v => typeof v === 'string', zahl = v => typeof v === 'number' && isFinite(v), wahr = v => typeof v === 'boolean', muster = r => v => typeof v === 'string' && r.test(v);
  const tag = v => /^\d{4}-\d\d-\d\d$/.test(v) && typeof v === 'string' && !isNaN(Date.parse(v)), zeit = oder(muster(/^([0-2]\d:[0-5]\d)?$/)), farbe = muster(/^#[0-9a-f]{6}$/i), person = muster(/^[ab]$/);
  const FORM = {
    typ: { name: text, kz: text, von: zeit, bis: zeit, pause: oder(zahl), farbe, arbeit: oder(wahr), o: oder(zahl), anr: oder(zahl) },
    termin: { titel: text, p: muster(/^(a|b|ab)$/), date: tag, to: oder(tag), von: zeit, bis: zeit, ganz: oder(wahr), zaehl: oder(wahr), wdh: oder(muster(/^[a-z0-9]?$/)), k: oder(muster(/^[a-z]{0,8}$/)), jahr: oder(zahl), ort: oder(text), notiz: oder(text), ex: oder(v => Array.isArray(v) && v.every(tag)) },
    schicht: { s: tag, p: person, t: text, tv: oder(text), von: zeit, bis: zeit, notiz: oder(text) },
    kauf: { w: text, n: oder(text), m: oder(v => zahl(v) && v >= 1 && v <= 99), nt: oder(text), ok: oder(v => zahl(v) || wahr(v)), o: oder(zahl), p: oder(person) },
    ware: { n: text, k: oder(zahl) },
  };
  function gueltig(art, id, d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
    if (art === 'einst') return /^name-[ab]$/.test(id) ? text(d.v) : /^farbe-[ab]$/.test(id) && farbe(d.v);
    if (art === 'schicht' && !/^\d{4}-\d\d-\d\d_[ab]_./.test(id)) return false;
    return Object.entries(FORM[art]).every(([f, ok]) => ok(d[f]));
  }

  // Zeilen vom Server übernehmen. Eigene, noch nicht gesendete Änderungen bleiben stehen.
  function empfange(S, basis, zeilen) {
    const j = flach(S); let neu = false;
    for (const z of zeilen) {
      if (!TAB[z.art]) continue;
      if (!z.geloescht && !gueltig(z.art, z.id, z.daten)) { console.warn('Eintrag mit ungültiger Form übersprungen:', z.art); continue; }
      const k = z.art + '|' + z.id, v = z.geloescht ? undefined : canon(z.daten), alt = basis[k], hier = j.get(k);
      if (v === undefined) delete basis[k]; else basis[k] = v;
      if (hier === alt && hier !== v) { setze(S, k, v === undefined ? null : z.daten); if (v === undefined) j.delete(k); else j.set(k, v); neu = true; }
    }
    if (neu) S.typen.sort((a, b) => (a.o ?? 99) - (b.o ?? 99));
    return neu;
  }

  function starte({ db, angemeldet, keinNetz, haushalt, hole, speichere, gezeigt, zustand }) {
    const m = speichere.laden() || {}; let basis = m.basis || {}, bis = { planer_eintrag: m.bis || '', planer_einkauf: m.bis2 || '' }, laeuft = false, nochmal = false, kanal, uhr, aus = false, warte = 3000, gut = true, abgelehnt = null;
    const merke = () => speichere.sichern({ basis, bis: bis.planer_eintrag, bis2: bis.planer_einkauf });
    async function ziehen(tab) {
      // etwas überlappen, falls zwei Handys genau gleichzeitig gespeichert haben
      const seit = bis[tab]; let ab = seit ? new Date(Date.parse(seit) - 120000).toISOString() : '1970-01-01T00:00:00Z', von = 0, neu = false, max = seit;
      for (;;) {
        const { data, error } = await db.from(tab).select('art,id,daten,geloescht,geaendert').eq('haushalt', haushalt).gte('geaendert', ab).order('geaendert').order('art').order('id').range(von, von + 499);
        if (error) throw error;
        if (empfange(hole(), basis, data)) neu = true;
        if (data.length && (!max || data[data.length - 1].geaendert > max)) max = data[data.length - 1].geaendert;
        if (data.length < 500) break; von += 500;
      }
      bis[tab] = max; return neu;
    }
    async function senden(tab) {
      const l = offen(hole(), basis).filter(([k]) => TAB[k.slice(0, k.indexOf('|'))] === tab);
      for (let i = 0; i < l.length; i += 300) {
        const teil = l.slice(i, i + 300), rows = teil.map(([k, v]) => { const n = k.indexOf('|'); return { haushalt, art: k.slice(0, n), id: k.slice(n + 1), daten: v === null ? {} : JSON.parse(v), geloescht: v === null }; });
        const fest = l => { for (const [k, v] of l) if (v === null) delete basis[k]; else basis[k] = v; merke(); };
        // Lehnt die Datenbank einen Eintrag ab, wird so lange halbiert, bis nur noch dieser eine übrig ist. Alle anderen kommen trotzdem an
        const hoch = async (a, b) => {
          const { error } = await db.from(tab).upsert(rows.slice(a, b), { onConflict: 'haushalt,art,id' });
          if (!error) return fest(teil.slice(a, b));
          if (!/^(22|23|PGRST102)/.test(error.code || '')) throw error;
          if (b - a === 1) { console.warn('Eintrag abgelehnt:', rows[a].art, error.code); abgelehnt = error; return; }
          const m = (a + b) >> 1; await hoch(a, m); await hoch(m, b);
        };
        await hoch(0, rows.length);
      }
    }
    async function runde() {
      if (aus) return; if (navigator.onLine === false) { zustand('offline'); clearTimeout(uhr); uhr = setTimeout(runde, 15000); return; } if (laeuft) { nochmal = true; return; }
      laeuft = true; nochmal = false; clearTimeout(uhr);
      // dauert es lange, ist der Empfang schlecht: das auch anzeigen
      const zaeh = setTimeout(() => { if (!aus) { gut = false; zustand('offline'); } }, 6000);
      // erst der Kalender, dann der Einkauf: klemmt das eine, läuft das andere trotzdem
      try { abgelehnt = null; if (gut) zustand('laedt'); await angemeldet(); if (aus) return; for (const tab of ['planer_eintrag', 'planer_einkauf']) { if (await ziehen(tab)) gezeigt(); merke(); await senden(tab); } if (abgelehnt) throw abgelehnt; warte = 3000; gut = true; zustand('ok'); }
      catch (e) { gut = false; if (!aus) { zustand(keinNetz(e) ? 'offline' : 'fehler', e); uhr = setTimeout(runde, warte); warte = Math.min(warte * 2, 60000); } }
      clearTimeout(zaeh); laeuft = false; if (nochmal && !aus) runde();
    }
    const bald = () => { clearTimeout(uhr); uhr = setTimeout(runde, 350); };
    const wach = () => { if (document.visibilityState === 'visible') { lausche(); bald(); } };
    function lausche() {
      if (kanal && ['joined', 'joining'].includes(kanal.state)) return;
      if (kanal) db.removeChannel(kanal);
      kanal = db.channel('planer-' + haushalt).on('postgres_changes', { event: '*', schema: 'public', table: 'planer_eintrag', filter: 'haushalt=eq.' + haushalt }, bald).on('postgres_changes', { event: '*', schema: 'public', table: 'planer_einkauf', filter: 'haushalt=eq.' + haushalt }, bald).subscribe(s => { if (s === 'SUBSCRIBED') bald(); });
    }
    addEventListener('online', wach); addEventListener('pageshow', wach); document.addEventListener('visibilitychange', wach);
    const takt = setInterval(() => { if (document.visibilityState === 'visible') bald(); }, 60000);
    lausche(); runde();
    return { geaendert: bald, jetzt: runde, offen: () => offen(hole(), basis).length, ende() { aus = true; clearTimeout(uhr); clearInterval(takt); removeEventListener('online', wach); removeEventListener('pageshow', wach); document.removeEventListener('visibilitychange', wach); if (kanal) db.removeChannel(kanal); } };
  }
  return { starte, flach, setze, offen, empfange, gueltig, canon };
})();
