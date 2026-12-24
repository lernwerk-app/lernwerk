// Dritter Social-Media-Beitrag: „Neujahrsvorsatz: Lernen > Scrollen“ – Start des Merch-Shops (zum Jahreswechsel)
//   material/social/post-3/instagram-1..6.png – Karussell 4:5 im Stil der App, Motive aus material/merch/motive
//   material/social/post-3/story.png           – Instagram-Story 9:16 mit Platz für den Link-Sticker
//   material/social/post-3/video-9x16.mp4      – 14 s Bilderfolge (TikTok, Reels, Shorts), ohne Musik: Musik in der App wählen
//   material/social/post-3/titelbild.png       – Titelbild für das Video
//   material/social/post-3/texte.txt           – Beschreibungen
// Produkte sind gezeichnete Umrisse (nur Vorschau). Echte Produktfotos aus dem Shop können die Bilder 2–5 ersetzen.
// Aufruf: node material/make_post3.mjs  (vorher make_merch.mjs)
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { execFileSync } from 'child_process';
import path from 'path';
import { ROOT } from './fakten.mjs';
import { lernie } from './lernie-figur.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = path.join(ROOT, 'material/social/post-3'), TMP = path.join(ROOT, 'material/build/post3-tmp');
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(OUT, { recursive: true });
const SHOP = 'lernwerk-merch.myspreadshop.de';
const b64 = f => readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
const mot = n => 'data:image/png;base64,' + readFileSync(path.join(ROOT, 'material/merch/motive', n + '.png')).toString('base64');
const RED = '#E2001A', INK = '#1C1B1A', BG = '#F5F4F2', MUTED = '#6B6966';
const CSS = `@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-semibold.woff2')}) format('woff2'); font-weight: 600; }
  * { margin: 0; padding: 0; box-sizing: border-box; } body { overflow: hidden; color: ${INK}; font-family: 'Inter'; font-weight: 600; }
  .syne { font-family: 'Syne'; font-weight: 700; }
  .pill { display: inline-flex; align-items: center; gap: .55em; border-radius: 99px; padding: .45em 1em; border: 2px solid; }
  .pill::before { content: ''; width: .45em; height: .45em; border-radius: 50%; background: currentColor; }
  .btn { display: inline-flex; align-items: center; gap: .6em; background: ${RED}; color: #fff; border-radius: 99px; padding: .6em 1.3em; box-shadow: 0 10px 30px rgba(226,0,26,.3); }
  .btn::before { content: ''; border-left: .62em solid #fff; border-top: .38em solid transparent; border-bottom: .38em solid transparent; }`;
const LOGO = (s, bg = RED, fg = '#fff') => `<svg viewBox="0 0 512 512" width="${s}" height="${s}"><rect width="512" height="512" rx="96" fill="${bg}"/><path d="M176 112h64v232h120v56H176z" fill="${fg}"/></svg>`;
const fig = (o, s) => `<svg viewBox="2 2 116 116" width="${s}" height="${s}">${lernie(o)}</svg>`;
const PILLE = { red: 'background:#FCE3E6;color:#D10018;border-color:#F5B5BE', blue: 'background:#E5EEF8;color:#33689E;border-color:#BCD3EC',
  green: 'background:#E2EFE5;color:#2E6A3E;border-color:#B5D6BE', yellow: 'background:#FFF7A3;color:#7A6C00;border-color:#E8D800' };

// ----- Produkt-Umrisse (Fläche 600 × 640) mit Motiv -----
const schatten = '<ellipse cx="300" cy="625" rx="230" ry="14" fill="rgba(0,0,0,.08)"/>';
const shirt = (farbe, motiv, w = 190, y = 190) => `<div style="position:relative;width:600px;height:640px">
  <svg viewBox="0 0 600 640" width="600" height="640" style="position:absolute;inset:0">${schatten}
  <path d="M200 40 Q300 95 400 40 L555 110 L505 250 L445 225 L445 610 L155 610 L155 225 L95 250 L45 110 Z" fill="${farbe}" stroke="rgba(0,0,0,.12)" stroke-width="3" stroke-linejoin="round"/>
  <path d="M200 40 Q300 95 400 40 Q300 125 200 40Z" fill="rgba(0,0,0,.12)"/></svg>
  <img src="${motiv}" style="position:absolute;left:${300 - w / 2}px;top:${y}px;width:${w}px"></div>`;
const hoodie = (farbe, motiv, w = 200, y = 230) => `<div style="position:relative;width:600px;height:640px">
  <svg viewBox="0 0 600 640" width="600" height="640" style="position:absolute;inset:0">${schatten}
  <path d="M215 70 Q235 15 300 15 Q365 15 385 70 L540 135 L560 560 L490 570 L470 300 L455 300 L455 610 L145 610 L145 300 L130 300 L110 570 L40 560 L60 135 Z" fill="${farbe}" stroke="rgba(0,0,0,.12)" stroke-width="3" stroke-linejoin="round"/>
  <path d="M225 75 Q300 165 375 75" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="6"/><path d="M280 120v70M320 120v70" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-linecap="round"/>
  <path d="M190 470 h220 v90 h-220z" fill="rgba(0,0,0,.08)"/></svg>
  <img src="${motiv}" style="position:absolute;left:${300 - w / 2}px;top:${y}px;width:${w}px"></div>`;
const tasse = (motiv, w = 280) => `<div style="position:relative;width:600px;height:640px">
  <svg viewBox="0 0 600 640" width="600" height="640" style="position:absolute;inset:0">${schatten}
  <path d="M470 250 q95 0 95 105 q0 105 -95 105" fill="none" stroke="#e9e7e4" stroke-width="34"/>
  <path d="M90 150 h380 v400 q0 60 -60 60 h-260 q-60 0 -60 -60z" fill="#fff" stroke="rgba(0,0,0,.1)" stroke-width="3"/>
  <ellipse cx="280" cy="150" rx="190" ry="26" fill="#f1efec" stroke="rgba(0,0,0,.1)" stroke-width="3"/></svg>
  <img src="${motiv}" style="position:absolute;left:${280 - w / 2}px;top:300px;width:${w}px"></div>`;

// ----- Karussell -----
const SL = (inner, n) => `<div style="width:1080px;height:1350px;background:${BG};position:relative;overflow:hidden">${inner}
  <div style="position:absolute;left:80px;right:80px;bottom:56px;display:flex;justify-content:space-between;align-items:center">
  <div style="display:flex;align-items:center;gap:14px;font:700 34px 'Syne'">${LOGO(50)}LernWerk Merch</div><span style="font-size:28px;color:${MUTED}">${n} / 6</span></div></div>`;
const kopf = (pille, farbe, titel, sub) => `<div style="position:absolute;left:80px;right:80px;top:80px"><span class="pill" style="font-size:30px;${PILLE[farbe]}">${pille}</span>
  <div class="syne" style="font-size:84px;line-height:1.04;margin-top:28px">${titel}</div>${sub ? `<div style="font-size:36px;color:${MUTED};margin-top:18px">${sub}</div>` : ''}</div>`;
const produkt = (p, top = 470) => `<div style="position:absolute;left:50%;top:${top}px;transform:translateX(-50%)">${p}</div>`;
const slides = [
  `<div style="width:1080px;height:1350px;background:${RED};color:#fff;position:relative;overflow:hidden;padding:110px 90px">
    <span class="pill" style="font-size:32px;color:#fff;border-color:rgba(255,255,255,.6);background:rgba(255,255,255,.12)">Vorsatz für 2027</span>
    <div class="syne" style="font-size:150px;line-height:1;margin-top:70px">Lernen &gt;</div>
    <div class="syne" style="font-size:150px;line-height:1;margin-top:20px;position:relative;display:inline-block">Scrollen<i style="position:absolute;left:-14px;right:-14px;top:50%;height:22px;background:#fff;border-radius:11px"></i></div>
    <div style="font-size:46px;line-height:1.35;margin-top:70px">… und jetzt auch zum Anziehen.<br>Wischen →</div>
    <div style="position:absolute;right:60px;bottom:60px">${fig({ augen: 'stern', mund: 'gross' }, 320)}</div></div>`,
  SL(kopf('Neu: LernWerk Merch', 'red', 'Lernen &gt; Scrollen', 'Hoodie für alle, die das Handy öfter weglegen.') + produkt(hoodie('#26303d', mot('lernen-statt-scrollen-dunkel'), 230, 250)), 2),
  SL(kopf('Mit Lernie', 'yellow', 'Kapiert!', 'Für alle, bei denen der Groschen gefallen ist.') + produkt(hoodie('#d9d6d0', mot('kapiert-hell'), 170, 215)), 3),
  SL(kopf('Für die Prüfungszeit', 'blue', 'Prüfungsmodus: AN', 'Die Tasse für lange Lernabende ☕') + produkt(tasse(mot('pruefungsmodus-an-hell'), 300)), 4),
  SL(kopf('Klassiker', 'green', 'Klick – und kapiert!', 'Shirts in Weiß und Schwarz.') + `<div style="position:absolute;left:0;right:0;top:500px;display:flex;justify-content:center;gap:0">
    <div style="transform:scale(.8);margin:0 -60px">${shirt('#fff', mot('klick-und-kapiert-hell'), 200, 200)}</div>
    <div style="transform:scale(.8);margin:0 -60px">${shirt('#1d1d1f', mot('lernie'), 170, 190)}</div></div>`, 5),
  `<div style="width:1080px;height:1350px;background:${BG};position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 90px">
    ${fig({ augen: 'zu', mund: 'gross', extra: '' }, 260)}
    <div class="syne" style="font-size:96px;margin-top:30px">LernWerk Merch</div>
    <div style="font-size:40px;line-height:1.4;margin-top:30px;color:${MUTED}">Shirts · Hoodies · Tassen · Caps · Sticker<br>Gedruckt erst, wenn du bestellst.</div>
    <div style="margin-top:50px;font-size:44px"><span class="btn">Zum Shop</span></div>
    <div style="font-size:36px;margin-top:40px">${SHOP}<br><span style="color:${MUTED}">Link in der Bio</span></div>
    <div style="font-size:30px;margin-top:40px;color:${MUTED}">Die App bleibt natürlich kostenlos – ohne Konto, ohne Werbung.</div></div>`,
];

const browser = await chromium.launch();
async function bild(file, w, h, body) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.route(/^(?!data:|about:)/, r => r.abort());
  await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file });
  await p.close();
}
for (const [i, s] of slides.entries()) await bild(path.join(OUT, `instagram-${i + 1}.png`), 1080, 1350, s);
console.log('fertig: material/social/post-3/instagram-1..6.png');

// ----- Story 9:16 (unten Platz für den Link-Sticker) -----
await bild(path.join(OUT, 'story.png'), 1080, 1920, `<div style="width:1080px;height:1920px;background:${BG};position:relative;text-align:center">
  <div style="position:absolute;left:0;right:0;top:200px"><span class="pill" style="font-size:34px;${PILLE.red}">Neu</span>
    <div class="syne" style="font-size:120px;line-height:1.02;margin-top:30px">LernWerk<br><span style="color:${RED}">Merch</span></div></div>
  <div style="position:absolute;left:50%;top:640px;transform:translateX(-50%) scale(1.15)">${hoodie('#26303d', mot('lernen-statt-scrollen-dunkel'), 230, 250)}</div>
  <div style="position:absolute;left:0;right:0;top:1420px;font-size:44px">Gedruckt erst, wenn du bestellst.</div>
  <div style="position:absolute;left:140px;right:140px;top:1540px;height:150px;border:4px dashed #C9C4BE;border-radius:40px;display:flex;align-items:center;justify-content:center;font-size:34px;color:${MUTED}">Link-Sticker hierhin ↓</div></div>`);
console.log('fertig: material/social/post-3/story.png');

// ----- Titelbild + Video-Bilder (9:16) -----
const hoch = (inner, bg = BG) => `<div style="width:1080px;height:1920px;background:${bg};position:relative;overflow:hidden">${inner}</div>`;
const V = [
  hoch(`<div style="position:absolute;left:90px;right:90px;top:380px;color:#fff"><div class="syne" style="font-size:96px">Vorsatz 2027:</div>
    <div class="syne" style="font-size:170px;line-height:1;margin-top:60px">Lernen &gt;</div>
    <div class="syne" style="font-size:170px;line-height:1;margin-top:20px;position:relative;display:inline-block">Scrollen<i style="position:absolute;left:-14px;right:-14px;top:50%;height:24px;background:#fff;border-radius:12px"></i></div></div>
    <div style="position:absolute;left:50%;bottom:260px;transform:translateX(-50%)">${fig({ augen: 'stern', mund: 'gross' }, 380)}</div>`, RED),
  hoch(`<div class="syne" style="position:absolute;left:0;right:0;top:240px;text-align:center;font-size:110px">Jetzt auch<br>zum Anziehen.</div>
    <div style="position:absolute;left:50%;top:680px;transform:translateX(-50%) scale(1.3)">${hoodie('#26303d', mot('lernen-statt-scrollen-dunkel'), 230, 250)}</div>`),
  hoch(`<div class="syne" style="position:absolute;left:0;right:0;top:240px;text-align:center;font-size:130px">Kapiert!</div>
    <div style="position:absolute;left:50%;top:620px;transform:translateX(-50%) scale(1.3)">${hoodie('#d9d6d0', mot('kapiert-hell'), 170, 215)}</div>`),
  hoch(`<div class="syne" style="position:absolute;left:0;right:0;top:240px;text-align:center;font-size:100px">Prüfungsmodus:<br><span style="color:${RED}">AN</span></div>
    <div style="position:absolute;left:50%;top:700px;transform:translateX(-50%) scale(1.3)">${tasse(mot('pruefungsmodus-an-hell'), 300)}</div>`),
  hoch(`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:0 80px">
    ${LOGO(220, '#fff', RED)}<div class="syne" style="font-size:120px;margin-top:50px">LernWerk Merch</div>
    <div style="font-size:52px;margin-top:40px">Link in der Bio</div><div style="font-size:40px;margin-top:24px;opacity:.9">${SHOP}</div></div>`, RED),
];
for (const [i, s] of V.entries()) await bild(path.join(TMP, `v${i}.png`), 1080, 1920, s);
await bild(path.join(OUT, 'titelbild.png'), 1080, 1920, hoch(`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff">
  <span class="pill" style="font-size:40px;color:#fff;border-color:rgba(255,255,255,.6);background:rgba(255,255,255,.12)">Neu</span>
  <div class="syne" style="font-size:150px;line-height:1;margin-top:50px">LernWerk<br>Merch</div>
  <div style="margin-top:60px">${fig({ augen: 'stern', mund: 'gross' }, 340)}</div></div>`, RED));
await browser.close();
console.log('fertig: material/social/post-3/titelbild.png');

// Bilderfolge: je Bild 2,6 s (letztes 3,6 s), Überblendung 0,4 s, sanfter Zoom
const DAUER = [2.6, 2.6, 2.6, 2.6, 3.6], X = 0.4;
const inp = [], fl = [];
DAUER.forEach((d, i) => {
  inp.push('-loop', '1', '-framerate', '30', '-t', String(d + X), '-i', path.join(TMP, `v${i}.png`));
  fl.push(`[${i}:v]scale=1188:2112,zoompan=z='min(1+on/900,1.1)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,format=yuv420p[s${i}]`);
});
let last = 's0', t = DAUER[0];
for (let i = 1; i < DAUER.length; i++) { fl.push(`[${last}][s${i}]xfade=transition=slideleft:duration=${X}:offset=${(t - X / 2).toFixed(2)}[x${i}]`); last = `x${i}`; t += DAUER[i]; }
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inp, '-f', 'lavfi', '-t', t.toFixed(2), '-i', 'anullsrc=r=48000:cl=stereo',
  '-filter_complex', fl.join(';'), '-map', `[${last}]`, '-map', `${DAUER.length}:a`, '-t', t.toFixed(2),
  '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(OUT, 'video-9x16.mp4')]);
rmSync(TMP, { recursive: true, force: true });
console.log(`fertig: material/social/post-3/video-9x16.mp4 (${t.toFixed(1)} s, ohne Musik)`);

// ----- Texte -----
const TAGS = '#lernen #schule #merch #lernapp #neujahrsvorsatz #studytok #schüler #lernwerk';
writeFileSync(path.join(OUT, 'texte.txt'), `DRITTER BEITRAG – „Lernen > Scrollen“: Start des Merch-Shops (zum Jahreswechsel)
Tipp: zwischen 27.12. und 2.1. posten. Vorher prüfen: Sind die gezeigten Produkte im Shop wirklich zu kaufen?
Besser noch: Bilder 2–5 durch echte Produktfotos aus dem Shop ersetzen (Shop → Produkt → Bild speichern).

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
Musik: in TikTok einen Sound aus der Bibliothek auswählen (das Video ist absichtlich ohne Musik).
Vorsatz für 2027: Lernen > Scrollen 📵📚 Und jetzt gibt's das auch zum Anziehen – LernWerk Merch ist da! Link im Profil 🛍️
${TAGS}

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-6.png
Vorsatz für 2027? Lernen > Scrollen. 📵📚

Und weil man sich Vorsätze am besten merkt, wenn man sie trägt: Es gibt jetzt LernWerk Merch! 🔴
👕 Shirts & Hoodies mit „Lernen > Scrollen“, „Kapiert!“ und „Klick – und kapiert!“
☕ die Tasse „Prüfungsmodus: AN“
🤖 und natürlich Lernie – auf Cap, Sticker und Beutel

Gedruckt wird erst, wenn du bestellst – so landet nichts im Müll.
Die App bleibt natürlich kostenlos, ohne Konto und ohne Werbung.

🛍️ Shop: Link in der Bio (${SHOP})
Welches Design ist deins? Bild 2, 3, 4 oder 5? 👇
${TAGS}

INSTAGRAM STORY  →  story.png
Link-Sticker auf das gestrichelte Feld setzen: https://${SHOP}  (Text auf dem Sticker: „Zum Shop“)
Zweite Story (optional): Umfrage-Sticker „Hoodie oder Tasse?“

INSTAGRAM REEL (optional, 1–2 Tage später)  →  video-9x16.mp4, Titelbild: titelbild.png, Musik in Instagram auswählen
Lernen > Scrollen – jetzt auch zum Anziehen 🛍️ Link in der Bio
${TAGS}

YOUTUBE SHORTS  →  video-9x16.mp4 (Musik: im Shorts-Editor „Ton hinzufügen“)
Titel: Lernen > Scrollen – LernWerk Merch ist da #shorts
Beschreibung: Shirts, Hoodies, Tassen und Sticker mit Lernie und unseren Lern-Sprüchen. Gedruckt erst bei Bestellung.
Shop: https://${SHOP}
Die App (kostenlos, ohne Konto): https://lernwerk-fwspf.de
${TAGS}

ERSTER KOMMENTAR (selbst schreiben und anpinnen)
Kleiner Tipp: Spreadshirt hat oft Rabatt-Aktionen – schau einfach im Shop nach 😉 Und die App selbst bleibt für immer gratis: lernwerk-fwspf.de
`);
console.log('fertig: material/social/post-3/texte.txt');
