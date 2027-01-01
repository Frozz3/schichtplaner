// Rechenweg der Strom-App. Gerechnet wird mit ganzen Kalendertagen, damit die Zeitumstellung nichts verschiebt.
(g => {
  const T = 864e5, t = s => { const [a, b, c] = s.split('-').map(Number); return Date.UTC(a, b - 1, c); }, aus = ms => new Date(ms).toISOString().slice(0, 10);
  const zwischen = (a, b) => Math.round((t(b) - t(a)) / T);
  // Ein 29. Februar wird in anderen Jahren zum 28.
  const plusJahre = (s, n) => { const [a, b, c] = s.split('-').map(Number), l = new Date(Date.UTC(a + n, b, 0)).getUTCDate(); return aus(Date.UTC(a + n, b - 1, Math.min(c, l))); };
  const liste = ab => Object.keys(ab).sort().map(d => ({ d, s: ab[d] }));
  const abschnitte = l => l.slice(1).map((x, i) => { const von = l[i].d, tage = zwischen(von, x.d), kwh = x.s - l[i].s; return { von, bis: x.d, kwh, tage, proTag: tage > 0 ? kwh / tage : 0 }; });
  // Zählerstand an einem Tag, zwischen zwei Ablesungen gleichmäßig geschätzt
  function standAm(d, l) { const v = l.filter(x => x.d <= d).pop(); if (!v) return null; if (v.d === d) return v.s; const n = l.find(x => x.d > d); if (!n) return null; return v.s + (n.s - v.s) * zwischen(v.d, d) / zwischen(v.d, n.d); }
  // Welcher Preis an einem Tag gilt. "preise" enthält die Preiswechsel nach Datum, davor gilt der Preis aus dem Tarif.
  const preisAm = (d, tarif, preise) => { const k = Object.keys(preise || {}).sort().filter(x => x <= d).pop(); return k ? preise[k] : { arbeit: tarif.arbeit, grund: tarif.grund }; };
  // Das Abrechnungsjahr der letzten Ablesung. Es wechselt erst mit der ersten Ablesung nach dem Stichtag.
  function jahr(ab, tarif, preise = {}) {
    const l = liste(ab); if (l.length < 2 || !tarif?.beginn) return null;
    const letzte = l[l.length - 1], st = tarif.beginn; let n = +letzte.d.slice(0, 4) - +st.slice(0, 4) + 1;
    while (plusJahre(st, n) >= letzte.d) n--;
    const beginn = plusJahre(st, n), ende = plusJahre(st, n + 1), am = standAm(beginn, l), basis = am === null ? l[0].d : beginn, basisStand = am === null ? l[0].s : am, tage = zwischen(basis, letzte.d);
    if (tage <= 0) return null;
    const verbrauch = letzte.s - basisStand, proTag = verbrauch / tage, rest = zwischen(letzte.d, ende), hoch = verbrauch + proTag * (zwischen(beginn, basis) + rest);
    // Jeder Abschnitt zwischen zwei Preiswechseln wird mit seinem eigenen Preis gerechnet
    const vor = proTag * zwischen(beginn, basis), bisTag = d => d <= basis ? proTag * zwischen(beginn, d) : d <= letzte.d ? vor + standAm(d, l) - basisStand : vor + verbrauch + proTag * zwischen(letzte.d, d);
    const grenzen = [beginn, ...Object.keys(preise).filter(d => d > beginn && d < ende).sort(), ende], ganz = zwischen(beginn, ende);
    const kosten = grenzen.slice(1).reduce((s, bis, i) => { const von = grenzen[i], p = preisAm(von, tarif, preise); return s + (bisTag(bis) - bisTag(von)) * p.arbeit / 100 + 12 * p.grund * zwischen(von, bis) / ganz; }, 0), abschlaege = tarif.abschlag * tarif.anzahl;
    return { beginn, ende, basis, basisStand, letzte, tage, verbrauch, proTag, rest, hoch, kosten, abschlaege, saldo: abschlaege - kosten };
  }
  // Prüft einen neuen Wert. "ohne" ist die Ablesung, die gerade geändert wird.
  function pruefe(d, s, ab, ohne) {
    const l = liste(ab).filter(x => x.d !== ohne), h = [], gleich = l.find(x => x.d === d), v = l.filter(x => x.d < d).pop(), n = l.find(x => x.d > d);
    if (gleich) h.push({ art: 'vorhanden', s: gleich.s });
    if (v && s < v.s) h.push({ art: 'kleiner', ...v });
    if (n && s > n.s) h.push({ art: 'groesser', ...n });
    if (v && s > v.s && l.length > 1) { const a = l[0], b = l[l.length - 1], sonst = (b.s - a.s) / zwischen(a.d, b.d), jetzt = (s - v.s) / zwischen(v.d, d); if (sonst > 0 && jetzt > 3 * sonst) h.push({ art: 'hoch', jetzt, sonst }); }
    return h;
  }
  // Liest "16343,6", "16.343,6" und "16343.6"
  function lies(x) { let s = String(x).replace(/\s/g, '').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace('٫', ','); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return /^(\d+\.?\d*|\.\d+)$/.test(s) && isFinite(+s) ? +s : null; }
  const f = (w, n = 1) => w.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }), eingabe = w => w.toLocaleString('de-DE', { maximumFractionDigits: 2, useGrouping: false }), datum = s => `${s.slice(8)}.${s.slice(5, 7)}.${s.slice(0, 4)}`;

  // Sicherungsdatei: dasselbe Format wie in der alten iPhone-App
  const tag = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(t(v)) && aus(t(v)) === v, zahl = v => typeof v === 'number' && isFinite(v) && v >= 0;
  const tarifOk = x => !!x && typeof x === 'object' && tag(x.beginn) && ['arbeit', 'grund', 'abschlag', 'plan'].every(k => zahl(x[k])) && Number.isInteger(x.anzahl) && x.anzahl >= 1 && x.anzahl <= 12, preisOk = x => !!x && typeof x === 'object' && zahl(x.arbeit) && zahl(x.grund);
  const ausDatei = text => { const d = JSON.parse(text), ab = {}, preise = {}, r = d.tarif; for (const x of d.ablesungen) { if (!tag(x.datum) || !zahl(x.stand)) throw Error('Ablesung'); ab[x.datum] = x.stand; } const tarif = r ? { beginn: r.abrechnungsbeginn, arbeit: r.arbeitspreisCt, grund: r.grundpreisMonat, abschlag: r.abschlagMonat, anzahl: r.abschlaegeProJahr, plan: r.festgelegtKwh } : null; if (tarif && !tarifOk(tarif)) throw Error('Tarif'); for (const x of d.preiswechsel || []) { const p = { arbeit: x.arbeitspreisCt, grund: x.grundpreisMonat }; if (!tag(x.ab) || !preisOk(p)) throw Error('Preis'); preise[x.ab] = p; } return { ab, tarif, preise }; };
  const alsDatei = (ab, r, preise = {}) => JSON.stringify({ version: 1, ablesungen: liste(ab).map(x => ({ datum: x.d, stand: x.s })), ...(r ? { tarif: { abrechnungsbeginn: r.beginn, arbeitspreisCt: r.arbeit, grundpreisMonat: r.grund, abschlagMonat: r.abschlag, abschlaegeProJahr: r.anzahl, festgelegtKwh: r.plan } } : {}), ...(Object.keys(preise).length ? { preiswechsel: Object.keys(preise).sort().map(d => ({ ab: d, arbeitspreisCt: preise[d].arbeit, grundpreisMonat: preise[d].grund })) } : {}) }, null, 2);
  g.Rechner = { t, aus, zwischen, plusJahre, liste, abschnitte, standAm, preisAm, jahr, pruefe, lies, f, eingabe, datum, tag, zahl, tarifOk, preisOk, ausDatei, alsDatei };
})(typeof window === 'undefined' ? globalThis : window);
