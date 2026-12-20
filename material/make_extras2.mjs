// Noch mehr Zubehör (alles lokal, ohne Online-Dienste):
//   material/tuerhaenger.pdf – Türhänger „Bitte nicht stören – ich lerne“ (2 Stück auf A4, zum Falten)
//   material/postkarten.pdf  – 4 Postkarten A6 mit Rückseite (A4, beidseitig drucken)
//   material/umschlag.pdf    – Briefumschlag zum Falten (A4) für Fragebögen und Dankeskarten
//   material/tasse.pdf       – Druckvorlage für eine Tasse (200 × 85 mm, für Copyshop/Fotoservice)
//   material/shopper.pdf     – Druckvorlage für einen Stoffbeutel (280 × 300 mm, einfarbig rot / weiß)
//   material/mauspad.pdf     – Druckvorlage für ein Mauspad (240 × 200 mm + 3 mm Beschnitt)
// Aufruf: node material/make_extras2.mjs
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { fakten } from './fakten.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
const { INTERVALS } = require('../logic.js'); // dieselben Abstände wie in der App
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'material');
const APP_URL = 'https://lernwerk-fwspf.de/';
const SHOW_URL = 'lernwerk-fwspf.de';
const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');
const QR = qrSvg(qrMatrix(APP_URL, 'M'), 2);

// Maskottchen Lernie wie in der App (Stufe „Teen“, fröhlich) – nachgezeichnet aus petSvg() in index.html
const lernie = (cls = '') => `<svg class="${cls}" viewBox="0 0 120 120" aria-hidden="true">
  <path d="M60 34 v-12" stroke="#9E0012" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="19" r="5" fill="#FFEC00" stroke="#9E0012" stroke-width="2"/>
  <ellipse cx="41" cy="102" rx="10" ry="5" fill="#9E0012"/><ellipse cx="79" cy="102" rx="10" ry="5" fill="#9E0012"/>
  <rect x="22" y="34" width="76" height="66" rx="24" fill="#E2001A" stroke="#9E0012" stroke-width="3"/>
  <circle cx="40" cy="78.5" r="4" fill="#FF8FA0" opacity=".7"/><circle cx="80" cy="78.5" r="4" fill="#FF8FA0" opacity=".7"/>
  <circle cx="44" cy="61.7" r="8" fill="#fff" stroke="#1C1B1A" stroke-width="2"/><circle cx="45" cy="62.7" r="4" fill="#1C1B1A"/><circle cx="47" cy="59.7" r="1.4" fill="#fff"/>
  <circle cx="76" cy="61.7" r="8" fill="#fff" stroke="#1C1B1A" stroke-width="2"/><circle cx="77" cy="62.7" r="4" fill="#1C1B1A"/><circle cx="79" cy="59.7" r="1.4" fill="#fff"/>
  <path d="M52 81.5 q8 9 16 0" stroke="#1C1B1A" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const days = n => n === 0 ? 'heute' : n === 1 ? '1 Tag' : `${n} Tage`;

const css = (w, h) => `
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --red: #E2001A; --ink: #1C1B1A; --ink2: #45413C; --ink3: #6B6660; --line: #E2DDD6; --soft: #F5F3F0; }
@page { size: ${w}mm ${h}mm; margin: 0; }
html, body { width: ${w}mm; }
body { font-family: system-ui, 'Segoe UI', Roboto, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.d { font-family: 'Syne', system-ui, sans-serif; font-weight: 700; }
.logo { display: inline-grid; place-items: center; background: var(--red); color: #fff; font-family: 'Syne'; font-weight: 700; flex: none; }
.qr { background: #fff; flex: none; } .qr svg { width: 100%; height: 100%; display: block; }
.page { width: ${w}mm; height: ${h}mm; position: relative; overflow: hidden; page-break-after: always; }
.hint { position: absolute; left: 0; right: 0; bottom: 4mm; text-align: center; font-size: 7.5pt; color: var(--ink3); }
.cm { position: absolute; border-left: .2mm solid #999; border-top: .2mm solid #999; }
`;
const marks = (x, y, w, h) => [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) =>
  `<i class="cm" style="left:${a - 4}mm;top:${b}mm;width:8mm;height:0"></i><i class="cm" style="left:${a}mm;top:${b - 4}mm;width:0;height:8mm"></i>`).join('');

const browser = await chromium.launch();
async function render(html, file, w, h) {
  const page = await browser.newPage();
  await page.route(/^(?!file:|data:|about:)/, r => r.abort()); // nichts aus dem Netz
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(OUT, file), printBackground: true, preferCSSPageSize: true });
  const px = mm => Math.round(mm * 96 / 25.4);
  await page.setViewportSize({ width: px(w), height: px(h) });
  await page.screenshot({ path: path.join(OUT, 'build', file.replace('.pdf', '.png')), clip: { x: 0, y: 0, width: px(w), height: px(h) } });
  await page.close();
  console.log('fertig:', 'material/' + file);
}

/* =====================================================================
   1. Türhänger 100 × 240 mm – Vorder- und Rückseite nebeneinander, in der Mitte falten
   ===================================================================== */
{
  const hole = `<div class="hole"><i></i></div>`;
  const front = `<div class="th fr">${hole}
    <div class="brand"><span class="logo">L</span>LernWerk</div>
    <h2 class="d">Bitte nicht<br>stören –<br>ich lerne!</h2>
    <div class="timer"><b class="d">25</b><span>Minuten<br>Fokus</span></div>
    <div class="until">Fertig um <i></i> Uhr</div>
    ${lernie('pet')}</div>`;
  const back = `<div class="th bk">${hole}
    <div class="brand"><span class="logo">L</span>LernWerk</div>
    <h2 class="d">Pause!<br>Komm<br>gerne rein.</h2>
    <p>Pomodoro: 25 Minuten lernen, 5 Minuten Pause. Nach vier Runden eine lange Pause.</p>
    <div class="q"><div class="qr">${QR}</div><b>${SHOW_URL}</b></div></div>`;
  const pair = x => `<div class="pair" style="left:${x}mm">${front}${back}</div>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css(210, 297)}
  .pair { position: absolute; top: 25mm; width: 200mm; height: 240mm; display: flex; }
  .pair::after { content: ''; position: absolute; left: 100mm; top: 0; bottom: 0; border-left: .25mm dashed #B8B2AA; }
  .th { width: 100mm; height: 240mm; position: relative; padding: 50mm 9mm 9mm; display: flex; flex-direction: column; border: .25mm solid #B8B2AA; border-radius: 0 0 6mm 6mm; }
  .fr { background: var(--red); color: #fff; } .bk { background: #fff; }
  .hole { position: absolute; left: 50%; top: 9mm; width: 36mm; height: 36mm; margin-left: -18mm; border-radius: 50%; border: .3mm dashed #999; background: #fff; }
  .hole i { position: absolute; left: 50%; top: 100%; width: 0; height: 9mm; border-left: .3mm dashed #999; } /* Schlitz zum Aufschneiden */
  .brand { display: flex; align-items: center; gap: 2mm; font: 700 6mm 'Syne'; margin-top: 4mm; }
  .fr .logo { background: #fff; color: var(--red); width: 7mm; height: 7mm; border-radius: 1.8mm; font-size: 4.6mm; }
  .bk .logo { width: 7mm; height: 7mm; border-radius: 1.8mm; font-size: 4.6mm; }
  h2 { font-size: 10mm; line-height: 1.05; margin-top: 7mm; }
  .bk h2 { color: var(--red); }
  .timer { display: flex; align-items: center; gap: 3mm; margin-top: 8mm; }
  .timer b { width: 24mm; height: 24mm; border-radius: 50%; border: 1.4mm solid #fff; display: grid; place-items: center; font-size: 10mm; }
  .timer span { font-size: 4.2mm; font-weight: 700; line-height: 1.2; }
  .until { margin-top: 6mm; font-size: 4mm; font-weight: 700; display: flex; align-items: end; gap: 2mm; }
  .until i { flex: 1; border-bottom: .4mm solid #fff; height: 6mm; }
  .pet { width: 40mm; height: 40mm; margin: auto auto 0; display: block; filter: drop-shadow(0 0 0 #fff); }
  .fr .pet rect { stroke: #fff; }
  .bk p { margin-top: 7mm; font-size: 3.8mm; line-height: 1.5; color: var(--ink2); }
  .q { margin-top: auto; text-align: center; } .q .qr { width: 30mm; height: 30mm; margin: 0 auto 2mm; } .q b { font: 700 3.4mm 'Syne'; color: var(--red); }
  </style></head><body><div class="page">${pair(5)}
  <div class="hint">Auf festes Papier in Farbe drucken (Größe 100 %). Außen ausschneiden, an der gestrichelten Mittellinie falten und zusammenkleben.<br>Dann den Kreis und den kurzen Schlitz ausschneiden – fertig für die Türklinke.</div></div></body></html>`;
  await render(html, 'tuerhaenger.pdf', 210, 297);
}

/* =====================================================================
   2. Postkarten A6 hoch (105 × 148 mm), 4 Motive + gemeinsame Rückseite
   ===================================================================== */
{
  const ladder = INTERVALS.map((d, i) => `<li><b>Fach ${i}</b><span>${days(d)}</span></li>`).join('');
  const cards = [
    `<div class="pc red"><div class="brand"><span class="logo">L</span>LernWerk</div><h2 class="d">Besser<br>lernen.</h2><p>Ohne Konto.<br>Ohne Werbung.<br>Auch offline.</p><div class="u">${SHOW_URL}</div></div>`,
    `<div class="pc soft"><div class="brand"><span class="logo">L</span>LernWerk</div>${lernie('big')}<h3 class="d">Lernie freut sich<br>auf dich!</h3><div class="u">${SHOW_URL}</div></div>`,
    `<div class="pc white"><div class="brand"><span class="logo">L</span>LernWerk</div><h3 class="d">Probier’s aus!</h3><div class="qr bigqr">${QR}</div><p class="c">kostenlos · ohne Konto · offline</p><div class="u">${SHOW_URL}</div></div>`,
    `<div class="pc red"><div class="brand"><span class="logo">L</span>LernWerk</div><h3 class="d">Wiederholen<br>nach Plan</h3><ol>${ladder}</ol><div class="u">${SHOW_URL}</div></div>`
  ];
  const back = `<div class="pc back"><div class="msg"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="addr"><div class="stamp">Brief-<br>marke</div><i></i><i></i><i></i><i></i></div>
    <div class="foot"><span class="logo">L</span>LernWerk · ${SHOW_URL}</div></div>`;
  const grid = items => `<div class="grid">${items.join('')}</div>${marks(0, 0.5, 105, 148)}${marks(105, 0.5, 105, 148)}${marks(0, 148.5, 105, 148)}${marks(105, 148.5, 105, 148)}`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css(210, 297)}
  .grid { position: absolute; top: .5mm; left: 0; display: grid; grid-template-columns: 105mm 105mm; grid-template-rows: 148mm 148mm; }
  .pc { padding: 9mm 8mm 8mm; display: flex; flex-direction: column; position: relative; overflow: hidden; }
  .red { background: var(--red); color: #fff; } .soft { background: var(--soft); } .white { background: #fff; }
  .brand { display: flex; align-items: center; gap: 1.8mm; font: 700 5mm 'Syne'; }
  .logo { width: 6mm; height: 6mm; border-radius: 1.5mm; font-size: 4mm; }
  .red .logo { background: #fff; color: var(--red); }
  h2 { font-size: 15mm; line-height: 1; margin-top: 18mm; }
  h3 { font-size: 7.5mm; line-height: 1.1; margin-top: 8mm; }
  .soft h3, .white h3 { color: var(--red); }
  .pc p { font-size: 5mm; font-weight: 700; margin-top: 8mm; line-height: 1.3; }
  .pc p.c { font-size: 3.4mm; text-align: center; color: var(--ink2); margin-top: 3mm; }
  .big { width: 58mm; height: 58mm; margin: 10mm auto 0; display: block; }
  .soft h3 { text-align: center; }
  .bigqr { width: 52mm; height: 52mm; margin: 9mm auto 0; }
  ol { list-style: none; margin-top: 7mm; display: flex; flex-direction: column-reverse; gap: 1.8mm; }
  ol li { display: flex; justify-content: space-between; background: rgba(255,255,255,.16); border-radius: 2mm; padding: 2.2mm 3mm; font-size: 3.6mm; } ol b { font-family: 'Syne'; }
  .u { margin-top: auto; font: 700 3.2mm 'Syne'; } .soft .u, .white .u { color: var(--red); text-align: center; }
  .back { background: #fff; flex-direction: row; flex-wrap: wrap; padding: 10mm 7mm 8mm; }
  .msg { width: 48mm; border-right: .3mm solid var(--line); padding-right: 4mm; display: flex; flex-direction: column; justify-content: flex-end; gap: 9mm; height: 110mm; }
  .msg i, .addr i { display: block; border-bottom: .25mm solid #B8B2AA; }
  .addr { flex: 1; padding-left: 4mm; display: flex; flex-direction: column; justify-content: flex-end; gap: 10mm; height: 110mm; }
  .stamp { width: 20mm; height: 24mm; border: .3mm dashed #B8B2AA; margin-left: auto; margin-bottom: auto; display: grid; place-items: center; text-align: center; font-size: 2.6mm; color: var(--ink3); }
  .foot { width: 100%; display: flex; align-items: center; gap: 1.5mm; font: 700 3mm 'Syne'; color: var(--ink3); margin-top: auto; }
  .foot .logo { width: 4.5mm; height: 4.5mm; font-size: 3mm; border-radius: 1.1mm; }
  </style></head><body>
  <div class="page">${grid(cards)}</div>
  <div class="page">${grid([back, back, back, back])}</div></body></html>`;
  await render(html, 'postkarten.pdf', 210, 297);
}

/* =====================================================================
   3. Briefumschlag zum Falten (fertig ca. 150 × 100 mm, passt für A4 zweimal gefaltet bzw. A6)
   ===================================================================== */
{
  // Mitte = Vorderseite (bedruckt). Laschen werden nach hinten gefaltet.
  const X = 30, Y = 60, W = 150, H = 100;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css(210, 297)}
  .flap { position: absolute; background: var(--soft); border: .25mm solid #B8B2AA; display: grid; place-items: center; font-size: 2.8mm; color: var(--ink3); }
  .front { position: absolute; left: ${X}mm; top: ${Y}mm; width: ${W}mm; height: ${H}mm; background: #fff; outline: .25mm dashed #999; padding: 6mm 7mm; }
  .front .from { display: flex; align-items: center; gap: 2mm; font: 700 4.4mm 'Syne'; }
  .front .logo { width: 6mm; height: 6mm; border-radius: 1.5mm; font-size: 4mm; }
  .front small { display: block; font: 400 2.6mm system-ui; color: var(--ink3); margin-top: .8mm; }
  .stamp { position: absolute; right: 7mm; top: 6mm; width: 20mm; height: 24mm; border: .3mm dashed #B8B2AA; display: grid; place-items: center; text-align: center; font-size: 2.5mm; color: var(--ink3); }
  .to { position: absolute; left: 62mm; right: 9mm; bottom: 12mm; display: flex; flex-direction: column; gap: 8mm; }
  .to i { display: block; border-bottom: .25mm solid #B8B2AA; } .to b { font-size: 3mm; color: var(--ink3); margin-bottom: -5mm; }
  .stripe { position: absolute; left: 0; right: 0; bottom: 0; height: 3.5mm; background: var(--red); }
  .top { left: ${X}mm; top: ${Y - 48}mm; width: ${W}mm; height: 48mm; border-radius: 20mm 20mm 0 0; background: var(--red); color: #fff; }
  .top span { font: 700 4.4mm 'Syne'; transform: rotate(180deg); } /* steht nach dem Falten richtig herum */
  .bot { left: ${X}mm; top: ${Y + H}mm; width: ${W}mm; height: 78mm; border-radius: 0 0 6mm 6mm; }
  .lft { left: ${X - 26}mm; top: ${Y}mm; width: 26mm; height: ${H}mm; border-radius: 6mm 0 0 6mm; }
  .rgt { left: ${X + W}mm; top: ${Y}mm; width: 26mm; height: ${H}mm; border-radius: 0 6mm 6mm 0; }
  .steps { position: absolute; left: ${X}mm; top: ${Y + H + 84}mm; width: ${W}mm; font-size: 3mm; color: var(--ink2); line-height: 1.5; }
  .steps b { font-family: 'Syne'; color: var(--red); }
  </style></head><body><div class="page">
    <div class="flap top"><span>Mit Siegel zukleben</span></div>
    <div class="flap lft">Kleber</div><div class="flap rgt">Kleber</div>
    <div class="flap bot">Kleber an den Seiten</div>
    <div class="front"><div class="from"><span class="logo">L</span>LernWerk</div><small>Halbjahresarbeit · Goetheschule – Freie Waldorfschule Pforzheim</small>
      <div class="stamp">Brief-<br>marke</div>
      <div class="to"><b>An</b><i></i><i></i><i></i></div><div class="stripe"></div></div>
    <div class="steps"><b>So geht’s:</b> 1. An der Außenlinie ausschneiden. 2. Seitenlaschen nach hinten falten und mit Kleber bestreichen.
      3. Untere Lasche nach hinten falten und andrücken. 4. Inhalt hineinlegen, obere Lasche umklappen und mit einem LernWerk-Siegel zukleben.</div>
  </div></body></html>`;
  await render(html, 'umschlag.pdf', 210, 297);
}

/* =====================================================================
   4. Tasse – Rundum-Motiv 200 × 85 mm (übliche Größe für Fototassen)
   ===================================================================== */
{
  const steps = INTERVALS.map((d, i) => `<div class="st" style="height:${10 + i * 7}mm"><b>${i}</b><span>${days(d)}</span></div>`).join('');
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css(200, 85)}
  .page { background: #fff; display: grid; grid-template-columns: 1fr 1fr; }
  .a { background: var(--red); color: #fff; padding: 8mm 9mm; display: flex; gap: 4mm; align-items: center; }
  .a svg { width: 36mm; height: 36mm; flex: none; } .a svg rect { stroke: #fff; }
  .a h2 { font-size: 8mm; line-height: 1.05; } .a small { display: block; font: 700 3mm 'Syne'; margin-top: 3mm; opacity: .9; }
  .b { padding: 7mm 9mm; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 2mm; font: 700 6mm 'Syne'; } .logo { width: 7mm; height: 7mm; border-radius: 1.8mm; font-size: 4.6mm; }
  .stairs { display: flex; align-items: flex-end; gap: 1.5mm; margin-top: auto; }
  .st { flex: 1; background: var(--red); color: #fff; border-radius: 1.5mm 1.5mm 0 0; display: flex; flex-direction: column; justify-content: space-between; align-items: center; padding: 1mm 0; }
  .st b { font: 700 3.8mm 'Syne'; } .st span { font-size: 2.2mm; white-space: nowrap; }
  .b p { font-size: 2.8mm; color: var(--ink3); margin-top: 2mm; }
  </style></head><body><div class="page">
    <div class="a">${lernie()}<div><h2 class="d">Erst lernen,<br>dann Kakao.</h2><small>${SHOW_URL}</small></div></div>
    <div class="b"><div class="brand"><span class="logo">L</span>LernWerk</div><div class="stairs">${steps}</div><p>Fach 0 bis 5 – so oft wiederholt LernWerk deine Karten.</p></div>
  </div></body></html>`;
  await render(html, 'tasse.pdf', 200, 85);
}

/* =====================================================================
   5. Stoffbeutel – Druckfläche 280 × 300 mm, einfarbig (Rot auf Natur / Weiß auf Schwarz)
   ===================================================================== */
{
  const motif = c => `<div class="page" style="--c:${c}"><div class="m">
    <div class="big"><span class="sq">L</span></div>
    <div class="name d">LernWerk</div>
    <div class="claim d">Besser lernen.<br>Ohne Konto, ohne Werbung.</div>
    <div class="tags">kostenlos · offline · ${fakten().sprachen.length} Sprachen</div>
    <div class="url d">${SHOW_URL}</div></div></div>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css(280, 300)}
  .page { display: grid; place-items: center; background: transparent; }
  .page:nth-child(2) { background: #1C1B1A; } /* nur zur Vorschau: weiße Variante auf dunklem Grund */
  .m { text-align: center; color: var(--c); }
  .big { display: grid; place-items: center; }
  .sq { width: 92mm; height: 92mm; border: 9mm solid var(--c); border-radius: 22mm; display: grid; place-items: center; font: 700 64mm/1 'Syne'; }
  .name { font-size: 30mm; margin-top: 8mm; letter-spacing: -.5mm; }
  .claim { font-size: 9.5mm; line-height: 1.2; margin-top: 6mm; }
  .tags { font-size: 6mm; font-weight: 700; margin-top: 6mm; letter-spacing: .6mm; }
  .url { font-size: 6.5mm; margin-top: 9mm; border-top: 1.2mm solid var(--c); display: inline-block; padding-top: 3mm; }
  </style></head><body>${motif('#E2001A')}${motif('#FFFFFF')}</body></html>`;
  await render(html, 'shopper.pdf', 280, 300);
}

/* =====================================================================
   6. Mauspad 240 × 200 mm + 3 mm Beschnitt rundum (246 × 206 mm)
   ===================================================================== */
{
  const ladder = INTERVALS.map((d, i) => `<li><b>Fach ${i}</b><span>${days(d)}</span></li>`).join('');
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css(246, 206)}
  .page { background: var(--soft); }
  .safe { position: absolute; inset: 11mm; display: grid; grid-template-columns: 1fr 66mm; gap: 8mm; }
  .l { display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 3mm; font: 700 11mm 'Syne'; } .logo { width: 12mm; height: 12mm; border-radius: 3mm; font-size: 8mm; }
  .l h2 { font-size: 7mm; color: var(--red); margin-top: 6mm; line-height: 1.15; }
  .tips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
  .tip { background: #fff; border-radius: 4mm; padding: 4mm; font-size: 3.2mm; line-height: 1.4; color: var(--ink2); }
  .tip b { display: block; font: 700 4mm 'Syne'; color: var(--ink); margin-bottom: 1mm; }
  .pet { width: 78mm; height: 78mm; display: block; margin: auto; }
  .r { background: var(--red); color: #fff; border-radius: 6mm; padding: 6mm 5mm; display: flex; flex-direction: column; }
  .r h3 { font-size: 5mm; } .r p { font-size: 2.8mm; opacity: .95; margin-top: 1.5mm; }
  .r ol { list-style: none; display: flex; flex-direction: column-reverse; gap: 2mm; margin-top: 4mm; }
  .r li { display: flex; justify-content: space-between; background: rgba(255,255,255,.16); border-radius: 2mm; padding: 2.2mm 3mm; font-size: 3.4mm; } .r li b { font-family: 'Syne'; }
  .q { margin-top: auto; display: flex; align-items: center; gap: 3mm; } .q .qr { width: 20mm; height: 20mm; border-radius: 1.5mm; padding: 1mm; } .q b { font: 700 3mm 'Syne'; }
  </style></head><body><div class="page"><div class="safe">
    <div class="l"><div class="brand"><span class="logo">L</span>LernWerk</div>
      <h2 class="d">Kleine Schritte,<br>jeden Tag.</h2>
      ${lernie('pet')}
      <div class="tips"><div class="tip"><b>Pomodoro</b>25 Minuten lernen, 5 Minuten Pause.</div>
        <div class="tip"><b>Feynman</b>Erkläre es so einfach, dass es ein Kind versteht.</div>
        <div class="tip"><b>Cornell</b>Stichwörter · Notizen · Zusammenfassung.</div></div></div>
    <div class="r"><h3 class="d">Wiederholen nach Plan</h3><p>Gewusst → ein Fach weiter.<br>Nicht gewusst → zurück in Fach 0.</p><ol>${ladder}</ol>
      <div class="q"><div class="qr">${QR}</div><b>${SHOW_URL}</b></div></div>
  </div></div></body></html>`;
  await render(html, 'mauspad.pdf', 246, 206);
}

await browser.close();
