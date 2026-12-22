// Runde Aufkleber für den Kreisstanzer 1 3/8" (34,9 mm) – 3 Seiten in material/sticker-stanzer.pdf:
//   Seite 1: Lernie mit Gefühlen („Super!“, „Weiter so!“ …) – zum Loben und Verschenken
//   Seite 2: QR-Code zur App („Lernen? Scan mich!“) – für Federmäppchen, Laptop, Pinnwand
//   Seite 3: Sprüche fürs Lernen („Prüfungsmodus: AN“, „Lernen > Scrollen“ …)
// Jeder Kreis wird 40 mm groß gedruckt: die Hintergrundfarbe läuft 2,5 mm über den Schnitt hinaus,
// Bild und Schrift bleiben mind. 3 mm innerhalb – ein leicht verrutschter Stanzer fällt nicht auf.
// 28 Stück pro Seite in versetzten Reihen, mind. 12 mm Blattrand, 10-cm-Kontroll-Linie.
// Aufruf: node material/make_sticker.mjs
import { createRequire } from 'module';
import { readFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'material');
mkdirSync(path.join(OUT, 'build'), { recursive: true });
const b64 = f => readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
const RED = '#E2001A', INK = '#1C1B1A';
const F = `font-family="Syne" font-weight="700"`;

// ---------- Lernie (nach video/lernie.svg, Koordinaten 0–120) mit wechselnden Augen und Mund ----------
function lernie({ augen = 'auf', mund = 'lachen', extra = '' } = {}) {
  const auge = (cx, art) => {
    if (art === 'zu') return `<path d="M${cx - 7} 62 q7 6 14 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (art === 'zwinker') return `<path d="M${cx - 7} 63 q7 -6 14 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (art === 'stern') { const p = []; for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 3.6 : 8.5; p.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (61.7 + r * Math.sin(a)).toFixed(2)); } return `<polygon points="${p.join(' ')}" fill="#FFEC00" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`; }
    const dy = art === 'hoch' ? -3 : 1, dx = art === 'hoch' ? 1.5 : 1;
    return `<circle cx="${cx}" cy="61.72" r="8" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${cx + dx}" cy="${61.72 + dy}" r="4" fill="${INK}"/><circle cx="${cx + dx + 2}" cy="${58.72 + dy}" r="1.44" fill="#fff"/>`;
  };
  const [l, r] = Array.isArray(augen) ? augen : [augen, augen];
  const muender = {
    lachen: `<path d="M52 81.52 q8 9 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    gross: `<path d="M49 79 q11 15 22 0 z" fill="${INK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M54 85.5 q6 4 12 0" stroke="#FF8FA0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="60" cy="83" rx="4" ry="5" fill="${INK}"/>`,
    schief: `<path d="M52 83 q8 -3 16 -2" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  };
  return `<path d="M60 34 v-12" stroke="#9E0012" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="19" r="5" fill="#FFEC00" stroke="#9E0012" stroke-width="2"/>
    <ellipse cx="41" cy="102" rx="10" ry="5" fill="#9E0012"/><ellipse cx="79" cy="102" rx="10" ry="5" fill="#9E0012"/>
    <rect x="22" y="34" width="76" height="66" rx="24" fill="${RED}" stroke="#9E0012" stroke-width="3"/>
    <circle cx="36" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/><circle cx="84" cy="78.5" r="4" fill="#FF8FA0" opacity=".8"/>
    ${auge(44, l)}${auge(76, r)}${muender[mund]}${extra}`;
}
// Ein Aufkleber: Hintergrund über den Schnitt hinaus (r 50 = 20 mm), Inhalt im Kreis r 38 (15 mm)
const kreis = (bg, inhalt) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${bg}"/>${inhalt}</svg>`;
const unterText = (txt, farbe, groesse = 10) => `<text x="50" y="77" text-anchor="middle" ${F} font-size="${groesse}" fill="${farbe}">${txt}</text>`;
const LERNIE = [
  ['#FFE45C', { augen: 'stern', mund: 'gross' }, 'Super!'],
  ['#BFE3FF', { augen: ['auf', 'zwinker'], mund: 'lachen' }, 'Weiter so!'],
  ['#C8F2D4', { augen: 'auf', mund: 'lachen', extra: `<path d="M100 40 q5 8 0 11 q-5 -3 0 -11z" fill="#5BB8F5"/>` }, 'Fast da!'],
  ['#FFD3DA', { augen: 'zu', mund: 'gross', extra: `<g transform="translate(84 16)"><circle cx="0" cy="0" r="7" fill="#FFEC00" stroke="${INK}" stroke-width="1.6"/><rect x="-3" y="6" width="6" height="4" rx="1" fill="${INK}"/><path d="M-12 -4h-4M12 -4h4M0 -12v-4M-9 -11l-3-3M9 -11l3-3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>` }, 'Kapiert!'],
  ['#E3D7FF', { augen: 'hoch', mund: 'o', extra: `<text x="96" y="30" ${F} font-size="24" fill="${INK}">?</text>` }, 'Hmm …?'],
  ['#FFE0C2', { augen: 'zu', mund: 'schief', extra: `<text x="92" y="30" ${F} font-size="13" fill="${INK}">z</text><text x="102" y="19" ${F} font-size="9" fill="${INK}">z</text>` }, 'Pause!']
].map(([bg, opt, txt]) => kreis(bg, `<g transform="translate(28.4 15) scale(.36)">${lernie(opt)}</g>${unterText(txt, INK, 8.6)}`));

// ---------- QR-Code zur App ----------
const QR = qrSvg(qrMatrix('https://lernwerk-fwspf.de/', 'M'), 2).replace('<svg ', '<svg x="33" y="31" width="34" height="34" ');
const qrSticker = (bg, vorne, oben, unten) => kreis(bg, `<rect x="31" y="29" width="38" height="38" rx="4.5" fill="#fff"/>${QR}
  <text x="50" y="25.5" text-anchor="middle" ${F} font-size="7.6" fill="${vorne}">${oben}</text>
  <text x="50" y="76.5" text-anchor="middle" ${F} font-size="7.6" fill="${vorne}">${unten}</text>`);
const QRS = [qrSticker(RED, '#fff', 'Lernen?', 'Scan mich!'), qrSticker(INK, '#fff', 'LernWerk', 'Gratis!'), qrSticker('#FFE45C', INK, 'Test?', 'Scan mich!')];

// ---------- Sprüche ----------
const logo = (x, y, s, bg, fg) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .24}" fill="${bg}"/><text x="${x + s / 2}" y="${y + s * .78}" text-anchor="middle" ${F} font-size="${s * .8}" fill="${fg}">L</text>`;
const zeilen = (z, farbe, groesse, y0) => z.map((t, i) => `<text x="50" y="${y0 + i * groesse * 1.08}" text-anchor="middle" ${F} font-size="${groesse}" fill="${farbe}">${t}</text>`).join('');
const SPRUECHE = [
  kreis(INK, `${zeilen(['PRÜFUNGS-'], '#fff', 9.6, 41)}${zeilen(['MODUS:'], '#fff', 9.6, 51.5)}<rect x="35" y="56" width="30" height="13" rx="6.5" fill="${RED}"/>${zeilen(['AN'], '#fff', 10, 66)}${logo(45, 73, 10, '#fff', RED)}`),
  kreis('#FFE45C', `${zeilen(['Heute', 'schon', 'gelernt?'], INK, 11, 38)}${logo(45, 72, 10, RED, '#fff')}`),
  kreis('#2EBD6B', `<path d="M33 41 l11 11 l22 -22" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${zeilen(['Kapiert!'], '#fff', 13, 70)}`),
  kreis(RED, `${zeilen(['Klick –', 'und', 'kapiert!'], '#fff', 11.5, 38)}${logo(45, 72, 10, '#fff', RED)}`),
  kreis('#1D4ED8', `${zeilen(['Lernen'], '#fff', 12, 38)}<text x="50" y="57" text-anchor="middle" ${F} font-size="16" fill="#FFEC00">&gt;</text>${zeilen(['Scrollen'], '#fff', 12, 70)}`),
  kreis('#7E22CE', `${zeilen(['Noch 5', 'Minuten …', 'lernen!'], '#fff', 10.5, 39)}${logo(45, 72, 10, '#fff', '#7E22CE')}`)
];

// ---------- Blatt ----------
const DRUCK = 40, DX = 41.5, DY = 36, SP = 4, ZE = 7;
const breite = (SP - 1) * DX + DX / 2 + DRUCK, links = (210 - breite) / 2, oben = 19, unten = oben + (ZE - 1) * DY + DRUCK;
function blatt(titel, hinweis, designs) {
  let i = 0, kreise = '';
  for (let r = 0; r < ZE; r++) for (let c = 0; c < SP; c++, i++)
    kreise += `<div class="sp" style="left:${(links + c * DX + (r % 2 ? DX / 2 : 0)).toFixed(2)}mm;top:${(oben + r * DY).toFixed(2)}mm">${designs[i % designs.length]}</div>`;
  return `<div class="page"><div class="kopf"><b>${titel}</b>${hinweis}</div>${kreise}
    <div class="lineal">${Array.from({ length: 11 }, (_, j) => `<i class="${j % 5 ? '' : 'l'}" style="left:${j * 10}mm"></i>`).join('')}
    <span>= 10 cm? Sonst „Tatsächliche Größe / 100 %“ drucken. Kreis = ${DRUCK} mm, Stanzer 1 3/8" = 34,9 mm.</span></div></div>`;
}
const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
@font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-medium.woff2')}) format('woff2'); font-weight: 500; }
* { box-sizing: border-box; margin: 0; padding: 0; } @page { size: A4; margin: 0; }
body { font-family: 'Inter', system-ui, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; }
.kopf { position: absolute; left: ${links}mm; right: ${links}mm; top: 11mm; font-size: 2.9mm; color: #45413C; }
.kopf b { font: 700 3.4mm 'Syne'; color: ${INK}; margin-right: 2mm; }
.sp { position: absolute; width: ${DRUCK}mm; height: ${DRUCK}mm; } .sp > svg { width: 100%; height: 100%; display: block; }
.lineal { position: absolute; left: ${links}mm; top: ${unten + 3}mm; width: 100mm; height: 3mm; border-bottom: .3mm solid #555; }
.lineal i { position: absolute; bottom: 0; width: 0; height: 1.5mm; border-left: .3mm solid #555; } .lineal i.l { height: 3mm; }
.lineal span { position: absolute; left: 104mm; top: .3mm; white-space: nowrap; font-size: 2.5mm; color: #45413C; }
</style></head><body>
${blatt('Lernie-Aufkleber', 'Zum Loben, Belohnen und Verschenken. Stanzer umdrehen, Kreis mittig ins Fenster, drücken.', LERNIE)}
${blatt('QR-Aufkleber', 'Für Federmäppchen, Laptop und Pinnwand – der Code öffnet lernwerk-fwspf.de.', QRS)}
${blatt('Lern-Sprüche', 'Für Hefte, Ordner und den Schreibtisch.', SPRUECHE)}
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route(/^(?!data:|about:)/, r => r.abort()); // nichts aus dem Netz
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const zuNah = await page.evaluate(() => {
  const out = [];
  for (const sp of document.querySelectorAll('.sp')) {
    const svg = sp.querySelector('svg'), box = svg.getBoundingClientRect(), k = 100 / box.width;
    for (const el of svg.querySelectorAll('text, rect, polygon, path, ellipse')) {
      if (el.closest('svg') !== svg) continue; // QR-Code innen: steckt im weißen Feld
      const r = el.getBoundingClientRect();
      if (el.tagName === 'circle') continue;
      for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]) {
        const d = Math.hypot((x - box.left) * k - 50, (y - box.top) * k - 50);
        if (d > 39.5) { out.push((el.textContent || el.tagName + ':' + (el.getAttribute('d') || '').slice(0, 25)).trim().slice(0, 40) + ' ' + d.toFixed(1)); break; }
      }
    }
  }
  return [...new Set(out)];
});
if (zuNah.length) { console.error('Zu nah am Rand (sicher bis 39,5):', zuNah); process.exitCode = 1; }
await page.pdf({ path: path.join(OUT, 'sticker-stanzer.pdf'), printBackground: true, preferCSSPageSize: true });
// Vorschau: je ein Aufkleber jeder Sorte, ausgestanzt (34,9 mm), groß
await page.setContent(`<!DOCTYPE html><html><head><style>@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
  body { margin: 0; padding: 24px; display: grid; grid-template-columns: repeat(5, 230px); gap: 18px; background: #F5F3F0; width: max-content; }
  .c { width: 230px; height: 230px; border-radius: 50%; overflow: hidden; position: relative; box-shadow: 0 3px 10px rgba(0,0,0,.18); }
  .c > svg { position: absolute; width: ${230 * 40 / 34.925}px; height: ${230 * 40 / 34.925}px; left: 50%; top: 50%; transform: translate(-50%, -50%); }</style></head>
  <body>${[...LERNIE, ...QRS, ...SPRUECHE].map(s => `<div class="c">${s}</div>`).join('')}</body></html>`);
await page.evaluate(() => document.fonts.ready);
await page.setViewportSize({ width: 1300, height: 900 });
await page.screenshot({ path: path.join(OUT, 'build', 'sticker-vorschau.png'), fullPage: true });
await browser.close();
console.log('fertig: material/sticker-stanzer.pdf (+ build/sticker-vorschau.png)');
