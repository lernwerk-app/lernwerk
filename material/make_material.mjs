// Baut die Materialien für die Halbjahresarbeit (alles aus der echten App, ohne Online-Dienste):
//   material/qualitaetsbericht.pdf  – Ergebnisse der automatischen Prüfung (A4)
//   material/fragebogen.pdf         – Feedback-Bogen auf Papier (A4)
//   material/plakat.pdf             – Plakat (A3, lässt sich auch auf A4 verkleinert drucken)
//   material/praesentation.pdf      – Folien für die Präsentation (16:9)
//   material/praesentation.pptx     – dieselben Folien zum Bearbeiten in PowerPoint
// Aufruf: node material/make_material.mjs   (vorher einmal: node material/pruefen.mjs)
import { createRequire } from 'module';
import { readFileSync, existsSync } from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import { demoState, NOW } from '../video/demo-state.mjs';
import { fakten } from './fakten.mjs';
const F = fakten(); // Zahlen und Namen aus dem Code (Kurse, Sprachen, Formeln …) – nichts von Hand

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'material');
const APP_URL = 'https://lernwerk-fwspf.de/';
const APP = pathToFileURL(path.join(ROOT, 'app.html')).href;

// Angaben wie im Abspann des Videos
const WHO = { name: 'Denys Hlahazin', klasse: '9. Klasse', klasseKurz: '9a', teacher: 'Frau Schwarz', school: 'Goetheschule – Freie Waldorfschule Pforzheim', year: 'Schuljahr 2026/27' };

const pruefFile = path.join(OUT, 'build/pruefung.json');
if (!existsSync(pruefFile)) { console.error('Zuerst ausführen: node material/pruefen.mjs'); process.exit(1); }
const P = JSON.parse(readFileSync(pruefFile, 'utf8'));
const VERSION = (/APP_VERSION = '(\d+)'/.exec(readFileSync(path.join(ROOT, 'app.html'), 'utf8')) || [])[1];

const b64 = f => readFileSync(path.join(ROOT, f)).toString('base64');
const SYNE = b64('fonts/syne-700.woff2');
const LOGO = 'data:image/png;base64,' + b64('video/assets/schule-logo.png');
const QR = qrSvg(qrMatrix(APP_URL, 'M'), 2);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const de = (n, d = 0) => Number(n).toFixed(d).replace('.', ',');

/* ---------- Bildschirmfotos aus der App (Demo-Daten) ---------- */
const browser = await chromium.launch();
async function shots() {
  const state = demoState();
  state.grades = [{ id: 'g1', sub: 'Mathe', n: 2, w: 2 }, { id: 'g2', sub: 'Mathe', n: 2.75, w: 1 }, { id: 'g3', sub: 'Französisch', n: 1.75, w: 2 },
    { id: 'g4', sub: 'Biologie', n: 1.5, w: 1 }, { id: 'g5', sub: 'Biologie', n: 2.25, w: 2 }];
  state.cards.push({ id: 'cz1', deck: 'Erdkunde', q: 'Die Hauptstadt von Frankreich ist {{Paris}}.', a: 'Paris', box: 0, due: state.cards[0].due, img: '', points: [], expl: null });
  const out = {};
  const shoot = async (w, h, scale, steps) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    const page = await ctx.newPage();
    await page.route(/^(?!file:|data:)/, r => r.abort()); // nichts aus dem Netz
    await page.clock.install({ time: new Date(NOW) });
    await page.clock.pauseAt(new Date(+new Date(NOW) + 1000));
    await page.addInitScript(s => {
      localStorage.clear(); localStorage.setItem('lernapp', s); localStorage.setItem('lernwerk-intro', '1');
      document.addEventListener('DOMContentLoaded', () => {
        const st = document.createElement('style');
        st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}::-webkit-scrollbar{display:none}html{scrollbar-width:none}';
        document.head.appendChild(st);
      });
    }, JSON.stringify(state));
    await page.goto(APP);
    await page.evaluate(() => document.fonts.ready);
    for (const [name, fn] of steps) {
      await fn(page);
      await page.clock.runFor(300);
      out[name] = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
    }
    await ctx.close();
  };
  await shoot(1280, 800, 2, [
    ['today', async p => {}],
    ['map', async p => { await p.click('#tab-map'); }],
    ['exam', async p => { await p.click('#tab-exam'); await p.locator('.grade-top').scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -120)); }],
    ['search', async p => { await p.click('#tab-today'); await p.evaluate(() => window.scrollTo(0, 0)); await p.click('#searchBtn'); await p.fill('#gsInput', 'zelle'); }]
  ]);
  // Kurs-Seite (eigene Seite, gleicher Ordner)
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.route(/^(?!file:|data:)/, r => r.abort());
    await page.addInitScript(() => { localStorage.clear(); localStorage.setItem('lernwerk-kurse', JSON.stringify({ lang: 'de', kurse: { prozent: { l: [0, 1, 2, 3], best: 90, cert: null }, zelle: { l: [0], best: 0, cert: null } } })); });
    await page.goto(pathToFileURL(path.join(ROOT, 'kurse/index.html')).href);
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
    out.kurse = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
    await ctx.close();
  }
  await shoot(390, 844, 3, [
    ['mCloze', async p => { await p.evaluate(() => { tab = 'cards'; study = { queue: ['cz1'], shown: false, total: 6 }; render(); }); }],
    ['mClozeA', async p => { await p.click('#showBtn'); }],
    ['mToday', async p => { await p.click('[data-a=stopStudy]'); await p.click('#tab-today'); }],
    ['mFocus', async p => { await p.click('#tab-focus'); }]
  ]);
  return out;
}
const SHOT = await shots();

/* ---------- gemeinsame Gestaltung ---------- */
const BASE_CSS = `
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --red: #E2001A; --ink: #1C1B1A; --ink2: #45413C; --ink3: #6B6660; --line: #E2DDD6; --soft: #F5F3F0; --green: #2E6A3E; }
body { font-family: system-ui, 'Segoe UI', Roboto, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.d { font-family: 'Syne', system-ui, sans-serif; font-weight: 700; }
.red { color: var(--red); }
.logo { display: inline-grid; place-items: center; background: var(--red); color: #fff; font-family: 'Syne'; font-weight: 700; }
.shot { display: block; border-radius: 10px; box-shadow: 0 6px 26px rgba(0,0,0,.16); border: 1px solid var(--line); }
.phone { border-radius: 22px; border: 6px solid #1C1B1A; box-shadow: 0 10px 30px rgba(0,0,0,.25); display: block; }
.qr svg { width: 100%; height: 100%; display: block; }
`;
async function pdf(html, file, opts) {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(OUT, file), printBackground: true, ...opts });
  if (opts.preview) { // Vorschau der ersten Seite als PNG
    await page.setViewportSize(opts.preview);
    await page.screenshot({ path: path.join(OUT, 'build', file.replace('.pdf', '.png')), clip: { x: 0, y: 0, ...opts.preview } });
  }
  await page.close();
  console.log('fertig:', 'material/' + file);
}

/* =====================================================================
   1. Qualitätsbericht
   ===================================================================== */
{
  const kb = P.size.reduce((s, f) => s + f.kb, 0), gz = P.size.reduce((s, f) => s + f.gz, 0);
  const views = P.a11y.views.length, viol = Object.keys(P.a11y.violations).length;
  const NAMES = { '.day': 'Tage im Kalender (Handy)' }; // verständliche Namen statt CSS-Klassen
  const small = [...new Set(P.targets.small.map(s => s.split(': ')[1].replace(/ \d+×\d+/, '')))].map(k => NAMES[k] || k);
  const tile = (big, label, ok = true) => `<div class="tile ${ok ? 'ok' : 'warn'}"><div class="big d">${big}</div><div>${label}</div></div>`;
  const row = (a, b, c) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  @page { size: A4; margin: 14mm 16mm 14mm; }
  body { font-size: 9.6pt; line-height: 1.45; }
  header { display: flex; align-items: center; gap: 4mm; border-bottom: .6mm solid var(--ink); padding-bottom: 4mm; margin-bottom: 6mm; }
  header .logo { width: 12mm; height: 12mm; border-radius: 3mm; font-size: 7mm; }
  h1 { font: 700 19pt/1.15 'Syne'; } h1 span { color: var(--red); }
  header p { color: var(--ink3); font-size: 9pt; }
  h2 { font: 700 12.5pt 'Syne'; margin: 5.5mm 0 2mm; break-after: avoid; }
  p + p { margin-top: 2mm; }
  .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
  .tile { border: .3mm solid var(--line); border-radius: 3mm; padding: 3.5mm 4mm; font-size: 8.5pt; color: var(--ink2); }
  .tile .big { font-size: 17pt; color: var(--ink); line-height: 1.15; }
  .tile.ok { border-left: 1.6mm solid var(--green); } .tile.warn { border-left: 1.6mm solid #C98A00; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 1mm; }
  th { text-align: left; font-size: 7.8pt; text-transform: uppercase; letter-spacing: .3mm; color: var(--ink3); border-bottom: .4mm solid var(--ink); padding: 1.5mm 2mm; }
  td { border-bottom: .2mm solid var(--line); padding: 1.2mm 2mm; vertical-align: top; }
  td.n, th.n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  ul { padding-left: 5mm; } li { margin: .8mm 0; }
  .ok-t { color: var(--green); font-weight: 700; }
  code { font: 8.5pt ui-monospace, 'DejaVu Sans Mono', monospace; background: var(--soft); padding: .2mm 1mm; border-radius: 1mm; }
  .foot { margin-top: 4mm; font-size: 8pt; color: var(--ink3); border-top: .2mm solid var(--line); padding-top: 2mm; }
  section { break-inside: avoid; }
  </style></head><body>
  <header><span class="logo">L</span><div><h1>Qualitätsbericht <span>LernWerk</span></h1>
    <p>App-Version ${esc(VERSION)} · geprüft am ${esc(P.date.split('-').reverse().join('.'))} · ${esc(WHO.name)}, ${esc(WHO.klasse)} · Halbjahresarbeit</p></div></header>

  <div class="tiles">
    ${tile(`${P.tests.pass} / ${P.tests.pass + P.tests.fail}`, 'automatische Tests bestanden', !P.tests.fail)}
    ${tile(viol ? viol + ' Arten' : '0', `Verstöße gegen WCAG 2.2 AA in ${P.a11y.runs} Prüfungen`, !viol)}
    ${tile(P.offline.ok ? 'Ja' : 'Nein', 'funktioniert ohne Internet', P.offline.ok)}
    ${tile(P.net.external.length, 'Anfragen an fremde Server', !P.net.external.length)}
    ${tile(de(P.speed.dcl) + ' ms', `bis die App bedienbar ist (Handy, ${P.speed.cpu}× langsamere CPU)`)}
    ${tile(de(gz) + ' KB', `Download gepackt (${de(kb)} KB ungepackt)`)}
  </div>

  <h2>1. Was wurde geprüft – und wie?</h2>
  <table><thead><tr><th>Bereich</th><th>Methode</th><th>Ergebnis</th></tr></thead><tbody>
    ${row('Rechenlogik', `${P.tests.pass + P.tests.fail} automatische Tests mit Node.js (<code>npm test</code>): Wiederholungs-Plan, Quiz, Lückenkarten, Notenrechner, Suche, Gerät wechseln, QR-Codes, Feedback, Datenformat`, `<span class="ok-t">${P.tests.pass} bestanden</span>${P.tests.fail ? `, ${P.tests.fail} fehlgeschlagen` : ''}`)}
    ${row('Barrierefreiheit', `axe-core (WCAG 2.0/2.1/2.2, Stufen A und AA) in ${views} Ansichten (${esc(P.a11y.views.join(', '))}), je am Computer und am Handy, hell und dunkel`, viol ? `${viol} Arten von Verstößen` : '<span class="ok-t">keine Verstöße</span>')}
    ${row('Tipp-Ziele', 'Alle Knöpfe und Felder in allen Ansichten nachgemessen (Ziel: Handy mit Touch mind. 44 × 44 px, Computer mit Maus mind. 24 × 24 px nach WCAG 2.2)', small.length ? `alle groß genug außer: ${esc(small.join(', '))}` : '<span class="ok-t">alle groß genug</span>')}
    ${row('Offline', 'App laden, Service Worker abwarten, Netz abschalten, neu laden', P.offline.ok ? `<span class="ok-t">startet offline</span> (Speicher „${esc(P.offline.cache)}“)` : 'startet nicht')}
    ${row('Installierbar', 'Web-App-Manifest geprüft', `Name „${esc(P.manifest.name)}“, Anzeige „${esc(P.manifest.display)}“, Symbole ${esc(P.manifest.icons.join(', '))}`)}
    ${row('Datenschutz', 'Alle Netzanfragen während der Prüfung mitgeschnitten; Quelltext nach fremden Adressen und Sendefunktionen durchsucht', `<span class="ok-t">${P.net.external.length} fremde Anfragen</span>, ${P.storage.cookies ? 'Cookies vorhanden' : 'keine Cookies'}, ${P.net.srcExternal.length} fremde Skripte/Schriften, ${P.net.fetchCalls} Sendefunktionen`)}
    ${row('Geschwindigkeit', `5 Ladevorgänge am Handy-Format mit ${P.speed.cpu}× gedrosselter CPU, Mittelwert (Median)`, `${de(P.speed.dcl)} ms bis bedienbar`)}
  </tbody></table>

  <section>
  <h2>2. Gefundene und behobene Probleme</h2>
  <p>Die Prüfung hat bei der ersten Ausführung echte Schwächen gefunden. Sie wurden in Version ${esc(VERSION)} behoben und danach erneut geprüft:</p>
  <ul>
    <li><b>Kontrast:</b> Datum auf dem roten Kasten (leicht durchsichtig), orange und grüne Hinweise sowie die Tage der Nachbarmonate im Kalender waren zu blass (unter 4,5 : 1). Farben wurden abgedunkelt bzw. die Durchsichtigkeit entfernt.</li>
    <li><b>Tipp-Ziele:</b> Viele Knöpfe waren 42 px hoch, Löschen-/Bearbeiten-Knöpfe 38 px, der Umschalter „Frei / Cornell“ 36 px. Alle wurden auf mindestens 44 px vergrößert; Löschen-Knöpfe können nicht mehr schmaler gedrückt werden.</li>
    <li><b>Platz:</b> Die Seitenleiste wurde etwas breiter, damit die fünf Knöpfe (mit der neuen Suche) nebeneinander passen. Auf sehr schmalen Handys stehen sie in einer eigenen Zeile.</li>
  </ul>
  </section>

  <section>
  <h2>3. Datenschutz und Speicher</h2>
  <p>LernWerk hat keinen Server, kein Konto, keine Werbung und keine Statistik-Dienste. Im Browser liegen nur diese Einträge:
    ${P.storage.keys.map(k => `<code>${esc(k)}</code>`).join(', ')} (Lerndaten und „Einführung gesehen“). Handschrift und Fotos der Hefte liegen in IndexedDB, ebenfalls nur auf dem Gerät.
    Schrift und Symbole sind in der App enthalten; es werden keine Schriften oder Skripte aus dem Internet geladen.</p>
  </section>

  <section>
  <h2>4. Größe der Dateien</h2>
  <table><thead><tr><th>Datei</th><th class="n">ungepackt</th><th class="n">gepackt (gzip)</th></tr></thead><tbody>
    ${P.size.map(f => `<tr><td><code>${esc(f.f)}</code></td><td class="n">${de(f.kb, 1)} KB</td><td class="n">${de(f.gz, 1)} KB</td></tr>`).join('')}
    <tr><td><b>zusammen</b></td><td class="n"><b>${de(kb, 1)} KB</b></td><td class="n"><b>${de(gz, 1)} KB</b></td></tr>
  </tbody></table>
  </section>

  <section>
  <h2>5. Grenzen dieser Prüfung</h2>
  <ul>
    <li>Automatische Prüfungen finden nicht alles: Ob die App verständlich ist und Spaß macht, zeigt erst die <b>Testphase mit 10 Personen</b> (Feedback-Formular in der App, Auswertung in <code>tester/auswertung.html</code>).</li>
    <li>Die Ladezeit wurde lokal gemessen (ohne Internet-Verzögerung). Über das Internet kommt beim ersten Besuch die Übertragungszeit von ca. ${de(gz)} KB dazu; danach startet die App aus dem Offline-Speicher.</li>
    <li>Google Lighthouse wurde nicht ausgeführt, weil dafür ein lokaler Webserver nötig ist. Es kann jederzeit in Chrome nachgeholt werden (Entwicklertools → Lighthouse).</li>
  </ul>
  </section>
  <p class="foot">Erzeugt mit <code>node material/pruefen.mjs</code> und <code>node material/make_material.mjs</code>. Alle Prüfungen laufen lokal; es werden keine Daten verschickt.</p>
  </body></html>`;
  await pdf(html, 'qualitaetsbericht.pdf', { format: 'A4', preview: { width: 794, height: 1123 } });
}

/* =====================================================================
   2. Fragebogen (Papier)
   ===================================================================== */
{
  const box = t => `<span class="cb"></span>${t}`;
  const lines = n => `<div class="lines">${'<i></i>'.repeat(n)}</div>`;
  const areas = ['Karten lernen', 'Lückenkarten', 'Quiz', 'Boss-Kampf / Zeitrunde', 'Notizen', 'Hefte (Zeichnen)', 'Mindmap', 'Prüfungen und Noten', 'Planer und Kalender', 'Fokus-Timer', 'Suche', 'Gerät wechseln / Stapel teilen'];
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  @page { size: A4; margin: 13mm 15mm 12mm; }
  body { font-size: 10.5pt; line-height: 1.4; }
  header { display: flex; justify-content: space-between; align-items: flex-start; gap: 6mm; border-bottom: .6mm solid var(--ink); padding-bottom: 3mm; }
  header .t { display: flex; gap: 3mm; align-items: center; }
  header .logo { width: 11mm; height: 11mm; border-radius: 3mm; font-size: 6.5mm; }
  h1 { font: 700 17pt/1.1 'Syne'; } h1 span { color: var(--red); }
  .meta { display: grid; grid-template-columns: auto 30mm; gap: 2mm 3mm; font-size: 9.5pt; align-items: end; }
  .meta i { border-bottom: .3mm solid var(--ink); height: 6mm; display: block; }
  .intro { color: var(--ink2); margin: 3mm 0 1mm; font-size: 9.5pt; }
  .q { margin-top: 4.2mm; break-inside: avoid; }
  .q h2 { font-size: 10.5pt; font-weight: 700; display: flex; gap: 2.5mm; margin-bottom: 1.6mm; }
  .q h2 b { background: var(--red); color: #fff; border-radius: 50%; width: 5.5mm; height: 5.5mm; display: inline-grid; place-items: center; font-size: 8.5pt; flex: none; }
  .q h2 small { font-weight: 400; color: var(--ink3); }
  .stars { display: flex; gap: 5mm; font-size: 20pt; color: #B8B2AA; padding-left: 8mm; letter-spacing: 0; }
  .stars span { display: flex; flex-direction: column; align-items: center; line-height: 1; }
  .stars small { font-size: 7.5pt; color: var(--ink3); margin-top: 1mm; }
  .opts { display: flex; flex-wrap: wrap; gap: 2mm 7mm; padding-left: 8mm; }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.8mm 4mm; padding-left: 8mm; font-size: 9.5pt; }
  .cb { display: inline-block; width: 3.8mm; height: 3.8mm; border: .35mm solid var(--ink); border-radius: .8mm; margin-right: 1.8mm; vertical-align: -.6mm; }
  .round .cb { border-radius: 50%; }
  .scale { display: flex; gap: 3mm; padding-left: 8mm; align-items: center; font-size: 9pt; color: var(--ink3); }
  .scale span.n { width: 8mm; height: 8mm; border: .35mm solid var(--ink); border-radius: 50%; display: inline-grid; place-items: center; color: var(--ink); font-weight: 600; }
  .lines { padding-left: 8mm; } .lines i { display: block; height: 7.5mm; border-bottom: .25mm solid #B8B2AA; }
  .name { display: flex; gap: 3mm; align-items: end; margin-top: 4.5mm; font-weight: 700; }
  .name i { flex: 1; border-bottom: .3mm solid var(--ink); height: 6mm; }
  .name small { font-weight: 400; color: var(--ink3); }
  footer { margin-top: 4mm; font-size: 8.5pt; color: var(--ink3); display: flex; justify-content: space-between; gap: 4mm; }
  </style></head><body>
  <header><div class="t"><span class="logo">L</span><div><h1>Feedback-Bogen <span>LernWerk</span></h1>
    <div style="font-size:9pt;color:var(--ink3)">Halbjahresarbeit von ${esc(WHO.name)}, ${esc(WHO.klasse)}</div></div></div>
    <div class="meta"><span>Tester-Nr.</span><i></i><span>Datum</span><i></i></div></header>
  <p class="intro">Danke, dass du LernWerk getestet hast! Das Ausfüllen dauert etwa 5 Minuten. Es gibt keine falschen Antworten –
    ehrliche Kritik hilft am meisten. Dein Name ist freiwillig.
    <b>Bitte gib den ausgefüllten Bogen bei ${esc(WHO.name.split(' ')[0])} in der Klasse ${esc(WHO.klasseKurz)} ab.</b></p>

  <div class="q"><h2><b>1</b>Wie gefällt dir LernWerk insgesamt? <small>(einen Stern ankreuzen)</small></h2>
    <div class="stars">${[1, 2, 3, 4, 5].map(n => `<span>☆<small>${n}</small></span>`).join('')}</div></div>
  <div class="q"><h2><b>2</b>Was hast du ausprobiert? <small>(mehrere möglich)</small></h2>
    <div class="grid3">${areas.map(a => `<span>${box(esc(a))}</span>`).join('')}</div></div>
  <div class="q"><h2><b>3</b>Wie leicht war die App zu bedienen?</h2>
    <div class="scale">sehr leicht ${[1, 2, 3, 4, 5].map(n => `<span class="n">${n}</span>`).join('')} sehr schwer</div></div>
  <div class="q"><h2><b>4</b>Was hat dir gefallen?</h2>${lines(3)}</div>
  <div class="q"><h2><b>5</b>Was sollte besser werden?</h2>${lines(3)}</div>
  <div class="q"><h2><b>6</b>Hast du Fehler gefunden? Wo und was ist passiert?</h2>${lines(3)}</div>
  <div class="q"><h2><b>7</b>Würdest du LernWerk weiter benutzen?</h2>
    <div class="opts round">${['Ja', 'Vielleicht', 'Nein'].map(x => `<span>${box(x)}</span>`).join('')}</div></div>
  <div class="q"><h2><b>8</b>Auf welchem Gerät hast du getestet?</h2>
    <div class="opts">${['Handy', 'Tablet', 'Computer'].map(x => `<span>${box(x)}</span>`).join('')}</div></div>
  <div class="name">Name <small>(freiwillig)</small><i></i></div>
  <footer><span>Die Antworten werden nur für die Halbjahresarbeit ausgewertet und nicht weitergegeben.</span><span><b>Bitte zurück an ${esc(WHO.name.split(' ')[0])}, Klasse ${esc(WHO.klasseKurz)}.</b> Danke! 💛</span></footer>
  </body></html>`;
  await pdf(html, 'fragebogen.pdf', { format: 'A4', preview: { width: 794, height: 1123 } });
}

/* =====================================================================
   3. Plakat (A3)
   ===================================================================== */
const FEATURES = [
  ['Karteikarten mit Wiederholung', 'Fragt genau dann ab, wenn man kurz vor dem Vergessen ist (Lernkartei mit 5 Fächern), auch mit Lückenkarten.'],
  [`${F.kurse} Kurse mit Erklärvideos`, `${F.lektionen} Lektionen in ${F.faecher.length} Fächern, Mini-Tests, Abschlusstest und Zertifikat.`],
  ['Quiz, Boss-Kampf, Zeitrunde', 'Üben als Spiel, mit Maskottchen „Lernie“, Punkten und Leveln.'],
  ['Notizen, Hefte, Mindmaps', 'Cornell-Notizen, mit Stift oder Finger zeichnen, Ideen verbinden – und daraus Karten machen.'],
  ['Planer, Prüfungen, Noten', 'Lernplan bis zur Prüfung, Kalender, Notenrechner „Was brauche ich?“.'],
  ['Wissen und Labor', `Formelsammlung (${F.formeln} Formeln), Periodensystem mit ${F.elemente} Elementen, virtuelle Versuche.`],
  ['Fokus-Timer', 'Lernzeit mit Pausen, Fokusmodus ohne Ablenkung, ruhige Geräusche.'],
  ['Teilen ohne Konto', 'Stapel per Link oder QR-Code teilen; Lehrkräfte sammeln Ergebnisse per QR-Code.']
];
{
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  @page { size: A3; margin: 0; }
  html, body { width: 297mm; height: 420mm; overflow: hidden; }
  body { display: flex; flex-direction: column; background: #fff; }
  .top { background: var(--red); color: #fff; padding: 16mm 18mm 10mm; }
  .brand { display: flex; align-items: center; gap: 4mm; font: 700 8.5mm 'Syne'; letter-spacing: .8mm; }
  .brand .logo { width: 15mm; height: 15mm; border-radius: 4mm; background: #fff; color: var(--red); font-size: 10mm; }
  h1 { font: 700 15.5mm/1.04 'Syne'; margin-top: 9mm; letter-spacing: -.3mm; }
  .sub { font-size: 5.6mm; line-height: 1.4; margin-top: 5mm; max-width: 230mm; }
  .badges { display: flex; gap: 3mm; margin-top: 6mm; flex-wrap: wrap; }
  .badges span { background: rgba(255,255,255,.16); border: .4mm solid rgba(255,255,255,.6); border-radius: 10mm; padding: 1.6mm 4.5mm; font-size: 4.2mm; font-weight: 600; }
  /* Bildschirmfotos: obere Hälfte rot, untere weiß */
  .shots { position: relative; height: 128mm; background: linear-gradient(var(--red) 0 42%, #fff 42%); }
  .shots .desk { position: absolute; left: 18mm; top: 6mm; width: 188mm; }
  .shots .m1 { position: absolute; left: 196mm; top: 0; width: 50mm; }
  .shots .m2 { position: absolute; left: 238mm; top: 22mm; width: 46mm; }
  .feat { flex: 1; padding: 6mm 18mm 0; display: grid; grid-template-columns: 1fr 1fr; gap: 5.5mm 9mm; align-content: start; }
  .feat div { border-left: 1.4mm solid var(--red); padding-left: 3.5mm; }
  .feat b { display: block; font: 700 5.4mm 'Syne'; }
  .feat p { font-size: 4.3mm; line-height: 1.35; color: var(--ink2); margin-top: .6mm; }
  .bottom { margin: 0 18mm 12mm; display: flex; align-items: center; gap: 7mm; border-top: .6mm solid var(--ink); padding-top: 6mm; }
  .bottom .qr { width: 32mm; height: 32mm; flex: none; }
  .bottom .try { flex: none; width: 80mm; font-size: 3.8mm; color: var(--ink2); line-height: 1.45; }
  .bottom .try b { font: 700 6.2mm 'Syne'; display: block; color: var(--ink); }
  .bottom .try code { font: 4mm ui-monospace, 'DejaVu Sans Mono', monospace; color: var(--ink); }
  .bottom .who { flex: 1; min-width: 0; white-space: nowrap; display: flex; align-items: center; justify-content: flex-end; gap: 5mm; text-align: right; font-size: 3.7mm; color: var(--ink2); line-height: 1.5; }
  .bottom .who img { height: 14mm; flex: none; }
  .bottom .who b { color: var(--ink); }
  </style></head><body>
  <div class="top">
    <div class="brand"><span class="logo">L</span>LERNWERK</div>
    <h1>Besser lernen.<br>Ohne Konto, ohne Werbung.</h1>
    <p class="sub">Eine kostenlose Lern-App für die Schule: Karteikarten, Kurse mit Erklärvideos, Notizen, Planer und Fokus-Timer in einer App – alle Daten bleiben auf dem eigenen Gerät.</p>
    <div class="badges"><span>funktioniert offline</span><span>Handy, Tablet, Computer</span><span>${F.sprachen.length} Sprachen</span><span>barrierearm</span></div>
  </div>
  <div class="shots">
    <img class="shot desk" src="${SHOT.today}" alt="">
    <img class="phone m1" src="${SHOT.mCloze}" alt="">
    <img class="phone m2" src="${SHOT.mClozeA}" alt="">
  </div>
  <div class="feat">${FEATURES.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
  <div class="bottom">
    <div class="qr">${QR}</div>
    <div class="try"><b>Jetzt ausprobieren</b>QR-Code scannen oder öffnen:<br><code>lernwerk-fwspf.de</code><br>Über „Zum Startbildschirm“ wie eine App installieren.</div>
    <div class="who"><div><b>${esc(WHO.name)}</b>, ${esc(WHO.klasse)}<br>Halbjahresarbeit · Betreuung: ${esc(WHO.teacher)}<br>${esc(WHO.school)}</div><img src="${LOGO}" alt=""></div>
  </div>
  </body></html>`;
  await pdf(html, 'plakat.pdf', { format: 'A3', preview: { width: 1123, height: 1587 } });
}

/* =====================================================================
   4. Präsentation (16:9)
   ===================================================================== */
{
  const slides = [];
  const S = (cls, inner) => slides.push(`<section class="slide ${cls}">${inner}<div class="pg">${slides.length + 1}</div></section>`);
  const kb = P.size.reduce((s, f) => s + f.gz, 0);
  S('title', `<div class="brand"><span class="logo">L</span>LERNWERK</div>
    <h1>Eine Lern-App, die beim Lernen hilft<br>und nichts über dich verrät</h1>
    <p class="who">${esc(WHO.name)} · ${esc(WHO.klasse)} · Halbjahresarbeit ${esc(WHO.year.replace('Schuljahr ', ''))}<br>Betreuung: ${esc(WHO.teacher)}</p>
    <img class="school" src="${LOGO}" alt="">`);
  S('', `<h2>Ausgangsfrage</h2>
    <p class="lead">Wie kann eine App Schülerinnen und Schülern beim Lernen helfen, <span class="red">ohne Konto, ohne Werbung und ohne Daten zu sammeln?</span></p>
    <div class="cols3">
      <div><b>Problem 1</b><p>Viele Lern-Apps brauchen ein Konto, zeigen Werbung oder kosten Geld.</p></div>
      <div><b>Problem 2</b><p>Lernstoff, Noten und Notizen sind persönlich – sie gehören nicht auf fremde Server.</p></div>
      <div><b>Problem 3</b><p>Wer kurz vor der Arbeit alles auf einmal lernt, vergisst es schnell wieder.</p></div>
    </div>`);
  S('', `<h2>Ziele</h2><ul class="big">
    <li>Kostenlos, ohne Anmeldung, auf Handy, Tablet und Computer</li>
    <li>Lernen mit <b>verteilter Wiederholung</b> statt Pauken</li>
    <li>Alle Werkzeuge an einem Ort: Karten, Notizen, Hefte, Planer, Fokus</li>
    <li><b>Datenschutz durch Technik</b>: alle Daten bleiben auf dem Gerät</li>
    <li>Für alle bedienbar: Tastatur, Screenreader, große Schrift, Dunkelmodus</li></ul>`);
  S('split', `<div><h2>Die Lernmethode</h2>
    <p class="lead small">Lernkartei nach Leitner: Jede Karte wandert in ein Fach. Wer sie kann, sieht sie später wieder – wer nicht, gleich noch mal.</p>
    <div class="boxes">${F.faecherKartei.map(([f, d], i) => `<div style="height:${70 + i * 34}px"><b>Fach ${f}</b><span>${d}</span></div>`).join('')}</div>
    <p class="note">Dazu: Erklär-Modus nach Feynman (in eigenen Worten erklären, Kernpunkte abhaken).</p></div>
    <img class="phone" src="${SHOT.mClozeA}" alt="">`);
  S('feat', `<h2>Funktionen</h2><div class="fgrid">${FEATURES.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>`);
  S('shot', `<h2>So sieht es aus</h2><div class="pair"><img class="shot" src="${SHOT.today}" alt=""><img class="shot" src="${SHOT.kurse}" alt=""></div>
    <p class="cap">Startseite „Heute“ · ${F.kurse} Kurse mit Erklärvideos und Zertifikat</p>`);
  S('shot', `<h2>Noten und Suche</h2><div class="pair"><img class="shot" src="${SHOT.exam}" alt=""><img class="shot" src="${SHOT.search}" alt=""></div>
    <p class="cap">Notenrechner „Was brauche ich?“ · Suche über alles (Strg + K)</p>`);
  S('', `<h2>Technik</h2><div class="cols2">
    <div><b>Progressive Web-App</b><p>Eine Webseite, die sich wie eine App installieren lässt und offline läuft (Service Worker).</p>
      <b>Ohne Bibliotheken</b><p>HTML, CSS und JavaScript – selbst geschrieben, ca. ${de(kb)} KB gepackt.</p>
      <b>Kostenlos veröffentlicht</b><p>GitHub Pages; kein eigener Server nötig.</p></div>
    <div><b>Speicher nur im Browser</b><p>localStorage für Lerndaten, IndexedDB für Handschrift und Fotos.</p>
      <b>Teilen ohne Server</b><p>Stapel und Gerätewechsel stecken komplett im Link bzw. QR-Code (selbst programmierter QR-Generator).</p>
      <b>${F.sprachen.length} Sprachen</b><p>${esc(F.sprachenText)}.</p></div></div>`);
  S('', `<h2>Datenschutz durch Technik</h2>
    <div class="nums"><div><span class="d">0</span>Server</div><div><span class="d">0</span>Konten</div><div><span class="d">0</span>Cookies</div><div><span class="d">${P.net.external.length}</span>fremde Anfragen</div></div>
    <p class="lead small">Was man nicht sammelt, kann nicht verloren gehen. Wer Feedback geben möchte, öffnet selbst ein Formular – die App schickt nichts von allein.</p>`);
  S('', `<h2>Qualität – automatisch geprüft</h2>
    <div class="nums"><div><span class="d">${P.tests.pass}</span>Tests bestanden</div><div><span class="d">${Object.keys(P.a11y.violations).length}</span>Verstöße WCAG 2.2 AA<br><small>${P.a11y.runs} Prüfungen</small></div>
      <div><span class="d">${P.offline.ok ? '✓' : '✗'}</span>offline</div><div><span class="d">${de(P.speed.dcl)}</span>ms bis bedienbar</div></div>
    <p class="lead small">Die Prüfung hat echte Fehler gefunden (zu blasse Farben, zu kleine Knöpfe). Sie wurden behoben und erneut geprüft.</p>`);
  S('', `<h2>Testphase mit 10 Personen</h2><div class="cols2">
    <div><ol class="steps"><li>Jede Person bekommt eine Karte mit eigenem Link und QR-Code.</li><li>Eine Stunde lang ausprobieren – ein Zähler zeigt die Zeit.</li>
      <li>Bewertung in der App: Sterne, Lob, Kritik, Fehler.</li><li>Auswertung: Durchschnitt, Verteilung, alle Kommentare.</li></ol></div>
    <div class="result"><b>Ergebnisse</b><p>werden live aus der Auswertungsseite gezeigt:</p><code>tester/auswertung.html</code></div></div>`);
  S('', `<h2>Fazit und Ausblick</h2><div class="cols2">
    <div><b>Gelernt</b><ul><li>eine komplette App planen, bauen und veröffentlichen</li><li>Datenschutz und Barrierefreiheit von Anfang an mitdenken</li><li>mit Tests und echten Nutzern prüfen</li></ul></div>
    <div><b>Nächste Schritte</b><ul><li>Rückmeldungen der Testphase umsetzen</li><li>mehr Beispiel-Stapel für Fächer</li><li>mit der Klasse ausprobieren</li></ul></div></div>`);
  S('end', `<h2>Danke!</h2><div class="endrow"><div class="qr">${QR}</div><div><p class="lead">Jetzt ausprobieren:</p><code>lernwerk-fwspf.de</code>
    <p class="who">${esc(WHO.name)} · ${esc(WHO.school)}</p></div></div>`);

  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  @page { size: 1920px 1080px; margin: 0; }
  .slide { width: 1920px; height: 1080px; padding: 100px 140px 110px; position: relative; overflow: hidden; break-after: page; background: #fff;
    display: flex; flex-direction: column; justify-content: center; }
  .slide.split { flex-direction: row; }
  .slide::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 22px; background: var(--red); }
  .pg { position: absolute; right: 70px; bottom: 50px; font: 700 26px 'Syne'; color: #B8B2AA; }
  h1 { font: 700 86px/1.08 'Syne'; letter-spacing: -1px; }
  h2 { font: 700 72px/1.1 'Syne'; margin-bottom: 56px; }
  .lead { font-size: 46px; line-height: 1.35; color: var(--ink2); max-width: 1500px; }
  .lead.small { font-size: 36px; margin-top: 56px; }
  b { font-weight: 700; }
  .title { background: var(--red); color: #fff; }
  .title::before { display: none; }
  .title .brand { display: flex; align-items: center; gap: 24px; font: 700 50px 'Syne'; letter-spacing: 5px; margin-bottom: 90px; }
  .title .logo { width: 92px; height: 92px; border-radius: 22px; background: #fff; color: var(--red); font-size: 60px; }
  .title .who { font-size: 38px; margin-top: 70px; line-height: 1.5; }
  .title .school { position: absolute; right: 110px; bottom: 90px; height: 220px; background: #fff; border-radius: 24px; padding: 18px; }
  .title .pg { color: rgba(255,255,255,.6); }
  .cols3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 50px; margin-top: 80px; }
  .cols3 div, .cols2 > div { font-size: 34px; line-height: 1.4; }
  .cols3 b { color: var(--red); font: 700 36px 'Syne'; }
  .cols3 p { color: var(--ink2); margin-top: 12px; }
  .cols2 { display: grid; grid-template-columns: 1fr 1fr; gap: 90px; }
  .cols2 b { display: block; font: 700 38px 'Syne'; margin-top: 30px; } .cols2 b:first-child { margin-top: 0; }
  .cols2 p { color: var(--ink2); margin-top: 6px; }
  .cols2 ul { margin-top: 18px; }
  ul.big { font-size: 46px; line-height: 1.35; padding-left: 50px; } ul.big li { margin-bottom: 26px; } ul.big li::marker { color: var(--red); }
  .cols2 ul { padding-left: 44px; } .cols2 li { margin-bottom: 14px; } .cols2 li::marker { color: var(--red); }
  .split { display: flex; gap: 90px; align-items: center; } .split > div { flex: 1; }
  .split .phone { width: 400px; flex: none; }
  .boxes { display: flex; align-items: flex-end; gap: 22px; margin-top: 50px; }
  .boxes div { flex: 1; background: #FDE6E8; border-top: 8px solid var(--red); border-radius: 12px; display: flex; flex-direction: column; justify-content: flex-end; padding: 16px; font-size: 26px; }
  .boxes b { font: 700 28px 'Syne'; } .boxes span { color: var(--ink2); }
  .note { font-size: 30px; color: var(--ink3); margin-top: 44px; }
  .fgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px 80px; }
  .fgrid div { border-left: 10px solid var(--red); padding-left: 26px; }
  .fgrid b { font: 700 36px 'Syne'; } .fgrid p { font-size: 28px; color: var(--ink2); margin-top: 6px; line-height: 1.35; }
  .shot h2 { margin-bottom: 40px; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 50px; } .pair img { width: 100%; }
  .cap { font-size: 30px; color: var(--ink3); margin-top: 36px; text-align: center; }
  .nums { display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px; }
  .nums div { background: var(--soft); border-radius: 24px; padding: 40px 36px; font-size: 32px; color: var(--ink2); line-height: 1.3; }
  .nums span { display: block; font-size: 110px; color: var(--red); line-height: 1.05; margin-bottom: 10px; }
  .nums small { font-size: 24px; color: var(--ink3); }
  .steps { font-size: 38px; line-height: 1.35; padding-left: 60px; } .steps li { margin-bottom: 28px; } .steps li::marker { color: var(--red); font-family: 'Syne'; font-weight: 700; }
  .result { background: var(--soft); border-radius: 24px; padding: 50px; font-size: 34px; color: var(--ink2); }
  .result b { margin-top: 0; color: var(--ink); }
  code { font: 34px ui-monospace, 'DejaVu Sans Mono', monospace; color: var(--ink); }
  .end h2 { font-size: 120px; }
  .endrow { display: flex; gap: 90px; align-items: center; } .endrow .qr { width: 380px; height: 380px; }
  .endrow .who { font-size: 32px; color: var(--ink3); margin-top: 60px; }
  .endrow code { font-size: 46px; }
  </style></head><body>${slides.join('')}</body></html>`;
  await pdf(html, 'praesentation.pdf', { width: '1920px', height: '1080px', preview: { width: 1920, height: 1080 } });
}
/* =====================================================================
   5. Präsentation als PowerPoint (zum Bearbeiten, gleiche Inhalte wie das PDF)
   ===================================================================== */
{
  const PptxGenJS = require('pptxgenjs');
  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE'; // 13,33 × 7,5 Zoll
  pres.author = WHO.name;
  pres.title = 'LernWerk – Halbjahresarbeit';
  pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
  const RED = 'E2001A', INK = '1C1B1A', INK2 = '45413C', INK3 = '6B6660', SOFT = 'F5F3F0', ROSE = 'FDE6E8';
  const img = d => d.replace(/^data:/, ''); // pptxgenjs will „image/png;base64,…“
  // QR-Code als Bild (SVG → PNG über den Browser)
  const qrPage = await browser.newPage({ viewport: { width: 600, height: 600 } });
  await qrPage.setContent(`<body style="margin:0;background:#fff"><div style="width:600px;height:600px">${QR.replace('<svg', '<svg width="600" height="600"')}</div></body>`);
  const QR_PNG = 'image/png;base64,' + (await qrPage.screenshot()).toString('base64');
  await qrPage.close();

  // Folien-Vorlagen (Layouts): Titel rot, Inhalt weiß; Seitenzahl unten rechts
  const num = { x: 12.3, y: 6.95, w: 0.7, h: 0.35, fontSize: 13, color: 'B8B2AA', bold: true, align: 'right' };
  pres.defineSlideMaster({
    title: 'LW_TITEL', background: { color: RED },
    objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.97, y: 2.2, w: 10.5, h: 1.9, fontSize: 43, bold: true, color: 'FFFFFF', valign: 'top', align: 'left', margin: 0 }, text: '' } }],
    slideNumber: { ...num, color: 'F3A0A9' }
  });
  pres.defineSlideMaster({
    title: 'LW_INHALT', background: { color: 'FFFFFF' },
    objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.97, y: 0.55, w: 11.4, h: 0.9, fontSize: 36, bold: true, color: INK, valign: 'top', align: 'left', margin: 0 }, text: '' } }],
    slideNumber: { ...num }
  });
  const add = (title, section, notes) => {
    if (section) pres.addSection({ title: section });
    const sl = pres.addSlide({ masterName: 'LW_INHALT', sectionTitle: section || add.sec });
    if (section) add.sec = section;
    sl.addText(title, { placeholder: 'title' });
    if (notes) sl.addNotes(notes);
    return sl;
  };
  const T = (sl, text, o) => sl.addText(text, { isTextBox: true, margin: 0, color: INK2, fontSize: 17, valign: 'top', ...o });
  const box = (sl, x, y, w, h, fill = SOFT) => sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.15 });
  const shot = (sl, data, x, y, w, ratio) => sl.addImage({ data: img(data), x, y, w, h: w * ratio, rounding: false,
    shadow: { type: 'outer', color: '000000', opacity: 0.18, blur: 10, offset: 3, angle: 90 } });
  const phone = (sl, data, x, y, h) => {
    const w = h * 390 / 844;
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.06, y: y - 0.06, w: w + 0.12, h: h + 0.12, fill: { color: INK }, line: { color: INK }, rectRadius: 0.2 });
    sl.addImage({ data: img(data), x, y, w, h });
  };
  const tiles = (sl, items, y) => items.forEach(([big, label], i) => {
    const x = 0.97 + i * 2.9;
    box(sl, x, y, 2.6, 2.3);
    T(sl, big, { x: x + 0.3, y: y + 0.3, w: 2.1, h: 1.0, fontSize: 54, bold: true, color: RED });
    T(sl, label, { x: x + 0.3, y: y + 1.35, w: 2.1, h: 0.8, fontSize: 16 });
  });

  // 1 Titel
  pres.addSection({ title: 'Einstieg' }); add.sec = 'Einstieg';
  {
    const sl = pres.addSlide({ masterName: 'LW_TITEL', sectionTitle: 'Einstieg' });
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.97, y: 0.8, w: 0.64, h: 0.64, fill: { color: 'FFFFFF' }, line: { color: 'FFFFFF' }, rectRadius: 0.15 });
    T(sl, 'L', { x: 0.97, y: 0.8, w: 0.64, h: 0.64, fontSize: 30, bold: true, color: RED, align: 'center', valign: 'middle' });
    T(sl, 'LERNWERK', { x: 1.8, y: 0.8, w: 5, h: 0.64, fontSize: 25, bold: true, color: 'FFFFFF', valign: 'middle', charSpacing: 4 });
    sl.addText('Eine Lern-App, die beim Lernen hilft und nichts über dich verrät', { placeholder: 'title' });
    T(sl, `${WHO.name} · ${WHO.klasse} · Halbjahresarbeit ${WHO.year.replace('Schuljahr ', '')}\nBetreuung: ${WHO.teacher}`,
      { x: 0.97, y: 4.5, w: 7, h: 1.0, fontSize: 19, color: 'FFFFFF', lineSpacingMultiple: 1.3 });
    const lw = 3.6, lh = lw * 546 / 1845;
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.9, y: 5.6, w: lw + 0.3, h: lh + 0.3, fill: { color: 'FFFFFF' }, line: { color: 'FFFFFF' }, rectRadius: 0.15 });
    sl.addImage({ data: img(LOGO), x: 9.05, y: 5.75, w: lw, h: lh, altText: WHO.school });
    sl.addNotes('Begrüßung. Ich stelle meine Halbjahresarbeit vor: LernWerk, eine kostenlose Lern-App ohne Konto und ohne Datensammeln.');
  }
  // 2 Ausgangsfrage
  {
    const sl = add('Ausgangsfrage', null, 'Warum ich die App gebaut habe: Die meisten Lern-Apps wollen ein Konto oder zeigen Werbung.');
    T(sl, [{ text: 'Wie kann eine App Schülerinnen und Schülern beim Lernen helfen, ' },
      { text: 'ohne Konto, ohne Werbung und ohne Daten zu sammeln?', options: { color: RED, bold: true } }],
      { x: 0.97, y: 1.75, w: 11.2, h: 1.4, fontSize: 25 });
    [['Problem 1', 'Viele Lern-Apps brauchen ein Konto, zeigen Werbung oder kosten Geld.'],
      ['Problem 2', 'Lernstoff, Noten und Notizen sind persönlich – sie gehören nicht auf fremde Server.'],
      ['Problem 3', 'Wer kurz vor der Arbeit alles auf einmal lernt, vergisst es schnell wieder.']].forEach(([h, d], i) => {
      const x = 0.97 + i * 3.85;
      box(sl, x, 3.7, 3.55, 2.6);
      T(sl, h, { x: x + 0.3, y: 3.95, w: 3, h: 0.5, fontSize: 19, bold: true, color: RED });
      T(sl, d, { x: x + 0.3, y: 4.55, w: 3, h: 1.6, fontSize: 16 });
    });
  }
  // 3 Ziele
  {
    const sl = add('Ziele', 'Idee und Methode', 'Fünf Ziele, an denen ich die App am Ende messe.');
    const goals = [['Kostenlos', ', ohne Anmeldung, auf Handy, Tablet und Computer'], ['Verteilte Wiederholung', ' statt Pauken'],
      ['Alle Werkzeuge an einem Ort', ': Karten, Notizen, Hefte, Planer, Fokus'], ['Datenschutz durch Technik', ': alle Daten bleiben auf dem Gerät'],
      ['Für alle bedienbar', ': Tastatur, Screenreader, große Schrift, Dunkelmodus']];
    goals.forEach(([b, r], i) => {
      const y = 1.8 + i * 0.95;
      sl.addShape(pres.shapes.OVAL, { x: 0.97, y, w: 0.6, h: 0.6, fill: { color: RED }, line: { color: RED } });
      T(sl, String(i + 1), { x: 0.97, y, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
      T(sl, [{ text: b, options: { bold: true, color: INK } }, { text: r }], { x: 1.85, y: y - 0.05, w: 7.4, h: 0.7, fontSize: 20, valign: 'middle' });
    });
    phone(sl, SHOT.mToday, 10.0, 1.55, 5.4);
  }
  // 4 Lernmethode
  {
    const sl = add('Die Lernmethode', null, 'Leitner-System: Gewusste Karten wandern ein Fach weiter und kommen später wieder. Nicht gewusste fangen vorne an.');
    T(sl, 'Lernkartei nach Leitner: Jede Karte wandert in ein Fach. Wer sie kann, sieht sie später wieder – wer nicht, gleich noch mal.',
      { x: 0.97, y: 1.7, w: 7.9, h: 1.3, fontSize: 19 });
    F.faecherKartei.forEach(([f, d], i) => {
      const h = 0.75 + i * 0.36, x = 0.97 + i * 1.6, y = 5.45 - h;
      box(sl, x, y, 1.42, h, ROSE);
      T(sl, [{ text: 'Fach ' + f, options: { bold: true, color: INK, breakLine: true } }, { text: d }],
        { x: x + 0.12, y: y + h - 0.68, w: 1.2, h: 0.6, fontSize: 14, valign: 'bottom' });
    });
    T(sl, 'Dazu: Erklär-Modus nach Feynman (in eigenen Worten erklären, Kernpunkte abhaken).', { x: 0.97, y: 5.8, w: 7.9, h: 0.8, fontSize: 15, color: INK3 });
    phone(sl, SHOT.mClozeA, 10.0, 1.55, 5.4);
  }
  // 5 Funktionen
  {
    const sl = add('Funktionen', 'Die App', 'Überblick über alle Bereiche der App.');
    FEATURES.forEach(([h, d], i) => {
      const x = 0.97 + (i % 2) * 5.85, y = 1.6 + Math.floor(i / 2) * 1.3;
      box(sl, x, y, 5.55, 1.15);
      T(sl, h, { x: x + 0.25, y: y + 0.13, w: 5.1, h: 0.4, fontSize: 17, bold: true, color: INK });
      T(sl, d, { x: x + 0.25, y: y + 0.5, w: 5.1, h: 0.6, fontSize: 14, color: INK2 });
    });
  }
  // 6 + 7 Bildschirmfotos
  for (const [title, a, b, cap, notes] of [
    ['So sieht es aus', SHOT.today, SHOT.kurse, `Startseite „Heute“ · ${F.kurse} Kurse mit Erklärvideos und Zertifikat`, 'Hier am besten live die App zeigen.'],
    ['Noten und Suche', SHOT.exam, SHOT.search, 'Notenrechner „Was brauche ich?“ · Suche über alles (Strg + K)', 'Der Notenrechner sagt, welche Note man in der nächsten Arbeit braucht. Die Suche findet Karten, Notizen, Hefte und Termine.']]) {
    const sl = add(title, null, notes);
    shot(sl, a, 0.97, 1.75, 5.5, 800 / 1280);
    shot(sl, b, 6.86, 1.75, 5.5, 800 / 1280);
    T(sl, cap, { x: 0.97, y: 5.55, w: 11.4, h: 0.5, fontSize: 15, color: INK3, align: 'center' });
  }
  // 8 Technik
  {
    const sl = add('Technik', 'Umsetzung', 'Alles selbst geschrieben, ohne fremde Bibliotheken in der App.');
    const kb = P.size.reduce((s2, f) => s2 + f.gz, 0);
    const cols = [[['Progressive Web-App', 'Eine Webseite, die sich wie eine App installieren lässt und offline läuft (Service Worker).'],
      ['Ohne Bibliotheken', `HTML, CSS und JavaScript – selbst geschrieben, ca. ${de(kb)} KB gepackt.`], ['Kostenlos veröffentlicht', 'GitHub Pages; kein eigener Server nötig.']],
      [['Speicher nur im Browser', 'localStorage für Lerndaten, IndexedDB für Handschrift und Fotos.'],
        ['Teilen ohne Server', 'Stapel und Gerätewechsel stecken komplett im Link bzw. QR-Code (selbst programmierter QR-Generator).'], [`${F.sprachen.length} Sprachen`, F.sprachenText + '.']]];
    cols.forEach((col, c) => col.forEach(([h, d], i) => {
      const x = 0.97 + c * 5.85, y = 1.65 + i * 1.65;
      box(sl, x, y, 5.55, 1.45);
      T(sl, h, { x: x + 0.3, y: y + 0.18, w: 5, h: 0.45, fontSize: 19, bold: true, color: INK });
      T(sl, d, { x: x + 0.3, y: y + 0.65, w: 5, h: 0.75, fontSize: 15 });
    }));
  }
  // 9 Datenschutz
  {
    const sl = add('Datenschutz durch Technik', null, 'Die App schickt keine Daten weg. Das wurde automatisch geprüft: alle Netzanfragen wurden mitgeschnitten.');
    tiles(sl, [['0', 'Server'], ['0', 'Konten'], ['0', 'Cookies'], [String(P.net.external.length), 'fremde Anfragen']], 1.75);
    T(sl, 'Was man nicht sammelt, kann nicht verloren gehen. Wer Feedback geben möchte, öffnet selbst ein Formular – die App schickt nichts von allein.',
      { x: 0.97, y: 4.5, w: 11.2, h: 1.5, fontSize: 19 });
  }
  // 10 Qualität
  {
    const sl = add('Qualität – automatisch geprüft', null, 'Tests, Barrierefreiheit (axe-core, WCAG 2.2 AA), Offline-Start und Ladezeit wurden automatisch geprüft.');
    tiles(sl, [[String(P.tests.pass), 'Tests bestanden'], [String(Object.keys(P.a11y.violations).length), `Verstöße WCAG 2.2 AA (${P.a11y.runs} Prüfungen)`],
      [P.offline.ok ? '✓' : '✗', 'läuft offline'], [de(P.speed.dcl), 'ms bis bedienbar']], 1.75);
    T(sl, 'Die Prüfung hat echte Fehler gefunden (zu blasse Farben, zu kleine Knöpfe). Sie wurden behoben und erneut geprüft.',
      { x: 0.97, y: 4.5, w: 11.2, h: 1.5, fontSize: 19 });
  }
  // 11 Testphase
  {
    const sl = add('Testphase mit 10 Personen', 'Test und Fazit', 'Hier die Ergebnisse aus tester/auswertung.html zeigen oder eintragen.');
    ['Jede Person bekommt eine Karte mit eigenem Link und QR-Code.', 'Eine Stunde lang ausprobieren – ein Zähler zeigt die Zeit.',
      'Bewertung in der App: Sterne, Lob, Kritik, Fehler.', 'Auswertung: Durchschnitt, Verteilung, alle Kommentare.'].forEach((txt, i) => {
      const y = 1.75 + i * 1.1;
      sl.addShape(pres.shapes.OVAL, { x: 0.97, y, w: 0.6, h: 0.6, fill: { color: RED }, line: { color: RED } });
      T(sl, String(i + 1), { x: 0.97, y, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
      T(sl, txt, { x: 1.85, y: y - 0.1, w: 4.8, h: 0.85, fontSize: 18, valign: 'middle' });
    });
    box(sl, 7.2, 1.65, 5.15, 4.3);
    T(sl, 'Ergebnisse', { x: 7.55, y: 1.95, w: 4.5, h: 0.5, fontSize: 21, bold: true, color: INK });
    T(sl, 'Durchschnitt: … von 5 Sternen\nWürden weiter benutzen: … %\nGefundene Fehler: …\n\n(aus tester/auswertung.html eintragen)',
      { x: 7.55, y: 2.6, w: 4.5, h: 3.1, fontSize: 17, paraSpaceAfter: 6 });
  }
  // 12 Fazit
  {
    const sl = add('Fazit und Ausblick', null, 'Was ich gelernt habe und wie es weitergeht.');
    [['Gelernt', ['eine komplette App planen, bauen und veröffentlichen', 'Datenschutz und Barrierefreiheit von Anfang an mitdenken', 'mit Tests und echten Nutzern prüfen']],
      ['Nächste Schritte', ['Rückmeldungen der Testphase umsetzen', 'mehr Beispiel-Stapel für Fächer', 'mit der Klasse ausprobieren']]].forEach(([h, list], c) => {
      const x = 0.97 + c * 5.85;
      box(sl, x, 1.65, 5.55, 4.3);
      T(sl, h, { x: x + 0.35, y: 1.95, w: 4.9, h: 0.5, fontSize: 21, bold: true, color: RED });
      T(sl, list.map((li, i) => ({ text: li, options: { bullet: true, breakLine: i < list.length - 1 } })),
        { x: x + 0.35, y: 2.65, w: 4.9, h: 3.0, fontSize: 18, paraSpaceAfter: 10 });
    });
  }
  // 13 Danke
  {
    const sl = add('Danke!', null, 'Fragen? Wer möchte, kann die App gleich über den QR-Code ausprobieren.');
    sl.addImage({ data: QR_PNG, x: 0.97, y: 1.8, w: 3.6, h: 3.6, altText: 'QR-Code zur App' });
    T(sl, 'Jetzt ausprobieren:', { x: 5.2, y: 2.3, w: 7, h: 0.6, fontSize: 23 });
    T(sl, 'lernwerk-fwspf.de', { x: 5.2, y: 3.0, w: 7.5, h: 0.7, fontSize: 26, bold: true, color: RED, fontFace: 'Courier New',
      hyperlink: { url: APP_URL } });
    T(sl, `${WHO.name} · ${WHO.school}`, { x: 5.2, y: 4.4, w: 7.5, h: 0.6, fontSize: 16, color: INK3 });
  }
  const pptxFile = path.join(OUT, 'praesentation.pptx');
  await pres.writeFile({ fileName: pptxFile });
  // Ordner-Einträge aus dem ZIP entfernen (sonst Probleme beim Öffnen über Cloud-Dienste)
  try { execFileSync('zip', ['-dq', pptxFile, '*/']); } catch { /* keine Ordner-Einträge */ }
  console.log('fertig: material/praesentation.pptx');
}
await browser.close();
