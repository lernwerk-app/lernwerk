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
      <p>Tippe auf <b>Karten</b>, schreibe eine Frage und die Antwort, wähle einen Stapel und tippe auf <b>Hinzufügen</b>.
      Danach auf <b>Lernen</b> – LernWerk merkt sich, wann die Karte wieder dran ist.</p></div></div>
    <div class="box"><b>Tipp:</b> Weil es kein Konto gibt, liegen deine Daten nur auf diesem Gerät. Speichere ab und zu eine Sicherung
      unter <b>Einstellungen &amp; Daten → Backup speichern</b>. Auf ein anderes Gerät kommen deine Daten mit <b>Gerät wechseln</b> (QR-Code).</div>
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
  // Siegel: Kreis mit Schrift im Bogen und „L“ in der Mitte
  const seal = `<svg class="seal" viewBox="0 0 100 100"><defs><path id="ring" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"/></defs>
    <circle cx="50" cy="50" r="48" fill="#E2001A"/><circle cx="50" cy="50" r="44" fill="none" stroke="#fff" stroke-width="1"/>
    <circle cx="50" cy="50" r="27" fill="none" stroke="#fff" stroke-width="1"/>
    <text font-family="Syne" font-weight="700" font-size="8.4" fill="#fff"><textPath href="#ring" textLength="224" lengthAdjust="spacing">LERNWERK · TESTPHASE · 2026 ·</textPath></text>
    <rect x="37" y="37" width="26" height="26" rx="6" fill="#fff"/><text x="50" y="58.5" text-anchor="middle" font-family="Syne" font-weight="700" font-size="20" fill="#E2001A">L</text></svg>`;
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

await browser.close();
