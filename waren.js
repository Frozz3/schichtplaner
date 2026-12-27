// Feste Produktliste für den Einkauf, ohne Marken und Läden. Läuft ganz auf dem Handy, auch ohne Internet.
// Je Abteilung: Name:andere Wörter, nach denen man suchen könnte. Die Reihenfolge entspricht den Bildern in produkte-1.webp (20 je Reihe).
window.Waren = (() => {
  const ROH = [
  ["Obst & Gemüse", "Äpfel:apfel|Bananen:banane|Birnen:birne|Orangen:orange apfelsinen|Mandarinen:clementinen|Zitronen:zitrone|Limetten:limette|Weintrauben:trauben|Erdbeeren:erdbeere|Himbeeren:himbeere beeren|Heidelbeeren:blaubeeren beeren|Kirschen:kirsche|Pfirsiche:pfirsich nektarinen|Aprikosen:aprikose|Pflaumen:zwetschgen|Mango|Ananas|Kiwi|Wassermelone:melone|Honigmelone:melone galiamelone|Kokosnuss|Avocado|Tomaten:tomate|Cherrytomaten:kirschtomaten cocktailtomaten tomaten|Gurke:salatgurke|Paprika|Spitzpaprika:paprika|Zucchini|Aubergine|Kartoffeln:kartoffel|Süßkartoffeln|Möhren:karotten wurzeln möhre|Zwiebeln:zwiebel|Rote Zwiebeln:zwiebeln|Frühlingszwiebeln:lauchzwiebeln|Knoblauch|Ingwer|Champignons:pilze|Brokkoli|Blumenkohl|Kohlrabi|Weißkohl:kohl|Rotkohl:blaukraut|Wirsing|Rosenkohl|Grünkohl|Lauch:porree|Sellerie|Spargel|Radieschen|Rote Bete|Kürbis:hokkaido|Mais:maiskolben|Erbsen:zuckerschoten|Grüne Bohnen:buschbohnen|Kopfsalat:salat|Eisbergsalat:salat|Feldsalat:salat|Salatmix:salat|Rucola:salat|Spinat|Chili:chilischote peperoni|Basilikum:kräuter|Petersilie:kräuter|Schnittlauch:kräuter|Minze:kräuter|Rosmarin:kräuter"],
  ["Brot & Backwaren", "Brot:vollkornbrot mischbrot graubrot|Toastbrot:toast|Brötchen:semmeln schrippen|Aufbackbrötchen:brötchen|Baguette|Croissants|Brezeln:laugenbrezel brezn|Bagels|Fladenbrot|Wraps:tortillas|Burgerbrötchen:buns brötchen|Hotdogbrötchen:brötchen|Knäckebrot|Kuchen:torte|Muffins|Donuts:berliner krapfen"],
  ["Kühlregal", "Milch:vollmilch frischmilch|H-Milch:haltbare milch|Laktosefreie Milch:milch|Hafermilch:haferdrink pflanzenmilch|Sojamilch:sojadrink pflanzenmilch|Mandelmilch:mandeldrink pflanzenmilch|Kakao:schokomilch|Buttermilch|Eier:ei|Butter|Margarine|Joghurt:naturjoghurt|Griechischer Joghurt:joghurt|Fruchtjoghurt:joghurt erdbeerjoghurt|Sojajoghurt:joghurt pflanzenjoghurt|Skyr|Quark:magerquark speisequark|Kräuterquark:quark|Sahne:schlagsahne|Schmand|Saure Sahne:sauerrahm|Crème fraîche|Kochsahne:sahne cuisine|Käse|Scheibenkäse:käse gouda aufschnitt|Reibekäse:streukäse geriebener käse|Gouda:käse|Mozzarella:käse|Feta:hirtenkäse schafskäse käse|Camembert:brie käse|Parmesan:käse|Frischkäse:käse|Hüttenkäse:körniger frischkäse|Halloumi:grillkäse käse|Raclettekäse:käse|Pudding|Milchreis|Hummus|Frische Pasta:tortellini ravioli|Pizzateig|Blätterteig|Hefe"],
  ["Fleisch, Fisch & Veggie", "Hackfleisch:gehacktes|Hähnchenbrust:hähnchenfilet huhn geflügel|Hähnchenschenkel:huhn|Steak:rindersteak|Schnitzel|Gulasch|Bratwurst:würstchen grillwurst|Wiener Würstchen:würstchen bockwurst|Speck:bacon speckwürfel|Schinken:kochschinken aufschnitt|Salami:aufschnitt wurst|Aufschnitt:wurst|Leberwurst:wurst|Lachs:fisch räucherlachs|Fischfilet:fisch|Garnelen:shrimps|Tofu|Räuchertofu:tofu|Veggie Hack:vegetarisches hackfleisch sojahack|Veggie Schnitzel:vegetarisch|Veggie Würstchen:vegetarisch würstchen|Veggie Aufschnitt:vegetarisch wurst|Falafel|Veggie Burger:vegetarisch burgerpatties"],
  ["Tiefkühl", "Tiefkühlpizza:pizza tk|Pommes:pommes frites|Fischstäbchen|Tiefkühlgemüse:gemüse tk|Tiefkühlspinat:rahmspinat spinat tk|Tiefkühlerbsen:erbsen tk|Tiefkühlbeeren:beeren tk|Kroketten|Rösti|Kräuter tiefgekühlt:tk|Eis:eiscreme|Eis am Stiel|Eiswürfel:crushed ice|Lasagne:fertiggericht"],
  ["Nudeln, Reis & Konserven", "Spaghetti:nudeln pasta|Nudeln:pasta penne fusilli|Lasagneplatten:nudeln|Reis:basmatireis|Risottoreis:reis|Couscous|Bulgur|Quinoa|Linsen|Rote Linsen:linsen|Kichererbsen|Kidneybohnen:bohnen|Weiße Bohnen:bohnen|Baked Beans:bohnen|Mais in der Dose:dosenmais|Erbsen in der Dose:erbsen möhren|Passierte Tomaten:tomatensoße|Gehackte Tomaten:dosentomaten stückige tomaten|Tomatenmark|Tomatensoße:pastasoße nudelsoße|Pesto|Rotes Pesto:pesto|Kokosmilch|Thunfisch:fisch|Gewürzgurken:gurken essiggurken saure gurken|Oliven|Rotkohl im Glas|Sauerkraut|Ravioli:fertiggericht|Suppe:fertiggericht|Instantnudeln:ramen nudelsuppe|Kartoffelpüree:kartoffelbrei stampf|Knödel:klöße|Kapern|Apfelmus"],
  ["Soßen, Öl & Gewürze", "Olivenöl:öl|Sonnenblumenöl:öl|Rapsöl:öl|Essig:balsamico|Ketchup|Mayonnaise:mayo|Senf|Barbecuesoße:bbq grillsoße|Sojasoße|Chilisoße:sriracha|Salatdressing:salatsoße|Remoulade|Meerrettich|Salz|Pfeffer|Paprikapulver:gewürz|Currypulver:curry gewürz|Oregano:gewürz|Zimt:gewürz|Gewürze|Gemüsebrühe:brühe|Soßenbinder:speisestärke|Soßenpulver:bratensoße"],
  ["Backen & Frühstück", "Mehl:weizenmehl|Dinkelmehl:mehl|Zucker|Puderzucker:zucker|Brauner Zucker:zucker|Vanillezucker|Backpulver|Speisestärke|Paniermehl:semmelbrösel|Gemahlene Mandeln|Rosinen|Backkakao:kakaopulver|Kakaopulver:kaba nesquik|Schokostreusel|Kuvertüre:schokolade|Haferflocken|Müsli|Cornflakes:frühstücksflocken cerealien|Honig|Marmelade:konfitüre|Nuss-Nougat-Creme:schokocreme nutella|Erdnussbutter|Ahornsirup:sirup"],
  ["Süßes & Snacks", "Schokolade|Kekse|Gummibärchen:fruchtgummi haribo|Bonbons|Lutscher:lollis|Schokoriegel:riegel|Müsliriegel:riegel proteinriegel|Kaugummi|Chips:kartoffelchips|Tortillachips:nachos|Flips:erdnussflips|Salzstangen|Cracker|Popcorn|Erdnüsse:nüsse|Nüsse:nussmix|Mandeln:nüsse|Walnüsse:nüsse|Cashewkerne:nüsse|Studentenfutter:nüsse|Reiswaffeln|Waffeln|Salsa Dip:dip|Marshmallows"],
  ["Getränke", "Wasser:mineralwasser|Sprudelwasser:wasser mineralwasser sprudel|Kasten Wasser:wasserkasten|Cola|Cola Zero:cola light|Fanta:limo orangenlimonade|Sprite:limo zitronenlimonade|Limonade:limo|Eistee|Energydrink:energy|Orangensaft:saft o-saft|Apfelsaft:saft|Apfelschorle:schorle|Multivitaminsaft:saft|Traubensaft:saft|Smoothie|Sirup|Kaffee:kaffeepulver filterkaffee|Kaffeebohnen:kaffee|Kaffeekapseln:kaffee pads kaffeepads|Löslicher Kaffee:instantkaffee|Tee|Kräutertee:tee|Früchtetee:tee|Bier|Kasten Bier:bierkasten|Alkoholfreies Bier:bier|Rotwein:wein|Weißwein:wein|Sekt:prosecco|Spirituosen:schnaps wodka gin rum"],
  ["Drogerie", "Shampoo|Spülung:haarspülung conditioner|Duschgel|Seife|Handseife:flüssigseife|Deo:deodorant|Zahnpasta:zahncreme|Zahnbürste:zahnbürsten|Mundspülung:mundwasser|Zahnseide|Körperlotion:bodylotion|Gesichtscreme:creme|Handcreme:creme|Sonnencreme|Rasierer:rasierklingen|Rasierschaum|Haargel|Haarspray|Wattepads:abschminkpads|Wattestäbchen|Taschentücher:tempos|Tampons|Binden:slipeinlagen|Kondome|Pflaster|Schmerztabletten:ibuprofen paracetamol|Nasenspray"],
  ["Haushalt", "Klopapier:toilettenpapier|Küchenrolle:küchentücher zewa|Servietten|Spülmittel|Spülmaschinentabs:geschirrspültabs tabs|Spülmaschinensalz|Klarspüler|Schwämme:schwamm|Waschmittel|Colorwaschmittel:waschmittel|Weichspüler|Allzweckreiniger:putzmittel reiniger|Badreiniger:putzmittel|Glasreiniger:fensterreiniger|WC-Reiniger:klo reiniger|Entkalker|Putzlappen:lappen tücher|Staubsaugerbeutel|Müllbeutel:mülltüten|Biomüllbeutel:müllbeutel|Gefrierbeutel|Alufolie|Frischhaltefolie|Backpapier|Batterien|Glühbirne:led lampe|Kerzen:teelichter|Streichhölzer:feuerzeug|Blumen|Blumenerde:erde|Grillkohle:kohle|Geschenkpapier"],
  ["Tier & Baby", "Katzenfutter|Katzenstreu|Hundefutter|Leckerlis|Vogelfutter|Windeln|Feuchttücher|Babybrei|Babymilch:milchpulver"]
  ];
  const SPALTEN = 20, REIHEN = 19;
  const glatt = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const idVon = n => 'x-' + glatt(n).slice(0, 50), abteilungen = [...ROH.map(r => r[0]), 'Sonstiges'], liste = [];
  ROH.forEach(([, t], k) => { for (const x of t.split('|')) { const [n, a = ''] = x.split(':'); liste.push({ id: idVon(n), n, k, i: liste.length, g: glatt(n), a: glatt(a) }); } });
  const nach = new Map(liste.map(p => [p.id, p]));
  // Diese stehen bei gleich guten Treffern weiter vorn
  const oft = new Set(['Milch', 'Butter', 'Eier', 'Brot', 'Käse', 'Bananen', 'Äpfel', 'Tomaten', 'Gurke', 'Kartoffeln', 'Zwiebeln', 'Joghurt', 'Nudeln', 'Reis', 'Wasser', 'Kaffee', 'Klopapier', 'Paprika', 'Hafermilch', 'Mehl', 'Zucker', 'Öl', 'Salz', 'Schokolade', 'Chips', 'Cola', 'Bier', 'Möhren', 'Toastbrot', 'Brötchen', 'Quark', 'Sahne', 'Tofu', 'Pizza', 'Tiefkühlpizza', 'Spülmittel', 'Shampoo', 'Zahnpasta', 'Müllbeutel', 'Knoblauch', 'Olivenöl', 'Müsli', 'Ketchup', 'Marmelade'].map(idVon));
  // Tippfehler: wie viele Buchstaben weichen ab? Beim angefangenen Wort zählt nur der Anfang
  function abstand(w, v, offen) {
    let z = Array.from({ length: v.length + 1 }, (_, i) => i), vor = null;
    for (let i = 1; i <= w.length; i++) { const n = [i]; for (let j = 1; j <= v.length; j++) { n[j] = Math.min(z[j] + 1, n[j - 1] + 1, z[j - 1] + (w[i - 1] === v[j - 1] ? 0 : 1)); if (vor && j > 1 && w[i - 1] === v[j - 2] && w[i - 2] === v[j - 1]) n[j] = Math.min(n[j], vor[j - 2] + 1); } vor = z; z = n; }
    return offen ? Math.min(...z) : z[v.length];
  }
  function wert(text, w, letztes) {
    let x = 0; const l = text.split(' ');
    l.forEach((v, i) => { const s = !v ? 0 : v === w ? 10 : letztes && v.startsWith(w) ? (i ? 7 : 9) - Math.min(2, (v.length - w.length) * .15) : w.length > 3 && w.startsWith(v) && v.length > 3 && w.length - v.length <= 2 ? 8 : w.length > 2 && v.endsWith(w) ? 6 : w.length > 2 && v.includes(w) ? 4 : 0; x = Math.max(x, s); });
    return x;
  }
  const ungefaehr = (text, w, letztes) => { const d = w.length > 6 ? 2 : w.length > 3 ? 1 : 0; let x = 0; if (d) for (const v of text.split(' ')) if (v.length > 2 && v[0] === w[0] || v.length > 4) { const a = abstand(w, v, letztes); if (a <= d) x = Math.max(x, 5 - a); } return x; };
  function treffer(text, bekannt = {}) {
    const w = glatt(text).split(' ').filter(Boolean).slice(0, 6); if (!w.length) return [];
    for (const f of [wert, ungefaehr]) {
      const l = [];
      for (const p of liste) { let s = 0; for (let i = 0; i < w.length; i++) { const x = Math.max(f(p.g, w[i], i === w.length - 1), f(p.a, w[i], i === w.length - 1) - 1.5); if (x <= 0) { s = 0; break; } s += x; } if (s) l.push([s / w.length + (oft.has(p.id) ? .8 : 0) + Math.min(1.5, (bekannt[p.id]?.k || 0) * .4) + (p.g === w.join(' ') ? 5 : 0), p]); }
      if (l.length) return l.sort((a, b) => b[0] - a[0] || a[1].i - b[1].i).slice(0, 30).map(x => x[1]);
    }
    return [];
  }
  // Selbst aufgeschriebenes wie "Bio Bananen" bekommt das passende Bild und die passende Abteilung
  const merk = new Map();
  function finde(id, name) {
    if (nach.has(id)) return nach.get(id); if (merk.has(name)) return merk.get(name);
    const w = glatt(name).split(' '); let b = null, s = 0;
    for (const p of liste) for (const t of [p.g, ...p.a.split(' ')]) { if (t.length < 3) continue; const da = (' ' + w.join(' ') + ' ').includes(' ' + t + ' ') ? 2 : t.length > 3 && !t.includes(' ') && w.some(v => v.endsWith(t)) ? 1 : 0, x = da && da * 20 + t.length + (t === p.g ? 3 : 0); if (x > s) { s = x; b = p; } }
    merk.set(name, b); return b;
  }
  const ort = i => `${i % SPALTEN / (SPALTEN - 1) * 100}% ${Math.floor(i / SPALTEN) / (REIHEN - 1) * 100}%`;
  return { liste, abteilungen, treffer, finde, nach, idVon, glatt, ort };
})();
