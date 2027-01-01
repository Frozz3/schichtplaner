// Abgleich mit der Datenbank. "basis" ist der Stand, den der Server zuletzt bestätigt hat. Was davon abweicht, ist noch nicht gesendet.
// So gehen auch Eintragungen ohne Netz nicht verloren.
window.Abgleich = (() => {
  const canon = v => v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v), TAB = 'strom_eintrag', { tag, zahl, tarifOk, preisOk } = window.Rechner;
  const flach = S => { const m = new Map(); for (const d in S.ab) m.set('ablesung|' + d, canon({ stand: S.ab[d] })); if (S.tarif) m.set('tarif|jetzt', canon(S.tarif)); for (const d in S.preise) m.set('tarif|' + d, canon(S.preise[d])); return m; };
  const setze = (S, k, d) => { const [art, id] = k.split('|'); if (art === 'ablesung') { if (d) S.ab[id] = d.stand; else delete S.ab[id]; } else if (id !== 'jetzt') { if (d) S.preise[id] = { arbeit: d.arbeit, grund: d.grund }; else delete S.preise[id]; } else S.tarif = d ? { beginn: d.beginn, arbeit: d.arbeit, grund: d.grund, abschlag: d.abschlag, anzahl: d.anzahl, plan: d.plan } : null; };
  // Jeder Eintrag muss genau die erwartete Form haben, sonst kommt er nicht in die App
  const gueltig = (art, id, d) => !!d && typeof d === 'object' && (art === 'ablesung' ? tag(id) && zahl(d.stand) : art === 'tarif' && (id === 'jetzt' ? tarifOk(d) : tag(id) && preisOk(d)));
  const offen = (S, basis) => { const j = flach(S), r = []; for (const [k, v] of j) if (basis[k] !== v) r.push([k, v]); for (const k in basis) if (!j.has(k)) r.push([k, null]); return r; };
  function empfange(S, basis, zeilen) {
    const j = flach(S); let neu = false;
    for (const z of zeilen) {
      if (!z.geloescht && !gueltig(z.art, z.id, z.daten)) { console.warn('Eintrag mit ungültiger Form übersprungen'); continue; }
      const k = z.art + '|' + z.id, v = z.geloescht ? undefined : canon(z.daten), alt = basis[k], hier = j.get(k);
      if (v === undefined) delete basis[k]; else basis[k] = v;
      // eigene, noch nicht gesendete Änderungen bleiben stehen
      if (hier === alt && hier !== v) { setze(S, k, v === undefined ? null : z.daten); if (v === undefined) j.delete(k); else j.set(k, v); neu = true; }
    }
    return neu;
  }
  function starte({ db, angemeldet, keinNetz, uid, hole, speichere, gezeigt, zustand }) {
    const m = speichere.laden() || {}; let basis = m.basis || {}, bis = m.v === 2 ? m.bis || '' : '', // v 2 kennt Preiswechsel. Ältere Versionen haben sie übersprungen, deshalb wird einmal alles neu geholt
      laeuft = false, nochmal = false, kanal, uhr, aus = false, warte = 3000, gut = true;
    const merke = () => speichere.sichern({ v: 2, basis, bis });
    async function ziehen() {
      const ab = bis ? new Date(Date.parse(bis) - 120000).toISOString() : '1970-01-01T00:00:00Z'; let von = 0, neu = false, max = bis;
      for (;;) {
        const { data, error } = await db.from(TAB).select('art,id,daten,geloescht,geaendert').eq('user_id', uid).gte('geaendert', ab).order('geaendert').order('art').order('id').range(von, von + 499);
        if (error) throw error;
        if (empfange(hole(), basis, data)) neu = true;
        if (data.length && (!max || data[data.length - 1].geaendert > max)) max = data[data.length - 1].geaendert;
        if (data.length < 500) break; von += 500;
      }
      bis = max; return neu;
    }
    async function senden() {
      const l = offen(hole(), basis); if (!l.length) return;
      const { error } = await db.from(TAB).upsert(l.map(([k, v]) => { const [art, id] = k.split('|'); return { user_id: uid, art, id, daten: v === null ? {} : JSON.parse(v), geloescht: v === null }; }), { onConflict: 'user_id,art,id' });
      if (error) throw error;
      for (const [k, v] of l) if (v === null) delete basis[k]; else basis[k] = v;
      merke();
    }
    async function runde() {
      if (aus) return; if (navigator.onLine === false) { zustand('offline'); clearTimeout(uhr); uhr = setTimeout(runde, 15000); return; } if (laeuft) { nochmal = true; return; }
      laeuft = true; nochmal = false; clearTimeout(uhr);
      const zaeh = setTimeout(() => { if (!aus) { gut = false; zustand('offline'); } }, 6000);
      try { if (gut) zustand('laedt'); await angemeldet(); if (aus) return; if (await ziehen()) gezeigt(); merke(); await senden(); warte = 3000; gut = true; zustand('ok'); }
      catch (e) { gut = false; if (!aus) { zustand(keinNetz(e) ? 'offline' : 'fehler', e); uhr = setTimeout(runde, warte); warte = Math.min(warte * 2, 60000); } }
      finally { clearTimeout(zaeh); laeuft = false; }
      if (nochmal && !aus) runde();
    }
    const bald = () => { clearTimeout(uhr); uhr = setTimeout(runde, 350); }, wach = () => { if (document.visibilityState === 'visible') { lausche(); bald(); } };
    function lausche() {
      if (kanal && ['joined', 'joining'].includes(kanal.state)) return; if (kanal) db.removeChannel(kanal);
      kanal = db.channel('strom-' + uid).on('postgres_changes', { event: '*', schema: 'public', table: TAB, filter: 'user_id=eq.' + uid }, bald).subscribe(s => { if (s === 'SUBSCRIBED') bald(); });
    }
    addEventListener('online', wach); addEventListener('pageshow', wach); document.addEventListener('visibilitychange', wach); lausche(); runde();
    return { geaendert: bald, jetzt: runde, offen: () => offen(hole(), basis).length, ende() { aus = true; clearTimeout(uhr); removeEventListener('online', wach); removeEventListener('pageshow', wach); document.removeEventListener('visibilitychange', wach); if (kanal) db.removeChannel(kanal); } };
  }
  return { starte, offen, empfange, gueltig };
})();
