// Baut Zubehör zum Ausdrucken (alles lokal, ohne Online-Dienste):
//   material/karteikasten.pdf  – Trennkarten „Fach 0–5“ für einen Karteikasten DIN A7, Etikett und Anleitung (A4)
//   material/visitenkarten.pdf – 10 Visitenkarten 85 × 55 mm mit QR-Code (A4, Schnittmarken)
//   material/aufkleber.pdf     – Aufkleber: rund mit QR-Code und Heft-Etiketten (A4, ganzseitiges Etikettenpapier)
// Aufruf: node material/make_zubehoer.mjs
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
import { fakten } from './fakten.mjs';
const U = fakten().ui; // Knopf-Namen genau wie in der App (aus app.html gelesen)
const ue = s => String(s).replace(/&/g, '&amp;');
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
  .heft { width: 88mm; height: 26mm; } .heft span:not(.logo) { flex: 1; } .heft b { font-size: 5mm; } .heft small { font-size: 3.2mm; margin-top: 1.5mm; }
  .heft .qr { width: 19mm; height: 19mm; }
  </style></head><body><div class="page"><div class="wrap">
    <h2>Rund mit QR-Code (für Laptop, Mappe, Karteikasten)</h2><div class="row">${round.repeat(9)}</div>
    <h2>Heft-Etikett</h2><div class="row">${heft.repeat(6)}</div>
  </div>
  <div class="hint">Auf ganzseitiges A4-Etikettenpapier drucken (Größe 100 %), an der gestrichelten Linie ausschneiden.</div></div></body></html>`;
  await pdf(html, 'aufkleber.pdf');
}

/* =====================================================================
   4. Tischaufsteller zum Falten (A4 hoch, in der Mitte falten → Dach mit zwei gleichen Seiten)
   ===================================================================== */
{
  const side = `<div class="side"><div class="brand"><span class="logo">L</span>LernWerk</div>
    <h1>Probier mich aus!</h1><div class="qr">${QR}</div>
    <p>Handy-Kamera auf den Code richten</p><div class="url">${SHOW_URL}</div>
    <div class="tags"><span>kostenlos</span><span>ohne Konto</span><span>offline</span></div></div>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .half { position: absolute; left: 0; width: 210mm; height: 148.5mm; display: grid; place-items: center; }
  .top { top: 0; transform: rotate(180deg); } .bottom { top: 148.5mm; }
  .fold { position: absolute; left: 0; right: 0; top: 148.5mm; border-top: .3mm dashed #B8B2AA; }
  .fold span { position: absolute; right: 6mm; top: -4mm; font-size: 2.6mm; color: var(--ink3); background: #fff; padding: 0 1.5mm; }
  .side { text-align: center; }
  .brand { display: inline-flex; align-items: center; gap: 2.5mm; font: 700 8mm 'Syne'; }
  .brand .logo { width: 10mm; height: 10mm; border-radius: 2.6mm; font-size: 6.6mm; }
  h1 { font: 700 13mm/1.05 'Syne'; color: var(--red); margin: 4mm 0 5mm; }
  .side .qr { width: 52mm; height: 52mm; margin: 0 auto; }
  .side p { font-size: 4.2mm; color: var(--ink2); margin-top: 3mm; }
  .url { font: 700 5mm 'Syne'; margin-top: 1.5mm; }
  .tags { display: flex; gap: 2.5mm; justify-content: center; margin-top: 4mm; }
  .tags span { border: .4mm solid var(--red); color: var(--red); border-radius: 6mm; padding: 1mm 3.5mm; font-size: 3.6mm; font-weight: 700; }
  </style></head><body><div class="page">
    <div class="half top">${side}</div><div class="half bottom">${side}</div>
    <div class="fold"><span>hier falten</span></div></div></body></html>`;
  await pdf(html, 'aufsteller.pdf');
}

/* =====================================================================
   5. „In 3 Schritten starten“ (A4)
   ===================================================================== */
{
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .page { padding: 16mm 18mm; }
  header { display: flex; align-items: center; gap: 4mm; }
  header .logo { width: 13mm; height: 13mm; border-radius: 3.4mm; font-size: 8.5mm; }
  h1 { font: 700 10mm/1.1 'Syne'; } h1 span { color: var(--red); }
  .lead { font-size: 4.2mm; color: var(--ink2); margin-top: 3mm; }
  .step { display: flex; gap: 6mm; margin-top: 9mm; }
  .num { width: 14mm; height: 14mm; border-radius: 50%; background: var(--red); color: #fff; display: grid; place-items: center; font: 700 7mm 'Syne'; flex: none; }
  .step h2 { font: 700 6mm 'Syne'; margin-bottom: 2mm; }
  .step p, .step li { font-size: 4mm; line-height: 1.5; }
  .step ul { list-style: none; margin-top: 1.5mm; } .step li { margin-bottom: 1.5mm; display: grid; grid-template-columns: 30mm 1fr; }
  .s1 { display: flex; gap: 8mm; align-items: center; } .s1 .qr { width: 34mm; height: 34mm; }
  .box { margin-top: 10mm; background: var(--soft); border-left: 1.4mm solid var(--red); padding: 4mm 6mm; font-size: 3.8mm; line-height: 1.5; color: var(--ink2); }
  .box b { color: var(--ink); }
  </style></head><body><div class="page">
    <header><span class="logo">L</span><h1>LernWerk: In 3 Schritten <span>starten</span></h1></header>
    <p class="lead">Kostenlos, ohne Konto, ohne Werbung. Deine Daten bleiben auf deinem Gerät.</p>
    <div class="step"><div class="num">1</div><div class="s1"><div><h2>App öffnen</h2>
      <p>Richte die Handy-Kamera auf den QR-Code oder gib im Browser diese Adresse ein:<br><b>${SHOW_URL}</b></p></div><div class="qr">${QR}</div></div></div>
    <div class="step"><div class="num">2</div><div><h2>Auf den Startbildschirm holen</h2>
      <p>Dann startet LernWerk wie eine normale App und funktioniert auch ohne Internet.</p>
      <ul><li><b>iPhone / iPad:</b><span>in Safari unten auf „Teilen“ (Quadrat mit Pfeil) → „Zum Home-Bildschirm“</span></li>
      <li><b>Android:</b><span>in Chrome oben rechts auf ⋮ → „App installieren“ oder „Zum Startbildschirm hinzufügen“</span></li>
      <li><b>Computer:</b><span>in Chrome oder Edge rechts in der Adresszeile auf das Symbol „Installieren“</span></li></ul></div></div>
    <div class="step"><div class="num">3</div><div><h2>Erste Karte anlegen</h2>
      <p>Tippe auf <b>${ue(U.karten)}</b>, schreibe eine Frage und die Antwort, wähle einen Stapel und tippe auf <b>${ue(U.hinzufuegen)}</b>.
      Danach auf <b>${ue(U.lernen)}</b> – LernWerk merkt sich, wann die Karte wieder dran ist.</p></div></div>
    <div class="box"><b>Tipp:</b> Weil es kein Konto gibt, liegen deine Daten nur auf diesem Gerät. Speichere ab und zu eine Sicherung
      unter <b>${ue(U.einstellungen)} → ${ue(U.backup)}</b>. Auf ein anderes Gerät kommen deine Daten mit <b>${ue(U.geraet)}</b> (QR-Code).</div>
  </div></body></html>`;
  await pdf(html, 'startanleitung.pdf');
}

/* =====================================================================
   6. Schablone (Stoffmalfarbe) und Bügelbild-Vorlage
   ===================================================================== */
{
  // Logo als Schablone: Schwarz = ausschneiden. Das „L“ hängt an zwei Stegen, damit es nicht herausfällt.
  const stencil = `<svg viewBox="0 0 100 100"><rect x="0" y="0" width="100" height="100" rx="22" fill="#1C1B1A"/>
    <path d="M34 22 H49 V62 H72 V77 H34 Z" fill="#fff"/>
    <rect x="38.5" y="0" width="6" height="23" fill="#fff"/><rect x="71" y="66.5" width="29" height="6" fill="#fff"/></svg>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .page { padding: 14mm 18mm; }
  h1 { font: 700 8mm 'Syne'; } h1 span { color: var(--red); }
  .note { font-size: 3.7mm; color: var(--ink2); line-height: 1.5; margin-top: 2.5mm; }
  .note ol { padding-left: 5mm; margin-top: 1.5mm; }
  .st { display: flex; align-items: flex-end; gap: 12mm; margin-top: 8mm; }
  .st div { text-align: center; font-size: 3.2mm; color: var(--ink3); }
  .st svg { display: block; margin-bottom: 2mm; }
  .big svg { width: 110mm; height: 110mm; } .small svg { width: 55mm; height: 55mm; }
  .mirror { transform: scaleX(-1); display: flex; align-items: center; gap: 6mm; justify-content: center; margin-top: 18mm; }
  .mirror .logo { width: 34mm; height: 34mm; border-radius: 9mm; font-size: 24mm; }
  .mirror b { font: 700 24mm 'Syne'; }
  </style></head><body>
  <div class="page"><h1>Schablone: <span>Logo</span> für Stoff</h1>
    <div class="note">Für Stofftasche oder T-Shirt mit Stoffmalfarbe.<ol>
      <li>Auf festes Papier drucken (oder auf Overheadfolie, die hält länger).</li>
      <li>Nur die <b>schwarzen Flächen</b> mit einem Cutter ausschneiden. Die weißen Stege bleiben stehen, damit das „L“ nicht herausfällt.</li>
      <li>Schablone auf den Stoff legen, mit Klebeband festmachen, Pappe unter den Stoff legen.</li>
      <li>Farbe mit einem Schwamm tupfen (nicht streichen). Trocknen lassen, dann nach Anleitung der Farbe bügeln.</li></ol></div>
    <div class="st"><div class="big">${stencil}groß (11 cm), z. B. für die Tasche</div><div class="small">${stencil}klein (5,5 cm), z. B. für die Brust</div></div>
  </div>
  <div class="page"><h1>Vorlage für <span>Bügelbild-Papier</span></h1>
    <div class="note">Für Transferpapier für <b>helle</b> Stoffe: Das Bild ist <b>spiegelverkehrt</b>, damit es nach dem Bügeln richtig herum ist.
      Papier für <b>dunkle</b> Stoffe braucht meistens kein Spiegelbild. Lies dafür die Anleitung auf der Packung.
      Drucken mit Größe 100 %, nicht „an Seite anpassen“.</div>
    <div class="mirror"><span class="logo">L</span><b>LernWerk</b></div>
    <div class="mirror" style="margin-top:28mm"><span class="logo" style="width:20mm;height:20mm;border-radius:5mm;font-size:14mm">L</span><b style="font-size:14mm">LernWerk</b></div>
  </div></body></html>`;
  await pdf(html, 'schablone.pdf');
}

/* =====================================================================
   7. Zertifikate für die Testpersonen (A5 quer, 2 pro A4, Nummern 01–10 + 2 leere)
   ===================================================================== */
// A6-Raster für die Dankeskarten: 2 × 2 Felder à 105 × 148,5 mm, füllt A4 genau aus
const a6Grid = cells => `<div class="a6grid">${cells.join('')}</div>`;
const A6_CSS = `
  .a6grid { width: 210mm; height: 297mm; display: grid; grid-template-columns: 105mm 105mm; grid-template-rows: 148.5mm 148.5mm; }
  .a6grid > div { outline: .2mm dashed #B8B2AA; outline-offset: -.1mm; position: relative; overflow: hidden; }`;
{
  const NAME = 'Denys Hlahazin';
  const nums = [...Array(10)].map((_, i) => String(i + 1).padStart(2, '0')).concat(['', '']);
  // Siegel im Stil „Rosette“ (wie die Stanzer-Aufkleber): rote Fläche, feine weiße Wellenlinien, „L“ in der Mitte
  let wellen = '';
  for (let w = 0; w < 6; w++) {
    let d = '';
    for (let j = 0; j <= 240; j++) { const a = j * Math.PI / 120, r = 38 + 3.2 * Math.sin(a * 24 + w * .52); d += (j ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(2) + ',' + (50 + r * Math.sin(a)).toFixed(2); }
    wellen += `<path d="${d}Z" fill="none" stroke="#fff" stroke-width=".35" opacity=".75"/>`;
  }
  const seal = `<svg class="seal" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#E2001A"/>${wellen}
    <circle cx="50" cy="50" r="29" fill="#E2001A" stroke="#fff" stroke-width="1"/><circle cx="50" cy="50" r="26.8" fill="none" stroke="#fff" stroke-width=".4"/>
    <rect x="40" y="29" width="20" height="20" rx="4.5" fill="#fff"/><text x="50" y="45" text-anchor="middle" font-family="Syne" font-weight="700" font-size="16" fill="#E2001A">L</text>
    <text x="50" y="59" text-anchor="middle" font-family="Syne" font-weight="700" font-size="6.4" fill="#fff" letter-spacing=".4">TESTPHASE</text>
    <text x="50" y="66" text-anchor="middle" font-family="Syne" font-weight="700" font-size="4.4" fill="#fff" letter-spacing=".3">2026</text></svg>`;
  const cell = (n, head) => `<div class="cert"><div class="frame"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
    <div class="school">${head}</div>
    <h1>Zertifikat</h1>
    <div class="sub">Offizielle Testperson der Lern-App LernWerk</div>
    <p class="pre">Hiermit wird bestätigt, dass</p>
    <div class="name"></div>
    <p class="txt">als Testperson <b>Nr. ${n || '_____'}</b> an der Testphase der Lern-App <b>LernWerk</b> teilgenommen,
      die Anwendung ausprobiert und mit einer Rückmeldung zu ihrer Verbesserung beigetragen hat.</p>
    <div class="bottom">
      <div class="sig"><div class="line"></div><span>Ort, Datum</span></div>
      ${seal}
      <div class="sig"><div class="line"></div><span>${NAME}, Entwickler von LernWerk</span></div>
    </div></div></div>`;
  // Zwei Fassungen: mit Schulname und ohne
  for (const [head, file] of [['Goetheschule – Freie Waldorfschule Pforzheim · Halbjahresarbeit · Schuljahr 2026/27', 'urkunden.pdf'],
                              ['Halbjahresarbeit · Schuljahr 2026/27', 'urkunden-ohne-schule.pdf']]) {
  const pages = [];
  for (let i = 0; i < nums.length; i += 2) pages.push(`<div class="page">${cell(nums[i], head)}${cell(nums[i + 1], head)}<div class="cut"></div></div>`);
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .cert { width: 210mm; height: 148.5mm; position: relative; }
  .cut { position: absolute; left: 0; right: 0; top: 148.5mm; border-top: .2mm dashed #B8B2AA; }
  .frame { position: absolute; inset: 8mm; border: .9mm solid var(--red); padding: 8mm 14mm 6mm; text-align: center;
           display: flex; flex-direction: column; align-items: center; font-family: 'Liberation Serif', 'Times New Roman', serif; }
  .frame::before { content: ''; position: absolute; inset: 1.6mm; border: .3mm solid var(--red); }
  .c { position: absolute; width: 7mm; height: 7mm; background: var(--red); transform: rotate(45deg); }
  .c::after { content: ''; position: absolute; inset: 1.6mm; background: #fff; }
  .tl { left: -4mm; top: -4mm; } .tr { right: -4mm; top: -4mm; } .bl { left: -4mm; bottom: -4mm; } .br { right: -4mm; bottom: -4mm; }
  .school { font-size: 2.9mm; letter-spacing: .3mm; white-space: nowrap; text-transform: uppercase; color: var(--ink3); }
  h1 { font: 700 13mm/1 'Syne'; letter-spacing: 1.5mm; text-transform: uppercase; color: var(--red); margin-top: 4mm; }
  .sub { font-size: 4.4mm; font-style: italic; color: var(--ink2); margin-top: 2mm; }
  .pre { font-size: 4.2mm; margin-top: 5mm; }
  .name { width: 120mm; border-bottom: .3mm solid var(--ink); height: 10mm; }
  .txt { font-size: 4.2mm; line-height: 1.45; margin-top: 4mm; max-width: 164mm; }
  .bottom { margin-top: auto; width: 100%; display: grid; grid-template-columns: 1fr 26mm 1fr; gap: 10mm; align-items: end; }
  .sig .line { border-bottom: .3mm solid var(--ink); height: 8mm; } .sig span { display: block; font-size: 3mm; color: var(--ink3); margin-top: 1mm; }
  .seal { width: 26mm; height: 26mm; display: block; }
  </style></head><body>${pages.join('')}</body></html>`;
  await pdf(html, file);
  }
}

/* =====================================================================
   8. Dankeskarten (Postkarte A6). Seite 1 = Vorderseite, Seite 2 = Rückseite.
      Beidseitig drucken, „an der langen Kante spiegeln“: Spalten sind deshalb auf Seite 2 vertauscht.
   ===================================================================== */
{
  const front = `<div class="fr"><div class="dots"></div><div class="brand"><span class="logo">L</span>LernWerk</div>
    <h1>Danke!</h1><p>für die Hilfe bei meiner Halbjahresarbeit</p></div>`;
  const back = `<div class="bk"><div class="to">Für</div><div class="w"></div>
    ${'<div class="w"></div>'.repeat(7)}
    <div class="from"><span>Dein / Ihr</span><div class="w"></div></div>
    <div class="mini"><span class="logo">L</span>${SHOW_URL}<div class="qr">${QR}</div></div></div>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}${A6_CSS}
  .fr { position: absolute; inset: 0; background: var(--red); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .fr .dots { position: absolute; inset: 0; background: radial-gradient(rgba(255,255,255,.14) 1.1mm, transparent 1.2mm) 0 0 / 9mm 9mm; }
  .fr .brand { position: relative; display: flex; align-items: center; gap: 2mm; font: 700 5.5mm 'Syne'; }
  .fr .logo { width: 8mm; height: 8mm; border-radius: 2mm; background: #fff; color: var(--red); font-size: 5.4mm; }
  .fr h1 { position: relative; font: 700 19mm/1 'Syne'; margin-top: 8mm; }
  .fr p { position: relative; font-size: 4.2mm; font-weight: 600; margin-top: 5mm; max-width: 70mm; line-height: 1.4; }
  .bk { position: absolute; inset: 0; padding: 10mm 9mm 8mm; display: flex; flex-direction: column; }
  .to { font: 700 4.5mm 'Syne'; color: var(--red); }
  .w { border-bottom: .25mm solid #B8B2AA; height: 9mm; }
  .from { display: flex; align-items: flex-end; gap: 3mm; margin-top: 5mm; font-size: 3.4mm; color: var(--ink2); } .from .w { flex: 1; }
  .mini { margin-top: auto; display: flex; align-items: center; gap: 2mm; font: 700 3mm 'Syne'; color: var(--ink3); }
  .mini .logo { width: 5mm; height: 5mm; border-radius: 1.3mm; font-size: 3.4mm; }
  .mini .qr { width: 13mm; height: 13mm; margin-left: auto; }
  </style></head><body>
  <div class="page">${a6Grid([front, front, front, front].map(x => `<div>${x}</div>`))}</div>
  <div class="page">${a6Grid([back, back, back, back].map(x => `<div>${x}</div>`))}</div>
  </body></html>`;
  await pdf(html, 'dankeskarten.pdf');
}

/* =====================================================================
   9. T-Shirt: Vorschau, Brust-Motiv und Rücken-Motiv
   ===================================================================== */
{
  // Rücken-Motive zur Auswahl. BACK bestimmt, welches in tshirt.pdf kommt.
  const BACK = 'E';
  const fach = INTERVALS.map((d, i) => `<div class="f"><div class="stack">${'<i></i>'.repeat(i + 1)}</div><span>${i}</span></div>`).join('');
  const mini = `<div class="mini"><span class="sq">L</span>LernWerk</div>`;
  const BACKS = {
    // A: großes Logo, Name, Spruch und die sechs Fächer der Lernkartei
    A: ['Logo und Lernkartei', `<div class="bigL">L</div><div class="word">LERNWERK</div><div class="bar"></div>
      <div class="claim">Lernen, das bleibt.</div><div class="faecher">${fach}</div><div class="tags">kostenlos · ohne Konto · offline</div>`],
    // B: zwei Karteikarten – Frage und Antwort
    B: ['Karteikarte', `<div class="kk q"><small>FRAGE</small><b>Wie lerne ich so,<br>dass es bleibt?</b></div>
      <div class="kk a"><small>ANTWORT</small><b>Mit Lern<span>Werk</span>.</b></div>${mini}`],
    // C: großer QR-Code
    C: ['Scan mich', `<div class="scan">Scan mich.</div><div class="bigqr">${QR}</div>
      <div class="tags">Lern-App · kostenlos · ohne Konto</div>${mini}`],
    // D: Fokus-Timer
    D: ['Fokus', `<div class="fk">FOKUS.</div><div class="ring"><b>25:00</b></div>
      <div class="claim">Handy weg. Lernen an.</div>${mini}`],
    // E: Ladebalken „Wissen wird geladen …“
    E: ['Wissen lädt', `<div class="load">Wissen wird<br>geladen …</div><div class="pbar"><i></i></div><div class="pct">87 %</div>${mini}`],
    // F: großer Schriftzug, „LERN“ über „WERK“
    F: ['Schriftzug', `<div class="stackw"><div><span class="blk">L</span>ERN</div><div>WERK</div></div><div class="bar"></div>
      <div class="claim">Lernen, das bleibt.</div>`],
    // G: drei Sätze mit Haken
    G: ['Kein Konto', `<ul class="checks"><li>Kein Konto.</li><li>Keine Werbung.</li><li>Keine Ausreden.</li></ul>${mini}`],
    // H: Fragezeichen wird Ausrufezeichen
    H: ['? → !', `<div class="qa"><span class="q1">?</span><span class="arr">→</span><span class="q2">!</span></div>
      <div class="claim">Frage rein. Wissen raus.</div>${mini}`]
  };
  const back = (scale, k = BACK) => `<div class="back" style="--u:${scale}mm">${BACKS[k][1]}</div>`;
  const front = scale => `<div class="front" style="--u:${scale}mm"><span class="sq">L</span><span class="nm">LernWerk</span></div>`;
  // T-Shirt-Umriss für die Vorschau
  const shirt = (inner, label, cls) => `<div class="shirt"><svg viewBox="0 0 200 220"><path d="M62 8 Q100 30 138 8 L192 34 L176 78 L152 68 L152 212 L48 212 L48 68 L24 78 L8 34 Z"
    fill="#fff" stroke="#B8B2AA" stroke-width="1.4" stroke-linejoin="round"/><path d="M62 8 Q100 30 138 8" fill="none" stroke="#B8B2AA" stroke-width="1.4"/></svg>
    <div class="on ${cls}">${inner}</div><div class="lbl">${label}</div></div>`;
  const CSS = `${BASE_CSS}
  .page { padding: 14mm 16mm; }
  h1 { font: 700 8mm 'Syne'; } h1 span { color: var(--red); }
  .note { font-size: 3.6mm; color: var(--ink2); line-height: 1.5; margin-top: 2mm; }
  .note ol { padding-left: 5mm; margin-top: 1.5mm; } .note li { margin-bottom: .8mm; }
  /* Motive, alle Maße über --u */
  .back { display: flex; flex-direction: column; align-items: center; color: var(--ink); }
  .bigL { width: calc(var(--u) * 46); height: calc(var(--u) * 46); border-radius: calc(var(--u) * 11); background: var(--red); color: #fff;
          display: grid; place-items: center; font: 700 calc(var(--u) * 32) 'Syne'; }
  .word { font: 700 calc(var(--u) * 15) 'Syne'; letter-spacing: calc(var(--u) * 1.6); margin-top: calc(var(--u) * 6); margin-right: calc(var(--u) * -1.6); }
  .bar { width: calc(var(--u) * 24); height: calc(var(--u) * 2); background: var(--red); border-radius: calc(var(--u) * 1); margin-top: calc(var(--u) * 4); }
  .claim { font: 700 calc(var(--u) * 7) 'Syne'; margin-top: calc(var(--u) * 4); }
  .faecher { display: flex; align-items: flex-end; gap: calc(var(--u) * 3.2); margin-top: calc(var(--u) * 9); }
  .f { display: flex; flex-direction: column; align-items: center; }
  .stack { display: flex; flex-direction: column-reverse; gap: calc(var(--u) * .9); }
  .stack i { display: block; width: calc(var(--u) * 11); height: calc(var(--u) * 2.4); border-radius: calc(var(--u) * .6); background: var(--red); opacity: .35; }
  .stack i:last-child { opacity: 1; }
  .f span { font: 700 calc(var(--u) * 4.6) 'Syne'; margin-top: calc(var(--u) * 1.6); }
  .tags { font: 700 calc(var(--u) * 4.2) 'Syne'; color: var(--red); margin-top: calc(var(--u) * 6); letter-spacing: calc(var(--u) * .3); }
  .front { display: inline-flex; align-items: center; gap: calc(var(--u) * 3); }
  .front .sq { width: calc(var(--u) * 16); height: calc(var(--u) * 16); border-radius: calc(var(--u) * 4); background: var(--red); color: #fff; display: grid; place-items: center; font: 700 calc(var(--u) * 11) 'Syne'; }
  .front .nm { font: 700 calc(var(--u) * 11) 'Syne'; }
  /* Vorschau */
  .shirts { display: flex; gap: 8mm; justify-content: center; margin-top: 8mm; }
  .shirt { position: relative; width: 84mm; } .shirt > svg { width: 84mm; display: block; }
  .shirt .on { position: absolute; left: 0; right: 0; display: flex; justify-content: center; }
  .shirt .on.f1 { top: 24mm; justify-content: flex-end; padding-right: 25mm; } .shirt .on.b1 { top: 22mm; }
  .shirt .lbl { text-align: center; font: 700 4mm 'Syne'; color: var(--ink3); margin-top: 2mm; }
  .print { display: flex; justify-content: center; align-items: center; height: 225mm; }
  .mirror .print > *:not(.cutline) { transform: scaleX(-1); }
  .print.both { flex-direction: column; justify-content: space-evenly; }
  .cutline { width: 178mm; border-top: .3mm dashed #B8B2AA; text-align: center; } .cutline span { position: relative; top: -2.2mm; background: #fff; padding: 0 2mm; font-size: 3mm; color: var(--ink3); }
  .size { text-align: center; font-size: 3.2mm; color: var(--ink3); }
  .mini { display: flex; align-items: center; gap: calc(var(--u) * 2.4); font: 700 calc(var(--u) * 8) 'Syne'; margin-top: calc(var(--u) * 9); }
  .mini .sq { width: calc(var(--u) * 11); height: calc(var(--u) * 11); border-radius: calc(var(--u) * 2.8); background: var(--red); color: #fff; display: grid; place-items: center; font-size: calc(var(--u) * 7.5); }
  .kk { width: calc(var(--u) * 112); padding: calc(var(--u) * 7) calc(var(--u) * 8); border: calc(var(--u) * 1.2) solid var(--red); border-radius: calc(var(--u) * 4); text-align: left; background: #fff;
        background-image: repeating-linear-gradient(transparent 0 calc(var(--u) * 9.4), #F4B6BE calc(var(--u) * 9.4) calc(var(--u) * 9.8)); }
  .kk small { display: block; font: 700 calc(var(--u) * 4) 'Syne'; letter-spacing: calc(var(--u) * 1); color: var(--red); }
  .kk b { display: block; font: 700 calc(var(--u) * 10) 'Syne'; line-height: 1.15; margin-top: calc(var(--u) * 2.5); }
  .kk.q { transform: rotate(-3deg); } .kk.a { transform: rotate(2deg); margin-top: calc(var(--u) * 7); background-color: var(--red); background-image: none; color: #fff; }
  .kk.a small { color: #fff; opacity: .8; } .kk.a span { text-decoration: underline; text-decoration-thickness: calc(var(--u) * 1); text-underline-offset: calc(var(--u) * 2); }
  .scan { font: 700 calc(var(--u) * 19) 'Syne'; color: var(--red); }
  .bigqr { width: calc(var(--u) * 80); height: calc(var(--u) * 80); padding: calc(var(--u) * 3); border: calc(var(--u) * 1.6) solid var(--red); border-radius: calc(var(--u) * 5); margin-top: calc(var(--u) * 6); background: #fff; }
  .bigqr svg { width: 100%; height: 100%; display: block; }
  .fk { font: 700 calc(var(--u) * 22) 'Syne'; letter-spacing: calc(var(--u) * 2); margin-right: calc(var(--u) * -2); }
  .ring { width: calc(var(--u) * 90); height: calc(var(--u) * 90); border-radius: 50%; border: calc(var(--u) * 6) solid var(--red); display: grid; place-items: center; margin-top: calc(var(--u) * 6);
          background: conic-gradient(transparent 0 72%, rgba(226,0,26,.18) 72% 100%); }
  .ring b { font: 700 calc(var(--u) * 21) 'Syne'; }
  .load { font: 700 calc(var(--u) * 15) 'Syne'; line-height: 1.1; text-align: center; }
  .pbar { width: calc(var(--u) * 110); height: calc(var(--u) * 14); border: calc(var(--u) * 1.6) solid var(--ink); border-radius: calc(var(--u) * 7); padding: calc(var(--u) * 2); margin-top: calc(var(--u) * 8); }
  .pbar i { display: block; height: 100%; width: 87%; border-radius: calc(var(--u) * 4); background: repeating-linear-gradient(-45deg, var(--red) 0 calc(var(--u) * 4), #F25A6B calc(var(--u) * 4) calc(var(--u) * 8)); }
  .pct { font: 700 calc(var(--u) * 9) 'Syne'; color: var(--red); margin-top: calc(var(--u) * 3); }
  .stackw { font: 700 calc(var(--u) * 27)/.92 'Syne'; text-align: left; }
  .stackw .blk { display: inline-block; background: var(--red); color: #fff; border-radius: calc(var(--u) * 5); padding: 0 calc(var(--u) * 2.5); margin-right: calc(var(--u) * 1.5); }
  .checks { list-style: none; text-align: left; } .checks li { font: 700 calc(var(--u) * 11)/1.5 'Syne'; display: flex; align-items: center; gap: calc(var(--u) * 4); }
  .checks li::before { content: '✓'; flex: none; width: calc(var(--u) * 11); height: calc(var(--u) * 11); border-radius: 50%; background: var(--red); color: #fff; display: grid; place-items: center; font-size: calc(var(--u) * 8); }
  .checks li:last-child { color: var(--red); }
  .qa { display: flex; align-items: center; gap: calc(var(--u) * 5); font: 700 calc(var(--u) * 50)/1 'Syne'; }
  .qa .q1 { color: #B8B2AA; } .qa .arr { font-size: calc(var(--u) * 22); } .qa .q2 { color: var(--red); }
  /* Auswahlblatt */
  .vars { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; margin-top: 6mm; justify-items: center; }
  .vars .shirt { width: 80mm; } .vars .shirt > svg { width: 80mm; }`;
  const preview = `<div class="page"><h1>T-Shirt <span>LernWerk</span></h1>
    <div class="note">Vorne klein auf der Brust das Logo, hinten groß „Wissen wird geladen …“ mit Ladebalken.</div>
    <div class="shirts">${shirt(front(.2), 'vorne', 'f1')}${shirt(back(.29), 'hinten', 'b1')}</div>
    <div class="note" style="margin-top:8mm"><b>So geht's mit Bügelbild-Papier (Transferpapier):</b><ol>
      <li>Papier für <b>helle Stoffe</b>: Datei <b>tshirt.pdf</b> nehmen (Motive sind gespiegelt). Papier für <b>dunkle Stoffe</b>: <b>tshirt-dunkel.pdf</b> (nicht gespiegelt).</li>
      <li>Mit einem Tintenstrahldrucker auf die richtige Seite des Papiers drucken, Größe 100 % („tatsächliche Größe“).</li>
      <li>Motiv mit etwas Rand ausschneiden. Erst auf Normalpapier testen, ob die Größe passt.</li>
      <li>Ohne Dampf und nach der Anleitung auf der Packung bügeln. Danach höchstens 30 °C und auf links waschen.</li></ol>
      Bei hellem Papier wird Weiß nicht gedruckt: Das „L“ hat dann die Farbe des T-Shirts. Am besten passt also ein <b>weißes</b> T-Shirt.</div></div>`;
  const prints = `<div class="page"><h1>Brust-Motiv</h1><div class="print">${front(1.25)}</div><div class="size">ca. 9 cm breit</div></div>
    <div class="page"><h1>Rücken-Motiv</h1><div class="print">${back(1.5)}</div><div class="size">ca. 17 cm breit</div></div>
    <div class="page"><h1>Beide Motive auf einem Blatt <span>(spart Papier)</span></h1>
      <div class="print both"><div>${back(1.5)}</div><div class="cutline"><span>✂ hier schneiden</span></div><div>${front(1.25)}</div></div><div class="size">oben Rücken, unten Brust – nach dem Drucken auseinanderschneiden</div></div>`;
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${CSS}</style></head><body class="mirror">${preview}${prints}</body></html>`, 'tshirt.pdf');
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${preview}${prints}</body></html>`, 'tshirt-dunkel.pdf');
  // Auswahlblatt mit allen Rücken-Motiven
  const keys = Object.keys(BACKS), varPages = [];
  for (let i = 0; i < keys.length; i += 4) varPages.push(`<div class="page"><h1>Rücken-Motiv: <span>zur Auswahl</span></h1><div class="vars">${
    keys.slice(i, i + 4).map(k => shirt(back(.27, k), `${k}: ${BACKS[k][0]}`, 'b1')).join('')}</div></div>`);
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${varPages.join('')}</body></html>`, 'tshirt-varianten.pdf');

  // Zusatz-Motive zum Rücken-Motiv E: alles einzeln ausschneiden und um das vorhandene Bild herum aufbügeln
  const spinner = mm => `<svg width="${mm}mm" height="${mm}mm" viewBox="0 0 100 100">${[...Array(8)].map((_, i) => {
    const a = i / 8 * Math.PI * 2 - Math.PI / 2, x = 50 + 36 * Math.cos(a), y = 50 + 36 * Math.sin(a);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(6 + i * 0.9).toFixed(1)}" fill="#E2001A" opacity="${(0.25 + i * 0.1).toFixed(2)}"/>`; }).join('')}</svg>`;
  const piece = (inner, cap) => `<div class="pc"><div class="art">${inner}</div><div class="cap">${cap}</div></div>`;
  const XCSS = `${CSS}
  .pc { border: .3mm dashed #B8B2AA; border-radius: 3mm; padding: 4mm 5mm 2mm; display: flex; flex-direction: column; align-items: center; }
  .pc .art { flex: 1; display: flex; align-items: center; } .pc .cap { font-size: 2.8mm; color: var(--ink3); margin-top: 2mm; }
  .mirror .pc .art { transform: scaleX(-1); }
  .xwrap { display: flex; flex-direction: column; gap: 3.5mm; align-items: center; margin-top: 4mm; }
  .xrow { display: flex; gap: 5mm; justify-content: center; align-items: stretch; }
  .xword { font: 700 18mm/1 'Syne'; letter-spacing: 1.8mm; margin-right: -1.8mm; }
  .xclaim { font: 700 10.5mm/1 'Syne'; }
  .xlist { list-style: none; } .xlist li { font: 700 6.4mm/1.5 'Syne'; display: flex; gap: 3mm; align-items: center; }
  .xlist li b { color: var(--red); width: 9mm; text-align: center; } .xlist li.wait { color: var(--ink3); }
  .xlvl { display: flex; flex-direction: column; align-items: center; gap: 1mm; font: 700 9mm/1 'Syne'; color: var(--red); height: 100%; justify-content: center; }
  .xlvl small { font-size: 6mm; color: var(--ink); }`;
  const xpages = `<div class="page"><h1>Zusätze <span>zum Rücken-Motiv</span></h1>
    <div class="note">Einzeln ausschneiden und um das vorhandene Bild herum aufbügeln. Was oben, unten oder an der Seite hinkommt, steht unter jedem Teil.
      Abstand zum alten Bild: etwa 2–3 cm. Schon gebügelte Stellen nur kurz mit Backpapier dazwischen nachbügeln.</div>
    <div class="xwrap">
      ${piece('<div class="xword">LERNWERK</div>', 'ganz oben, über „Wissen wird geladen …“ (ca. 17 cm)')}
      ${piece('<ul class="xlist"><li><b>✓</b>Vokabeln geladen</li><li><b>✓</b>Formeln geladen</li><li><b>✓</b>Geschichte geladen</li><li class="wait"><b>…</b>Mathe lädt noch</li></ul>', 'unter dem Ladebalken')}
      ${piece('<div class="xclaim">Lernen, das bleibt.</div>', 'ganz unten (ca. 16 cm)')}

      <div class="xrow">${piece(spinner(32), 'links neben dem Ladebalken')}${piece('<div class="xlvl">LEVEL UP! <small>+100 Wissen</small></div>', 'oben schräg in eine Ecke')}${piece(spinner(32), 'rechts neben dem Ladebalken')}</div>
      <div class="xrow">${piece('<div class="xclaim" style="font-size:8mm">Bitte nicht stören – Update läuft.</div>', 'ganz unten, statt „Lernen, das bleibt.“')}${piece(spinner(18), 'klein, frei verteilen')}${piece(spinner(18), 'klein')}</div>
    </div></div>`;
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${XCSS}</style></head><body class="mirror">${xpages}</body></html>`, 'tshirt-extra.pdf');
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${XCSS}</style></head><body>${xpages}</body></html>`, 'tshirt-extra-dunkel.pdf');

  // Vorschau: so sieht der Rücken mit den Zusätzen aus. Alles in echten Maßen (mm) aufgebaut, dann verkleinert.
  // T-Shirt-Umriss: 1 Einheit = 5 mm, also 100 cm breit (mit Ärmeln), Rumpf 52 cm.
  const mock = (all, title) => `<div class="mk"><div class="mkin">
    <svg class="mkshirt" viewBox="0 0 200 220"><path d="M62 8 Q100 22 138 8 L192 34 L176 78 L152 68 L152 212 L48 212 L48 68 L24 78 L8 34 Z"
      fill="#fff" stroke="#9C968F" stroke-width=".8" stroke-linejoin="round"/></svg>
    <div class="mkcol">
      <div class="xword">LERNWERK</div>
      <div class="mkback">${back(1.5, 'E')}
        ${all ? `<div class="sp l">${spinner(32)}</div><div class="sp r">${spinner(32)}</div>` : ''}</div>
      <ul class="xlist">${['Vokabeln geladen', 'Formeln geladen', 'Geschichte geladen'].map(x => `<li><b>✓</b>${x}</li>`).join('')}<li class="wait"><b>…</b>Mathe lädt noch</li></ul>
      <div class="xclaim">${all ? 'Bitte nicht stören – Update läuft.' : 'Lernen, das bleibt.'}</div>
    </div>
    ${all ? `<div class="mklvl"><div class="xlvl">LEVEL UP! <small>+100 Wissen</small></div></div>
      <div class="sp s1">${spinner(18)}</div><div class="sp s2">${spinner(18)}</div>` : ''}
  </div><div class="mkt">${title}</div></div>`;
  const MCSS = `${XCSS}
  body { background: #fff; }
  .mks { display: flex; gap: 6mm; justify-content: center; margin-top: 8mm; }
  .mk { width: 178mm; } .mkt { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font: 700 4.2mm 'Syne'; }
  .mk { height: 196mm; position: relative; }
  .mkin { position: absolute; left: 0; top: 0; width: 1000mm; height: 1100mm; zoom: .178; }
  .mkshirt { position: absolute; inset: 0; width: 1000mm; height: 1100mm; }
  .mkcol { position: absolute; left: 240mm; width: 520mm; top: 170mm; display: flex; flex-direction: column; align-items: center; gap: 28mm; }
  .mkback { position: relative; }
  .sp { position: absolute; } .sp.l { left: -58mm; top: 50mm; } .sp.r { right: -58mm; top: 50mm; }
  .sp.s1 { left: 300mm; top: 500mm; } .sp.s2 { left: 660mm; top: 520mm; }
  .mklvl { position: absolute; left: 590mm; top: 150mm; transform: rotate(14deg); }
  .mklvl .xlvl { flex-direction: row; gap: 3mm; }`;
  const mpage = (all, title) => `<div class="page"><h1>So sieht der <span>Rücken</span> aus</h1>
    <div class="note">${title}. Vorschau in echten Größenverhältnissen (T-Shirt etwa 50 cm breit). Die neuen Teile liegen auf dem Blatt „tshirt-extra.pdf“.</div>
    <div class="mks">${mock(all, '')}</div></div>`;
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${MCSS}</style></head><body>${mpage(false, 'Variante 1 (empfohlen): LERNWERK oben, Liste unter dem Balken, Spruch unten')}${mpage(true, 'Variante 2 (alles): zusätzlich Lade-Kreise und „Level up!“')}</body></html>`, 'tshirt-vorschau.pdf');

  // Streu-Motive: viele kleine Teile, die über den ganzen Rücken verteilt werden (rund um das vorhandene Bild)
  const bulb = mm => `<svg width="${mm}mm" height="${mm * 1.3}mm" viewBox="0 0 40 52"><path d="M20 2a16 16 0 0 0-9 29c2 2 3 4 3 7h12c0-3 1-5 3-7A16 16 0 0 0 20 2z" fill="#E2001A"/>
    <rect x="13" y="40" width="14" height="4" rx="2" fill="#1C1B1A"/><rect x="14" y="46" width="12" height="4" rx="2" fill="#1C1B1A"/>
    <path d="M14 16a8 8 0 0 1 6-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  const ST = {
    logoL: mm => `<span class="st-sq" style="--s:${mm}mm">L</span>`,
    spin: mm => spinner(mm),
    lvl: () => `<span class="st-pill">LEVEL UP!</span>`,
    xp: t => `<span class="st-chip">${t}</span>`,
    ok: () => `<span class="st-ok"><b>✓</b>geladen</span>`,
    pct: () => `<span class="st-pct">87 %</span>`,
    timer: () => `<span class="st-ring">25:00</span>`,
    q: () => `<span class="st-q">?</span>`,
    ex: () => `<span class="st-ex">!</span>`,
    card: () => `<span class="st-card"><small>FRAGE</small>Hauptstadt<br>von Frankreich?</span>`,
    fach: n => `<span class="st-fach">Fach ${n}</span>`,
    note: () => `<span class="st-note"><small>Note</small>1,0</span>`,
    bar: () => `<span class="st-bar"><i></i></span>`,
    bulb: mm => bulb(mm),
    word: t => `<span class="st-word">${t}</span>`
  };
  // Teile auf dem Druckblatt (Art, Größe/Text)
  const SHEET = [['logoL', 30], ['spin', 30], ['lvl'], ['timer'], ['card'], ['bulb', 22], ['q'], ['ex'], ['note'],
    ['pct'], ['ok'], ['bar'], ['xp', '+10 XP'], ['xp', '+25 XP'], ['fach', 3], ['fach', 5], ['logoL', 20], ['spin', 20],
    ['word', 'offline'], ['word', 'ohne Konto'], ['logoL', 14], ['spin', 14]];
  const STCSS = `${MCSS}
  .stsheet { display: flex; flex-wrap: wrap; gap: 2.5mm; justify-content: center; align-items: center; margin-top: 5mm; }
  .stp { border: .3mm dashed #B8B2AA; border-radius: 2.5mm; padding: 2.5mm; display: grid; place-items: center; }
  .stp > *, .stm > * { zoom: 1.22; } /* etwas größer, damit die Teile auf dem T-Shirt wirken */
  .mirror .stp > * { transform: scaleX(-1); }
  .st-sq { width: var(--s); height: var(--s); border-radius: calc(var(--s) * .25); background: var(--red); color: #fff; display: grid; place-items: center; font: 700 calc(var(--s) * .68) 'Syne'; }
  .st-pill { background: var(--red); color: #fff; font: 700 8mm/1 'Syne'; padding: 3mm 5mm; border-radius: 8mm; }
  .st-chip { border: .7mm solid var(--red); color: var(--red); font: 700 6mm/1 'Syne'; padding: 2mm 3.5mm; border-radius: 6mm; }
  .st-ok { display: flex; align-items: center; gap: 2mm; font: 700 6.5mm 'Syne'; } .st-ok b { color: var(--red); }
  .st-pct { font: 700 13mm/1 'Syne'; color: var(--red); }
  .st-ring { width: 34mm; height: 34mm; border-radius: 50%; border: 2.4mm solid var(--red); display: grid; place-items: center; font: 700 8mm 'Syne'; }
  .st-q { font: 700 30mm/1 'Syne'; color: #9C968F; } .st-ex { font: 700 30mm/1 'Syne'; color: var(--red); }
  .st-card { width: 48mm; padding: 3mm 4mm; border: .7mm solid var(--red); border-radius: 2mm; font: 700 4.6mm/1.2 'Syne';
             background-image: repeating-linear-gradient(transparent 0 5.6mm, #F4B6BE 5.6mm 5.9mm); }
  .st-card small { display: block; font-size: 2.6mm; color: var(--red); letter-spacing: .6mm; margin-bottom: 1mm; }
  .st-fach { background: var(--ink); color: #fff; font: 700 5.5mm/1 'Syne'; padding: 2mm 3.5mm; border-radius: 1.5mm; }
  .st-note { width: 26mm; height: 26mm; border-radius: 50%; background: var(--red); color: #fff; display: grid; place-content: center; text-align: center; font: 700 9mm/1 'Syne'; }
  .st-note small { font-size: 3mm; font-weight: 700; }
  .st-bar { width: 60mm; height: 8mm; border: .9mm solid var(--ink); border-radius: 4mm; padding: 1.2mm; display: block; }
  .st-bar i { display: block; height: 100%; width: 60%; border-radius: 3mm; background: repeating-linear-gradient(-45deg, var(--red) 0 2.4mm, #F25A6B 2.4mm 4.8mm); }
  .st-word { font: 700 7mm 'Syne'; border-bottom: 1mm solid var(--red); }
  /* Vorschau: Teile frei auf dem T-Shirt */
  .stm { position: absolute; transform: translate(-50%, -50%) rotate(var(--r)); }`;
  const sheet = `<div class="page"><h1>Streu-Motive <span>für den ganzen Rücken</span></h1>
    <div class="note">Alle Teile einzeln, knapp an der Linie ausschneiden (Ecken rund schneiden) und frei rund um das vorhandene Bild aufbügeln.
      Leicht schräg sieht es lebendiger aus. Wo was hinkommt, zeigt die Vorschau.</div>
    <div class="stsheet">${SHEET.map(([k, a]) => `<div class="stp">${ST[k](a)}</div>`).join('')}</div></div>`;
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${STCSS}</style></head><body class="mirror">${sheet}</body></html>`, 'tshirt-streu.pdf');
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${STCSS}</style></head><body>${sheet}</body></html>`, 'tshirt-streu-dunkel.pdf');

  // Vorschau mit verteilten Teilen: [Art, Größe/Text, x mm, y mm, Drehung] (T-Shirt-Maße wie oben, Rumpf x 240–760)
  const PLACE = [['logoL', 30, 300, 230, -12], ['lvl', 0, 640, 200, 10], ['spin', 30, 700, 330, 0], ['timer', 0, 300, 420, -6],
    ['card', 0, 660, 560, 7], ['bulb', 22, 320, 610, -10], ['q', 0, 420, 760, -8], ['ex', 0, 500, 750, 6], ['note', 0, 690, 760, 0],
    ['pct', 0, 300, 860, 8], ['ok', 0, 600, 880, -4], ['bar', 0, 470, 980, 0], ['xp', '+10 XP', 690, 960, 12], ['xp', '+25 XP', 290, 1010, -10],
    ['fach', 3, 640, 450, -8], ['fach', 5, 340, 330, 6], ['logoL', 20, 560, 640, 14], ['spin', 20, 390, 520, 0],
    ['word', 'offline', 560, 1040, -3], ['word', 'ohne Konto', 380, 920, 4], ['logoL', 14, 720, 680, -6], ['spin', 14, 270, 720, 0]];
  const scattered = `<div class="mk"><div class="mkin">
    <svg class="mkshirt" viewBox="0 0 200 220"><path d="M62 8 Q100 22 138 8 L192 34 L176 78 L152 68 L152 212 L48 212 L48 68 L24 78 L8 34 Z"
      fill="#fff" stroke="#9C968F" stroke-width=".8" stroke-linejoin="round"/></svg>
    <div class="mkcol" style="gap:0"><div class="mkback">${back(1.5, 'E')}</div></div>
    ${PLACE.map(([k, a, x, y, r]) => `<div class="stm" style="left:${x}mm;top:${y}mm;--r:${r}deg">${ST[k](a)}</div>`).join('')}
  </div></div>`;
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${STCSS}</style></head><body><div class="page">
    <h1>Rücken <span>verstreut</span></h1>
    <div class="note">Dein vorhandenes Bild in der Mitte, die Teile aus „tshirt-streu.pdf“ frei über den ganzen Rücken verteilt. Echte Größenverhältnisse.</div>
    <div class="mks">${scattered}</div></div></body></html>`, 'tshirt-streu-vorschau.pdf');

  // Vorderseite: Zusätze zum kleinen Brust-Logo
  const FR = {
    notif: () => `<div class="fr-notif"><span class="st-sq" style="--s:11mm">L</span><div><small>LernWerk · jetzt</small><b>12 Karten sind fällig.</b></div></div>`,
    toggle: () => `<div class="fr-tog"><span>Lernmodus</span><i><b></b></i><span class="on">AN</span></div>`,
    badge: () => `<div class="fr-badge"><div class="top"><i></i></div><span class="st-sq" style="--s:14mm">L</span><b>LernWerk</b><span class="role">ENTWICKLER</span><small>Halbjahresarbeit 2026/27</small></div>`,
    fach5: () => `<span class="st-chip">✓ Fach 5 erreicht</span>`,
    logoL: mm => ST.logoL(mm), spin: mm => ST.spin(mm)
  };
  const FSHEET = [['notif'], ['toggle'], ['badge'], ['fach5'], ['logoL', 22], ['spin', 22], ['logoL', 22], ['spin', 22]];
  const FCSS = `${STCSS}
  .fr-notif { display: flex; align-items: center; gap: 3mm; width: 98mm; padding: 3mm 4mm; border: .6mm solid #CFC9C2; border-radius: 4mm; background: #fff; }
  .fr-notif small { display: block; font: 700 3.2mm 'Syne'; color: var(--ink3); } .fr-notif b { display: block; font: 700 5.6mm/1.2 'Syne'; margin-top: .6mm; }
  .fr-tog { display: flex; align-items: center; gap: 3mm; font: 700 7mm 'Syne'; }
  .fr-tog i { width: 22mm; height: 11mm; border-radius: 6mm; background: var(--red); position: relative; display: block; }
  .fr-tog i b { position: absolute; right: 1.2mm; top: 1.2mm; width: 8.6mm; height: 8.6mm; border-radius: 50%; background: #fff; }
  .fr-tog .on { color: var(--red); }
  .fr-badge { width: 56mm; border: .6mm solid var(--ink); border-radius: 4mm; overflow: hidden; display: flex; flex-direction: column; align-items: center; padding-bottom: 4mm; background: #fff; }
  .fr-badge .top { width: 100%; height: 12mm; background: var(--red); display: grid; place-items: center; margin-bottom: 4mm; }
  .fr-badge .top i { width: 14mm; height: 3mm; border-radius: 2mm; background: #fff; display: block; }
  .fr-badge b { font: 700 7mm 'Syne'; margin-top: 2.5mm; } .fr-badge .role { font: 700 4.4mm 'Syne'; letter-spacing: 1.2mm; color: var(--red); margin-top: 1mm; }
  .fr-badge small { font-size: 2.8mm; color: var(--ink3); margin-top: 1.5mm; }
  .fbig .stp > *, .fbig .stm > * { zoom: 1.5; } /* vorne größer, das Blatt hat Platz */
  .fbig .stm.keep > * { zoom: 1; } /* vorhandenes Brust-Logo in echter Größe */`;
  const fsheet = `<div class="page"><h1>Zusätze <span>für vorne</span></h1>
    <div class="note">Zum kleinen Brust-Logo dazu. Wo was hinkommt, zeigt die Vorschau. Logo und Lade-Kreis gibt es je zweimal – für die Ärmel.</div>
    <div class="stsheet">${FSHEET.map(([k, a]) => `<div class="stp">${FR[k](a)}</div>`).join('')}</div></div>`;
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${FCSS}</style></head><body class="mirror fbig">${fsheet}</body></html>`, 'tshirt-vorne.pdf');
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${FCSS}</style></head><body class="fbig">${fsheet}</body></html>`, 'tshirt-vorne-dunkel.pdf');

  // Vorschau der Vorderseite (Ausschnitt vorne tiefer). Brust-Logo sitzt auf der linken Brust des Trägers = rechts im Bild.
  const FPLACE = [['toggle', 0, 380, 260, 0], ['notif', 0, 500, 460, -3], ['badge', 0, 630, 700, 5], ['fach5', 0, 380, 860, -6],
    ['logoL', 22, 125, 190, -20], ['spin', 22, 875, 190, 0]];
  const frontMock = `<div class="mk"><div class="mkin">
    <svg class="mkshirt" viewBox="0 0 200 220"><path d="M62 8 Q100 44 138 8 L192 34 L176 78 L152 68 L152 212 L48 212 L48 68 L24 78 L8 34 Z"
      fill="#fff" stroke="#9C968F" stroke-width=".8" stroke-linejoin="round"/></svg>
    <div class="stm keep" style="left:630mm;top:250mm;--r:0deg">${front(1.25)}</div>
    ${FPLACE.map(([k, a, x, y, r]) => `<div class="stm" style="left:${x}mm;top:${y}mm;--r:${r}deg">${FR[k](a)}</div>`).join('')}
  </div></div>`;
  await pdf(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${FCSS}</style></head><body class="fbig"><div class="page">
    <h1>Vorderseite <span>mit Zusätzen</span></h1>
    <div class="note">Rechts im Bild (auf deiner linken Brust) das vorhandene Logo. Dazu Schalter „Lernmodus AN“, eine Handy-Mitteilung, ein Entwickler-Ausweis,
      „Fach 5 erreicht“ und je ein kleines Teil auf den Ärmeln. Echte Größenverhältnisse.</div>
    <div class="mks">${frontMock}</div></div></body></html>`, 'tshirt-vorne-vorschau.pdf');
}

await browser.close();
