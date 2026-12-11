// Baut einen kurzen Trailer (ca. 30 s) aus dem fertigen Erklärvideo:
//   video/lernwerk-trailer.mp4           – quer 1920 × 1080
//   video/lernwerk-trailer-vertical.mp4  – hoch 1080 × 1920 (für Handy, Status, Story)
// Es werden nur ganze Sätze des Sprechers genommen (Zeiten aus lernwerk-promo.srt), am Ende kommt ein Bild mit QR-Code.
// Vorher: node video/make_video.mjs (beide Videos müssen schon da sein). Aufruf: node video/make_trailer.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require('../qr.js');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '..');
const BUILD = path.join(DIR, 'build/trailer');
mkdirSync(BUILD, { recursive: true });

// Untertitel-Nummern der Sätze, die in den Trailer kommen (in dieser Reihenfolge)
const PICK = [1, 6, 18, 33, 36, [46, 47]];
const END_SEC = 3.5; // Länge des Schlussbilds

// Zeiten aus der SRT-Datei lesen
const toSec = t => { const [h, m, s] = t.replace(',', '.').split(':'); return +h * 3600 + +m * 60 + +s; };
const srt = {};
for (const block of readFileSync(path.join(DIR, 'lernwerk-promo.srt'), 'utf8').trim().split(/\r?\n\r?\n/)) {
  const [nr, time] = block.split(/\r?\n/);
  const [a, b] = time.split(' --> ').map(toSec);
  srt[+nr] = [a, b];
}
const clips = PICK.map(p => {
  const [first, last] = Array.isArray(p) ? p : [p, p];
  return [Math.max(0, srt[first][0] - 0.15), srt[last][1] + 0.25]; // kleiner Rand, damit kein Wort abgeschnitten wird
});

// Schlussbild mit QR-Code als PNG
const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');
const QR = qrSvg(qrMatrix('https://lernwerk-fwspf.de/', 'M'), 2);
async function endCard(w, h, file) {
  const tall = h > w, u = tall ? w / 100 : h / 100; // Einheit: 1 % der kürzeren Seite
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: ${w}px; height: ${h}px; background: #E2001A; color: #fff; font-family: system-ui, Arial, sans-serif;
         display: flex; flex-direction: ${tall ? 'column' : 'row'}; align-items: center; justify-content: center; gap: ${8 * u}px; text-align: ${tall ? 'center' : 'left'}; }
  .brand { display: flex; align-items: center; gap: ${2.5 * u}px; font: 700 ${9 * u}px 'Syne'; justify-content: ${tall ? 'center' : 'flex-start'}; }
  .logo { width: ${11 * u}px; height: ${11 * u}px; border-radius: ${2.8 * u}px; background: #fff; color: #E2001A; display: grid; place-items: center; font-size: ${7.5 * u}px; }
  p { font-size: ${4.4 * u}px; font-weight: 600; margin-top: ${3 * u}px; line-height: 1.4; }
  .url { font: 700 ${5.2 * u}px 'Syne'; margin-top: ${4 * u}px; }
  .qr { width: ${38 * u}px; height: ${38 * u}px; background: #fff; padding: ${1.5 * u}px; border-radius: ${2 * u}px; } .qr svg { width: 100%; height: 100%; display: block; }
  </style></head><body><div><div class="brand"><span class="logo">L</span>LernWerk</div>
  <p>Kostenlos · ohne Konto · offline</p><div class="url">lernwerk-fwspf.de</div></div><div class="qr">${QR}</div></body></html>`;
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.route(/^(?!file:|data:|about:)/, r => r.abort()); // nichts aus dem Netz
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
  await page.close();
}
const browser = await chromium.launch();
await endCard(1920, 1080, path.join(BUILD, 'ende-quer.png'));
await endCard(1080, 1920, path.join(BUILD, 'ende-hoch.png'));
await browser.close();

// Jeden Ausschnitt einzeln schneiden (spart Speicher), Ton kurz ein- und ausblenden, dann mit dem Schlussbild verbinden
const ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2'];
const ff = args => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit' });
function build(src, endPng, out, w, h, tag) {
  const list = [];
  clips.forEach(([a, b], i) => {
    const d = b - a, f = path.join(BUILD, `${tag}-${i}.mp4`);
    ff(['-ss', a.toFixed(3), '-i', src, '-t', d.toFixed(3), '-af', `afade=t=in:d=0.05,afade=t=out:st=${(d - 0.08).toFixed(3)}:d=0.08`, ...ENC, f]);
    list.push(f);
  });
  const f = path.join(BUILD, `${tag}-ende.mp4`);
  ff(['-loop', '1', '-t', String(END_SEC), '-i', endPng, '-f', 'lavfi', '-t', String(END_SEC), '-i', 'anullsrc=r=48000:cl=stereo',
    '-vf', `scale=${w}:${h}`, ...ENC, '-shortest', f]);
  list.push(f);
  const txt = path.join(BUILD, `${tag}.txt`);
  writeFileSync(txt, list.map(x => `file '${x}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', txt, '-c', 'copy', '-movflags', '+faststart', out]);
  console.log('fertig:', path.relative(ROOT, out));
}
build(path.join(DIR, 'lernwerk-promo.mp4'), path.join(BUILD, 'ende-quer.png'), path.join(DIR, 'lernwerk-trailer.mp4'), 1920, 1080, 'quer');
build(path.join(DIR, 'lernwerk-promo-vertical.mp4'), path.join(BUILD, 'ende-hoch.png'), path.join(DIR, 'lernwerk-trailer-vertical.mp4'), 1080, 1920, 'hoch');
