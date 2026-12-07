# LernWerk – Werbevideo

Ein kurzes Video (ca. 44 s) über die App, für die Präsentation der Halbjahresarbeit.
Alles wird per Code aus der **echten App** (`../index.html`) erzeugt – ohne KI-Videogenerator,
ohne Stock-Material, ohne Internet.

| Datei | Inhalt |
|---|---|
| `lernwerk-promo.mp4` | 1920×1080, 30 fps, H.264 (yuv420p), stille AAC-Tonspur, +faststart |
| `lernwerk-promo-vertical.mp4` | 1080×1920 fürs Handy (die App in ihrer Handy-Ansicht) |
| `lernwerk-promo.srt` | deutsche Untertitel, gleiche Texte und Zeiten wie im Video |
| `poster.png` | Vorschaubild 1920×1080 |
| `make_video.mjs` | das Skript (Aufnahme → Zusammensetzen → ffmpeg) |
| `demo-state.mjs` | erfundene Demo-Daten (Karten, Aufgaben, Prüfungen, Lernprotokoll) |

## Neu erzeugen

Nötig: Node.js, Playwright mit Chromium, ffmpeg (alles lokal installiert).

```bash
node video/make_video.mjs            # beide Formate (ca. 4 Minuten)
node video/make_video.mjs landscape  # nur 16:9
```

Zwischenbilder landen in `video/build/` (wird nicht eingecheckt).

## So funktioniert es

1. **Aufnahme:** Playwright öffnet `index.html` mit den Demo-Daten in `localStorage`.
   Die Uhr der Seite ist fest (Montag, 16. März 2026, 16:20) und läuft nur, wenn das Skript sie
   weiterdreht – so laufen Fokus-Timer, Zeitrunde und Konfetti jedes Mal gleich. Der Zufall hat einen
   festen Startwert. Nach jedem Klick wird ein Screenshot gespeichert und eine Zeitleiste geschrieben.
2. **Zusammensetzen:** Eine Hilfsseite (`build/*/compose.html`) baut jedes einzelne Videobild:
   App-Fenster, runder Mauszeiger mit Klick-Welle, Untertitel-Band unter dem Fenster (verdeckt nichts),
   0,3 s Überblendung zwischen den Szenen, leichter Zoom (max. 104 %), Titel- und Schlusskarte.
3. **Kodieren:** ffmpeg (`libx264 -preset veryfast -crf 20`).

Die App-Datei wird nicht verändert. Nur während der Aufnahme werden CSS-Animationen und
Scrollbalken ausgeblendet und Netzanfragen blockiert.

## Grenzen

- Die Bilder sind bei jedem Lauf gleich bis auf einzelne Pixel Kantenglättung von Chromium;
  die MP4-Datei ist deshalb nicht immer Byte für Byte identisch, sieht aber gleich aus.
- Die Druckansicht wird als Bildschirm-Vorschau der Druckseite gezeigt, nicht als echtes PDF.
- Im Hochformat zeigt die App ihre normale Handy-Ansicht; dort ist die Beschriftung
  „Mindmap“ in der Tab-Leiste am Rand knapp abgeschnitten (so sieht die App bei 412 px Breite aus).
