// Baut Zubehör zum Ausdrucken (alles lokal, ohne Online-Dienste):
//   material/karteikasten.pdf  – Trennkarten „Fach 0–5“ für einen Karteikasten DIN A7, Etikett und Anleitung (A4)
//   material/visitenkarten.pdf – 10 Visitenkarten 85 × 55 mm mit QR-Code (A4, Schnittmarken)
//   material/aufkleber.pdf     – Aufkleber: rund mit QR-Code, Fokus, USB-Stick, Heft (A4, ganzseitiges Etikettenpapier)
// Aufruf: node material/make_zubehoer.mjs
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'material');
const APP_URL = 'https://lernwerk-fwspf.de/';
const SHOW_URL = 'lernwerk-fwspf.de';
const { INTERVALS } = require('../logic.js'); // dieselben Abstände wie in der App

const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');
const QR = qrSvg(qrMatrix(APP_URL, 'M'), 2);

// Gestaltung wie Plakat und Fragebogen
const BASE_CSS = `
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --red: #E2001A; --ink: #1C1B1A; --ink2: #45413C; --ink3: #6B6660; --line: #E2DDD6; --soft: #F5F3F0; }
@page { size: A4; margin: 0; }
html, body { width: 210mm; }
body { font-family: system-ui, 'Segoe UI', Roboto, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.d { font-family: 'Syne', system-ui, sans-serif; font-weight: 700; }
.logo { display: inline-grid; place-items: center; background: var(--red); color: #fff; font-family: 'Syne'; font-weight: 700; flex: none; }
.qr { background: #fff; flex: none; } .qr svg { width: 100%; height: 100%; display: block; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; }
.hint { position: absolute; left: 0; right: 0; bottom: 6mm; text-align: center; font-size: 7.5pt; color: var(--ink3); }
`;

const browser = await chromium.launch();
async function pdf(html, file) {
  const page = await browser.newPage();
  await page.route(/^(?!file:|data:|about:)/, r => r.abort()); // nichts aus dem Netz
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(OUT, file), printBackground: true, preferCSSPageSize: true });
  // Vorschau der ersten Seite
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.screenshot({ path: path.join(OUT, 'build', file.replace('.pdf', '.png')), clip: { x: 0, y: 0, width: 794, height: 1123 } });
  await page.close();
  console.log('fertig:', 'material/' + file);
}
const days = n => n === 0 ? 'heute' : n === 1 ? 'nach 1 Tag' : `nach ${n} Tagen`;

/* =====================================================================
   1. Karteikasten DIN A7 (Karten 105 × 74 mm, quer)
   ===================================================================== */
{
  // Trennkarte: 105 mm breit, 84 mm hoch (10 mm Reiter ragt über die Karten)
  const tabs = INTERVALS.map((d, i) => {
    const left = 4 + (i % 3) * 33; // Reiter versetzt, damit man alle sieht
    return `<div class="sep"><div class="tab" style="left:${left}mm">Fach ${i}</div>
      <div class="body"><div class="big d">${i}</div>
      <div><b>Fach ${i}</b><span>Wiederholen: ${days(d)}</span>
      <small>${i === 0 ? 'Neue Karten und Karten, die du nicht wusstest.' : i === INTERVALS.length - 1 ? 'Sicher gelernt. Ab und zu wiederholen.' : 'Richtig → ein Fach weiter. Falsch → zurück in Fach 0.'}</small></div></div></div>`;
  }).join('');
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .grid { position: absolute; left: 0; top: 10mm; width: 210mm; display: grid; grid-template-columns: 105mm 105mm; }
  .sep { position: relative; width: 105mm; height: 84mm; outline: .2mm dashed #B8B2AA; }
  .tab { position: absolute; top: 0; width: 30mm; height: 10mm; background: var(--red); color: #fff; border-radius: 2.5mm 2.5mm 0 0;
         font: 700 4.2mm/10mm 'Syne'; text-align: center; }
  .body { position: absolute; left: 0; right: 0; top: 10mm; bottom: 0; border-top: .6mm solid var(--red); background: var(--soft);
          display: flex; align-items: center; gap: 5mm; padding: 0 7mm; }
  .big { font-size: 26mm; color: var(--red); line-height: 1; }
  .body b { display: block; font: 700 6mm 'Syne'; }
  .body span { display: block; font-size: 4mm; font-weight: 600; margin-top: 1mm; }
  .body small { display: block; font-size: 3.3mm; color: var(--ink2); margin-top: 2mm; line-height: 1.35; }
  /* Seite 2 */
  h1 { font: 700 9mm 'Syne'; } h1 span { color: var(--red); }
  .label { position: absolute; left: 15mm; top: 15mm; width: 90mm; height: 40mm; border: .3mm dashed #B8B2AA; display: flex; align-items: center; gap: 4mm; padding: 4mm; }
  .label .logo { width: 14mm; height: 14mm; border-radius: 3.5mm; font-size: 9mm; }
  .label .t b { display: block; font: 700 6.5mm 'Syne'; } .label .t span { font-size: 3.4mm; color: var(--ink2); }
  .label .qr { width: 26mm; height: 26mm; margin-left: auto; }
  .info { position: absolute; left: 15mm; top: 65mm; width: 180mm; border: .3mm dashed #B8B2AA; padding: 8mm 9mm; }
  .info h1 { margin-bottom: 4mm; }
  .info ol { padding-left: 6mm; font-size: 4.2mm; line-height: 1.55; } .info li { margin-bottom: 2mm; } .info li::marker { color: var(--red); font-weight: 700; }
  .info table { border-collapse: collapse; margin-top: 4mm; font-size: 3.8mm; }
  .info td, .info th { border: .3mm solid var(--line); padding: 1.6mm 3.5mm; text-align: center; } .info th { background: var(--soft); }
  .info p { font-size: 3.8mm; color: var(--ink2); margin-top: 5mm; line-height: 1.45; }
  </style></head><body>
  <div class="page"><div class="grid">${tabs}</div>
    <div class="hint">Auf festes Papier (160–200 g/m²) drucken, an der gestrichelten Linie ausschneiden. Passt in einen Karteikasten DIN A7.</div></div>
  <div class="page">
    <div class="label"><span class="logo">L</span><div class="t"><b>LernWerk</b><span>Mein Lernkasten<br>nach dem Leitner-System</span></div><div class="qr">${QR}</div></div>
    <div class="info"><h1>So funktioniert dein <span>Lernkasten</span></h1>
      <ol>
        <li>Schreibe vorne eine Frage auf die Karte und hinten die Antwort. Neue Karten kommen in <b>Fach 0</b>.</li>
        <li>Nimm eine Karte, lies die Frage und antworte laut oder im Kopf. Dann drehe die Karte um.</li>
        <li><b>Richtig?</b> Die Karte rückt ein Fach weiter. <b>Falsch?</b> Sie geht zurück in Fach 0.</li>
        <li>Jedes Fach wiederholst du erst nach einer bestimmten Zeit. So lernst du, was du noch nicht kannst, öfter.</li>
      </ol>
      <table><tr><th>Fach</th>${INTERVALS.map((d, i) => `<td><b>${i}</b></td>`).join('')}</tr>
        <tr><th>Wiederholen</th>${INTERVALS.map(d => `<td>${days(d)}</td>`).join('')}</tr></table>
      <p>Genau so arbeitet auch LernWerk mit den Karteikarten, nur digital: Die App merkt sich, wann welche Karte dran ist. Kostenlos, ohne Konto: ${SHOW_URL}</p>
    </div>
    <div class="hint">Etikett vorne auf den Kasten kleben. Die Anleitung passt an die Pinnwand oder neben den Kasten bei der Präsentation.</div></div>
  </body></html>`;
  await pdf(html, 'karteikasten.pdf');
}

/* =====================================================================
   2. Visitenkarten 85 × 55 mm, 2 × 5 auf A4, mit Schnittmarken
   ===================================================================== */
{
  const card = `<div class="vk"><div class="l"><div class="brand"><span class="logo">L</span>LernWerk</div>
    <p>Die kostenlose Lern-App:<br>Karteikarten, Notizen, Planer, Fokus-Timer.</p>
    <ul><li>ohne Konto</li><li>ohne Werbung</li><li>funktioniert offline</li></ul>
    <div class="url">${SHOW_URL}</div></div><div class="qr">${QR}</div></div>`;
  const W = 85, H = 55, X = (210 - 2 * W) / 2, Y = (297 - 5 * H) / 2;
  // Schnittmarken außen an jeder Schnittlinie
  const marks = [];
  for (const x of [X, X + W, X + 2 * W]) { marks.push(`<i style="left:${x}mm;top:${Y - 7}mm;width:.2mm;height:5mm"></i>`, `<i style="left:${x}mm;top:${Y + 5 * H + 2}mm;width:.2mm;height:5mm"></i>`); }
  for (let r = 0; r <= 5; r++) { const y = Y + r * H; marks.push(`<i style="left:${X - 7}mm;top:${y}mm;width:5mm;height:.2mm"></i>`, `<i style="left:${X + 2 * W + 2}mm;top:${y}mm;width:5mm;height:.2mm"></i>`); }
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .grid { position: absolute; left: ${X}mm; top: ${Y}mm; display: grid; grid-template-columns: ${W}mm ${W}mm; }
  .vk { width: ${W}mm; height: ${H}mm; display: flex; align-items: center; gap: 3mm; padding: 4.5mm 4.5mm 4.5mm 5.5mm; border-left: 2.2mm solid var(--red); }
  .l { flex: 1; min-width: 0; }
  .brand { display: flex; align-items: center; gap: 2mm; font: 700 5.6mm 'Syne'; }
  .brand .logo { width: 7mm; height: 7mm; border-radius: 1.8mm; font-size: 4.6mm; }
  .vk p { font-size: 2.75mm; line-height: 1.35; color: var(--ink2); margin-top: 2mm; }
  .vk ul { list-style: none; font-size: 2.6mm; margin-top: 1.5mm; line-height: 1.45; } .vk li::before { content: '✓ '; color: var(--red); font-weight: 700; }
  .url { font: 700 3.1mm 'Syne'; color: var(--red); margin-top: 2mm; }
  .vk .qr { width: 27mm; height: 27mm; }
  i { position: absolute; background: #6B6660; display: block; }
  </style></head><body><div class="page"><div class="grid">${card.repeat(10)}</div>${marks.join('')}
  </div></body></html>`; // Druckhinweis steht in material/README.md (unten ist kein Platz neben den Schnittmarken)
  await pdf(html, 'visitenkarten.pdf');
}

/* =====================================================================
   3. Aufkleber (ganzseitiges A4-Etikettenpapier, mit der Schere ausschneiden)
   ===================================================================== */
{
  const round = `<div class="rd"><div class="brand"><span class="logo">L</span>LernWerk</div><div class="qr">${QR}</div><div class="u">${SHOW_URL}</div></div>`;
  const focus = `<div class="rect focus"><b class="d">25:00</b><span>Fokus-Zeit<br><small>Handy weg, los geht's!</small></span></div>`;
  const usb = `<div class="rect usb"><span class="logo">L</span><span><b class="d">LernWerk</b><small>Video & Material</small></span></div>`;
  const heft = `<div class="rect heft"><span class="logo">L</span><span><b class="d">Lernheft</b><small>Fach: ____________</small></span><div class="qr">${QR}</div></div>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .wrap { position: absolute; left: 12mm; top: 12mm; right: 12mm; }
  h2 { font: 700 4mm 'Syne'; color: var(--ink3); margin: 0 0 2.5mm; }
  .row { display: flex; flex-wrap: wrap; gap: 4mm; margin-bottom: 6mm; }
  .rd { width: 44mm; height: 44mm; border-radius: 50%; border: .3mm dashed #B8B2AA; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .rd .brand { display: flex; align-items: center; gap: 1.2mm; font: 700 3.4mm 'Syne'; }
  .rd .logo { width: 4.4mm; height: 4.4mm; border-radius: 1.1mm; font-size: 2.9mm; }
  .rd .qr { width: 22mm; height: 22mm; margin: 1.2mm 0 .8mm; }
  .rd .u { font: 700 2.3mm 'Syne'; color: var(--red); }
  .rect { border: .3mm dashed #B8B2AA; border-radius: 2.5mm; display: flex; align-items: center; gap: 2.5mm; padding: 0 3mm; }
  .rect .logo { width: 7mm; height: 7mm; border-radius: 1.8mm; font-size: 4.6mm; }
  .rect b { display: block; font-size: 4.2mm; } .rect small { display: block; font-size: 2.6mm; color: var(--ink2); font-weight: 400; }
  .focus { width: 58mm; height: 22mm; background: var(--red); color: #fff; border-style: solid; border-color: var(--red); }
  .focus b { font-size: 8.5mm; } .focus span { font-size: 3.4mm; font-weight: 700; line-height: 1.25; } .focus small { color: #fff; opacity: .9; }
  .usb { width: 40mm; height: 14mm; } .usb b { font-size: 3.6mm; }
  .heft { width: 88mm; height: 26mm; } .heft span:not(.logo) { flex: 1; } .heft b { font-size: 5mm; } .heft small { font-size: 3.2mm; margin-top: 1.5mm; }
  .heft .qr { width: 19mm; height: 19mm; }
  </style></head><body><div class="page"><div class="wrap">
    <h2>Rund mit QR-Code (für Laptop, Mappe, Karteikasten)</h2><div class="row">${round.repeat(6)}</div>
    <h2>Fokus-Zeit (für Sanduhr oder Timer)</h2><div class="row">${focus.repeat(3)}</div>
    <h2>Heft-Etikett</h2><div class="row">${heft.repeat(4)}</div>
    <h2>USB-Stick</h2><div class="row">${usb.repeat(4)}</div>
  </div>
  <div class="hint">Auf ganzseitiges A4-Etikettenpapier drucken (Größe 100 %), an der gestrichelten Linie ausschneiden.</div></div></body></html>`;
  await pdf(html, 'aufkleber.pdf');
}

await browser.close();
