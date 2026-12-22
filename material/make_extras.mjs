// Weiteres Zubehör zum Ausdrucken (alles lokal, ohne Online-Dienste):
//   material/badge.pdf        – Namensschild für die Präsentation, 2 × A6 hoch auf A4 (Schnittmarken)
//   material/siegel.pdf       – runde Siegel-Aufkleber „geprüft“ für Urkunden und Zertifikate (A4-Etikettenpapier)
//   material/siegel-stanzer.pdf – dieselben Siegel für einen Kreisstanzer 1 3/8" (34,9 mm), mit Überdruck
//   material/briefpapier.pdf  – Briefpapier mit Kopf und Fuß (A4) + Bilder für briefpapier.docx
//   material/lesezeichen.pdf  – Lesezeichen mit dem Wiederholungs-Plan, zum Falten (2 Stück auf A4)
// Aufruf: node material/make_extras.mjs   (danach: python3 material/make_brief_docx.py)
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
const { INTERVALS } = require('../logic.js'); // dieselben Abstände wie in der App
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'material');
const APP_URL = 'https://lernwerk-fwspf.de/';
const SHOW_URL = 'lernwerk-fwspf.de';
const WHO = { name: 'Denys Hlahazin', klasse: 'Klasse 9a', school: 'Goetheschule – Freie Waldorfschule Pforzheim', year: 'Schuljahr 2026/27', mentor: 'Frau Schwarz' };

const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');
const SCHOOL = 'data:image/png;base64,' + readFileSync(path.join(ROOT, 'video/assets/schule-logo.png')).toString('base64');
const QR = qrSvg(qrMatrix(APP_URL, 'M'), 2);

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
.hint { position: absolute; left: 0; right: 0; bottom: 5mm; text-align: center; font-size: 7.5pt; color: var(--ink3); }
`;

const browser = await chromium.launch();
async function render(html, file, { png } = {}) {
  const page = await browser.newPage();
  await page.route(/^(?!file:|data:|about:)/, r => r.abort()); // nichts aus dem Netz
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(OUT, file), printBackground: true, preferCSSPageSize: true });
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.screenshot({ path: path.join(OUT, 'build', file.replace('.pdf', '.png')), clip: { x: 0, y: 0, width: 794, height: 1123 } });
  // Einzelne Teile als Bild (für die Word-Vorlage)
  for (const [sel, name] of png || []) {
    await page.setViewportSize({ width: 794, height: 1123 });
    const p2 = await browser.newPage({ deviceScaleFactor: 4 });
    await p2.setContent(html, { waitUntil: 'load' }); await p2.evaluate(() => document.fonts.ready);
    await p2.locator(sel).screenshot({ path: path.join(OUT, 'build', name) });
    await p2.close();
  }
  await page.close();
  console.log('fertig:', 'material/' + file);
}
// Schnittmarken an den Ecken eines Rechtecks (x, y, b, h in mm)
const marks = (x, y, w, h) => [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) =>
  `<i class="cm" style="left:${a - 4}mm;top:${b}mm;width:8mm;height:0"></i><i class="cm" style="left:${a}mm;top:${b - 4}mm;width:0;height:8mm"></i>`).join('');
const CM_CSS = `.cm { position: absolute; border-left: .2mm solid #999; border-top: .2mm solid #999; }`;

/* =====================================================================
   1. Namensschild (A6 hoch, 105 × 148 mm) – für eine Hülle mit Band
   ===================================================================== */
{
  const badge = `<div class="bd">
    <div class="top"><span class="hole"></span><div class="brand"><span class="logo">L</span>LernWerk</div></div>
    <div class="mid">
      <small>PRÄSENTATION · HALBJAHRESARBEIT</small>
      <div class="name d">Denys<br>Hlahazin</div>
      <div class="role">Entwickler von LernWerk</div>
      <div class="cls">${WHO.klasse} · ${WHO.year}</div>
    </div>
    <div class="bot"><div><img src="${SCHOOL}" alt="Freie Waldorfschule Pforzheim"><span>Goetheschule</span></div>
      <div class="q"><div class="qr">${QR}</div><span>${SHOW_URL}</span></div></div>
  </div>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}${CM_CSS}
  .bd { position: absolute; top: 40mm; width: 95mm; height: 138mm; border-radius: 4mm; overflow: hidden; display: flex; flex-direction: column; border: .2mm solid var(--line); }
  .bd:nth-of-type(1) { left: 5mm; } .bd:nth-of-type(2) { left: 110mm; }
  .top { background: var(--red); color: #fff; height: 30mm; position: relative; display: flex; align-items: flex-end; padding: 0 7mm 5mm; }
  .hole { position: absolute; left: 50%; top: 4mm; width: 14mm; height: 3.5mm; margin-left: -7mm; border-radius: 2mm; background: #fff; opacity: .9; }
  .brand { display: flex; align-items: center; gap: 2.5mm; font: 700 9mm/1 'Syne'; }
  .brand .logo { background: #fff; color: var(--red); width: 9mm; height: 9mm; border-radius: 2.2mm; font-size: 6mm; }
  .mid { flex: 1; padding: 7mm 7mm 0; }
  .mid small { font-size: 2.6mm; letter-spacing: .5mm; color: var(--ink3); font-weight: 700; }
  .name { font-size: 11mm; line-height: 1.02; margin-top: 3mm; }
  .role { margin-top: 3.5mm; font-size: 4.2mm; font-weight: 700; color: var(--red); }
  .cls { margin-top: 1.5mm; font-size: 3.4mm; color: var(--ink2); }
  .bot { display: flex; justify-content: space-between; align-items: flex-end; padding: 0 7mm 6mm; border-top: .4mm solid var(--red); margin: 0 7mm; padding: 4mm 0 6mm; }
  .bot img { height: 9mm; display: block; } .bot div:first-child span { display: block; font: 700 3.2mm 'Syne'; margin-top: 1mm; }
  .q { text-align: center; } .q .qr { width: 20mm; height: 20mm; } .q span { display: block; font: 700 2.3mm 'Syne'; color: var(--red); margin-top: .8mm; }
  </style></head><body><div class="page">${badge}${badge}${marks(5, 40, 95, 138)}${marks(110, 40, 95, 138)}
  <div class="hint">In Farbe drucken (Größe 100 %), an den Marken ausschneiden (95 × 138 mm), in eine A6-Namensschild-Hülle mit Band stecken.</div></div></body></html>`;
  await render(html, 'badge.pdf');
}

/* =====================================================================
   2. Siegel-Aufkleber „geprüft“ (rund, 30 mm und 22 mm) mit Text im Kreis
   ===================================================================== */
{
  // ohne Versionsnummer: die Siegel bleiben nach jedem Update gültig
  const ring = `LERNWERK · HALBJAHRESARBEIT · 2026/27 · `;
  const seal = (i, size) => `<div class="sl" style="width:${size}mm;height:${size}mm"><svg viewBox="0 0 100 100">
    <defs><path id="c${i}" d="M50,50 m-36.5,0 a36.5,36.5 0 1,1 73,0 a36.5,36.5 0 1,1 -73,0"/></defs>
    <circle cx="50" cy="50" r="49" fill="#E2001A"/>
    <circle cx="50" cy="50" r="45.5" fill="none" stroke="#fff" stroke-width=".8"/>
    <circle cx="50" cy="50" r="29.5" fill="none" stroke="#fff" stroke-width=".8"/>
    <text font-family="Syne" font-weight="700" font-size="6.6" fill="#fff" letter-spacing=".4"><textPath href="#c${i}" textLength="227">${ring}</textPath></text>
    <rect x="37" y="28" width="26" height="26" rx="6" fill="#fff"/>
    <text x="50" y="49" text-anchor="middle" font-family="Syne" font-weight="700" font-size="20" fill="#E2001A">L</text>
    <text x="50" y="66" text-anchor="middle" font-family="Syne" font-weight="700" font-size="6.4" fill="#fff" letter-spacing=".3">GEPRÜFT</text>
  </svg></div>`;
  let n = 0;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .wrap { position: absolute; left: 12mm; top: 12mm; right: 12mm; }
  h2 { font: 700 4mm 'Syne'; color: var(--ink3); margin: 0 0 2mm; }
  .use { font-size: 3.1mm; line-height: 1.45; color: var(--ink2); margin: 0 0 3.5mm; }
  .row { display: flex; flex-wrap: wrap; gap: 5mm; margin-bottom: 7mm; }
  .sl svg { width: 100%; height: 100%; display: block; }
  </style></head><body><div class="page"><div class="wrap">
    <h2>30 mm – für Zertifikate</h2>
    <p class="use">Kurs-Zertifikat (Prüfung unter Aufsicht): in den Kreis „Siegel“ links neben der Unterschrift.<br>
      Urkunde „Offizielle Testperson“: genau auf das gedruckte Siegel unten in der Mitte.</p>
    <div class="row">${Array.from({ length: 20 }, () => seal(n++, 30)).join('')}</div>
    <h2>22 mm – für Dankeskarten und Mappe</h2><div class="row">${Array.from({ length: 14 }, () => seal(n++, 22)).join('')}</div>
  </div>
  <div class="hint">Auf ganzseitiges A4-Etikettenpapier in Farbe drucken (Größe 100 %, nicht „An Seite anpassen“), rund ausschneiden.</div></div></body></html>`;
  await render(html, 'siegel.pdf');
}

/* =====================================================================
   2b. Siegel für den Kreisstanzer 1 3/8" (= 34,9 mm Durchmesser) – im Stil eines Stempels
   Rote Stempel-Linien auf weißem Etikett: der Schnitt des Stanzers ist auf weißem Papier kaum zu sehen,
   ein kleiner Versatz fällt deshalb nicht auf. Stempel 33 mm, Schnitt 34,9 mm.
   ===================================================================== */
{
  const SCHNITT = 34.925, STEMPEL = 33, ROT = '#C8102E';
  const SP = 5, ZE = 7, DX = 38, DY = 37.5;             // 35 Stück pro Blatt
  const links = (210 - (SP - 1) * DX - SCHNITT) / 2, oben = 21;
  // leicht gedreht wie von Hand gestempelt (fest, nicht zufällig – jedes Blatt gleich)
  const drehung = i => [-7, 4, -2, 6, -5, 2, -4, 7, -1, 5][i % 10];
  const stern = (x, y, r) => { const p = []; for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? r * .45 : r; p.push((x + rr * Math.cos(a)).toFixed(2) + ',' + (y + rr * Math.sin(a)).toFixed(2)); } return `<polygon points="${p.join(' ')}" fill="${ROT}"/>`; };
  const stempel = (i, x, y) => `<div class="sp" style="left:${x.toFixed(2)}mm;top:${y.toFixed(2)}mm"><svg viewBox="0 0 100 100">
    <defs>
      <path id="o${i}" d="M 16.5,50 A 33.5,33.5 0 0 1 83.5,50"/>
      <path id="u${i}" d="M 11.5,50 A 38.5,38.5 0 0 0 88.5,50"/>
    </defs>
    <g transform="rotate(${drehung(i)} 50 50)" fill="none" stroke="${ROT}">
      <circle cx="50" cy="50" r="${(STEMPEL / SCHNITT * 50 - 1.3).toFixed(2)}" stroke-width="2.6"/>
      <circle cx="50" cy="50" r="42.3" stroke-width=".7"/>
      <circle cx="50" cy="50" r="28.5" stroke-width=".7"/>
      <circle cx="50" cy="50" r="26.3" stroke-width="1.6" stroke-dasharray=".1 2.6" stroke-linecap="round"/>
      <g stroke="none" fill="${ROT}" font-family="Syne" font-weight="700" letter-spacing=".6">
        <text font-size="8.2" text-anchor="middle"><textPath href="#o${i}" startOffset="50%">LERNWERK</textPath></text>
        <text font-size="5" letter-spacing=".25" text-anchor="middle"><textPath href="#u${i}" startOffset="50%">HALBJAHRESARBEIT 2026/27</textPath></text>
      </g>
      ${stern(14.3, 50, 2.6)}${stern(85.7, 50, 2.6)}
      <rect x="42" y="27.5" width="16" height="16" rx="3.6" fill="${ROT}" stroke="none"/>
      <text x="50" y="40.6" text-anchor="middle" font-family="Syne" font-weight="700" font-size="12.5" fill="#fff" stroke="none">L</text>
      <rect x="22" y="47" width="56" height="11.5" fill="${ROT}" stroke="none"/>
      <text x="50" y="55.6" text-anchor="middle" font-family="Syne" font-weight="700" font-size="8.4" letter-spacing=".5" fill="#fff" stroke="none">GEPRÜFT</text>
      ${stern(41, 66, 2.3)}${stern(50, 67.5, 2.9)}${stern(59, 66, 2.3)}
    </g></svg></div>`;
  const kreise = [];
  for (let r = 0; r < ZE; r++) for (let c = 0; c < SP; c++) kreise.push(stempel(kreise.length, links + c * DX, oben + r * DY));
  const unten = oben + (ZE - 1) * DY + SCHNITT;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .kopf { position: absolute; left: ${links}mm; right: ${links}mm; top: 11mm; font-size: 2.9mm; color: var(--ink2); }
  .kopf b { font: 700 3.4mm 'Syne'; color: var(--ink); margin-right: 2mm; }
  .sp { position: absolute; width: ${SCHNITT}mm; height: ${SCHNITT}mm; } .sp svg { width: 100%; height: 100%; display: block; overflow: visible; }
  .lineal { position: absolute; left: ${links}mm; top: ${unten + 3}mm; width: 100mm; height: 3mm; border-bottom: .3mm solid #555; }
  .lineal i { position: absolute; bottom: 0; width: 0; height: 1.5mm; border-left: .3mm solid #555; } .lineal i.l { height: 3mm; }
  .lineal span { position: absolute; left: 104mm; top: .3mm; white-space: nowrap; font-size: 2.6mm; color: var(--ink2); }
  </style></head><body><div class="page">
    <div class="kopf"><b>Siegel für Kreisstanzer 1 3/8" (34,9 mm)</b>Stanzer umdrehen, Stempel mittig ins Fenster, drücken.</div>
    ${kreise.join('')}
    <div class="lineal">${Array.from({ length: 11 }, (_, i) => `<i class="${i % 5 ? '' : 'l'}" style="left:${i * 10}mm"></i>`).join('')}
      <span>= 10 cm? Sonst „Tatsächliche Größe / 100 %“ drucken. Stempel = ${STEMPEL} mm.</span></div>
  </div></body></html>`;
  await render(html, 'siegel-stanzer.pdf');
}

/* =====================================================================
   3. Briefpapier (A4) – Kopf und Fuß; dazwischen frei zum Schreiben
   ===================================================================== */
{
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}
  .head { position: absolute; left: 20mm; right: 20mm; top: 12mm; height: 26mm; display: flex; justify-content: space-between; align-items: center; border-bottom: .6mm solid var(--red); background: #fff; }
  .head .l { display: flex; align-items: center; gap: 3mm; } .head .logo { width: 11mm; height: 11mm; border-radius: 2.8mm; font-size: 7mm; }
  .head .l b { font: 700 8mm 'Syne'; } .head .l small { display: block; font-size: 2.9mm; color: var(--ink3); margin-top: .5mm; }
  .head .r { display: flex; align-items: center; gap: 3mm; } .head .r img { height: 11mm; display: block; } .head .r span { font: 700 4.2mm 'Syne'; }
  .head .r i { width: .4mm; height: 9mm; background: var(--red); }
  .foot { position: absolute; left: 20mm; right: 20mm; bottom: 10mm; height: 17mm; display: flex; justify-content: space-between; align-items: center; border-top: .3mm solid var(--line); font-size: 2.8mm; color: var(--ink3); line-height: 1.5; background: #fff; }
  .foot b { color: var(--ink); } .foot .qr { width: 13mm; height: 13mm; }
  .foot .c { display: flex; gap: 3mm; align-items: center; text-align: right; } .foot .c b { color: var(--red); font-family: 'Syne'; }
  </style></head><body><div class="page">
    <div class="head" id="head"><div class="l"><span class="logo">L</span><div><b>LernWerk</b><small>Die kostenlose Lern-App – ohne Konto, offline, werbefrei</small></div></div>
      <div class="r"><img src="${SCHOOL}" alt="Freie Waldorfschule Pforzheim"><i></i><span>Goetheschule</span></div></div>
    <div class="foot" id="foot"><div><b>${WHO.name}</b> · ${WHO.klasse} · ${WHO.year}<br>${WHO.school}<br>Halbjahresarbeit · Mentorin: ${WHO.mentor}</div>
      <div class="c"><div><b>${SHOW_URL}</b><br>Impressum und Datenschutz auf der Website</div><div class="qr">${QR}</div></div></div>
  </div></body></html>`;
  await render(html, 'briefpapier.pdf', { png: [['#head', 'brief-kopf.png'], ['#foot', 'brief-fuss.png']] });
}

/* =====================================================================
   4. Lesezeichen 50 × 180 mm – Vorder- und Rückseite nebeneinander, in der Mitte falten
   ===================================================================== */
{
  const days = n => n === 0 ? 'heute' : n === 1 ? '1 Tag' : `${n} Tage`;
  const ladder = INTERVALS.map((d, i) => `<li><b>Fach ${i}</b><span>${days(d)}</span></li>`).join('');
  const front = `<div class="lz f"><div class="brand"><span class="logo">L</span>LernWerk</div>
    <h3 class="d">Wiederholen<br>nach Plan</h3><p>Richtig → ein Fach weiter.<br>Falsch → zurück in Fach 0.</p>
    <ol>${ladder}</ol><div class="tag">Leitner-System</div></div>`;
  const back = `<div class="lz b"><h3 class="d">3 Lern-Tipps</h3>
    <div class="tip"><b>Pomodoro</b>25 Minuten lernen, 5 Minuten Pause. Nach vier Runden eine lange Pause.</div>
    <div class="tip"><b>Feynman</b>Erkläre das Thema mit einfachen Worten, als würdest du es einem Kind erklären.</div>
    <div class="tip"><b>Cornell</b>Links Stichwörter, rechts Notizen, unten eine kurze Zusammenfassung.</div>
    <div class="q"><div class="qr">${QR}</div><b>${SHOW_URL}</b><small>kostenlos · ohne Konto · offline</small></div></div>`;
  const pair = (x) => `<div class="pair" style="left:${x}mm">${front}${back}</div>${marks(x, 50, 100, 180)}`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS}${CM_CSS}
  .pair { position: absolute; top: 50mm; width: 100mm; height: 180mm; display: flex; }
  .pair::after { content: ''; position: absolute; left: 50mm; top: 0; bottom: 0; border-left: .2mm dashed #B8B2AA; }
  .lz { width: 50mm; height: 180mm; padding: 7mm 5mm; display: flex; flex-direction: column; }
  .f { background: var(--red); color: #fff; }
  .brand { display: flex; align-items: center; gap: 1.8mm; font: 700 5.2mm 'Syne'; }
  .f .logo { background: #fff; color: var(--red); width: 6mm; height: 6mm; border-radius: 1.5mm; font-size: 4mm; }
  .lz h3 { font-size: 5.6mm; line-height: 1.1; margin-top: 7mm; }
  .f p { font-size: 2.9mm; margin-top: 2.5mm; opacity: .95; line-height: 1.45; }
  ol { list-style: none; margin-top: 5mm; display: flex; flex-direction: column-reverse; gap: 1.6mm; }
  ol li { display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,.16); border-radius: 1.8mm; padding: 2mm 2.5mm; font-size: 3.1mm; }
  ol li b { font-family: 'Syne'; }
  .tag { margin-top: auto; font: 700 2.6mm 'Syne'; letter-spacing: .4mm; text-transform: uppercase; opacity: .85; }
  .b { background: var(--soft); }
  .b h3 { margin-top: 0; color: var(--red); }
  .tip { margin-top: 4mm; font-size: 2.9mm; line-height: 1.45; color: var(--ink2); } .tip b { display: block; font: 700 3.4mm 'Syne'; color: var(--ink); margin-bottom: .6mm; }
  .q { margin-top: auto; text-align: center; } .q .qr { width: 24mm; height: 24mm; margin: 0 auto 1.5mm; }
  .q b { display: block; font: 700 2.8mm 'Syne'; color: var(--red); } .q small { font-size: 2.4mm; color: var(--ink3); }
  </style></head><body><div class="page">${pair(5)}${pair(105)}
  <div class="hint">In Farbe auf festes Papier drucken (Größe 100 %), an den Marken ausschneiden, an der gestrichelten Linie falten und zusammenkleben.</div></div></body></html>`;
  await render(html, 'lesezeichen.pdf');
}

await browser.close();
