// Zweiter Social-Media-Beitrag: „15 % von 80 € – im Kopf?“ (Lerninhalt statt Werbung)
//   material/social/post-2/video-9x16.mp4  – 1080 × 1920, Ausschnitt aus dem Kurs-Video prozent-2 (Dreisatz + 10-%-Trick),
//                                           große Untertitel, am Ende Hinweis auf den Kurs
//   material/social/post-2/titelbild.png   – Titelbild für das Video
//   material/social/post-2/instagram-1..6.png – Karussell 4:5 im Stil der App (hell, weiße Karten, Syne, rote Knöpfe)
//   material/social/post-2/texte.txt       – Beschreibungen für TikTok, Instagram, YouTube Shorts
// Inhalte aus kurse.js (Merksätze) und kurse/videos/prozent-2.* – nichts aus dem Netz.
// Aufruf: node material/make_post2.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { execFileSync } from 'child_process';
import path from 'path';
import { ROOT } from './fakten.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = path.join(ROOT, 'material/social/post-2');
const TMP = path.join(ROOT, 'material/build/post2-tmp');
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(OUT, { recursive: true });
const b64 = f => readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
const RED = '#E2001A', INK = '#1C1B1A', BG = '#F5F4F2', LINE = '#E7E4E0', MUTED = '#6B6966';
const LERNIE = readFileSync(path.join(ROOT, 'video/lernie.svg'), 'utf8').replace(/<svg[^>]*>/, m => m.replace(/\s(class|width|height)="[^"]*"/g, ''));
const CSS = `@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-medium.woff2')}) format('woff2'); font-weight: 500; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-semibold.woff2')}) format('woff2'); font-weight: 600; }
  * { margin: 0; padding: 0; box-sizing: border-box; } body { overflow: hidden; background: transparent; color: ${INK}; font-family: 'Inter'; }
  .pill { display: inline-flex; align-items: center; gap: .55em; font-weight: 600; border-radius: 99px; padding: .45em 1em; border: 2px solid; }
  .pill::before { content: ''; width: .45em; height: .45em; border-radius: 50%; background: currentColor; }
  .red { background: rgba(226,0,26,.08); color: #D10018; border-color: rgba(226,0,26,.35); }
  .green { background: #E2EFE5; color: #2E6A3E; border-color: #B5D6BE; } .blue { background: #E5EEF8; color: #33689E; border-color: #BCD3EC; }
  .yellow { background: #FFF7A3; color: #7A6C00; border-color: #E8D800; }
  .card { background: #fff; border: 2px solid ${LINE}; border-radius: 36px; box-shadow: 0 2px 4px rgba(28,27,26,.05), 0 18px 50px rgba(28,27,26,.07); }
  .btn { display: inline-flex; align-items: center; gap: .6em; background: ${RED}; color: #fff; font-weight: 600; border-radius: 99px; padding: .6em 1.3em; box-shadow: 0 10px 30px rgba(226,0,26,.3); }
  .btn::before { content: ''; width: 0; height: 0; border-left: .62em solid #fff; border-top: .38em solid transparent; border-bottom: .38em solid transparent; }
  .syne { font-family: 'Syne'; font-weight: 700; } .muted { color: ${MUTED}; } b.r { color: ${RED}; }`;
const LOGO = s => `<svg viewBox="0 0 512 512" width="${s}" height="${s}"><rect width="512" height="512" rx="96" fill="${RED}"/><path d="M176 112h64v232h120v56H176z" fill="#fff"/></svg>`;
const marke = (s = 40) => `<div style="display:flex;align-items:center;gap:${s * .4}px;font:700 ${s}px 'Syne'">${LOGO(s * 1.5)}LernWerk</div>`;

const browser = await chromium.launch();
async function bild(file, w, h, body, transparent = false) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.route(/^(?!data:|about:)/, r => r.abort());
  await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file, omitBackground: transparent });
  await p.close();
}

// ===== Karussell (1080 × 1350) =====
const SL = (inner, n) => `<div style="width:1080px;height:1350px;background:${BG};position:relative;overflow:hidden;padding:80px 80px 150px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start"><div style="width:100%">${inner}</div>
  <div style="position:absolute;left:80px;right:80px;bottom:60px;display:flex;justify-content:space-between;align-items:center">${marke(34)}
  <span style="font:600 28px 'Inter';color:${MUTED}">${n} / 6</span></div></div>`;
const gross = (t, g = 92) => `<div class="syne" style="font-size:${g}px;line-height:1.04;margin-top:34px">${t}</div>`;
const zeile = (l, r, rot = false) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:26px 0;border-bottom:2px solid ${LINE};font:600 46px 'Inter'">
  <span>${l}</span><span class="syne" style="font-size:52px;color:${rot ? RED : INK}">${r}</span></div>`;
const slides = [
  `<div style="width:1080px;height:1350px;background:${RED};color:#fff;position:relative;padding:110px 90px">
    <span class="pill" style="font-size:32px;color:#fff;border-color:rgba(255,255,255,.6);background:rgba(255,255,255,.12)">Mathe · Prozentrechnung</span>
    <div class="syne" style="font-size:150px;line-height:1;margin-top:70px">15 %<br>von 80 €</div>
    <div class="syne" style="font-size:84px;line-height:1.05;margin-top:40px">– im Kopf?</div>
    <div style="font:500 44px/1.35 'Inter';margin-top:50px;opacity:.95">3 Tricks, die jeder kann.<br>Wischen →</div>
    <div style="position:absolute;right:70px;bottom:70px;width:300px;height:300px">${LERNIE.replace('<svg', '<svg width="300" height="300"')}</div></div>`,
  SL(`<span class="pill red" style="font-size:32px">Trick 1</span>${gross('10 % = Komma eine Stelle nach links')}
    <div class="card" style="margin-top:60px;padding:50px 60px;text-align:center">
      <div class="syne" style="font-size:120px">80,0 €</div><div style="font:600 70px 'Inter';color:${RED};margin:10px 0">↓</div>
      <div class="syne" style="font-size:120px">8,00 €</div><div style="font:500 38px 'Inter';margin-top:24px" class="muted">10 % von 80 € = 8 €</div></div>`, 2),
  SL(`<span class="pill green" style="font-size:32px">Trick 2</span>${gross('5 % ist die Hälfte von 10 %')}
    <div class="card" style="margin-top:60px;padding:30px 60px">${zeile('10 % von 80 €', '8 €')}${zeile('5 % = Hälfte davon', '4 €')}
      <div style="display:flex;justify-content:space-between;align-items:center;padding:30px 0 10px;font:600 46px 'Inter'"><span>15 % = 10 % + 5 %</span><span class="syne" style="font-size:64px;color:${RED}">12 €</span></div></div>`, 3),
  SL(`<span class="pill blue" style="font-size:32px">Trick 3 · für krumme Zahlen</span>${gross('Dreisatz: erst 1 %, dann den Rest', 84)}
    <div class="card" style="margin-top:60px;padding:30px 60px">${zeile('100 %', '80 €')}${zeile('1 %', '0,80 €')}
      <div style="display:flex;justify-content:space-between;align-items:center;padding:30px 0 10px;font:600 46px 'Inter'"><span>15 % = 15 · 0,80 €</span><span class="syne" style="font-size:64px;color:${RED}">12 €</span></div></div>
    <div style="font:500 38px 'Inter';margin-top:40px" class="muted">Links und rechts immer dasselbe machen.</div>`, 4),
  SL(`<span class="pill yellow" style="font-size:32px">Jetzt du!</span>${gross('Jeans für 35 €, heute 20 % Rabatt. Was zahlst du?', 76)}
    <div style="display:grid;gap:26px;margin-top:60px">${['A  7 €', 'B  28 €', 'C  15 €'].map(t => `<div class="card" style="padding:34px 46px;font:700 58px 'Syne'">${t}</div>`).join('')}</div>
    <div style="font:600 42px 'Inter';margin-top:46px">Antwort in die Kommentare 👇</div>`, 5),
  `<div style="width:1080px;height:1350px;background:${BG};position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 90px">
    ${LOGO(190)}<div class="syne" style="font-size:96px;margin-top:40px">LernWerk</div>
    <div class="syne" style="font-size:56px;line-height:1.2;margin-top:34px">Der ganze Kurs:<br>4 Erklärvideos, Mini-Tests, Zertifikat</div>
    <div style="margin-top:50px;font-size:44px"><span class="btn">Kostenlos lernen</span></div>
    <div style="font:600 38px 'Inter';margin-top:44px" class="muted">ohne Konto · ohne Werbung<br>lernwerk-fwspf.de/kurse · Link in der Bio</div></div>`
];
for (const [i, s] of slides.entries()) await bild(path.join(OUT, `instagram-${i + 1}.png`), 1080, 1350, s);
console.log('fertig: material/social/post-2/instagram-1..6.png');

// ===== Titelbild 9:16 (wichtiges in der Mitte, Instagram zeigt im Profil nur 3:4) =====
await bild(path.join(OUT, 'titelbild.png'), 1080, 1920, `<div style="width:1080px;height:1920px;background:${RED};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
  <div class="syne" style="font-size:150px;line-height:1">15 %<br>von 80 €</div><div class="syne" style="font-size:90px;margin-top:40px">im Kopf?</div>
  <div style="width:340px;height:340px;margin:60px 0 30px">${LERNIE.replace('<svg', '<svg width="340" height="340"')}</div>
  <div style="font:600 52px 'Inter'">2 Tricks · 45 Sekunden</div></div>`);
console.log('fertig: material/social/post-2/titelbild.png');

// ===== Video =====
// Ausschnitt: „Dreisatz Schritt für Schritt“ + „Kopfrechnen mit 10 %“ (Abschnitte aus den Untertitel-Zeiten)
const VID = path.join(ROOT, 'kurse/videos/prozent-2.mp4'), VTT = path.join(ROOT, 'kurse/videos/prozent-2.de.vtt');
const sek = s => { const [h, m, x] = s.split(':'); return +h * 3600 + +m * 60 + +x; };
const cues = [...readFileSync(VTT, 'utf8').matchAll(/(\d+:\d+:[\d.]+) --> (\d+:\d+:[\d.]+)\n([^\n]+(?:\n[^\n]+)*)/g)].map(m => ({ a: sek(m[1]), b: sek(m[2]), t: m[3].replace(/\n/g, ' ') }));
const i0 = cues.findIndex(c => c.t.startsWith('Schauen wir uns den Dreisatz')), i1 = cues.findIndex(c => c.t.startsWith('Wieder dasselbe Ergebnis'));
if (i0 < 0 || i1 < i0) throw new Error('Ausschnitt in prozent-2.de.vtt nicht gefunden');
const START = cues[i0].a - 0.4, ENDE = cues[i1].b + 0.6, LEN = ENDE - START, OUTRO = 3;
// Untertitel in kurze Stücke teilen, Zeit nach Länge verteilen
const stuecke = [];
for (const c of cues.slice(i0, i1 + 1)) {
  // in n etwa gleich lange Stücke (je höchstens ~42 Zeichen), immer an Wortgrenzen
  const w = c.t.split(' '), n = Math.ceil(c.t.length / 42), teile = []; let cur = '';
  for (const x of w) { if (cur && teile.length < n - 1 && (cur + ' ' + x).length > c.t.length / n + 4) { teile.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }
  if (cur) teile.push(cur);
  const ges = teile.reduce((s, t) => s + t.length, 0); let t0 = c.a;
  for (const t of teile) { const d = (c.b - c.a) * t.length / ges; stuecke.push({ a: t0 - START, b: t0 + d - START, t }); t0 += d; }
}
// Hintergrund: hell wie die App, oben Frage, Video in weißer Karte, unten Platz für Untertitel
await bild(path.join(TMP, 'rahmen.png'), 1080, 1920, `<div style="width:1080px;height:1920px;background:${BG};position:relative">
  <div style="position:absolute;left:70px;right:70px;top:150px"><span class="pill red" style="font-size:34px">Mathe · Prozentrechnung</span>
    <div class="syne" style="font-size:104px;line-height:1.02;margin-top:34px">15 % von 80 €<br><span style="color:${RED}">im Kopf?</span></div></div>
  <div class="card" style="position:absolute;left:24px;top:530px;width:1032px;height:436px;border-radius:30px"></div>
  <div style="position:absolute;left:70px;right:70px;top:1270px;display:flex;align-items:center;gap:34px">
    <div style="width:220px;height:220px;flex:none">${LERNIE.replace('<svg', '<svg width="220" height="220"')}</div>
    <div class="card" style="padding:28px 36px;border-radius:30px;font:600 44px/1.3 'Inter'">Und du? <b class="r">20 %</b> von <b class="r">35 €</b> = ?<div class="muted" style="font:500 32px 'Inter';margin-top:8px">Schreib's in die Kommentare 👇</div></div></div>
  <div style="position:absolute;left:70px;top:1560px">${marke(40)}</div></div>`);
for (const [i, s] of stuecke.entries())
  await bild(path.join(TMP, `ut-${i}.png`), 1080, 260, `<div style="width:1080px;height:260px;display:flex;align-items:center;justify-content:center;padding:0 60px">
    <div class="card" style="font:600 54px/1.25 'Inter';padding:26px 40px;text-align:center;border-radius:28px">${s.t.replace(/(\d+(?:,\d+)? ?(?:Prozent|Euro|Cent|%|€))/g, '<b class="r">$1</b>')}</div></div>`, true);
await bild(path.join(TMP, 'outro.png'), 1080, 1920, `<div style="width:1080px;height:1920px;background:${RED};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
  <svg viewBox="0 0 512 512" width="220" height="220"><rect width="512" height="512" rx="96" fill="#fff"/><path d="M176 112h64v232h120v56H176z" fill="${RED}"/></svg>
  <div class="syne" style="font-size:120px;margin-top:50px">LernWerk</div>
  <div class="syne" style="font-size:62px;line-height:1.2;margin-top:40px">Ganzer Kurs gratis –<br>Link in der Bio</div>
  <div style="font:600 44px 'Inter';margin-top:40px;opacity:.92">ohne Konto · ohne Werbung</div></div>`);
await browser.close();

const inputs = ['-loop', '1', '-framerate', '30', '-t', String(LEN + OUTRO), '-i', path.join(TMP, 'rahmen.png'),
  '-ss', START.toFixed(2), '-t', LEN.toFixed(2), '-i', VID,
  '-loop', '1', '-framerate', '30', '-t', String(LEN + OUTRO), '-i', path.join(TMP, 'outro.png')];
stuecke.forEach((_, i) => inputs.push('-i', path.join(TMP, `ut-${i}.png`)));
// nur der Inhalt der Folie (ohne Kopf- und Fußzeile) → Schrift im Hochformat gut lesbar
let f = `[1:v]fps=30,crop=1000:400:50:170,scale=1000:400:flags=lanczos,format=yuv420p[v];[0:v][v]overlay=40:548:shortest=0:eof_action=pass[b0]`;
stuecke.forEach((s, i) => { f += `;[b${i}][${i + 3}:v]overlay=0:975:enable='between(t,${s.a.toFixed(2)},${s.b.toFixed(2)})'[b${i + 1}]`; });
f += `;[2:v]format=rgba,fade=t=in:st=0:d=0.35:alpha=1,setpts=PTS+${LEN.toFixed(2)}/TB[o];[b${stuecke.length}][o]overlay=0:0:enable='gte(t,${LEN.toFixed(2)})',format=yuv420p[vout]`;
f += `;[1:a]afade=t=in:d=0.3,afade=t=out:st=${(LEN - 0.6).toFixed(2)}:d=0.6,apad=pad_dur=${OUTRO},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', f, '-map', '[vout]', '-map', '[aout]', '-t', (LEN + OUTRO).toFixed(2),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-r', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', path.join(OUT, 'video-9x16.mp4')]);
console.log(`fertig: material/social/post-2/video-9x16.mp4 (${(LEN + OUTRO).toFixed(1)} s)`);

// ===== Texte =====
const TAGS = '#mathe #prozentrechnung #kopfrechnen #lerntipps #schule #lernen #mathetricks #studytok';
writeFileSync(path.join(OUT, 'texte.txt'), `ZWEITER BEITRAG – „15 % von 80 € im Kopf?“ (Lerninhalt)
Tipp: 3–5 Tage nach dem ersten Beitrag posten. Lösungen: Video „20 % von 35 €“ = 7 €; Karussell Bild 5 (Preis nach 20 % Rabatt) = 28 €.

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
15 % von 80 € – im Kopf? 🧠 Zwei Wege, gleiches Ergebnis. Welcher ist deiner? 👇
Ganzer Kurs gratis: Link im Profil
${TAGS}

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-6.png (in dieser Reihenfolge)
15 % von 80 € – kannst du das im Kopf? 🤔
3 Tricks für Prozente, die wirklich jeder kann:
1️⃣ 10 % = Komma eine Stelle nach links
2️⃣ 5 % ist die Hälfte von 10 %
3️⃣ Für krumme Zahlen: Dreisatz – erst 1 %, dann den Rest

Und jetzt du: Jeans für 35 €, 20 % Rabatt – was zahlst du? Antwort in die Kommentare 👇

📚 Der ganze Kurs mit Erklärvideos, Mini-Tests und Zertifikat – kostenlos, ohne Konto: Link in der Bio
${TAGS}

INSTAGRAM REEL (optional, 1–2 Tage später)  →  video-9x16.mp4, Titelbild: titelbild.png
Prozente im Kopf: 2 Wege in 45 Sekunden ⏱️ Ganzer Kurs gratis – Link in der Bio
${TAGS}

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: 15 % von 80 € im Kopf? Prozente in 45 Sekunden #shorts
Beschreibung: Zwei Wege: Dreisatz und der 10-%-Trick. Der ganze Kurs „Prozentrechnung“ mit 4 Erklärvideos, Mini-Tests und Zertifikat – kostenlos, ohne Konto: https://lernwerk-fwspf.de/kurse/#prozent
${TAGS}

ERSTER KOMMENTAR unter dem VIDEO (TikTok, Reel, Shorts – dort lautet die Frage „20 % von 35 €“)
Auflösung: 7 € ✅ 10 % von 35 € = 3,50 €, also 20 % = 2 · 3,50 € = 7 €. Wer hatte es? 🙌

ERSTER KOMMENTAR unter dem KARUSSELL (Bild 5: Preis nach Rabatt; selbst schreiben und anpinnen, nach ein paar Stunden)
Auflösung: 28 € ✅ 10 % von 35 € = 3,50 €, also 20 % = 7 € → 35 € − 7 € = 28 €. Wer hatte es richtig? 🙌
`);
console.log('fertig: material/social/post-2/texte.txt');
