// YouTube-Paket für die Erklärvideos der Kurse (ein Video pro Lektion, kurse/videos/*.mp4):
//   material/youtube/thumbnails/<kurs>-<n>.jpg  – Vorschaubilder 1280 × 720
//   material/youtube/videos/<kurs>-<n>.txt      – Titel, Beschreibung mit Kapiteln, Tags, Playlist – zum Kopieren
//   material/youtube/playlists.txt              – eine Playlist pro Kurs (Titel + Beschreibung)
//   material/youtube/youtube.csv                – alles in einer Tabelle (für Excel / LibreOffice)
//   material/youtube/ANLEITUNG.txt              – Schritt für Schritt hochladen, Reihenfolge, Zeitplan
//   material/youtube/helfer.html                – Upload-Helfer: pro Video Knöpfe „Titel / Beschreibung / Tags kopieren“, Häkchen „erledigt“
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
// Wochenplan: ein Kurs pro Woche, Mathe zuerst, dann die Fächer abwechselnd (für Anleitung und Upload-Programm)
const PLAN = (() => {
  const nachFach = {};
  for (const k of KURSE) (nachFach[k.fach.de] ||= []).push(k);
  const reihe = ['Mathematik', ...Object.keys(nachFach).filter(f => f !== 'Mathematik')];
  const plan = [];
  while (plan.length < KURSE.length) for (const f of reihe) if (nachFach[f]?.length) plan.push(nachFach[f].shift());
  return plan;
})();
const PL_INFO = {}; // Playlist-Titel → Beschreibung
const HELFER = []; // Daten für helfer.html
let ohneKapitel = [];

for (const k of KURSE) {
  const fach = k.fach.de, N = k.lessons.length, farbe = FARBE[fach] || '#E2001A';
  const pl = `${k.title.de} einfach erklärt – ${fach}`;
  PL_INFO[pl] = `${k.desc.de} Alle ${N} Lektionen als Erklärvideo – mit Untertiteln auf Deutsch, Englisch und Französisch.\nDer ganze Kurs mit Mini-Tests und Zertifikat, kostenlos und ohne Konto: ${SITE}/kurse/#${k.id}`;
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
    HELFER.push({ name, kurs: k.title.de, fach, titel, desc, tags: tags.join(', '), pl, tagListe: tags, woche: PLAN.indexOf(k) + 1, teil: n });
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

// Upload-Helfer: eine Seite ohne Internet, alle Texte sind als JSON eingebettet und werden nur als Text eingesetzt
const json = JSON.stringify(HELFER).replace(/</g, '\\u003c');
writeFileSync(path.join(OUT, 'helfer.html'), `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>YouTube-Upload-Helfer – LernWerk</title><style>
body { font: 15px/1.45 system-ui, sans-serif; margin: 0; background: #f4f2ef; color: #1c1b1a; }
header { position: sticky; top: 0; background: #E2001A; color: #fff; padding: 14px 20px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap; z-index: 2; }
header b { font-size: 18px; } header input { font: inherit; padding: 8px 12px; border-radius: 8px; border: 0; min-width: 240px; } header span { margin-left: auto; }
main { max-width: 1100px; margin: 0 auto; padding: 16px; } h2 { margin: 26px 0 8px; }
.v { display: grid; grid-template-columns: 240px 1fr; gap: 16px; background: #fff; border-radius: 12px; padding: 14px; margin: 10px 0; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
.v.ok { opacity: .45; } .v img { width: 240px; border-radius: 8px; display: block; }
.n { font: 600 13px ui-monospace, monospace; color: #6b6660; } .t { font-weight: 700; margin: 2px 0 10px; }
button { font: inherit; font-weight: 600; min-height: 44px; padding: 8px 14px; margin: 0 8px 8px 0; border-radius: 8px; border: 1px solid #ccc; background: #fff; cursor: pointer; }
button:hover { border-color: #E2001A; } button.done { background: #15803D; color: #fff; border-color: #15803D; }
label { display: inline-flex; gap: 8px; align-items: center; min-height: 44px; font-weight: 600; }
@media (max-width: 640px) { .v { grid-template-columns: 1fr; } }
</style></head><body>
<header><b>YouTube-Upload-Helfer</b><input id="q" type="search" placeholder="Suchen, z. B. prozent-1" aria-label="Suchen"><span id="st"></span></header>
<main id="m"></main>
<script>
const D = ${json};
const KEY = 'lernwerk-youtube-erledigt';
const ok = new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
function copy(text, btn) {
  const fertig = () => { const alt = btn.textContent; btn.textContent = 'Kopiert ✓'; btn.classList.add('done'); setTimeout(() => { btn.textContent = alt; btn.classList.remove('done'); }, 1200); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(fertig, () => alt(text, fertig)); else alt(text, fertig);
}
function alt(text, fertig) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); fertig(); }
const el = (tag, props = {}, kids = []) => { const e = document.createElement(tag); Object.assign(e, props); kids.forEach(k => e.append(k)); return e; };
function draw() {
  const q = document.getElementById('q').value.trim().toLowerCase(), m = document.getElementById('m');
  m.replaceChildren(); let kurs = '';
  for (const v of D) {
    if (q && !(v.name + ' ' + v.titel).toLowerCase().includes(q)) continue;
    if (v.kurs !== kurs) { kurs = v.kurs; m.append(el('h2', { textContent: v.kurs + ' (' + v.fach + ')' })); }
    const box = el('div', { className: 'v' + (ok.has(v.name) ? ' ok' : '') });
    const cb = el('input', { type: 'checkbox', checked: ok.has(v.name) });
    cb.onchange = () => { cb.checked ? ok.add(v.name) : ok.delete(v.name); localStorage.setItem(KEY, JSON.stringify([...ok])); box.classList.toggle('ok', cb.checked); stand(); };
    const btn = (txt, val) => { const b = el('button', { type: 'button', textContent: txt }); b.onclick = () => copy(val, b); return b; };
    box.append(el('a', { href: 'thumbnails/' + v.name + '.jpg', download: v.name + '.jpg', title: 'Vorschaubild speichern' }, [el('img', { src: 'thumbnails/' + v.name + '.jpg', alt: '' })]),
      el('div', {}, [el('div', { className: 'n', textContent: v.name + '.mp4 · Playlist: ' + v.pl }), el('div', { className: 't', textContent: v.titel }),
        btn('Titel kopieren', v.titel), btn('Beschreibung kopieren', v.desc), btn('Tags kopieren', v.tags), el('br'),
        el('label', {}, [cb, 'hochgeladen'])]));
    m.append(box);
  }
  stand();
}
function stand() { document.getElementById('st').textContent = ok.size + ' von ' + D.length + ' hochgeladen'; }
document.getElementById('q').oninput = draw; draw();
</script></body></html>`);

const q = s => '"' + String(s).replace(/"/g, '""') + '"';
writeFileSync(path.join(OUT, 'youtube.csv'), '\ufeff' + csv.map(r => r.map(q).join(';')).join('\r\n'));
writeFileSync(path.join(OUT, 'playlists.txt'), 'PLAYLISTS – eine pro Kurs (Titel in der ersten Zeile, darunter die Beschreibung)\n\n' + playlists.join('\n\n') + '\n');
const reihenfolge = KURSE.map(k => `${k.title.de} (${k.fach.de}): ${k.lessons.map((_, i) => `${k.id}-${i + 1}`).join(', ')}`).join('\n');
writeFileSync(path.join(OUT, 'ANLEITUNG.txt'), `ERKLÄRVIDEOS AUF YOUTUBE HOCHLADEN

Insgesamt ${csv.length - 1} Videos in ${KURSE.length} Kursen. Für jedes Video gibt es eine Datei in „videos/“
mit Titel, Beschreibung (mit Kapiteln), Tags, Playlist und den Links zu Video und Untertiteln.

SCHNELLER WEG (YouTube Studio am Computer: studio.youtube.com)
0. Einmalig: Konto bestätigen (youtube.com/verify, per SMS) – sonst keine eigenen Vorschaubilder.
1. Alle Videos auf einmal holen: github.com/lernwerk-app/lernwerk → „Code“ → „Download ZIP“, entpacken.
   Die Videos liegen im Ordner kurse/videos (Dateinamen wie prozent-1.mp4).
2. Einmalig Standardwerte setzen: Einstellungen → „Standardeinstellungen für Uploads“:
   Sichtbarkeit „Privat“, Kategorie „Bildung“, Sprache „Deutsch“, Tags: einfach erklärt, Erklärvideo, lernen, Schule, LernWerk.
   Das gilt dann für jedes Video automatisch.
3. Playlists anlegen (Titel und Beschreibung aus playlists.txt).
4. „Erstellen“ → „Videos hochladen“ → bis zu 15 Dateien auf einmal hineinziehen (z. B. alle Mathe-Videos).
5. helfer.html im Browser öffnen (Doppelklick). Pro Video: „Titel kopieren“ / „Beschreibung kopieren“ → in YouTube einfügen,
   Vorschaubild aus thumbnails/ hochladen, Häkchen „hochgeladen“ setzen. Etwa 1 Minute pro Video.
6. Gemeinsame Einstellungen für viele Videos auf einmal: Inhalte → Videos ankreuzen → „Bearbeiten“:
   Playlist, Zielgruppe („Nein, nicht speziell für Kinder“), Tags.
7. Untertitel: YouTube erstellt deutsche Untertitel von selbst (und übersetzt sie automatisch).
   Bessere Untertitel: Untertitel → Datei hochladen → „Mit Zeitangaben“ → <name>.de.vtt (auch .en.vtt, .fr.vtt) – kann später kommen.
8. Sichtbarkeit: „Planen“ – die Videos erscheinen von allein an den eingestellten Tagen.

VORSCHLAG FÜR DEN ZEITPLAN
Jede Woche ein Kurs (alle Lektionen am selben Tag, z. B. Sonntag 16 Uhr). Mit Mathe anfangen – danach wird vor Tests am meisten gesucht.

REIHENFOLGE DER KURSE
${reihenfolge}
`);
console.log(`fertig: material/youtube – ${csv.length - 1} Videos, ${playlists.length} Playlists` + (ohneKapitel.length ? `; ohne Kapitel: ${ohneKapitel.join(', ')}` : ''));

// ===== Ausführliche Anleitung auf Russisch (Knöpfe auf Deutsch, so wie sie in YouTube Studio heißen) =====
// anleitung-ru.html (im Browser öffnen) und anleitung-ru.pdf (zum Ausdrucken)
{
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const K = s => `<span class="k">${e(s)}</span>`; // Knopf/Menüpunkt
  // Zeitplan: ein Kurs pro Woche, Mathe zuerst, dann abwechselnd die Fächer
  const plan = PLAN;
  const step = (n, title, body) => `<section class="st"><h2><b>${n}</b>${title}</h2>${body}</section>`;
  const html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Инструкция: видео LernWerk на YouTube</title><style>
  @font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
  @page { size: A4; margin: 14mm 15mm; }
  body { font: 11pt/1.5 system-ui, 'Segoe UI', Arial, sans-serif; color: #1c1b1a; max-width: 860px; margin: 0 auto; padding: 20px; }
  h1 { font: 700 24pt 'Syne'; color: #E2001A; margin: 0 0 4px; } .lead { color: #555; margin: 0 0 14px; }
  h2 { font: 700 14pt system-ui, sans-serif; margin: 22px 0 8px; display: flex; align-items: center; gap: 10px; break-after: avoid; }
  h2 b { background: #E2001A; color: #fff; width: 30px; height: 30px; border-radius: 8px; display: inline-grid; place-items: center; flex: none; }
  .st { break-inside: avoid-page; } ol, ul { padding-left: 22px; margin: 6px 0; } li { margin: 3px 0; }
  .k { display: inline-block; border: 1px solid #bbb; border-bottom-width: 2px; border-radius: 6px; padding: 0 6px; font-weight: 600; background: #f7f5f2; white-space: nowrap; }
  .tip { border-left: 4px solid #15803D; background: #f0faf3; padding: 8px 12px; margin: 10px 0; border-radius: 0 8px 8px 0; }
  .warn { border-left: 4px solid #E2001A; background: #fff3f4; padding: 8px 12px; margin: 10px 0; border-radius: 0 8px 8px 0; }
  .box { border: 1px solid #ddd; border-radius: 10px; padding: 10px 14px; margin: 10px 0; }
  table { border-collapse: collapse; width: 100%; font-size: 10pt; } td, th { border: 1px solid #ddd; padding: 4px 8px; text-align: left; vertical-align: top; } th { background: #f4f2ef; }
  code { background: #f4f2ef; padding: 0 4px; border-radius: 4px; }
  .check td:first-child { width: 22px; }
  </style></head><body>
  <h1>Видео курсов LernWerk на YouTube</h1>
  <p class="lead">Пошаговая инструкция. Кнопки написаны так, как они называются в немецком YouTube Studio.
  Если какая-то надпись немного отличается, ищи похожую: YouTube иногда меняет названия.</p>

  <div class="box"><b>Что нужно:</b> компьютер или ноутбук (с телефона загружать много видео неудобно), браузер Chrome, Edge или Firefox,
  аккаунт Google, телефон для SMS, около 1–1,5 часа (можно разбить на несколько дней).<br>
  <b>Всего:</b> ${csv.length - 1} видео в ${KURSE.length} курсах. Все тексты и обложки уже готовы, их нужно только вставить.</div>
  <div class="warn"><b>Сначала:</b> спроси разрешения у родителей (в Германии до 16 лет это нужно для соцсетей). Если в видео или на канале будет
  название школы, спроси и школу. В наших видео названия школы нет.</div>

  ${step(1, 'Подготовить файлы на компьютере', `<ol>
    <li>Распакуй <b>YouTube-Paket.zip</b>: правая кнопка мыши → ${K('Alle extrahieren …')} → ${K('Extrahieren')}. Появится папка <code>youtube</code>.</li>
    <li>Скачай сами видео: открой <code>github.com/lernwerk-app/lernwerk</code> → зелёная кнопка ${K('Code')} → ${K('Download ZIP')}.
      Файл большой (несколько сотен МБ), подожди, пока скачается.</li>
    <li>Распакуй и его тоже. Видео лежат в папке <code>kurse/videos</code>: файлы вроде <code>prozent-1.mp4</code>. Там же субтитры <code>.vtt</code>.</li>
    <li>Открой <code>youtube/helfer.html</code> двойным щелчком: это страница-помощник с кнопками «копировать». Оставь её открытой в отдельной вкладке.</li>
  </ol>`)}

  ${step(2, 'Создать канал (если его ещё нет)', `<ol>
    <li>Открой <code>youtube.com</code>, войди в аккаунт Google.</li>
    <li>Справа вверху нажми на свой значок → ${K('Kanal erstellen')}.</li>
    <li>Имя: <b>LernWerk – Lern-App</b>. Фото профиля: <code>profilbild-rot.png</code> (из материалов для соцсетей).</li>
    <li>Потом: значок → ${K('Kanal ansehen')} → ${K('Kanal anpassen')}:
      <ul><li>${K('Branding')}: баннер <code>youtube-banner.png</code>;</li>
      <li>${K('Allgemeine Informationen')}: описание канала из <code>profiltexte.txt</code>, ссылка <code>https://lernwerk-fwspf.de</code>;</li>
      <li>справа вверху ${K('Veröffentlichen')}.</li></ul></li>
  </ol>`)}

  ${step(3, 'Подтвердить канал по SMS (один раз)', `<ol>
    <li>Открой <code>youtube.com/verify</code>.</li>
    <li>Страна: ${K('Deutschland')}, способ: ${K('SMS')}, введи номер телефона → ${K('Code anfordern')}.</li>
    <li>Введи код из SMS → ${K('Senden')}.</li>
  </ol>
  <div class="tip">Без этого шага нельзя загружать свои обложки и видео длиннее 15 минут. Наши видео короче, но обложки нужны.</div>`)}

  ${step(4, 'Общие настройки для всех видео (один раз)', `<p>Открой <code>studio.youtube.com</code> (это YouTube Studio).</p><ol>
    <li>Слева внизу ${K('Einstellungen')} → ${K('Standardeinstellungen für Uploads')}.</li>
    <li>Вкладка ${K('Allgemeine Informationen')}:
      <ul><li>${K('Sichtbarkeit')}: ${K('Privat')} (видео станут видны только по расписанию);</li>
      <li>${K('Tags')}: <code>einfach erklärt, Erklärvideo, lernen, Schule, LernWerk</code>.</li></ul></li>
    <li>Вкладка ${K('Erweiterte Einstellungen')}:
      <ul><li>${K('Kategorie')}: ${K('Bildung')};</li><li>${K('Videosprache')}: ${K('Deutsch')};</li>
      <li>${K('Kommentare')}: на твой выбор. Безопаснее ${K('Potenziell unangemessene Kommentare zur Überprüfung zurückhalten')}.</li></ul></li>
    <li>${K('Speichern')}.</li>
  </ol>
  <div class="tip">Теперь это подставляется в каждое новое видео автоматически.</div>`)}

  ${step(5, 'Создать плейлист курса', `<ol>
    <li>В Studio слева ${K('Inhalte')} → вкладка ${K('Playlists')} → ${K('Neue Playlist')}
      (или справа вверху ${K('Erstellen')} → ${K('Neue Playlist')}).</li>
    <li>Название и описание скопируй из <code>youtube/playlists.txt</code> (первая строка — название, ниже описание).</li>
    <li>${K('Sichtbarkeit')}: ${K('Öffentlich')} → ${K('Erstellen')}.</li>
  </ol>
  <div class="tip">Не обязательно создавать все ${KURSE.length} сразу: создавай плейлист того курса, который загружаешь сейчас.</div>`)}

  ${step(6, 'Загрузить видео одного курса', `<ol>
    <li>Справа вверху ${K('Erstellen')} (значок камеры с плюсом) → ${K('Videos hochladen')}.</li>
    <li>Перетащи файлы курса в окно или нажми ${K('Dateien auswählen')}. Несколько файлов: удерживай <span class="k">Strg</span> и щёлкай по ним.
      Например, все уроки «Prozentrechnung»: <code>prozent-1.mp4 … prozent-4.mp4</code>. Максимум 15 файлов за раз.</li>
    <li>YouTube покажет список загрузок. Можно закрыть окно: видео загружаются дальше и сохраняются как ${K('Entwurf')} (черновик).</li>
  </ol>`)}

  ${step(7, 'Заполнить каждое видео (≈ 1 минута на видео)', `<p>${K('Inhalte')} → у видео ${K('Entwurf bearbeiten')} (или нажми на название). Видео пока называется как файл, например <code>prozent-1</code>.
  Найди его в помощнике (поиск сверху: <code>prozent-1</code>).</p>
  <table><tr><th>В YouTube</th><th>Что сделать</th></tr>
  <tr><td>${K('Titel')}</td><td>В помощнике ${K('Titel kopieren')} → в поле: <span class="k">Strg</span>+<span class="k">A</span>, затем <span class="k">Strg</span>+<span class="k">V</span>.</td></tr>
  <tr><td>${K('Beschreibung')}</td><td>${K('Beschreibung kopieren')} → вставить так же. Главы (0:00 …) YouTube распознает сам.</td></tr>
  <tr><td>${K('Thumbnail')}</td><td>${K('Thumbnail hochladen')} → файл <code>youtube/thumbnails/prozent-1.jpg</code>.</td></tr>
  <tr><td>${K('Playlists')}</td><td>Отметь плейлист курса → ${K('Fertig')}.</td></tr>
  <tr><td>${K('Zielgruppe')}</td><td>${K('Nein, es ist nicht speziell für Kinder')}.</td></tr>
  <tr><td>${K('Mehr anzeigen')} → ${K('Tags')}</td><td>По желанию: ${K('Tags kopieren')} → вставить (общие теги уже стоят).</td></tr>
  <tr><td>${K('Weiter')} ×3</td><td>${K('Videoelemente')} и ${K('Überprüfungen')} можно пропустить.</td></tr>
  <tr><td>${K('Sichtbarkeit')}</td><td>${K('Planen')} → дата и время (см. расписание ниже) → кнопка ${K('Planen')}.</td></tr></table>
  <p>В помощнике поставь галочку ${K('hochgeladen')}: так ты не запутаешься, что уже сделано. Галочки сохраняются.</p>`)}

  ${step(8, 'Изменить много видео сразу (экономит время)', `<ol>
    <li>${K('Inhalte')} → поставь галочки у нескольких видео (или одну галочку сверху для всех на странице).</li>
    <li>Над списком ${K('Bearbeiten')} → выбери, что поменять: ${K('Playlists')}, ${K('Zielgruppe')}, ${K('Tags')}, ${K('Sichtbarkeit')} …</li>
    <li>${K('Videos aktualisieren')} → подтверди.</li>
  </ol>`)}

  ${step(9, 'Субтитры (можно сделать позже)', `<p>YouTube сам делает немецкие субтитры и автоматический перевод. Наши точнее, их можно добавить в любой момент:</p><ol>
    <li>Открой видео в Studio → слева ${K('Untertitel')} → ${K('Sprache hinzufügen')} → ${K('Deutsch')}.</li>
    <li>В строке «Deutsch», столбец ${K('Untertitel')} → ${K('Hinzufügen')} → ${K('Datei hochladen')} → ${K('Mit Zeitangaben')} → ${K('Weiter')}.</li>
    <li>Выбери <code>kurse/videos/prozent-1.de.vtt</code> → ${K('Veröffentlichen')}.</li>
    <li>Так же для английского (<code>.en.vtt</code>) и французского (<code>.fr.vtt</code>), если хочешь.</li>
  </ol>`)}

  ${step(10, 'После публикации', `<ul>
    <li>${K('Kanal anpassen')} → ${K('Layout')} → ${K('Abschnitt hinzufügen')} → ${K('Einzelne Playlist')}: так на главной канала будут видны курсы.</li>
    <li>Под первым видео курса оставь комментарий со ссылкой на курс и закрепи его (⋮ → ${K('Anpinnen')}).</li>
    <li>Каждые несколько дней смотри ${K('Kommentare')} в Studio и отвечай на вопросы.</li>
  </ul>`)}

  ${step(11, 'Если что-то не получается', `<table><tr><th>Проблема</th><th>Решение</th></tr>
  <tr><td>Нет кнопки ${K('Thumbnail hochladen')}</td><td>Канал не подтверждён → шаг 3. После подтверждения может пройти до 24 часов.</td></tr>
  <tr><td>Загрузка остановилась</td><td>Не закрывай браузер, пока все видео не загрузятся до 100 %. Если интернет пропал, загрузи файл ещё раз.</td></tr>
  <tr><td>Главы не появились</td><td>Проверь, что в описании первая строка глав — <code>0:00</code>. Иногда YouTube показывает главы только через несколько часов.</td></tr>
  <tr><td>Предупреждение об авторских правах</td><td>Его быть не должно: музыка, голос и картинки свои. Если появится, нажми ${K('Einspruch')} и объясни.</td></tr>
  <tr><td>Видео не видно по ссылке</td><td>Оно ещё ${K('Privat')} или ${K('Geplant')} и появится в назначенное время.</td></tr></table>`)}

  ${step(12, 'Автоматически: программа заполняет всё сама', `<p>Программа <code>hochladen/lernwerk-youtube.mjs</code> берёт видео, которые ты просто перетащил в YouTube Studio,
  и сама ставит <b>название, описание, теги, обложку, плейлист, дату публикации</b> и, если хочешь, <b>субтитры</b>. Шаги 5, 7, 8 и 9 тогда не нужны.
  Работает через официальный интерфейс YouTube, только на твоём компьютере. Пароль программа не видит: вход идёт через окно Google.</p>
  <div class="warn">Видео загружай сам в Studio (шаг 6). Программа умеет и загружать (<code>--hochladen</code>), но такие видео YouTube
  навсегда блокирует как «privat», пока приложение не пройдёт проверку Google.</div>
  <p><b>А. Один раз: ключ Google (≈ 15 минут, лучше вместе с родителями)</b></p><ol>
    <li><code>console.cloud.google.com</code> → войди тем же аккаунтом, что и канал. Вверху ${K('Projekt auswählen')} → ${K('Neues Projekt')} → имя <code>LernWerk Upload</code> → ${K('Erstellen')}.</li>
    <li>Меню ☰ → ${K('APIs & Dienste')} → ${K('Bibliothek')} → найди <b>YouTube Data API v3</b> → ${K('Aktivieren')}.</li>
    <li>☰ → ${K('Google Auth Platform')} (или ${K('OAuth-Zustimmungsbildschirm')}) → ${K('Jetzt starten')}: имя приложения <code>LernWerk Upload</code>,
      своя почта, ${K('Zielgruppe')}: ${K('Extern')} → согласиться → ${K('Erstellen')}.</li>
    <li>${K('Zielgruppe')} → ${K('Testnutzer')} → ${K('Add users')} → свой адрес Gmail → ${K('Speichern')}.</li>
    <li>${K('Clients')} → ${K('Client erstellen')} → тип ${K('Desktop-App')} → ${K('Erstellen')} → ${K('JSON herunterladen')}.
      Положи этот файл (<code>client_secret_….json</code>) в папку <code>youtube/hochladen</code>. <b>Никому его не отправляй.</b></li>
    <li>Установи <b>Node.js</b> (кнопка «LTS») с <code>nodejs.org</code>.</li>
  </ol>
  <p><b>Б. Каждый раз</b></p><ol>
    <li>В Studio перетащи видео (до 15 за раз), ничего не заполняя, и закрой окно. Названия останутся как файлы (<code>prozent-1</code>), по ним программа их узнаёт.</li>
    <li>Двойной щелчок <code>hochladen/probelauf.bat</code>: покажет, какое видео когда выйдет. Ничего не отправляет.</li>
    <li>Двойной щелчок <code>hochladen/start.bat</code>. В первый раз спросит дату первого воскресенья (Enter — ближайшее) и откроет вход Google.
      Если Google пишет ${K('Google hat diese App nicht überprüft')} → ${K('Weiter')} (это твоё собственное приложение) → разреши доступ.</li>
    <li>Программа пишет ✓ у каждого готового видео. Можно запускать сколько угодно раз: сделанное она пропускает.</li>
    <li>Субтитры: <code>untertitel.bat</code>. Они «дорогие» для лимита, поэтому лучше в отдельные дни.</li>
  </ol>
  <table><tr><th>Сообщение</th><th>Что делать</th></tr>
  <tr><td>⏸ Дневной лимит исчерпан</td><td>Нормально. У YouTube лимит на день. Запусти завтра после 9:00, продолжит с того же места.</td></tr>
  <tr><td>Ещё не загружены: …</td><td>Эти видео ещё не перетащены в Studio. Загрузи и запусти снова.</td></tr>
  <tr><td>Нет файла client_secret</td><td>Файл из пункта А5 должен лежать в папке <code>hochladen</code>.</td></tr>
  <tr><td>Через неделю снова просит вход</td><td>Так бывает у приложений в режиме проверки: просто войди ещё раз.</td></tr></table>
  <p>Файлы <code>token.json</code> (вход) и <code>stand.json</code> (что готово) программа создаёт сама. <code>token.json</code> никому не отправляй.</p>`)}

  ${step(13, 'Расписание: один курс в неделю', `<p>Все уроки курса в один день, например в воскресенье в 16:00 (после обеда школьники чаще смотрят YouTube). Математика первой, потом предметы по очереди.</p>
  <table class="check"><tr><th>✓</th><th>Неделя</th><th>Курс</th><th>Предмет</th><th>Файлы</th></tr>
  ${plan.map((k, i) => `<tr><td></td><td>${i + 1}</td><td>${e(k.title.de)}</td><td>${e(k.fach.de)}</td><td><code>${k.lessons.map((_, j) => `${k.id}-${j + 1}`).join(', ')}</code></td></tr>`).join('')}</table>`)}
  </body></html>`;
  writeFileSync(path.join(OUT, 'anleitung-ru.html'), html);
  const br = await chromium.launch();
  const pg = await br.newPage();
  await pg.route(/^(?!data:|about:|file:)/, r => r.abort());
  await pg.setContent(html);
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: path.join(OUT, 'anleitung-ru.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await br.close();
  console.log('fertig: material/youtube/anleitung-ru.html + .pdf');
}

// ===== Upload-Programm: Daten + Programm in material/youtube/hochladen/ =====
{
  const H = path.join(OUT, 'hochladen');
  mkdirSync(H, { recursive: true });
  const daten = { site: SITE, videos: HELFER.map(v => ({ name: v.name, titel: v.titel, beschreibung: v.desc, tags: v.tagListe, playlist: v.pl, woche: v.woche, teil: v.teil })),
    playlists: Object.entries(PL_INFO).map(([titel, beschreibung]) => ({ titel, beschreibung })) };
  writeFileSync(path.join(H, 'daten.json'), JSON.stringify(daten, null, 1));
  writeFileSync(path.join(H, 'lernwerk-youtube.mjs'), readFileSync(path.join(ROOT, 'material/youtube-upload.mjs')));
  // Doppelklick-Dateien für Windows (chcp 65001: Umlaute und kyrillische Ausgabe richtig anzeigen)
  const bat = (extra, frage) => ['@echo off', 'chcp 65001 >nul', 'cd /d "%~dp0"', 'where node >nul 2>nul || (echo Node.js fehlt: https://nodejs.org installieren & pause & exit /b)',
    ...(frage ? ['set START=', 'if not exist stand.json set /p START=Erster Sonntag JJJJ-MM-TT, Enter = naechster Sonntag: ', 'if defined START (node lernwerk-youtube.mjs --start %START% ' + extra + ') else (node lernwerk-youtube.mjs ' + extra + ')']
      : ['node lernwerk-youtube.mjs ' + extra]), 'pause', ''].join('\r\n');
  writeFileSync(path.join(H, 'start.bat'), bat('', true));
  writeFileSync(path.join(H, 'probelauf.bat'), bat('--probe', false));
  writeFileSync(path.join(H, 'untertitel.bat'), bat('--untertitel', true));
}
