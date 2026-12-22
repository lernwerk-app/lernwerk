// Runde Aufkleber für den Kreisstanzer 1 3/8" (34,9 mm) – 3 Seiten in material/sticker-stanzer.pdf:
//   Seite 1: Lernie mit Gefühlen („Super!“, „Weiter so!“ …) – zum Loben und Verschenken
//   Seite 2: QR-Code zur App („Lernen? Scan mich!“) – für Federmäppchen, Laptop, Pinnwand
//   Seite 3: Sprüche fürs Lernen („Prüfungsmodus: AN“, „Lernen > Scrollen“ …)
// Im Stil der App (weiß, Syne, rote Knöpfe, Pillen). Jeder Kreis wird 40 mm groß gedruckt: Weiß läuft über den Schnitt hinaus,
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
// Stil wie in der App: weiße Fläche (Weiß läuft über den Schnitt – Versatz unsichtbar), Syne-Überschriften,
// rote Knöpfe mit ▷, Hinweis-Pillen in den hellen Schulfarben (wie „● Zeit zum Wiederholen“), Linien-Icons in Rot.
const T = { // Farben aus app.html (:root)
  red: ['rgba(226,0,26,.08)', '#D10018', 'rgba(226,0,26,.35)'],
  green: ['#E2EFE5', '#2E6A3E', '#B5D6BE'], blue: ['#E5EEF8', '#33689E', '#BCD3EC'],
  yellow: ['#FFF7A3', '#7A6C00', '#E8D800'], peach: ['#FDE6DA', '#9C4520', '#F3B897']
};
const LINE = '#E7E4E0', MUTED = '#6B6966';
const I = `font-family="Inter" font-weight="600"`;
// Schnittlinie: dünner grauer Kreis genau in Stanzer-Größe (34,9 mm von 40 mm → r 43,66) – auch zum Ausschneiden mit der Schere
const SCHNITT_R = (34.925 / 2 / 40 * 100).toFixed(2);
const kreis = inhalt => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#fff"/>${inhalt}<circle class="schnitt" cx="50" cy="50" r="${SCHNITT_R}" fill="none" stroke="#9A958F" stroke-width=".45"/></svg>`;
const breiteText = (t, g, f = .6) => t.length * g * f; // grobe Textbreite (Inter ≈ 0,6 em pro Zeichen)
// Hinweis-Pille mit Punkt, Mitte bei (50, y)
function pille(y, text, farbe, g = 6) {
  const [bg, ink, rand] = T[farbe], w = breiteText(text, g) + 15, x = 50 - w / 2;
  return `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${g * 1.9}" rx="${g * .95}" fill="${bg}" stroke="${rand}" stroke-width=".6"/>
    <circle cx="${(x + 5.5).toFixed(1)}" cy="${y + g * .95}" r="1.4" fill="${ink}"/>
    <text x="${(x + 9).toFixed(1)}" y="${(y + g * 1.3).toFixed(1)}" ${I} font-size="${g}" fill="${ink}">${text}</text>`;
}
// roter Knopf mit Play-Dreieck wie „▷ Jetzt lernen“
function knopf(y, text, g = 5.6) {
  const w = breiteText(text, g) + 17, x = 50 - w / 2, h = g * 2.1;
  return `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="${h / 2}" fill="${RED}"/>
    <path d="M${(x + 6).toFixed(1)} ${y + h / 2 - 2.4}l4.2 2.4l-4.2 2.4z" fill="none" stroke="#fff" stroke-width=".9" stroke-linejoin="round"/>
    <text x="${(x + 13).toFixed(1)}" y="${(y + h * .68).toFixed(1)}" ${I} font-size="${g}" fill="#fff">${text}</text>`;
}
const titel = (zeilen, y0, g, farbe = INK) => zeilen.map((t, i) => `<text x="50" y="${y0 + i * g * 1.05}" text-anchor="middle" ${F} font-size="${g}" fill="${farbe}">${t}</text>`).join('');

const LERNIE = [
  [{ augen: 'stern', mund: 'gross' }, 'Super!', 'yellow'],
  [{ augen: ['auf', 'zwinker'], mund: 'lachen' }, 'Weiter so!', 'green'],
  [{ augen: 'auf', mund: 'lachen', extra: `<path d="M100 40 q5 8 0 11 q-5 -3 0 -11z" fill="#5BB8F5"/>` }, 'Fast da!', 'blue'],
  [{ augen: 'zu', mund: 'gross', extra: `<g transform="translate(82 22)"><circle cx="0" cy="0" r="6.5" fill="#FFEC00" stroke="${INK}" stroke-width="1.6"/><rect x="-3" y="6" width="6" height="4" rx="1" fill="${INK}"/><path d="M-12 -4h-4M12 -4h4M0 -12v-4M-9 -11l-3-3M9 -11l3-3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>` }, 'Kapiert!', 'red'],
  [{ augen: 'hoch', mund: 'o', extra: `<text x="93" y="36" ${F} font-size="22" fill="${INK}">?</text>` }, 'Hmm …?', 'peach'],
  [{ augen: 'zu', mund: 'schief', extra: `<text x="92" y="30" ${F} font-size="13" fill="${INK}">z</text><text x="102" y="19" ${F} font-size="9" fill="${INK}">z</text>` }, 'Pause!', 'blue']
].map(([opt, txt, farbe]) => kreis(`<g transform="translate(26.2 12) scale(.395)">${lernie(opt)}</g>${pille(62, txt, farbe, 6.4)}`));

// ---------- QR-Code zur App ----------
const QR = qrSvg(qrMatrix('https://lernwerk-fwspf.de/', 'M'), 2).replace('<svg ', '<svg x="35" y="29" width="30" height="30" ');
const qrSticker = (oben, knopfText) => kreis(`${titel([oben], 24.5, 8)}
  <rect x="33" y="27" width="34" height="34" rx="4" fill="#fff" stroke="${LINE}" stroke-width=".8"/>${QR}${knopf(64.5, knopfText)}`);
const QRS = [qrSticker('Lernen?', 'Scan mich'), qrSticker('Test?', 'Jetzt lernen'), qrSticker('LernWerk', 'Gratis')];

// ---------- Sprüche (wie Bausteine der App) ----------
const logo = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .24}" fill="${RED}"/><text x="${x + s / 2}" y="${y + s * .78}" text-anchor="middle" ${F} font-size="${s * .8}" fill="#fff">L</text>`;
const SPRUECHE = [
  // Schalter wie in den Einstellungen
  kreis(`${titel(['Prüfungs-', 'modus'], 38, 9.4)}
    <rect x="37" y="54" width="26" height="14" rx="7" fill="${RED}"/><circle cx="56" cy="61" r="5.2" fill="#fff"/>
    <text x="43.5" y="63.2" text-anchor="middle" ${I} font-size="5.4" fill="#fff">AN</text>`),
  kreis(`${pille(22.5, 'Zeit zum Lernen', 'red', 4.6)}${titel(['Heute schon', 'gelernt?'], 44.5, 8.4)}${knopf(60, 'Jetzt lernen')}`),
  // grüner Haken und voller Fortschrittsbalken
  kreis(`<circle cx="50" cy="31" r="11" fill="${T.green[0]}"/><path d="M44.5 31.5l4 4l7.5 -8" stroke="${T.green[1]}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${titel(['Kapiert!'], 56, 11)}<rect x="27" y="63" width="46" height="4" rx="2" fill="#6BAE7C"/>
    <text x="50" y="74" text-anchor="middle" ${I} font-size="4.6" fill="${MUTED}">100 % · Level up</text>`),
  kreis(`${logo(42, 18, 16)}${titel(['Klick –', 'und kapiert!'], 48, 8.6)}${pille(60, 'LernWerk', 'red', 5.2)}`),
  kreis(`${titel(['Lernen'], 37, 11)}<text x="50" y="52" text-anchor="middle" ${F} font-size="12" fill="${RED}">&gt;</text>
    ${titel(['Scrollen'], 67, 10, '#A8A49F')}<line x1="28" y1="63.5" x2="72" y2="63.5" stroke="${RED}" stroke-width="1.4" stroke-linecap="round"/>`),
  // Stoppuhr-Icon wie bei „Fokus“
  kreis(`<g fill="none" stroke="${RED}" stroke-width="1.8" stroke-linecap="round"><circle cx="50" cy="30" r="8.5"/><path d="M50 30v-4.5M50 30l3 2M47 18.5h6M50 18.5v3"/></g>
    ${titel(['Noch 5', 'Minuten!'], 50, 9)}<rect x="35" y="61" width="30" height="11" rx="5.5" fill="#fff" stroke="${LINE}" stroke-width=".8"/>
    <text x="50" y="68.6" text-anchor="middle" ${I} font-size="5.4" fill="${INK}">≈ 5 Min.</text>`)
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
    <span>= 10 cm? Graue Kreise = Schnittlinie. Sonst „Tatsächliche Größe / 100 %“ drucken. Kreis = ${DRUCK} mm, Stanzer 1 3/8" = 34,9 mm.</span></div></div>`;
}
const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
@font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-medium.woff2')}) format('woff2'); font-weight: 500; }
@font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-semibold.woff2')}) format('woff2'); font-weight: 600; }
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
${blatt('Lernie-Aufkleber', 'Zum Loben, Belohnen und Verschenken. Graue Linie = Schnitt: mit dem Stanzer (Kreis mittig ins Fenster) oder mit der Schere.', LERNIE)}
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
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-semibold.woff2')}) format('woff2'); font-weight: 600; }
  body { margin: 0; padding: 24px; display: grid; grid-template-columns: repeat(5, 230px); gap: 18px; background: #F5F3F0; width: max-content; }
  .c { width: 230px; height: 230px; border-radius: 50%; overflow: hidden; position: relative; box-shadow: 0 3px 10px rgba(0,0,0,.18); }
  .c .schnitt { display: none; }
  .c > svg { position: absolute; width: ${230 * 40 / 34.925}px; height: ${230 * 40 / 34.925}px; left: 50%; top: 50%; transform: translate(-50%, -50%); }</style></head>
  <body>${[...LERNIE, ...QRS, ...SPRUECHE].map(s => `<div class="c">${s}</div>`).join('')}</body></html>`);
await page.evaluate(() => document.fonts.ready);
await page.setViewportSize({ width: 1300, height: 900 });
await page.screenshot({ path: path.join(OUT, 'build', 'sticker-vorschau.png'), fullPage: true });
await browser.close();
console.log('fertig: material/sticker-stanzer.pdf (+ build/sticker-vorschau.png)');
