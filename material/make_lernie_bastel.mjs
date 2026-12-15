// Bastelbogen: Lernie aus Papier (Würfel-Körper mit Gesicht, Antenne und Füßen)
//   material/lernie-bastelbogen.pdf – 1 Seite A4, fertige Figur ca. 6 × 5 × 4,4 cm
// Aufruf: node material/make_lernie_bastel.mjs
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'material');
const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');
const QR = qrSvg(qrMatrix('https://lernwerk-fwspf.de/', 'M'), 2);

const RED = '#E2001A', DARK = '#9E0012', YEL = '#FFEC00', CUT = '#1C1B1A';
const W = 60, H = 52, D = 44;            // Breite, Höhe, Tiefe des Körpers in mm
const X = (210 - (D + W + D)) / 2;       // linke Kante der linken Seitenwand
const FX = X + D;                        // linke Kante der Vorderseite
const Y0 = 14;                           // obere Kante des Deckels
const yTop = Y0, yFront = Y0 + D, yBot = yFront + H, yBack = yBot + D, yEnd = yBack + H;
const T = 8;                             // Laschenbreite

const parts = [], folds = [];
const rect = (x, y, w, h, fill) => parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${CUT}" stroke-width=".3"/>`);
const tab = pts => parts.push(`<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="#fff" stroke="${CUT}" stroke-width=".3"/>`);
const fold = (x1, y1, x2, y2) => folds.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${RED}" stroke-width=".5"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${DARK}" stroke-width=".35" stroke-dasharray="2 1.2"/>`);
const label = (x, y, txt, rot = 0, size = 2.4, color = '#6B6660') => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rot} ${x} ${y})">${txt}</text>`;
const labels = [];

// Laschen (zuerst, damit die Flächen darüber liegen)
tab([[X, yFront], [X + 4, yFront - T], [X + D - 4, yFront - T], [X + D, yFront]]);           // linke Wand → Deckel
tab([[X, yBot], [X + 4, yBot + T], [X + D - 4, yBot + T], [X + D, yBot]]);                   // linke Wand → Boden
tab([[X, yFront], [X - T, yFront + 4], [X - T, yBot - 4], [X, yBot]]);                       // linke Wand → Rückseite
const RX = FX + W;
tab([[RX, yFront], [RX + 4, yFront - T], [RX + D - 4, yFront - T], [RX + D, yFront]]);
tab([[RX, yBot], [RX + 4, yBot + T], [RX + D - 4, yBot + T], [RX + D, yBot]]);
tab([[RX + D, yFront], [RX + D + T, yFront + 4], [RX + D + T, yBot - 4], [RX + D, yBot]]);
tab([[FX, yEnd], [FX + 4, yEnd + T], [FX + W - 4, yEnd + T], [FX + W, yEnd]]);              // Rückseite → Deckel
for (const [x, y, r] of [[X + D / 2, yFront - 4, 0], [X + D / 2, yBot + 4, 0], [X - 4, (yFront + yBot) / 2, -90],
  [RX + D / 2, yFront - 4, 0], [RX + D / 2, yBot + 4, 0], [RX + D + 4, (yFront + yBot) / 2, 90], [FX + W / 2, yEnd + 4, 0]])
  labels.push(label(x, y, 'kleben', r, 2.2));

// Flächen
rect(FX, yTop, W, D, RED);     // Deckel
rect(FX, yFront, W, H, RED);   // Gesicht
rect(FX, yBot, W, D, RED);     // Boden
rect(FX, yBack, W, H, RED);    // Rücken
rect(X, yFront, D, H, RED);    // linke Wand
rect(RX, yFront, D, H, RED);   // rechte Wand

// Faltlinien
fold(FX, yFront, FX + W, yFront); fold(FX, yBot, FX + W, yBot); fold(FX, yBack, FX + W, yBack); fold(FX, yEnd, FX + W, yEnd);
fold(FX, yFront, FX, yBot); fold(RX, yFront, RX, yBot);
fold(X, yFront, X + D, yFront); fold(X, yBot, X + D, yBot); fold(X, yFront, X, yBot);
fold(RX, yFront, RX + D, yFront); fold(RX, yBot, RX + D, yBot); fold(RX + D, yFront, RX + D, yBot);

// Gesicht wie in der App (petSvg, Stufe „Teen“, fröhlich), auf die Vorderseite skaliert
const s = W / 76;
const face = `<g transform="translate(${FX - 22 * s} ${yFront - 34 * s}) scale(${s})">
  <circle cx="40" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/><circle cx="80" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/>
  <circle cx="44" cy="61.7" r="8" fill="#fff" stroke="${CUT}" stroke-width="2"/><circle cx="45" cy="62.7" r="4" fill="${CUT}"/><circle cx="47" cy="59.7" r="1.4" fill="#fff"/>
  <circle cx="76" cy="61.7" r="8" fill="#fff" stroke="${CUT}" stroke-width="2"/><circle cx="77" cy="62.7" r="4" fill="${CUT}"/><circle cx="79" cy="59.7" r="1.4" fill="#fff"/>
  <path d="M52 81.5 q8 9 16 0" stroke="${CUT}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;

// Deckel: Schlitz für die Antenne (mittig, etwas näher am Gesicht)
const slitY = yTop + D * 0.62;
const top = `<line x1="${FX + W / 2 - 4}" y1="${slitY}" x2="${FX + W / 2 + 4}" y2="${slitY}" stroke="${CUT}" stroke-width=".6"/>
  ${label(FX + W / 2, slitY - 4, 'Schlitz einschneiden', 0, 2.2, '#fff')}`;

// Rücken: steht nach dem Falten auf dem Kopf, darum um 180° gedreht
const qr = QR.replace('<svg', `<svg x="${FX + W / 2 - 11}" y="${yBack + 19}" width="22" height="22"`);
const back = `<g transform="rotate(180 ${FX + W / 2} ${yBack + H / 2})">
  <rect x="${FX + W / 2 - 12.5}" y="${yBack + 17.5}" width="25" height="25" rx="2" fill="#fff"/>${qr}
  <text x="${FX + W / 2}" y="${yBack + 10}" font-family="Syne" font-size="6" fill="#fff" text-anchor="middle">LernWerk</text>
  <text x="${FX + W / 2}" y="${yBack + 48}" font-size="2.6" fill="#fff" text-anchor="middle">lernwerk-fwspf.de</text></g>`;

// Boden: Name des Bastlers
const bottom = `<text x="${FX + W / 2}" y="${yBot + 14}" font-family="Syne" font-size="4" fill="#fff" text-anchor="middle">Hallo, ich bin Lernie!</text>
  <text x="${FX + 6}" y="${yBot + 27}" font-size="2.6" fill="#fff">Gebaut von:</text>
  <line x1="${FX + 6}" y1="${yBot + 35}" x2="${FX + W - 6}" y2="${yBot + 35}" stroke="#fff" stroke-width=".3"/>`;

// Seitenwände: kleine Herzen als Deko
const heart = (cx, cy) => `<path transform="translate(${cx} ${cy}) scale(.35)" d="M0 6 C-12 -4 -6 -14 0 -7 C6 -14 12 -4 0 6Z" fill="#FF8FA0" opacity=".8"/>`;

// Antenne: 2 Teile, Rücken an Rücken kleben; Lasche durch den Schlitz stecken und innen umknicken
const antenna = (x, y) => `<g transform="translate(${x} ${y})">
  <rect x="3" y="28" width="8" height="10" fill="#fff" stroke="${CUT}" stroke-width=".3"/>
  <rect x="5" y="12" width="4" height="16.3" fill="${DARK}" stroke="${CUT}" stroke-width=".3"/>
  <circle cx="7" cy="7" r="6.5" fill="${YEL}" stroke="${CUT}" stroke-width=".3"/><circle cx="7" cy="7" r="5.6" fill="none" stroke="${DARK}" stroke-width=".9"/>
  <line x1="3" y1="28" x2="11" y2="28" stroke="${DARK}" stroke-width=".35" stroke-dasharray="1.2 .8"/>
  <text x="7" y="33" font-size="1.8" fill="#6B6660" text-anchor="middle">Lasche</text></g>`;

// Füße: dunkle Ovale, die hintere Hälfte unter den Boden kleben
const foot = (x, y) => `<g transform="translate(${x} ${y})">
  <ellipse cx="13" cy="7" rx="13" ry="7" fill="${DARK}" stroke="${CUT}" stroke-width=".3"/>
  <line x1="0.5" y1="7" x2="25.5" y2="7" stroke="#fff" stroke-width=".3" stroke-dasharray="1.2 .8"/>
  <text x="13" y="10.6" font-size="1.9" fill="#fff" text-anchor="middle">unter den Boden kleben</text></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297" font-family="system-ui, Segoe UI, Roboto, Arial, sans-serif">
  ${parts.join('')}${folds.join('')}${labels.join('')}
  ${face}${top}${back}${bottom}
  ${heart(X + D / 2, yFront + H / 2)}${heart(RX + D / 2, yFront + H / 2)}
  <text x="12" y="${yTop + 6}" font-family="Syne" font-size="7" fill="${RED}">Lernie</text>
  <text x="12" y="${yTop + 13}" font-family="Syne" font-size="4.2" fill="${CUT}">zum Basteln</text>
  ${label(25, yBot + 18, 'Antenne (2 Teile)', 0, 2.6, CUT)}
  ${antenna(11, yBot + 22)}${antenna(28, yBot + 22)}
  ${label(RX + 25, yBot + 18, 'Füße (2 Teile)', 0, 2.6, CUT)}
  ${foot(RX + 11, yBot + 24)}${foot(RX + 11, yBot + 42)}
</svg>`;

const steps = [
  'Auf festes Papier drucken (160–200 g/m², Farbe, <b>Größe 100 %</b>).',
  'Alle Teile an den <b>durchgezogenen Linien</b> ausschneiden. Den kurzen Schlitz im Deckel mit einem Cutter einschneiden (am besten mit einem Erwachsenen).',
  'Alle <b>gestrichelten Linien</b> vorfalzen: mit Lineal und einem leeren Kugelschreiber nachziehen, dann knicken.',
  '<b>Antenne:</b> beide Teile Rücken an Rücken zusammenkleben. Lasche von oben durch den Schlitz stecken, innen umknicken und festkleben.',
  '<b>Körper:</b> Seitenwände nach hinten falten, die weißen Laschen innen festkleben. Zum Schluss den Rücken schließen.',
  '<b>Füße:</b> die hintere Hälfte unter den Boden kleben, sodass die Ovale vorne herausschauen. Fertig ist dein Lernie!'
];

const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
@page { size: A4; margin: 0; }
body { width: 210mm; height: 297mm; position: relative; font-family: system-ui, 'Segoe UI', Roboto, Arial, sans-serif; color: #1C1B1A; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
svg { position: absolute; left: 0; top: 0; }
.how { position: absolute; left: 14mm; right: 14mm; top: 232mm; border-top: .3mm solid #E2DDD6; padding-top: 3.5mm; }
.how h3 { font: 700 4.2mm 'Syne'; color: ${RED}; margin-bottom: 2mm; }
.how ol { padding-left: 5mm; font-size: 3mm; line-height: 1.45; columns: 2; column-gap: 8mm; }
.how li { margin-bottom: 1.4mm; break-inside: avoid; } .how li::marker { color: ${RED}; font-weight: 700; }
.legend { position: absolute; right: 14mm; top: 233.5mm; font-size: 2.6mm; color: #6B6660; display: flex; gap: 4mm; align-items: center; }
.legend i { display: inline-block; width: 8mm; vertical-align: middle; margin-right: 1.2mm; }
</style></head><body>${svg}
<div class="how"><h3>So baust du Lernie</h3><ol>${steps.map(t => `<li>${t}</li>`).join('')}</ol></div>
<div class="legend"><span><i style="border-top:.35mm solid #1C1B1A"></i>schneiden</span><span><i style="border-top:.35mm dashed #9E0012"></i>falten</span><span><i style="height:3mm;border:.3mm solid #1C1B1A"></i>kleben (weiß)</span></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route(/^(?!file:|data:|about:)/, r => r.abort()); // nichts aus dem Netz
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: path.join(OUT, 'lernie-bastelbogen.pdf'), printBackground: true, preferCSSPageSize: true });
await page.setViewportSize({ width: 794, height: 1123 });
await page.screenshot({ path: path.join(OUT, 'build', 'lernie-bastelbogen.png') });
await browser.close();
console.log('fertig: material/lernie-bastelbogen.pdf');
