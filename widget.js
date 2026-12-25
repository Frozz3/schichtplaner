// Schichtplaner: nächste Schicht auf dem Sperrbildschirm (für die App Scriptable)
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

const w = baue(await lade(), config.widgetFamily);
if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(w); else await w.presentAccessoryRectangular();
Script.complete();
