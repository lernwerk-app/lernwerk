# Materialien für die Halbjahresarbeit

| Datei | Inhalt | Drucken |
|---|---|---|
| `praesentation.pdf` | 13 Folien (16:9) für die Präsentation | – (am Beamer zeigen, Vollbild) |
| `praesentation.pptx` | dieselben 13 Folien zum Bearbeiten (PowerPoint, Keynote, LibreOffice, Google Präsentationen), mit Sprechernotizen | – |
| `plakat.pdf` | Plakat mit Bildschirmfotos, Funktionen, QR-Code, Schule | A3 (oder A4 „An Seite anpassen“) |
| `qualitaetsbericht.pdf` | Ergebnisse der automatischen Prüfung (Tests, Barrierefreiheit, Offline, Datenschutz, Größe) | A4, 2 Seiten |
| `fragebogen.pdf` | Feedback-Bogen auf Papier für Tester ohne E-Mail | A4, 1 Seite |

Papier-Bögen lassen sich in `tester/auswertung.html` unter „Papier-Bogen eintragen“ eingeben und
werden zusammen mit den Mails ausgewertet.

## Neu erzeugen

Nötig: Node.js, Playwright mit Chromium und einmal `npm install` (für `axe-core` und `pptxgenjs`).

```bash
node material/pruefen.mjs        # prüft die App → material/build/pruefung.json
node material/make_material.mjs  # baut die vier PDFs und die PPTX (Bildschirmfotos kommen aus der echten App)
```

`pruefen.mjs` führt `npm test` aus, prüft 13 Ansichten mit axe-core (WCAG 2.2 A/AA) am Computer und am Handy,
hell und dunkel, misst Tipp-Ziele, Ladezeit (4× gedrosselte CPU) und Dateigrößen, schneidet alle Netzanfragen mit
und testet den Offline-Start. Dafür wird kein Server gebraucht: Playwright liefert die Dateien selbst aus.
Alles läuft lokal; es werden keine Daten verschickt.
