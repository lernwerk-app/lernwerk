// Erzeugt tester-karten.pdf: 10 Karten zum Ausschneiden mit QR-Code und Test-Link,
// dazu eine Liste, wer welche Nummer bekommen hat.
// Aufruf: node tester/make_cards.mjs
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');

const DIR = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://lernwerk-app.github.io/lernwerk/';
const ANZAHL = 10;

// Schrift einbetten, damit das PDF ohne Internet gleich aussieht
const syne = readFileSync(path.join(DIR, '../fonts/syne-700.woff2')).toString('base64');

const nummern = Array.from({ length: ANZAHL }, (_, i) => String(i + 1).padStart(2, '0'));

function karte(nr) {
  const link = BASE + '#test=' + nr;
  const qr = qrSvg(qrMatrix(link, 'M'), 2);
  return `
  <div class="card">
    <div class="left">
      <div class="brand"><span class="logo">L</span><span class="name">LERNWERK</span></div>
      <div class="nr"><small>Tester-Karte</small>Nr. ${nr}</div>
      <ol>
        <li><b>QR-Code scannen</b> oder Link eingeben</li>
        <li><b>1 Stunde</b> lang alles ausprobieren</li>
        <li>Auf <span class="pill">Jetzt bewerten</span> tippen – geht auch früher</li>
      </ol>
    </div>
    <div class="right">
      <div class="qr">${qr}</div>
      <div class="url">lernwerk-app.github.io<br>/lernwerk/#test=${nr}</div>
    </div>
  </div>`;
}

const zeilen = nummern.map(nr => `
  <tr><td class="n">${nr}</td><td class="mono">${BASE}#test=${nr}</td><td></td><td></td></tr>`).join('');

const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${syne}) format('woff2'); font-weight: 700; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, 'Segoe UI', Roboto, Arial, sans-serif; color: #1C1B1A; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 9mm 10mm; page-break-after: always; position: relative; }
.page:last-child { page-break-after: auto; }
.grid { display: grid; grid-template-columns: 95mm 95mm; grid-auto-rows: 55mm; }
/* gestrichelte Schnittlinien */
.card { border: 0.3mm dashed #B5B0AA; display: flex; padding: 5mm 4.5mm 4.5mm 5mm; gap: 3mm; position: relative; overflow: hidden; }
.card::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 2.2mm; background: #E2001A; }
.left { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.brand { display: flex; align-items: center; gap: 2mm; }
.logo { width: 6.5mm; height: 6.5mm; border-radius: 1.6mm; background: #E2001A; color: #fff; font: 700 4.2mm/6.5mm 'Syne'; text-align: center; }
.name { font: 700 3.6mm 'Syne'; letter-spacing: .5mm; }
.nr { font: 700 8.5mm/1 'Syne'; color: #E2001A; margin: 3mm 0 2.5mm; }
.nr small { display: block; font: 600 2.6mm system-ui, sans-serif; color: #6B6660; letter-spacing: .3mm; text-transform: uppercase; margin-bottom: 1mm; }
ol { list-style: none; counter-reset: s; font-size: 2.75mm; line-height: 1.3; }
ol li { counter-increment: s; position: relative; padding-left: 5mm; margin-bottom: 1.3mm; }
ol li::before { content: counter(s); position: absolute; left: 0; top: .1mm; width: 3.6mm; height: 3.6mm; border-radius: 50%; background: #1C1B1A; color: #fff; font: 700 2.3mm/3.6mm system-ui; text-align: center; }
.pill { background: #E2001A; color: #fff; border-radius: 3mm; padding: .2mm 1.6mm; font-weight: 700; white-space: nowrap; }
.right { width: 33mm; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.qr { width: 33mm; height: 33mm; }
.qr svg { width: 100%; height: 100%; display: block; }
.url { font: 2.15mm/1.3 ui-monospace, 'DejaVu Sans Mono', monospace; text-align: center; color: #45413C; margin-top: 1mm; }
.scissors { position: absolute; top: 3.5mm; left: 10mm; font-size: 3mm; color: #8A847D; }
h1 { font: 700 9mm 'Syne'; margin-bottom: 2mm; }
h1 span { color: #E2001A; }
.lead { font-size: 3.6mm; color: #45413C; margin-bottom: 7mm; line-height: 1.45; max-width: 170mm; }
table { width: 100%; border-collapse: collapse; font-size: 3.4mm; }
th { text-align: left; font-size: 2.8mm; text-transform: uppercase; letter-spacing: .3mm; color: #6B6660; border-bottom: .5mm solid #1C1B1A; padding: 2mm 2mm; }
td { border-bottom: .25mm solid #D8D3CD; padding: 0 2mm; height: 13mm; }
td.n { font: 700 5mm 'Syne'; color: #E2001A; width: 14mm; }
td.mono { font: 2.9mm ui-monospace, 'DejaVu Sans Mono', monospace; white-space: nowrap; width: 1%; }
.tips { margin-top: 8mm; font-size: 3.3mm; line-height: 1.5; color: #45413C; }
.tips b { color: #1C1B1A; }
</style></head><body>
<div class="page">
  <div class="scissors">✂ an den gestrichelten Linien ausschneiden</div>
  <div class="grid" style="margin-top:3mm">${nummern.map(karte).join('')}</div>
</div>
<div class="page">
  <h1>Tester-Liste <span>LernWerk</span></h1>
  <p class="lead">Jede Karte hat einen eigenen Link. So weißt du bei jeder Feedback-Mail („Tester 07“), von wem sie kommt.
    Trag hier ein, wer welche Karte bekommen hat, und hake ab, wenn das Feedback da ist.</p>
  <table>
    <thead><tr><th>Nr.</th><th>Link</th><th>Name</th><th style="width:22mm">Feedback ✓</th></tr></thead>
    <tbody>${zeilen}</tbody>
  </table>
  <div class="tips">
    <b>So läuft es:</b> Beim Öffnen des Links startet eine Testzeit von 60 Minuten. Unten rechts steht, wie viel Zeit noch bleibt,
    mit dem Knopf „Jetzt bewerten“. Nach einer Stunde öffnet sich die Bewertung von selbst.
    „Per E-Mail senden“ öffnet das E-Mail-Programm des Testers mit fertigem Text – er muss nur noch auf „Senden“ tippen.
    Ohne E-Mail-Programm kann man den Text kopieren und dir anders schicken.
  </div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: path.join(DIR, 'tester-karten.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
// Vorschaubild der ersten Seite
await page.setViewportSize({ width: 794, height: 1123 });
await page.screenshot({ path: path.join(DIR, 'tester-karten-vorschau.png'), clip: { x: 0, y: 0, width: 794, height: 1123 } });
await browser.close();
console.log('fertig: tester/tester-karten.pdf');
