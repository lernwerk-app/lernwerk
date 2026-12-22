// YouTube-Paket für die Erklärvideos der Kurse (ein Video pro Lektion, kurse/videos/*.mp4):
//   material/youtube/thumbnails/<kurs>-<n>.jpg  – Vorschaubilder 1280 × 720
//   material/youtube/videos/<kurs>-<n>.txt      – Titel, Beschreibung mit Kapiteln, Tags, Playlist – zum Kopieren
//   material/youtube/playlists.txt              – eine Playlist pro Kurs (Titel + Beschreibung)
//   material/youtube/youtube.csv                – alles in einer Tabelle (für Excel / LibreOffice)
//   material/youtube/ANLEITUNG.txt              – Schritt für Schritt hochladen, Reihenfolge, Zeitplan
// Titel, Texte und Merksätze kommen aus kurse.js, die Kapitel aus den Drehbüchern (video/kursvideos/*.mjs)
// und den Zeiten der Untertitel (kurse/videos/*.de.vtt). Nichts wird von Hand abgetippt.
// Aufruf: node material/make_youtube.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'fs';
import { pathToFileURL } from 'url';
import path from 'path';
import { ROOT } from './fakten.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { KURSE } = require('../kurse.js');
const OUT = path.join(ROOT, 'material/youtube');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(path.join(OUT, 'thumbnails'), { recursive: true }); mkdirSync(path.join(OUT, 'videos'), { recursive: true });
const SITE = 'https://lernwerk-fwspf.de';
const b64 = f => readFileSync(path.join(ROOT, f)).toString('base64');
const SYNE = b64('fonts/syne-700.woff2'), INTER = b64('fonts/inter-bold.woff2');
// nur im <svg>-Tag Größe und Klasse entfernen (die Form selbst hat auch width/height)
const LERNIE = readFileSync(path.join(ROOT, 'video/lernie.svg'), 'utf8').replace(/<svg[^>]*>/, m => m.replace(/\s(class|width|height)="[^"]*"/g, ''));
// Farbe pro Fach (kräftig, gut lesbar mit weißer Schrift)
const FARBE = { Mathematik: '#1D4ED8', Biologie: '#15803D', Chemie: '#7E22CE', Physik: '#C2410C', Geschichte: '#92400E',
  Erdkunde: '#0F766E', Englisch: '#BE123C', Deutsch: '#374151', Informatik: '#0E7490' };
const HASH = s => '#' + s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9äöüÄÖÜß]/g, '').toLowerCase();

// Zeitangabe für YouTube-Kapitel (m:ss)
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// Untertitel lesen: Abschnitte (Folien) sind durch Pausen > 0,6 s getrennt
function abschnitte(vtt) {
  const cues = [...vtt.matchAll(/(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)/g)].map(m => [+m[1] * 3600 + +m[2] * 60 + +m[3], +m[4] * 3600 + +m[5] * 60 + +m[6]]);
  const out = [];
  cues.forEach(([a, b], i) => { if (!i || a - cues[i - 1][1] > 0.6) out.push(a); });
  return out;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.route(/^(?!data:|about:)/, r => r.abort());
const csv = [['Datei', 'Titel', 'Beschreibung', 'Tags', 'Playlist', 'Vorschaubild', 'Untertitel']];
const playlists = [];
let ohneKapitel = [];

for (const k of KURSE) {
  const fach = k.fach.de, N = k.lessons.length, farbe = FARBE[fach] || '#E2001A';
  const pl = `${k.title.de} einfach erklärt – ${fach}`;
  playlists.push(`${pl}\n${k.desc.de} Alle ${N} Lektionen als Erklärvideo – mit Untertiteln auf Deutsch, Englisch und Französisch.\nDer ganze Kurs mit Mini-Tests und Zertifikat, kostenlos und ohne Konto: ${SITE}/kurse/#${k.id}`);
  const buchFile = path.join(ROOT, 'video/kursvideos', `${k.id}.mjs`);
  const buch = existsSync(buchFile) ? (await import(pathToFileURL(buchFile).href)).default : {};
  for (let n = 1; n <= N; n++) {
    const l = k.lessons[n - 1], name = `${k.id}-${n}`;
    if (!existsSync(path.join(ROOT, 'kurse/videos', name + '.mp4'))) continue;
    // Kapitel: Folgen der Abschnitte wie im Video (Titel, Drehbuch, Merksätze, Schluss)
    const segs = [{ h: null }, ...(buch[n] || l.text.map((_, i) => ({ p: i }))).map(s => ({ h: s.p !== undefined ? null : s.h })), { h: 'Das merkst du dir' }, { h: null }];
    const starts = abschnitte(readFileSync(path.join(ROOT, 'kurse/videos', name + '.de.vtt'), 'utf8'));
    let kap = [];
    if (starts.length === segs.length) {
      segs.forEach((s, i) => { if (s.h) kap.push([Math.max(0, starts[i] - 0.5), s.h]); });
      if (!kap.length || kap[0][0] > 0) kap.unshift([0, kap.length && kap[0][0] < 12 ? kap.shift()[1] : 'Einleitung']);
      kap[0][0] = 0;
      kap = kap.filter((c, i) => i === kap.length - 1 || kap[i + 1][0] - c[0] >= 10); // YouTube: jedes Kapitel mind. 10 s
      if (kap.length < 3) kap = [];
    }
    if (!kap.length) ohneKapitel.push(name);
    // Titel höchstens 100 Zeichen: sonst zuerst „einfach erklärt“, dann die Klammer im Kurstitel weglassen
    const lt = l.title.de.replace(/[.]$/, ''), kt0 = k.title.de.replace(/\s*\(.*\)/, '');
    const titel = [`${lt} – ${k.title.de} einfach erklärt (Teil ${n}/${N})`, `${lt} – ${k.title.de} (Teil ${n}/${N})`,
      `${lt} – ${kt0} einfach erklärt (Teil ${n}/${N})`, `${lt} – ${kt0} (Teil ${n}/${N})`].find(x => x.length <= 100) || `${lt} (Teil ${n}/${N})`.slice(0, 100);
    const tags = [k.title.de, `${k.title.de} einfach erklärt`, l.title.de.replace(/[?.!]/g, ''), fach, `${fach} erklärt`, 'einfach erklärt', 'Erklärvideo', 'lernen', 'Schule', 'Nachhilfe', 'LernWerk'];
    const desc = `${k.title.de} – Lektion ${n} von ${N}: ${l.title.de}

${k.desc.de}

✏️ Das merkst du dir:
${l.points.map(p => '• ' + p.de).join('\n')}

📚 Der ganze Kurs mit Mini-Tests und Zertifikat – kostenlos, ohne Konto, ohne Werbung:
${SITE}/kurse/#${k.id}
${kap.length ? `\nKapitel:\n${kap.map(([t, h]) => `${mmss(t)} ${h}`).join('\n')}\n` : ''}
🎬 Alle Videos zum Kurs in der Playlist „${pl}“
💬 Untertitel: Deutsch, Englisch, Französisch

${HASH(fach)} ${HASH(k.title.de)} #einfacherklärt #lernen #schule`;
    writeFileSync(path.join(OUT, 'videos', name + '.txt'), `VIDEO-DATEI
${SITE}/kurse/videos/${name}.mp4   (Rechtsklick → „Link speichern unter …“)

VORSCHAUBILD
thumbnails/${name}.jpg

TITEL
${titel}

BESCHREIBUNG
${desc}

TAGS (unter „Mehr anzeigen“ → Tags)
${tags.join(', ')}

PLAYLIST
${pl}

UNTERTITEL (Untertitel → Datei hochladen → „Mit Zeitangaben“)
Deutsch:     ${SITE}/kurse/videos/${name}.de.vtt
Englisch:    ${SITE}/kurse/videos/${name}.en.vtt
Französisch: ${SITE}/kurse/videos/${name}.fr.vtt

EINSTELLUNGEN
Zielgruppe: „Nein, es ist nicht speziell für Kinder“ · Kategorie: Bildung · Sprache des Videos: Deutsch
`);
    csv.push([name + '.mp4', titel, desc, tags.join(', '), pl, `thumbnails/${name}.jpg`, `${name}.de.vtt; ${name}.en.vtt; ${name}.fr.vtt`]);

    // Vorschaubild: große Schrift, Fach-Farbe, Lernie
    const kurz = k.title.de.length > 16 ? 92 : 112;
    await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      @font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
      @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${INTER}) format('woff2'); font-weight: 700; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { width: 1280px; height: 720px; overflow: hidden; color: #fff; font-family: 'Inter';
        background: radial-gradient(circle at 80% 45%, rgba(255,255,255,.22) 0, rgba(255,255,255,0) 38%), ${farbe}; position: relative; }
      .tag { position: absolute; left: 64px; top: 60px; font: 700 30px 'Inter'; letter-spacing: .08em; text-transform: uppercase; background: rgba(0,0,0,.28); padding: 12px 22px; border-radius: 12px; }
      .tag b { color: #FFEC00; }
      h1 { position: absolute; left: 64px; top: 150px; width: 730px; font: 700 ${kurz}px/1.0 'Syne'; text-shadow: 0 6px 24px rgba(0,0,0,.25); }
      .l { position: absolute; left: 64px; bottom: 150px; max-width: 730px; background: #fff; color: #111; font: 700 44px/1.15 'Inter'; padding: 18px 26px; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,.25); }
      .e { position: absolute; left: 64px; bottom: 62px; font: 700 44px 'Syne'; color: #FFEC00; }
      .disc { position: absolute; right: 50px; top: 130px; width: 400px; height: 400px; border-radius: 50%; background: #fff; box-shadow: 0 16px 40px rgba(0,0,0,.3); }
      .lernie { position: absolute; right: 70px; top: 140px; width: 360px; height: 360px; }
      .brand { position: absolute; right: 56px; bottom: 50px; display: flex; align-items: center; gap: 12px; font: 700 32px 'Syne'; }
      .brand i { width: 46px; height: 46px; border-radius: 11px; background: #fff; color: #E2001A; display: grid; place-items: center; font-style: normal; font-size: 30px; }
    </style></head><body>
      <div class="tag">${fach} · <b>Teil ${n}/${N}</b></div>
      <h1 id="h">${k.title.de}</h1>
      <div class="l" id="l">${l.title.de}</div>
      <div class="e">einfach erklärt</div>
      <div class="disc"></div><div class="lernie">${LERNIE.replace('<svg', '<svg width="360" height="360"')}</div>
      <div class="brand"><i>L</i>LernWerk</div>
    </body></html>`);
    await page.evaluate(() => document.fonts.ready);
    // zu lange Überschrift oder Lektionstitel: Schrift verkleinern, bis nichts überlappt
    await page.evaluate(() => {
      const h = document.getElementById('h'), l = document.getElementById('l');
      for (let i = 0; i < 30 && h.scrollWidth > h.clientWidth; i++) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * .95) + 'px';
      for (let i = 0; i < 30 && h.getBoundingClientRect().bottom > l.getBoundingClientRect().top - 24; i++) {
        h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * .94) + 'px';
        if (i > 8) l.style.fontSize = (parseFloat(getComputedStyle(l).fontSize) * .95) + 'px';
      }
    });
    await page.screenshot({ path: path.join(OUT, 'thumbnails', name + '.jpg'), type: 'jpeg', quality: 88 });
  }
}
await browser.close();

const q = s => '"' + String(s).replace(/"/g, '""') + '"';
writeFileSync(path.join(OUT, 'youtube.csv'), '\ufeff' + csv.map(r => r.map(q).join(';')).join('\r\n'));
writeFileSync(path.join(OUT, 'playlists.txt'), 'PLAYLISTS – eine pro Kurs (Titel in der ersten Zeile, darunter die Beschreibung)\n\n' + playlists.join('\n\n') + '\n');
const reihenfolge = KURSE.map(k => `${k.title.de} (${k.fach.de}): ${k.lessons.map((_, i) => `${k.id}-${i + 1}`).join(', ')}`).join('\n');
writeFileSync(path.join(OUT, 'ANLEITUNG.txt'), `ERKLÄRVIDEOS AUF YOUTUBE HOCHLADEN

Insgesamt ${csv.length - 1} Videos in ${KURSE.length} Kursen. Für jedes Video gibt es eine Datei in „videos/“
mit Titel, Beschreibung (mit Kapiteln), Tags, Playlist und den Links zu Video und Untertiteln.

SO GEHT'S (YouTube Studio, am Computer: studio.youtube.com)
1. Zuerst die Playlists anlegen: Inhalte → Playlists → Neue Playlist. Titel und Beschreibung aus playlists.txt.
2. Videos herunterladen: Die Links stehen in den Dateien in „videos/“ (Rechtsklick → „Link speichern unter …“).
3. Erstellen → Videos hochladen (bis zu 15 auf einmal).
4. Pro Video: Titel, Beschreibung und Tags aus der passenden .txt kopieren, Vorschaubild aus „thumbnails/“ hochladen,
   Playlist auswählen, Zielgruppe „Nein, es ist nicht speziell für Kinder“.
5. Untertitel: Untertitel → Sprache hinzufügen → Datei hochladen → „Mit Zeitangaben“ → die .vtt-Datei.
6. Sichtbarkeit: „Planen“ – so erscheinen die Videos von allein an den Tagen, die du einstellst.
(Eigene Vorschaubilder gehen erst, wenn das Konto bestätigt ist: youtube.com/verify – einmalig per SMS.)

VORSCHLAG FÜR DEN ZEITPLAN
Jede Woche ein Kurs (alle Lektionen am selben Tag, z. B. Sonntag 16 Uhr). Mit Mathe anfangen – danach wird vor Tests am meisten gesucht.

REIHENFOLGE DER KURSE
${reihenfolge}
`);
console.log(`fertig: material/youtube – ${csv.length - 1} Videos, ${playlists.length} Playlists` + (ohneKapitel.length ? `; ohne Kapitel: ${ohneKapitel.join(', ')}` : ''));
