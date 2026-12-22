# LernWerk – Erklärvideo mit Sprecher

Ein Erklärvideo (ca. 3½ Minuten) über alle Funktionen der App, für die Präsentation der
Halbjahresarbeit. Alles wird per Code aus der **echten App** (`../index.html`) erzeugt –
ohne KI-Videogenerator, ohne Stock-Material, ohne Online-Dienste.

| Datei | Inhalt |
|---|---|
| `lernwerk-promo.mp4` | 1920×1080, 30 fps, H.264 (yuv420p), Sprecher als AAC, +faststart |
| `lernwerk-promo-vertical.mp4` | 1080×1920 fürs Handy (die App in ihrer Handy-Ansicht) |
| `lernwerk-promo.srt`, `lernwerk-promo-vertical.srt` | deutsche Untertitel = genau der gesprochene Text |
| `poster.png` | Vorschaubild 1920×1080 |
| `lernwerk-trailer.mp4`, `lernwerk-trailer-vertical.mp4` | Trailer, ca. 33 s: sechs ganze Sätze aus dem Erklärvideo und ein Schlussbild mit QR-Code (`node video/make_trailer.mjs`) |
| `lernwerk-spot.mp4`, `lernwerk-spot-vertical.mp4`, `lernwerk-spot-square.mp4` | Werbe-Spot, genau 8 s (quer, hoch, quadratisch): „Besser lernen. Ohne Konto. Ohne Werbung.“, vier App-Bilder, Logo und Adresse; jeder Schnitt liegt auf dem Schlag der Musik (120 BPM). Lautstärke −14 LUFS wie bei Online-Plattformen üblich (`node video/make_spot.mjs`) |
| `lernwerk-spot-stimme*.mp4` | derselbe Spot mit Sprecher, 10 s: „Besser lernen. Ohne Konto. Ohne Werbung. Karten, Kurse, Quiz. LernWerk. Jetzt kostenlos ausprobieren!“ – die Musik wird unter der Stimme leiser |
| `lernwerk-spot-2s*.mp4` | 2-Sekunden-Spot: Logo, „LernWerk. Besser lernen.“ gesprochen, Adresse |
| `lernwerk-spot-klick*.mp4` | „Klick“-Spot, 7 s: „Morgen Test?“ (Uhr tickt) → Mauszeiger klickt in der App auf „Jetzt lernen“ → vier App-Bilder auf den Schlag → „Klick – und kapiert!“ → Logo, kostenlos · ohne Konto · offline, Adresse. Gesprochen: „Morgen Test? … Klick – und kapiert! … LernWerk.“ (`SPOT=klick node video/make_spot.mjs` baut nur diese Fassung) |
| `spot_musik.py` | erzeugt die Musik für die Spots selbst und mischt die Stimme dazu (Python + numpy, keine fremden Aufnahmen, keine Lizenzfragen) |
| `make_video.mjs` | das Skript: Sprechertext, Drehbuch, Aufnahme, Zusammensetzen, ffmpeg |
| `make_kursvideos.mjs` | Erklärvideos für die Kurse: ein Video pro Lektion nach `../kurse/videos/` (Folien aus `kurse.js`, Stimme, Untertitel DE/EN/FR). `NARR_ONLY=1` gibt nur die Sprechtexte zum Prüfen aus. Braucht zusätzlich die englische Stimme `en_GB-alba-medium` (CC BY 4.0) in `voice/`. |
| `tts.py` | wandelt den Sprechertext lokal mit Piper in WAV-Dateien um |
| `demo-state.mjs` | erfundene Demo-Daten (Karten, Notizen, Hefte, Mindmap, Prüfungen, Noten …) |

## Inhalt

Titel → Heute → neue Karte → Lückenkarte → Lernen mit Wiederholung → Notizen (Cornell) → Erklär-Modus →
Quiz → Hefte (Zeichnen) → Mindmap → Planer und Epochen → Prüfungen → Noten und Notenrechner → Kalender → Fortschritt →
Fokus-Timer und Fokus-Modus → Boss-Kampf → Zeitrunde → Stapel teilen → Drucken →
Gerät wechseln → Suche (Lupe, Strg + K) → Hell/Dunkel, Schrift, Sprachen → Schluss → Abspann.

Der **Abspann** zeigt das Logo der Schule (`assets/schule-logo.png`, aus dem von der Schule
bereitgestellten Bild freigestellt), die Schule, wer die App gemacht hat und die Betreuung.
Die Angaben stehen in `make_video.mjs` unter `CARDS.credits`, der gesprochene Text unter `NARR.credits`.
Vorschau nur des Abspanns: `CARD_PREVIEW=credits node video/make_video.mjs`.

Den Sprechertext findest du oben in `make_video.mjs` (`NARR`). Wird ein Satz geändert,
erzeugt der nächste Lauf nur diesen Satz neu, und die Szene passt ihre Länge an.

## Stimme

Die Stimme ist **Piper** mit dem deutschen Modell **„Thorsten“ (high)**. Sie läuft komplett auf dem
eigenen Rechner, es wird nichts an einen Dienst geschickt. Die Aufnahmen der Stimme
(Thorsten-Voice) sind CC0 (gemeinfrei). Das Modell ist auf einem englischen Piper-Modell
aufgebaut. Für ein Schulprojekt ist das unproblematisch.

Das Modell (ca. 110 MB) wird nicht eingecheckt. Einmal herunterladen:

```bash
pip install piper-tts
mkdir -p video/voice
for f in de_DE-thorsten-high.onnx de_DE-thorsten-high.onnx.json; do
  curl -L -o video/voice/$f "https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/$f"
done
```

## Neu erzeugen

Nötig: Node.js, Playwright mit Chromium, ffmpeg, Python mit `piper-tts`.

```bash
node video/make_video.mjs            # beide Formate (ca. 20 Minuten)
node video/make_video.mjs landscape  # nur 16:9
```

Zwischenbilder und Sprach-Schnipsel landen in `video/build/` (wird nicht eingecheckt).

## So funktioniert es

1. **Stimme:** Jeder Satz wird eine WAV-Datei. Der Zufall im Stimm-Modell hat einen festen
   Startwert, deshalb klingt jeder Lauf gleich.
2. **Aufnahme:** Playwright öffnet `index.html` mit den Demo-Daten in `localStorage`.
   Die Uhr der Seite ist fest (Montag, 16. März 2026) und läuft nur, wenn das Skript sie
   weiterdreht. Der Zufall hat einen festen Startwert. Nach jedem Klick wird ein Screenshot
   gespeichert. Die Aktionen warten auf den passenden Satz, und jede Szene dauert, bis alles gesagt ist.
3. **Zusammensetzen:** Jedes Videobild wird einzeln gebaut: App-Fenster, Mauszeiger mit
   Klick-Welle, Untertitel unter dem Fenster (verdeckt nichts), Überblendung, leichter Zoom.
4. **Ton:** Die Sätze werden an ihre Zeit gelegt, leicht komprimiert und auf −16 LUFS gebracht.

Die App-Datei wird nicht verändert. Nur während der Aufnahme werden CSS-Animationen und
Scrollbalken ausgeblendet und Netzanfragen blockiert.

## Grenzen

- Die Bilder sind bei jedem Lauf gleich bis auf einzelne Pixel Kantenglättung von Chromium.
  Die MP4-Datei ist deshalb nicht immer Byte für Byte identisch, sieht aber gleich aus.
- Die Druckansicht wird als Bildschirm-Vorschau der Druckseite gezeigt, nicht als echtes PDF.
- Die Computerstimme ist gut verständlich, aber nicht ganz so lebendig wie ein echter Sprecher.
  Englische Wörter werden über eine kleine Ersetzungsliste (`SAY`) deutsch ausgesprochen.

## Kurs-Videos

```bash
node video/make_kursvideos.mjs            # alle Kurse
node video/make_kursvideos.mjs prozent    # nur ein Kurs
node video/make_kursvideos.mjs zelle 1    # nur eine Lektion
```

Folienstil „A“ (hell und bunt): jede Folie hat eine eigene Farbe, Listen erscheinen Zeile für Zeile,
dazu passende Emojis pro Kurs (Liste `BILDER` im Skript) und Lernie mit einer Sprechblase (`video/lernie.svg`,
dieselbe Figur wie in der App). Die Emojis kommen aus der Systemschrift „Noto Color Emoji“ und landen nur als Bild im Video.
Ist eine Folie zu voll, schreibt das Skript „ACHTUNG: Folie … ist zu voll“.

In den ersten 12 Kursen ist jede Lektion mindestens 5 Minuten lang (38 Videos, zusammen etwa 110 MB). Die 4 neuen Kurse (Lineare Gleichungen, Genetik, Säuren und Laugen, Industrialisierung) haben noch kein eigenes Drehbuch; ihre 12 Videos lesen nur den Lektionstext vor und sind etwa 1 Minute lang. Die Drehbücher stehen in
`video/kursvideos/<kurs>.mjs`: `P(i)` liest Absatz i der Lektion vor, `S(…)` ist eine eigene Szene mit
Überschrift, Folienzeilen, deutschem Sprechtext und englischen und französischen Untertiteln.
`NARR_ONLY=len node video/make_kursvideos.mjs <kurs>` zeigt die Länge jeder Lektion vorab
(vorhandene Sprachclips werden genau gemessen, neue geschätzt).

Der Text auf den Folien ist genau der Lektionstext aus `kurse.js`. Was gesprochen wird, steht im Feld
`say` (wenn vorhanden) oder wird aus dem Text erzeugt (z. B. „%“ → „Prozent“, „1789“ → „siebzehnhundertneunundachtzig“).
Stellen in `[en:…]` spricht die englische Stimme. Englische Stimme einmal herunterladen:

```bash
for f in en_GB-alba-medium.onnx en_GB-alba-medium.onnx.json; do
  curl -L -o video/voice/$f "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alba/medium/$f"
done
```
