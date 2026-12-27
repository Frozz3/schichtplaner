# Schichtplaner

Gemeinsamer Schicht- und Terminplaner für zwei Personen, als Web-App für den Homescreen.

- `index.html`, `app.js`: Oberfläche
- `sync.js`: Abgleich mit der Datenbank (Supabase), funktioniert auch ohne Netz
- `waren.js`, `produkte-2a.webp`, `produkte-2b.webp`: Produktliste mit Bildern für den Einkauf, dazu die Suche nach bestimmten Produkten
- `sw.js`: hält die App offline nutzbar

Hier liegt nur der Programmcode. Termine und Schichten stehen ausschließlich in der Datenbank und sind nur für die beiden angemeldeten Personen lesbar. Der Schlüssel in `app.js` ist der öffentliche Schlüssel von Supabase, den Schutz übernehmen die Zugriffsregeln der Datenbank.

Bibliothek: supabase-js (MIT). Produktbilder: gezeichnet auf Grundlage von Microsoft Fluent Emoji (MIT). Namen bestimmter Produkte: Open Food Facts (ODbL).
