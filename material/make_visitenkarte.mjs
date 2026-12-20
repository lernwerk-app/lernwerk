// Visitenkarte für die Druckerei (eine Karte, nur Vorderseite bedruckt)
//   material/visitenkarte-druck.pdf – 1 Seite (einseitig), 91 × 61 mm (85 × 55 mm + 3 mm Beschnitt rundum)
//   material/build/visitenkarte-einseitig.png – Vorschau mit Schnittlinie
// Aufruf: node material/make_visitenkarte.mjs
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
const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');
const QR = qrSvg(qrMatrix(APP_URL, 'M'), 2);
const B = 3, W = 85 + 2 * B, H = 55 + 2 * B; // Endformat + Beschnitt

// Lernie wie in der App (Stufe „Teen“, fröhlich), hier mit weißer Kontur für den roten Grund
const lernie = `<svg class="pet" viewBox="0 0 120 120" aria-hidden="true">
  <path d="M60 34 v-12" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="19" r="5" fill="#FFEC00" stroke="#fff" stroke-width="2"/>
  <rect x="22" y="34" width="76" height="80" rx="24" fill="#E2001A" stroke="#fff" stroke-width="3"/>
  <circle cx="40" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/><circle cx="80" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/>
  <circle cx="44" cy="61.7" r="8" fill="#fff" stroke="#1C1B1A" stroke-width="2"/><circle cx="46" cy="61" r="4" fill="#1C1B1A"/><circle cx="48" cy="58.7" r="1.4" fill="#fff"/>
  <circle cx="76" cy="61.7" r="8" fill="#fff" stroke="#1C1B1A" stroke-width="2"/><circle cx="78" cy="61" r="4" fill="#1C1B1A"/><circle cx="80" cy="58.7" r="1.4" fill="#fff"/>
  <path d="M52 81.5 q8 9 16 0" stroke="#1C1B1A" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

const css = `
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --red: #E2001A; --dark: #9E0012; --ink: #1C1B1A; --ink2: #45413C; --soft: #F5F3F0; --yel: #FFEC00; }
@page { size: ${W}mm ${H}mm; margin: 0; }
body { font-family: system-ui, 'Segoe UI', Roboto, Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.d { font-family: 'Syne', system-ui, sans-serif; font-weight: 700; }
.side { width: ${W}mm; height: ${H}mm; position: relative; overflow: hidden; page-break-after: always; }
/* Sicherheitsabstand: Text mind. 4 mm innerhalb der Schnittkante */
.safe { position: absolute; inset: ${B + 4}mm; }

/* ---------- Vorderseite: rot, Karteikarten fliegen, Lernie schaut von unten rein ---------- */
.front { background: var(--red); color: #fff; }
.front .card { position: absolute; width: 30mm; height: 20mm; border-radius: 2mm; background: rgba(255,255,255,.12); border: .35mm solid rgba(255,255,255,.35); }
.c1 { right: -4mm; top: 3mm; transform: rotate(14deg); }
.c2 { right: 14mm; top: -9mm; transform: rotate(-9deg); }
.c3 { left: -12mm; bottom: -12mm; transform: rotate(18deg); }
.front .brand { display: flex; align-items: center; gap: 2.2mm; font-size: 7.2mm; letter-spacing: -.1mm; }
.front .logo { width: 8mm; height: 8mm; border-radius: 2.2mm; background: #fff; color: var(--red); display: grid; place-items: center; font: 700 5.4mm 'Syne'; }
.front h2 { font-size: 3.4mm; line-height: 1.2; margin-top: 3mm; }
.front h2 span { background: var(--yel); color: var(--ink); padding: 0 1mm; border-radius: .8mm; }
.front .tags { display: flex; gap: 1.2mm; margin-top: 2.2mm; }
.front .tags b { font-size: 2.3mm; font-weight: 700; border: .3mm solid #fff; border-radius: 3mm; padding: .5mm 1.8mm; }
.pet { position: absolute; width: 24mm; height: 24mm; right: ${B + 22}mm; bottom: -7mm; transform: rotate(-8deg); }
.bubble { position: absolute; right: ${B + 25}mm; bottom: ${B + 18}mm; background: #fff; color: var(--red); font: 700 2.6mm 'Syne';
          padding: 1.2mm 2mm; border-radius: 2mm 2mm .4mm 2mm; transform: rotate(-4deg); white-space: nowrap; }

/* ---------- Einseitige Karte: Name, Adresse, QR ---------- */
.front .who { position: absolute; left: 0; top: 20mm; }
.front .who > b { display: block; font-size: 4mm; }
.front .who span { display: block; font-size: 2.3mm; margin-top: .8mm; opacity: .95; }
.front .url { position: absolute; left: 0; bottom: 0; font-size: 3.2mm; }
.front .qrbox { position: absolute; right: 0; top: 0; background: #fff; padding: 1.2mm; border-radius: 1.6mm; transform: rotate(3deg); }
.front .qr { width: 17mm; height: 17mm; } .front .qr svg { width: 100%; height: 100%; display: block; }
/* ---------- alte Rückseite (nicht mehr benutzt): hell, Name, Lernleiter als Deko, QR ---------- */
.back { background: #fff; color: var(--ink); }
.back .stripe { position: absolute; left: 0; top: 0; bottom: 0; width: ${B + 3}mm; background: var(--red); }
.back .steps { position: absolute; right: ${B}mm; top: ${B}mm; display: flex; align-items: flex-start; gap: .8mm; }
.back .steps i { display: block; width: 2.4mm; background: var(--red); border-radius: 0 0 .6mm .6mm; }
.back .who { position: absolute; left: 0; top: 2mm; }
.back .who b { display: block; font-size: 5.4mm; line-height: 1.05; }
.back .who span { display: block; font-size: 2.7mm; color: var(--red); font-weight: 700; margin-top: 1.2mm; }
.back .who small { display: block; font-size: 2.3mm; color: var(--ink2); margin-top: 1.2mm; line-height: 1.35; }
.back .qrbox { position: absolute; right: 0; bottom: 0; text-align: center; }
.back .qr { width: 21mm; height: 21mm; background: #fff; } .back .qr svg { width: 100%; height: 100%; display: block; }
.back .qrbox em { display: block; font: 700 2mm 'Syne'; font-style: normal; color: var(--ink2); margin-top: .6mm; }
.back .url { position: absolute; left: 0; bottom: 0; font-size: 3.4mm; color: var(--red); }
.back .url small { display: block; font: 400 2.2mm system-ui; color: var(--ink2); margin-bottom: .8mm; }
`;

// Einseitig: alles auf der roten Vorderseite, Rückseite bleibt weiß
const front = `<div class="side front">
  <i class="card c1"></i><i class="card c2"></i><i class="card c3"></i>
  <div class="safe">
    <div class="brand d"><span class="logo">L</span>LernWerk</div>
    <h2 class="d">Lernen, das <span>hängen bleibt.</span></h2>
    <div class="who"><b class="d">Die kostenlose Lern-App.</b><span>Karteikarten · Notizen · Fokus-Timer · Lernplan</span><div class="tags"><b>ohne Konto</b><b>ohne Werbung</b><b>offline</b></div></div>
    <div class="url d">${SHOW_URL}</div>
    <div class="qrbox"><div class="qr">${QR}</div></div>
  </div>${lernie}</div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 4 });
await page.route(/^(?!file:|data:|about:)/, r => r.abort()); // nichts aus dem Netz
await page.setContent(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css}</style></head><body>${front}</body></html>`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: path.join(OUT, 'visitenkarte-druck.pdf'), printBackground: true, preferCSSPageSize: true });
console.log('fertig: material/visitenkarte-druck.pdf');

// Vorschau: Schnittlinie gestrichelt einzeichnen
const px = mm => mm * 96 / 25.4;
await page.setViewportSize({ width: Math.ceil(px(W)), height: Math.ceil(px(H) * 2) + 4 });
await page.addStyleTag({ content: `.side::after { content: ''; position: absolute; inset: ${B}mm; border: .25mm dashed rgba(0,200,255,.9); pointer-events: none; }` });
for (const [i, name] of [[0, 'einseitig']]) {
  const el = (await page.$$('.side'))[i];
  await el.screenshot({ path: path.join(OUT, 'build', `visitenkarte-${name}.png`) });
}
await browser.close();
