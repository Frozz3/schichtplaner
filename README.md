# Schichtplaner

Gemeinsamer Schicht- und Terminplaner für zwei Personen, als Web-App für den Homescreen.

- `index.html`, `app.js`: Oberfläche
- `sync.js`: Abgleich mit der Datenbank (Supabase), funktioniert auch ohne Netz
- `waren.js`, `produkte-4a.webp`, `produkte-4b.webp`: Produktliste mit Bildern für den Einkauf
- `sw.js`: legt die ganze App auf dem Handy ab, damit sie ohne Internet startet
- `version.py`: vor jedem Hochladen ausführen, setzt die Version in `sw.js`

Hier liegt nur der Programmcode. Termine und Schichten stehen ausschließlich in der Datenbank und sind nur für die beiden angemeldeten Personen lesbar. Der Schlüssel in `app.js` ist der öffentliche Schlüssel von Supabase, den Schutz übernehmen die Zugriffsregeln der Datenbank.

Bibliothek: supabase-js (MIT). Produktbilder: gezeichnet auf Grundlage von Microsoft Fluent Emoji (MIT).

## Strom

Im Ordner `strom` liegt eine zweite, unabhängige App für Zählerstände: Verbrauch, Hochrechnung und voraussichtliches Guthaben.
Sie nutzt dieselbe Anmeldung, aber eine eigene Tabelle `strom_eintrag`, in der jedes Konto nur seine eigenen Werte sieht.

- `strom/rechner.js`: Rechenweg und Sicherungsdatei
- `strom/sync.js`: Abgleich mit der Datenbank
- `strom/app.js`: Ansichten
- Vor jedem Hochladen `python3 version.py strom` ausführen
