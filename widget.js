// Schichtplaner: nächste Schicht auf dem Sperrbildschirm, beide Pläne auf dem Homescreen (für die App Scriptable)
// Der Code hinter CODE ist geheim. Bitte nicht weitergeben.
const CODE = "__CODE__";
const ADRESSE = "https://kywxgdvamncbopivlxzm.supabase.co/functions/v1/planer-widget";

const fm = FileManager.local(), ablage = fm.joinPath(fm.documentsDirectory(), "schichtplaner.json");
async function lade() {
  try {
    const r = new Request(ADRESSE);
    r.headers = { "x-planer-code": CODE };
    r.timeoutInterval = 12;
    const d = await r.loadJSON();
    if (r.response.statusCode === 401) { if (fm.fileExists(ablage)) fm.remove(ablage); return "code"; }
    if (r.response.statusCode === 200 && Array.isArray(d.tage)) { fm.writeString(ablage, JSON.stringify(d)); return d; }
  } catch (e) {}
  // Kein Netz: der zuletzt geladene Plan reicht für die nächsten Wochen
  try { return JSON.parse(fm.readString(ablage)); } catch (e) { return null; }
}

const z = n => String(n).padStart(2, "0");
const tag = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const iso = d => d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
const kurz = d => ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][d.getDay()];
const zeit = s => s.arbeit && s.von && s.bis ? s.von + " bis " + s.bis : "";

function texte(d) {
  const am = n => d.tage.filter(s => s.tag === iso(tag(n)));
  const jetzt = z(new Date().getHours()) + ":" + z(new Date().getMinutes());
  const m = am(1), h = am(0).filter(s => s.arbeit && s.von > jetzt), u = am(2);
  const t = { kopf: "Morgen, " + kurz(tag(1)), name: m.length ? m.map(s => s.name).join(" + ") : "Nichts eingetragen", zeit: m.map(zeit).filter(Boolean).join(", "), kz: m.length ? m[0].kz : "–", von: m.length && m[0].arbeit ? m[0].von : "" };
  const n = m.some(s => s.arbeit) ? null : d.tage.find(s => s.arbeit && s.von && s.tag > iso(tag(1)));
  const wo = n && new Date(n.tag + "T12:00:00");
  t.dazu = h.length ? "Heute: " + h[0].name + " " + h[0].von : n ? "Dann " + kurz(wo) + ": " + n.name + " " + n.von : u.length ? kurz(tag(2)) + ": " + u[0].name + (u[0].arbeit && u[0].von ? " " + u[0].von : "") : "";
  return t;
}

function baue(d, art) {
  const w = new ListWidget(), zeile = (s, f, o) => { const x = w.addText(s); x.font = f; x.lineLimit = 1; x.minimumScaleFactor = 0.7; if (o) x.textOpacity = o; return x; };
  if (!d || d === "code") { zeile(d ? "Neuer Code nötig" : "Kein Internet", Font.semiboldSystemFont(14)); w.refreshAfterDate = new Date(Date.now() + 15 * 60000); return w; }
  const t = texte(d);
  if (art === "accessoryInline") zeile("Morgen: " + t.name + (t.von ? " " + t.von : ""), Font.systemFont(14));
  else if (art === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    zeile(t.kz, Font.boldSystemFont(20)).centerAlignText();
    if (t.von) zeile(t.von, Font.systemFont(11)).centerAlignText();
  } else {
    const g = art && art.startsWith("accessory") ? 0 : 3;
    zeile(t.kopf, Font.mediumSystemFont(12 + g), 0.75);
    zeile(t.name, Font.boldSystemFont(17 + g * 2));
    if (t.zeit) zeile(t.zeit, Font.mediumSystemFont(14 + g));
    if (t.dazu && !(t.zeit && g === 0 && t.zeit.length > 16)) zeile(t.dazu, Font.systemFont(12 + g), 0.75);
  }
  // Spätestens kurz nach Mitternacht neu, damit "Morgen" stimmt
  const n = tag(1); n.setHours(0, 1, 0, 0);
  w.refreshAfterDate = new Date(Math.min(n.getTime(), Date.now() + 45 * 60000));
  return w;
}

// Homescreen: beide Personen nebeneinander, darunter der nächste gemeinsame Termin
const F = (hell, dunkel) => Color.dynamic(new Color(hell), new Color(dunkel));
const INK = F("#241832", "#f6f0fb"), MUT = F("#6d6179", "#b3a6c2"), LEER = F("#f4eff8", "#2c1f42"), ACC = F("#d42a63", "#ff7ba3");
const schrift = f => { const n = parseInt(f.slice(1), 16); return new Color(((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 > 140 ? "#241832" : "#ffffff"); };
const D = s => new Date(s + "T12:00:00"), abstand = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };

// Gleiche Regeln für Wiederholungen wie in der App (trifft und titel in app.js)
function trifft(e, s) {
  const ex = e.ex || [], len = Math.max(0, abstand(e.date, e.to || e.date));
  if (s < e.date || ex.includes(s)) return false;
  if (s <= plus(e.date, len)) return true;
  if (!e.wdh) return false;
  for (let k = 0; k <= len; k++) {
    const t = plus(s, -k), n = abstand(e.date, t);
    if (t <= e.date || ex.includes(t)) continue;
    if (e.wdh === "w" && n % 7 === 0 || e.wdh === "2" && n % 14 === 0 || e.wdh === "m" && t.slice(8) === e.date.slice(8) || e.wdh === "j" && t.slice(5) === e.date.slice(5)) return true;
  }
  return false;
}
function titel(e, s) {
  if (!e.zaehl) return e.titel;
  const a = D(e.date), b = D(s), n = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0), j = Math.floor(n / 12), m = n % 12;
  return n < 1 ? e.titel : [j && j + (j === 1 ? " Jahr" : " Jahre"), m && m + (m === 1 ? " Monat" : " Monate")].filter(Boolean).join(" und ") + " " + e.titel;
}
const wann = s => { const n = abstand(iso(tag(0)), s); return n === 0 ? "Heute" : n === 1 ? "Morgen" : kurz(D(s)) + ", " + D(s).getDate() + "." + (D(s).getMonth() + 1) + "."; };
// Lange Titel kürzen, sonst verdrängen sie das Datum
const kuerze = s => s.length > 26 ? s.slice(0, 25).trim() + "…" : s;
function unten(w) {
  const h = iso(tag(0)), jetzt = z(new Date().getHours()) + ":" + z(new Date().getMinutes());
  for (let i = 0; i < 60; i++) {
    const s = plus(h, i), t = w.termine.filter(e => trifft(e, s) && !(i === 0 && !e.ganz && (!e.to || e.to === e.date) && (e.bis > e.von ? e.bis : e.von) < jetzt)).sort((a, b) => (a.ganz ? "" : a.von || "") < (b.ganz ? "" : b.von || "") ? -1 : 1)[0];
    if (t) return [wann(s) + (t.ganz || !t.von ? "" : " " + t.von), kuerze(titel(t, s))];
  }
  // Kein Termin: der nächste Tag, an dem beide laut Plan frei haben
  for (let i = 0; i < 21; i++) {
    const s = plus(h, i), l = w.schichten.filter(x => x.tag === s);
    if (["a", "b"].every(p => w.schichten.some(x => x.p === p && x.tag <= s) && w.schichten.some(x => x.p === p && x.tag >= s)) && !l.some(x => x.arbeit)) return [wann(s), "Beide frei"];
  }
  return null;
}
function plan(d, art) {
  const w = new ListWidget(), klein = art === "small", v = d.wir, h = iso(tag(0));
  w.backgroundColor = F("#ffffff", "#170f24"); w.setPadding(14, 14, 14, 14); w.url = "https://frozz3.github.io/schichtplaner/";
  const text = (o, s, f, c) => { const x = o.addText(s); x.font = f; x.textColor = c; x.lineLimit = 1; x.minimumScaleFactor = 0.7; return x; };
  const wer = ["a", "b"].filter(p => v.schichten.some(x => x.p === p && x.tag >= h)), n = klein ? 2 : 4;
  // Breite des Widgets richtet sich nach dem iPhone, größer als 338 wird sie nicht genutzt
  const breite = (klein ? 158 : Math.min(338, Device.screenSize().width - 56)) - 28, links = klein ? 20 : 58, sp = 5, b = Math.floor((breite - links) / n) - sp;
  const einer = wer.length === 1, hoch = einer ? 48 : 35, reihe = () => { const r = w.addStack(); r.layoutHorizontally(); r.centerAlignContent(); r.spacing = sp; return r; };
  const mitte = (r, br, ho) => { const k = r.addStack(); k.size = new Size(br, ho); k.layoutVertically(); k.centerAlignContent(); return k; };
  if (!wer.length) { text(w, "Keine Schichten", Font.semiboldSystemFont(15), INK); text(w, "eingetragen", Font.systemFont(13), MUT); }
  else {
    const zeileMitte = (k, s, f, c) => { const r = k.addStack(); r.layoutHorizontally(); r.addSpacer(); text(r, s, f, c); r.addSpacer(); };
    const kopf = reihe(); kopf.addStack().size = new Size(links, 15);
    for (let i = 0; i < n; i++) zeileMitte(mitte(kopf, b, 15), i === 0 ? "Heute" : klein ? "Morgen" : kurz(tag(i)), Font.semiboldSystemFont(12), i === 0 ? ACC : MUT);
    w.addSpacer(5);
    wer.forEach((p, j) => {
      if (j) w.addSpacer(5);
      const r = reihe(), nm = v.namen[p] || (p === "a" ? "Person 1" : "Person 2"), l = r.addStack(); l.size = new Size(links, hoch); l.layoutHorizontally(); l.centerAlignContent();
      text(l, klein ? nm.slice(0, 1) : nm, Font.semiboldSystemFont(14), INK); l.addSpacer();
      for (let i = 0; i < n; i++) {
        const x = v.schichten.filter(y => y.p === p && y.tag === plus(h, i)), k = mitte(r, b, hoch); k.cornerRadius = 9;
        if (!x.length) { k.backgroundColor = LEER; zeileMitte(k, "–", Font.systemFont(14), MUT); continue; }
        const s = x.find(y => y.arbeit) || x[0], c = schrift(s.farbe); k.backgroundColor = new Color(s.farbe);
        zeileMitte(k, s.name.length <= 7 ? s.name : s.kz, Font.boldSystemFont(einer ? 15 : 13), c);
        if (s.arbeit && s.von) zeileMitte(k, s.von, Font.mediumSystemFont(einer ? 12 : 11), c);
      }
    });
  }
  const u = unten(v);
  if (u) {
    w.addSpacer(); const r = w.addStack(); r.layoutHorizontally(); r.spacing = 6;
    text(r, u[0], Font.semiboldSystemFont(13), ACC); if (!klein) text(r, u[1], Font.mediumSystemFont(13), INK); else { r.layoutVertically(); r.spacing = 0; text(r, u[1], Font.systemFont(12), INK); }
    if (!klein) r.addSpacer();
  } else w.addSpacer();
  const m = tag(1); m.setHours(0, 1, 0, 0);
  w.refreshAfterDate = new Date(Math.min(m.getTime(), Date.now() + 45 * 60000));
  return w;
}

const d = await lade(), art = config.widgetFamily || "medium", sperr = art.startsWith("accessory");
const w = !sperr && d && d.wir ? plan(d, art) : baue(d, art);
if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
