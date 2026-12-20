<p align="center">
  <img src="icons/icon-192.png" width="88" alt="LernWerk-Logo">
</p>

<h1 align="center">LernWerk</h1>

<p align="center">
  <b>Die kostenlose Lern-App für die Schule – ohne Konto, ohne Werbung, auch offline.</b><br>
  Karteikarten · Notizen · Kurse · Fokus-Timer · Lernplan – alles an einem Ort.
</p>

<p align="center">
  👉 <a href="https://lernwerk-fwspf.de"><b>lernwerk-fwspf.de</b></a> öffnen – im Browser, am Handy, Tablet oder Computer.
</p>

![Startseite „Heute“ von LernWerk](docs/readme/heute.jpg)

## Warum LernWerk?

Viele Lern-Apps verlangen ein Benutzerkonto, zeigen Werbung oder kosten nach kurzer Zeit Geld.
LernWerk ist anders:

- **Kostenlos** – alle Lernfunktionen, ohne Abo und ohne versteckte Kosten.
- **Ohne Konto** – keine E-Mail-Adresse, kein Passwort, keine Anmeldung.
- **Privat** – alle Lerndaten bleiben im Browser auf dem eigenen Gerät. Kein eigener Server, kein Tracking, keine Analyse-Dienste.
- **Offline** – einmal geöffnet, funktioniert die App auch ohne Internet und lässt sich wie eine App installieren (PWA).
- **Viele Werkzeuge in einer App** – statt fünf verschiedener Apps.

## Was kann LernWerk?

| | |
|---|---|
| 🗂️ **Karteikarten** | Wiederholungssystem nach Leitner (6 Fächer, 0–30 Tage), Lückenkarten, Bilder, Boss-Kampf und Zeitrunde |
| ✏️ **Üben** | Quiz, Duell mit Freunden per QR-Code, Probeprüfung mit Note, Vokabeltrainer, Arbeitsblätter zum Ausdrucken |
| 🎓 **Kurse** | 21 Kurse mit 65 Lektionen, Erklärvideos, Mini-Tests, Abschlusstest und Zertifikat |
| 🧪 **Labor** | Eigene Seite mit vier Versuchen: Säure und Lauge, schräger Wurf, Fadenpendel, Mendels Erbsen |
| 📐 **Formeln** | Eigene Seite mit 52 Formeln (Mathe, Physik, Chemie), Suche und Spickzettel zum Drucken |
| 💡 **Lerntipps** | Zehn Methoden aus der Lernforschung und ein Lern-Check |
| 🧑‍🏫 **Material für Lehrkräfte** | Zu jedem Kurs: Arbeitsblatt mit Lösung, Test A/B, Stundenverlauf, QR-Aushang |
| 🔬 **Wissen** | Formelsammlung Klasse 9 (52 Formeln), interaktives Periodensystem (118 Elemente), Labor: Stromkreis, Funktionen, Reaktionsgleichungen |
| 📝 **Notizen** | Cornell-Notizen, Mindmaps, Skizzen, handschriftliche Hefte, Erklär-Modus nach Feynman |
| ⏱️ **Fokus** | Pomodoro-Timer mit echten Hintergrundgeräuschen (Regen, Wellen, Café) |
| 📅 **Planen** | Plan für heute, Kalender, Prüfungen mit Countdown, Notenrechner, Epochen |
| 🐣 **Lernie** | Das Maskottchen wächst mit: Baby → Teen → Pro → Legend |
| 🏠 **Lernies Welt** | Mit Münzen aus dem Lernen Lernies Zimmer einrichten, Hüte, Brillen und Farben kaufen |
| 🔄 **Gerät wechseln** | Lerndaten per QR-Code auf ein anderes Gerät übertragen – ganz ohne Server |
| ♿ **Lesen & Sehen** | Lesefreundliche Schrift, mehr Abstand, hoher Kontrast, weniger Bewegung, Vorlesen |
| 🌍 **7 Sprachen** | Deutsch, Englisch, Französisch, Ukrainisch, Russisch, Türkisch, Arabisch |

<p align="center">
  <img src="docs/readme/handy.jpg" width="230" alt="LernWerk auf dem Handy">
  &nbsp;
  <img src="docs/readme/handy-ueben.jpg" width="230" alt="Üben auf dem Handy">
</p>

| Karteikarten lernen | Kurse |
|---|---|
| ![Karteikarten](docs/readme/karten.jpg) | ![Kurse](docs/readme/kurse.jpg) |
| **Periodensystem** | **Fokus-Modus** |
| ![Periodensystem](docs/readme/periodensystem.jpg) | ![Fokus-Modus](docs/readme/fokus.jpg) |

![Lernie in vier Stufen](docs/readme/lernie.jpg)

## Datenschutz zuerst

![So ist LernWerk aufgebaut](docs/readme/aufbau.jpg)

- Lernkarten, Fortschritt und Einstellungen liegen im `localStorage`, Bilder und Handschrift in `IndexedDB` – nur auf dem eigenen Gerät.
- Beim „Gerät wechseln“ stehen die Daten im Link nach dem Zeichen `#`. Diesen Teil schickt der Browser nie an einen Server.
- Schriften, Geräusche und Programmcode liegen alle direkt bei der App. Es werden keine fremden Dienste geladen.
- Sicherung als Datei und Export als CSV jederzeit über „Einstellungen & Daten“.

Mehr dazu in der [Datenschutzerklärung](https://lernwerk-fwspf.de/datenschutz.html).

## LernWerk in Zahlen

![LernWerk in Zahlen](docs/readme/zahlen.jpg)

## Über das Projekt

LernWerk ist als **Halbjahresarbeit in der 9. Klasse** an der Goetheschule – Freie Waldorfschule Pforzheim (Schuljahr 2026/27) entstanden.
Idee, Planung, Auswahl der Funktionen, Gestaltung und Tests stammen von mir. Der Programmcode wurde größtenteils mit dem KI-Assistenten Claude (Anthropic) nach meinen Vorgaben geschrieben.

Ideen, Fehler oder Wünsche? Gern als [Issue](../../issues) melden.

---

# Technische Dokumentation

Lernkarten mit Wiederholungssystem, Quiz, Notizen, Prüfungsplan, Aufgabenplaner,
Fortschritt, Fokus-Timer, Kalender, Epochen, Cornell-Notizen, Erklär-Modus, Mindmaps und handschriftliche Hefte. Ohne Server, ohne Konto, ohne externe Dienste:
alle Daten bleiben im Browser (localStorage, Schlüssel `lernapp`; Inhalte der Hefte und Fotos in IndexedDB, Datenbank `lernwerk`).

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite: erklärt, was LernWerk ist und wie es funktioniert. Links mit `#…` (Gerät wechseln, Tester, geteilte Stapel, Duell) und die installierte App leiten sofort zu `app.html` weiter |
| `app.html` | Die App: HTML, CSS (Design) und JavaScript (Ansichten, Klicks, Timer) |
| `start/` | Bilder der Startseite |
| `logic.js` | Reine Logik ohne HTML: Lernkartei, Quiz, CSV, Serie, Prüfungsplan, Mindmap, Daten-Migration |
| `datenschutz.html` | Datenschutzerklärung (eigene Seite ohne JavaScript, im Fuß der App verlinkt) |
| `impressum.html` | Impressum (eigene Seite, im Fuß der App verlinkt) |
| `hefte.js` | Hefte: Zeichnen (Stift, Marker, Radierer, Text, Emoji, Foto), Speicher in IndexedDB |
| `kurse/index.html` | Kurs-Seite (/kurse/): Oberfläche, Speicher, Zertifikat-Druck |
| `wissen.js` | Nachschlagen: Formelsammlung Klasse 9 (Mathe, Physik, Chemie, DE/EN/FR) und Daten der 118 Elemente (Name, Masse, Elektronegativität, Schalen) |
| `kurse.js` | Kurse: Inhalte (DE/EN/FR), Abschlusstest, Prüfnummer für das Zertifikat |
| `kurse/videos/` | Erklärvideos zu jeder Lektion (MP4, Vorschaubild, Untertitel DE/EN/FR), erzeugt mit `video/make_kursvideos.mjs` |
| `qr.js` | QR-Code-Erzeuger ohne Bibliothek (für „Gerät wechseln“) |
| `samples.js` | Fertige Beispiel-Stapel (Englisch, Französisch, Hauptstädte, Chemie, Mathe) |
| `sw.js` | Service Worker: speichert die App für die Offline-Nutzung |
| `manifest.webmanifest` | Macht die App installierbar (Name, Farben, Icons) |
| `icons/` | App-Icon (rotes Quadrat mit weißem L) |
| `fonts/` | Schriften Syne, Atkinson Hyperlegible und Inter (Startseite), lokal eingebunden (Lizenz: SIL OFL, siehe `OFL.txt`, `OFL-atkinson.txt` und `OFL-inter.txt`) |
| `ueben.js` | Reine Funktionen fürs Üben: Antworten prüfen (mit Tippfehler-Toleranz), Probeprüfung und Notenschlüssel, Kreuzworträtsel, Wortsuche, Stromkreis, Funktionen, Reaktionsgleichungen |
| `vokabeln.js` | Grundwortschatz Englisch/Französisch (8 Themen à 15 Wörter), 40 unregelmäßige Verben, französische Konjugation im Präsens |
| `lang.js` | Weitere Sprachen der Oberfläche: Ukrainisch, Russisch, Türkisch, Arabisch (von rechts nach links) |
| `tests/` | Automatische Tests |
| `docs/screenshots/` | Bildschirmfotos für die Dokumentation (werden nicht gebraucht, um die App zu nutzen) |

## Starten

Zum Ausprobieren `app.html` (App) oder `index.html` (Startseite) im Browser öffnen. Offline-Modus und Installation
funktionieren nur über eine Webadresse (http/https), zum Beispiel lokal mit

```
python3 -m http.server 8765
```

und dann `http://localhost:8765` öffnen.

## Veröffentlichen (kostenlos)

Den ganzen Ordner auf **Netlify** (Drag & Drop), **GitHub Pages** oder
**Cloudflare Pages** hochladen. Kein Build-Schritt nötig.

Nach jeder Änderung in `sw.js` die Versionsnummer erhöhen
(`lernwerk-v1` → `lernwerk-v2`), sonst sehen Nutzer weiter die alte Version.

## Tests

```
npm test
```

prüft die Logik in `logic.js` (Node.js 18 oder neuer, nichts installieren).
`tests/browser-check.js` klickt sich zusätzlich mit Playwright durch die App.

## Gerät wechseln (ohne Konto)

Die Lerndaten werden komprimiert und als Links in QR-Codes gezeigt; die Kamera des
anderen Geräts öffnet den Link. Die Daten stehen nach `#` und werden daher nie an
einen Server geschickt. Kartenbilder und Hefte sind dafür zu groß – sie gehen über
die Sicherungsdatei.

## Stapel teilen und drucken

Im Tab „Karten“ einen Stapel im Filter wählen → „Teil den Stapel“: Teilen-Menü des Handys,
WhatsApp, Telegram, Link kopieren, QR-Code oder Datei. Geteilt werden nur Stapelname,
Fragen und Antworten (`{"lernwerk":1,"deck":…,"cards":[{"q":…,"a":…}]}`), im Link nach
`#stapel=`. Wer den Link öffnet, wird gefragt, ob er den Stapel haben will. Dateien gehen
über „Einstellungen & Daten → Stapel importieren“. „Drucken (PDF)“ macht Ausschneide-Karten
(8 pro A4-Seite mit Kartennummer, Rückseite gespiegelt für beidseitigen Druck),
Karten „Zum Falten“ für Drucker ohne Duplex (Frage und Antwort nebeneinander) oder eine Liste.

## Lückenkarten, Noten, Suche, Einführung

- **Lückenkarten:** In die Frage `{{Wort}}` schreiben (oder Wort markieren und „Lücke“ tippen), z. B.
  „Die Hauptstadt von Frankreich ist {{Paris}}.“ Vorne steht „[…]“, hinten ist das Wort markiert.
  Die Antwort füllt sich selbst aus; Quiz, Boss-Kampf, Zeitrunde, Drucken und CSV funktionieren damit.
- **Kurse** (eigene Seite **lernwerk-fwspf.de/kurse**, Datei `kurse/index.html`; der Tab „Kurse“ in der App führt dorthin): 21 Kurse (Prozentrechnung, Photosynthese, Satz des Pythagoras, Lineare Funktionen, Die Zelle, Atombau und Periodensystem, Stromkreis und ohmsches Gesetz, Französische Revolution, Plattentektonik, Simple Past und Present Perfect, Kommasetzung, Binärsystem, Lineare Gleichungen, Genetik und Vererbung, Säuren, Laugen und pH-Wert, Die Industrialisierung, Bruchrechnung, Leben im Mittelalter, Ökosysteme, Licht und Linsen, If-Sätze) – je 3 oder 4 Lektionen mit Erklärvideo, Merke-Kasten und Mini-Test, dann ein Abschlusstest (10 Fragen, ab 80 % bestanden; in Mathe und Physik auch Aufgaben, bei denen man die Zahl selbst eintippt). Danach kann man ein Zertifikat drucken oder als PDF speichern. Die Prüfnummer zeigt, ob Name, Kurs, Datum und Ergebnis zusammenpassen; sie ist kein Fälschungsschutz und das Zertifikat kein amtliches Zeugnis. Die Fragen lassen sich über einen Link als Karteikarten-Stapel in die App übernehmen. Der Fortschritt steht im localStorage unter `lernwerk-kurse`. Die Videos sind auf Deutsch gesprochen (Piper, Stimmen „Thorsten“, CC0, und für englische Beispiele „Alba“, CC BY 4.0, University of Edinburgh) und haben Untertitel in drei Sprachen; der Service Worker speichert sie nicht zwischen.
- **Eigene Seiten** neben den Kursen, jede unter einer eigenen Adresse und für sich allein (ohne gemeinsames Menü), Deutsch/Englisch/Französisch, gemeinsamer Rahmen in `seiten/seite.js` und `seiten/seite.css`:
  - **/formeln/** – die Formelsammlung aus `wissen.js` mit Suche, Fach-Filter und Spickzettel zum Drucken.
  - **/labor/** – vier Versuche mit Reglern; die Rechnungen stehen in `labor.js` (getestet in `tests/labor.test.js`). Vereinfachte Schulmodelle: ohne Luftwiderstand, kleine Pendelausschläge, starke Säure und Lauge.
  - **/tipps/** – zehn Lerntipps (u. a. Abfragen, verteiltes Lernen, Mischen, Schlaf; Mythos „Lerntypen“) mit Lern-Check (wird nicht gespeichert) und Merkblatt zum Drucken.
  - **/lehrer/** – Unterrichtsmaterial zu jedem Kurs, im Browser aus `kurse.js` erzeugt: Arbeitsblatt mit Lösung, Test in Version A und B (feste Reihenfolge, damit jeder Druck gleich ist; in Mathe und Physik mit Rechenaufgaben) mit Antwortbogen zum Ankreuzen und Lösungsschlüssel mit Notenvorschlag, Stundenverlauf für 45 Minuten und QR-Aushang. Dazu die **Klassenübersicht**: Nach dem Abschlusstest zeigt der Kurs einen QR-Code mit dem Ergebnis (Link `/lehrer/#pruefung=…`, Daten nur nach „#“); die Lehrkraft scannt ihn und sammelt die Ergebnisse auf ihrem Gerät (localStorage `lernwerk-pruefungen`) – als Tabelle, zum Drucken oder als CSV. Der Prüfcode wird beim Scannen geprüft, ein von Hand geänderter Link wird abgelehnt.
- **Notenrechner** (im Tab „Prüfung“): Noten 1–6 je Fach, auch „2+“, „2-“, „2,5“. Schriftliche Noten zählen doppelt.
  Zeigt den Schnitt je Fach, den Gesamtschnitt und „Was brauche ich?“ für einen Wunsch-Schnitt.
  Gespeichert in `S.grades` (Datenformat Version 9, alte Daten werden automatisch übernommen).
- **Startseite „Heute“** als Kachel-Raster: Karten für heute (mit „Jetzt lernen“ und geschätzter Zeit), Lernie, Serie, Tagesziel als Ring, „Kurs fortsetzen“ (liest den Fortschritt der Kurs-Seite), Schnellstart (Test, Fokus, neue Karte, neue Notiz), „Diese Woche“ (Lerntage Montag bis Sonntag) und Lernseiten. Darunter wie bisher Plan, Countdown und Aufgaben. Im dunklen Design mit rotem Leuchten.
- **Suche über alles:** Lupe in der Seitenleiste oder `Strg + K`. Findet Karten, Notizen, Mindmaps, Hefte, Prüfungen,
  Aufgaben, Epochen und Noten (auch ohne Akzente) und springt direkt dorthin.
- **Einführung:** 4 kurze Schritte beim allerersten Start (nur ohne eigene Daten). Später wieder über
  „Einstellungen & Daten → Einführung ansehen“. Gemerkt wird nur „schon gesehen“ (Schlüssel `lernwerk-intro`).

## Countdown, Wissen, Skizzen, Duell

- **Countdown** (Heute): eigene Termine wie Ferien oder Geburtstage (auf Wunsch jährlich) und die nächsten Prüfungen mit den Tagen bis dahin.
- **Wissen** (eigener Tab): Formelsammlung für Klasse 9 mit Suche, Filter nach Fach und Druckansicht (A4, zweispaltig); interaktives Periodensystem mit Schalenmodell, Atommasse, Gruppe/Periode, Zustand und Elektronegativität. Die Schalenbesetzung wird nach der Aufbau-Regel berechnet, die bekannten Ausnahmen (z. B. Chrom, Kupfer, Palladium) stehen in einer Tabelle.
- **Skizzen** in Notizen: Zeichenfläche mit sechs Farben (Weiß radiert), drei Strichstärken und Rückgängig. Die Striche werden als ganze Zahlen auf einer 600 × 400-Fläche im localStorage gespeichert.
- **Duell** (Quiz): 10 Fragen aus einem Stapel. Wer zuerst spielt, zeigt danach einen QR-Code (oder schickt den Link). Das Gegenüber spielt dieselben Fragen und sieht sofort, wer gewonnen hat; der Antwort-Code zeigt das Ergebnis auch beim ersten Gerät. Mehr Punkte gewinnen, bei Gleichstand die kürzere Zeit. Alles steckt im Link nach „#“ – es gibt keinen Server.
- **Erfolge** (Fortschritt): 14 Abzeichen, u. a. für Serien (bis 30 Tage), sichere Karten, bestandene Kurse, die erste Skizze und das erste gewonnene Duell; noch offene Abzeichen zeigen ihren Fortschritt.

## Üben, Labor, Lesen & Sehen, Sprachen

- **Üben** (früher „Quiz“): vier Bereiche – Quiz & Duell, **Probeprüfung** (Aufgaben aus Karten, einem Kurs oder Vokabeln; Auswahl, Eintippen, Richtig/Falsch; Zeitlimit mit automatischer Abgabe; Note 1–6 nach einem Beispiel-Notenschlüssel; Auswertung der Fehler; falsche Karten auf „heute fällig“ setzen), **Vokabeln** (Schreiben, Zuordnen, Hören; unregelmäßige Verben; französische Konjugation; Thema als Kartenstapel übernehmen) und **Arbeitsblatt** (Kreuzworträtsel, Wortsuche, Test, Zuordnen; Variante A/B; Druck auf A4 mit Lösungsblatt).
- **Labor** (im Tab Wissen): Stromkreis (Reihe/parallel, Schieberegler für U, R₁, R₂, helle Lampen = mehr Leistung), Funktionen (Gerade und Parabel mit Nullstellen und Scheitelpunkt) und Reaktionsgleichungen ausgleichen (14 Reaktionen, Atome zählen).
- **Lesen & Sehen** (Einstellungen): lesefreundliche Schrift, mehr Abstand, hoher Kontrast, weniger Bewegung, Vorlese-Knöpfe mit Tempo. Vorlesen nutzt nur Stimmen auf dem Gerät.
- **Sprachen**: Die Oberfläche gibt es zusätzlich auf Ukrainisch, Russisch, Türkisch und Arabisch. Kurse, Formeln und Vokabeln bleiben Deutsch/Englisch/Französisch. Die Übersetzungen sollten noch von Muttersprachler:innen geprüft werden.

## Spiel-Elemente

- **Maskottchen** auf „Heute“: wächst mit XP (Karten, Quiz, Aufgaben, Fokus-Minuten, Tagesziel,
  Boss, Zeitrunde). Level n+1 ab 20·n(n+1)/2 XP. Name, Farbe, ausblenden über „Anpassen“.
- **Boss** (Karten): schwache Karten (Fach 0–2) besiegen; bewertet wird wie beim Lernen.
- **Zeitrunde** (Karten): 60 Sekunden, Rekord pro Stapel; ändert den Lernplan nicht.
- **Konfetti und Töne**: Töne sind am Anfang aus (🔇 oben). Alles wird im Browser erzeugt.
- **Fokus-Modus**: dunkles Vollbild mit Regen, Wellen, Rauschen oder Café. Regen (71 min), Wellen und Café sind
  frei lizenzierte Aufnahmen von Wikimedia Commons (`sounds/`, Quellen im Impressum); sie werden gestreamt und
  mit Überblendung endlos wiederholt. Offline erzeugt die App die Geräusche selbst.

## Testphase mit Feedback

Für Test-Personen gibt es 10 eigene Links: `https://lernwerk-fwspf.de/#test=01` bis `#test=10`.
Beim Öffnen startet eine Testzeit von 60 Minuten. Unten rechts zeigt eine Leiste die Restzeit und den Knopf
„Jetzt bewerten“. Nach einer Stunde öffnet sich die Bewertung von selbst. Das Formular (Sterne, Lob, Verbesserungen,
Fehler, „weiter benutzen?“, Name freiwillig) öffnet mit „Per E-Mail senden“ das E-Mail-Programm des Testers mit
fertigem Text und der Tester-Nummer. Es gibt keinen Server: Gesendet wird nur, wenn der Tester selbst auf „Senden“ tippt.
Testnummer, Startzeit und Entwurf liegen lokal unter dem eigenen Schlüssel `lernwerk-test`.

Die Karten zum Ausdrucken (QR-Code, Link, Anleitung, dazu eine Liste zum Abhaken) liegen in
`tester/tester-karten.pdf`. Neu erzeugen: `node tester/make_cards.mjs`.

Zum Auswerten: `tester/auswertung.html` öffnen (auch online unter `…/lernwerk/tester/auswertung.html`) und den Text
der Feedback-Mails einfügen. Die Seite zeigt Durchschnitt, Verteilung der Sterne, „weiter benutzen“, alle Kommentare
(Verbesserungen und Fehler zum Abhaken) und eine Tabelle. „Zusammenfassung kopieren“ liefert einen Text für die
Halbjahresarbeit, „Drucken / als PDF“ eine Seite zum Abgeben. Die Daten bleiben lokal (Schlüssel `lernwerk-auswertung`).

## Materialien (Präsentation, Plakat, Qualitätsbericht, Fragebogen)

Siehe `material/README.md`. Die PDFs liegen in `material/`.

## Datenschutz

- Keine Anfragen an fremde Server (auch die Schrift liegt lokal).
- Kein Konto, keine Werbung, kein Tracking.
- Backup als JSON-Datei und Karten-Export als CSV über „Einstellungen & Daten“.
