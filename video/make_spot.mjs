// Kurze Werbe-Spots mit Slogan und App-Name (8 s ohne Stimme, 10 s mit Stimme, 2 s mit Stimme), Schnitte genau auf den Schlag der Musik (120 BPM):
//   video/lernwerk-spot.mp4           – quer 1920 × 1080 (Beamer, YouTube, vor Videos)
//   video/lernwerk-spot-vertical.mp4  – hoch 1080 × 1920 (Handy, Status, Story, Reels)
//   video/lernwerk-spot-square.mp4    – quadratisch 1080 × 1080 (Beiträge)
//   dieselben mit „-stimme“ (10 s, Sprecher) und „-2s“ (2 s, Logo + „LernWerk. Besser lernen.“ gesprochen)
//   Stimme: Piper „Thorsten“ (CC0), läuft lokal (video/tts.py)
// Ablauf (1 Schlag = 0,5 s):  0–2 s „Besser lernen.“ · 2–4 s „Ohne Konto. Ohne Werbung.“ ·
//   4–6 s vier App-Bilder, ein Schnitt pro Schlag · 6–8 s Logo „LernWerk“, Slogan, Adresse.
// Die Musik macht video/spot_musik.py (selbst erzeugt, keine fremden Aufnahmen).
// Bilder kommen aus der echten App mit Demo-Daten; nichts wird aus dem Netz geladen.
// Aufruf: node video/make_spot.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import { demoState, NOW } from './demo-state.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '..');
const BUILD = path.join(DIR, 'build/spot');
mkdirSync(BUILD, { recursive: true });
const FPS = 30, BEAT = 0.5;
const b64 = f => readFileSync(path.join(ROOT, f)).toString('base64');
const SYNE = b64('fonts/syne-700.woff2'), INTER = b64('fonts/inter-bold.woff2'), INTER_M = b64('fonts/inter-medium.woff2');

// 1. Musik
// Drei Fassungen: ohne Stimme (8 s), mit Stimme (10 s), ganz kurz mit Stimme (2 s).
// beat = Schlag, auf dem der Satz beginnt (1 Schlag = 0,5 s) – passend zu den Bildern.
const VARIANTS = [
  { mode: 'spot', suffix: '', len: 8, voice: [] },
  { mode: 'stimme', suffix: '-stimme', len: 10, voice: [[0, 'Besser lernen.'], [4, 'Ohne Konto.'], [6, 'Ohne Werbung.'],
    [8, 'Karten, Kurse, Quiz.'], [12.2, 'LernWerk.'], [14, 'Jetzt kostenlos ausprobieren!']] },
  { mode: 'kurz', suffix: '-2s', len: 2, voice: [[0.1, 'LernWerk.'], [2, 'Besser lernen.']] },
];
const VDIR = path.join(BUILD, 'stimme'); mkdirSync(VDIR, { recursive: true });
const MODEL = path.join(DIR, 'voice/de_DE-thorsten-high.onnx');
for (const v of VARIANTS) {
  const job = v.voice.map(([beat, text], i) => ({ beat, text, file: path.join(VDIR, `${v.mode}-${i}.wav`) }));
  if (job.length) {
    writeFileSync(path.join(VDIR, `${v.mode}.json`), JSON.stringify(job));
    execFileSync('python3', [path.join(DIR, 'tts.py'), MODEL, path.join(VDIR, `${v.mode}.json`)], { stdio: 'inherit' });
  }
  v.wav = path.join(BUILD, `ton-${v.mode}.wav`);
  execFileSync('python3', [path.join(DIR, 'spot_musik.py'), v.mode, v.wav, ...(job.length ? [path.join(VDIR, `${v.mode}.json`)] : [])], { stdio: 'inherit' });
}

// 2. App-Bilder (Computer und Handy), Versionsnummer ausgeblendet
const browser = await chromium.launch();
const KURSE_DEMO = JSON.stringify({ lang: 'de', kurse: { prozent: { l: [0, 1, 2, 3], best: 90, cert: null }, zelle: { l: [0, 1], best: 0, cert: null } } });
const HIDE = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' +
  '::-webkit-scrollbar{display:none}html{scrollbar-width:none}.toast{display:none!important}footer .privacy{visibility:hidden!important}';
const SCREENS = [
  ['heute', 'app.html', async () => {}],
  ['karten', 'app.html', async p => { await p.click('#tab-cards'); await p.click('[data-a=startStudy]'); await p.click('#showBtn'); }],
  ['kurse', 'kurse/index.html', async () => {}],
  ['quiz', 'app.html', async p => { await p.click('#tab-quiz'); }],
];
const LABELS = { heute: 'Dein Lerntag', karten: 'Karteikarten', kurse: 'Kurse mit Videos', quiz: 'Quiz & Duell' };
async function shots(kind, w, h, scale) {
  const out = {};
  for (const [name, file, fn] of SCREENS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: 'dark', hasTouch: kind === 'handy', isMobile: kind === 'handy' });
    const page = await ctx.newPage();
    await page.route(/^(?!file:|data:)/, r => r.abort());
    await page.clock.install({ time: new Date(NOW) });
    await page.addInitScript(([s, k, css]) => {
      if (!sessionStorage.getItem('demo')) {
        localStorage.clear(); localStorage.setItem('lernapp', s); localStorage.setItem('lernwerk-intro', '1'); localStorage.setItem('lernwerk-kurse', k);
        sessionStorage.setItem('demo', '1');
      }
      document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); });
    }, [JSON.stringify({ ...demoState(), theme: 'dark' }), KURSE_DEMO, HIDE]);
    await page.goto(pathToFileURL(path.join(ROOT, file)).href);
    await page.evaluate(() => document.fonts.ready);
    await fn(page); await page.clock.runFor(400); await page.evaluate(() => window.scrollTo(0, 0));
    const f = path.join(BUILD, `${kind}-${name}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 90 });
    out[name] = 'data:image/jpeg;base64,' + readFileSync(f).toString('base64');
    await ctx.close();
  }
  return out;
}
const DESK = await shots('computer', 1280, 800, 1.5);
const MOB = await shots('handy', 390, 844, 2.5);

// 3. Bilder pro Format: eine Seite, die zu jeder Zeit t den passenden Zustand zeigt
function page(w, h, mode) {
  const u = Math.min(w, h) / 100, tall = h > w * 1.2;
  const imgs = tall ? MOB : DESK;
  const dev = tall ? `width:${h * .62 * 390 / 844}px;height:${h * .62}px;border-radius:${5 * u}px`
    : w === h ? `width:${w * .8}px;height:${w * .8 * .625}px;border-radius:${1.6 * u}px` : `width:${w * .66}px;height:${w * .66 * .625}px;border-radius:${1.6 * u}px`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${INTER}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${INTER_M}) format('woff2'); font-weight: 500; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: ${w}px; height: ${h}px; overflow: hidden; background: #E2001A; font-family: 'Inter', sans-serif; color: #fff; }
  .s { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; visibility: hidden; }
  .big { font: 700 ${tall ? 15 * u : 13 * u}px/1.02 'Syne'; letter-spacing: -.01em; }
  .w { display: block; opacity: 0; }
  #s2 { background: #111; } #s2 .big { font-size: ${tall ? 11.5 * u : 13 * u}px; } #s3 { background: radial-gradient(circle at 50% 60%, #3a0a10 0, #111 ${tall ? 60 : 55}%); } #s4 { background: #E2001A; }
  .red { color: #FF3347; }
  .line { height: ${1.1 * u}px; background: #fff; width: 0; margin-top: ${3 * u}px; border-radius: 99px; }
  .dev { position: absolute; left: 50%; top: ${tall ? 55 : 58}%; ${dev}; overflow: hidden; box-shadow: 0 ${3 * u}px ${10 * u}px rgba(0,0,0,.6), 0 0 0 ${tall ? 1.2 * u : .5 * u}px #2a2a2a; background: #000; opacity: 0; }
  .dev img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
  .lab { position: absolute; left: 0; right: 0; top: ${tall ? 12 : 9}%; font: 700 ${tall ? 7.5 * u : 6.2 * u}px 'Syne'; }
  .lab i { font-style: normal; color: #FF3347; }
  .brand { display: flex; align-items: center; gap: ${3.2 * u}px; font: 700 ${tall ? 14 * u : 13 * u}px 'Syne'; }
  .logo { width: ${tall ? 19 * u : 17 * u}px; height: ${tall ? 19 * u : 17 * u}px; border-radius: ${4.4 * u}px; background: #fff; color: #E2001A; display: grid; place-items: center; font-size: ${tall ? 13 * u : 12 * u}px; line-height: 1; }
  .slogan { font: 700 ${tall ? 6.4 * u : 5.4 * u}px 'Syne'; margin-top: ${4.5 * u}px; opacity: 0; }
  .pills { display: flex; gap: ${1.6 * u}px; margin-top: ${3.5 * u}px; opacity: 0; flex-wrap: wrap; justify-content: center; }
  .pills span { font: 500 ${tall ? 3.6 * u : 3 * u}px 'Inter'; border: ${.3 * u}px solid rgba(255,255,255,.75); padding: ${.9 * u}px ${2.4 * u}px; border-radius: 99px; }
  .url { font: 700 ${tall ? 4.8 * u : 4 * u}px 'Inter'; margin-top: ${4 * u}px; opacity: 0; letter-spacing: .01em; }
  .flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }
  </style></head><body>
  <div class="s" id="s1"><div class="big"><span class="w" id="a1">Besser</span><span class="w" id="a2">lernen.</span></div><div class="line" id="a3"></div></div>
  <div class="s" id="s2"><div class="big"><span class="w" id="b1">Ohne Konto.</span><span class="w red" id="b2">Ohne Werbung.</span></div></div>
  <div class="s" id="s3">${Object.keys(imgs).map((k, i) => `<div class="lab" id="l${i}">${LABELS[k]}<i>.</i></div><div class="dev" id="d${i}"><img src="${imgs[k]}"></div>`).join('')}</div>
  <div class="s" id="s4"><div class="brand" id="c1"><span class="logo" id="c0">L</span><span id="c2">LernWerk</span></div>
    <div class="slogan" id="c3">Besser lernen.</div>
    <div class="pills" id="c4"><span>kostenlos</span><span>ohne Konto</span><span>offline</span></div>
    <div class="url" id="c5">lernwerk-fwspf.de</div></div>
  <div class="flash" id="fl"></div>
  <script>
  const B = ${BEAT}, KURZ = ${mode === 'kurz'};
  const $ = id => document.getElementById(id);
  const clamp = x => Math.max(0, Math.min(1, x));
  const outBack = x => { const c = 1.7; x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const outCubic = x => 1 - Math.pow(1 - clamp(x), 3);
  const pop = (el, t, t0, dur = .22, from = 1.35) => { const k = (t - t0) / dur; el.style.opacity = t < t0 ? 0 : clamp(k * 2.5);
    el.style.transform = 'scale(' + (t < t0 ? from : from + (1 - from) * outBack(k)) + ')'; };
  // kleiner „Puls“ auf jedem Schlag
  const pulse = t => 1 + .025 * Math.exp(-((t % B) / .09));
  window.frame = t => {
    if (KURZ) t += 12 * B; // die 2-s-Fassung zeigt nur das Logo-Bild
    const scene = t < 4 * B ? 1 : t < 8 * B ? 2 : t < 12 * B ? 3 : 4;
    for (let i = 1; i <= 4; i++) $('s' + i).style.visibility = i === scene ? 'visible' : 'hidden';
    if (scene === 1) {
      pop($('a1'), t, 0); pop($('a2'), t, B);
      $('a3').style.width = (outCubic((t - 2 * B) / (1.5 * B)) * ${tall ? 60 : 38} * ${u}) + 'px';
      document.querySelector('#s1 .big').style.transform = 'scale(' + pulse(t) + ')';
    }
    if (scene === 2) {
      pop($('b1'), t, 4 * B, .22, .6); pop($('b2'), t, 6 * B, .22, .6);
      document.querySelector('#s2 .big').style.transform = 'scale(' + pulse(t) + ')';
    }
    if (scene === 3) {
      const i = Math.min(3, Math.floor((t - 8 * B) / B)), k = (t - (8 + i) * B) / B;
      for (let j = 0; j < 4; j++) { $('d' + j).style.opacity = j === i ? 1 : 0; $('l' + j).style.opacity = j === i ? 1 : 0; }
      const s = 1.08 - .08 * outCubic(k * 1.6);
      $('d' + i).style.transform = 'translate(-50%,-50%) scale(' + s + ')';
      $('l' + i).style.transform = 'translateY(' + ((1 - outCubic(k * 3)) * ${2 * u}) + 'px)';
      // Pause in der Musik (Schlag 11,5–12): Bild wird dunkel
      document.querySelector('#s3').style.filter = t >= 11.5 * B ? 'brightness(' + (1 - clamp((t - 11.5 * B) / .08)) + ')' : 'none';
    }
    if (scene === 4) {
      const k = (t - 12 * B);
      $('c0').style.transform = 'scale(' + outBack(k / .3) + ') rotate(' + ((1 - outCubic(k / .35)) * -25) + 'deg)';
      $('c2').style.opacity = clamp((k - .08) / .15); $('c2').style.transform = 'translateX(' + ((1 - outCubic((k - .08) / .3)) * ${-6 * u}) + 'px)';
      if (KURZ) { pop($('c3'), t, 14 * B, .22, 1.2); $('c4').style.display = 'none'; pop($('c5'), t, 15 * B, .22, 1.15); }
      else { pop($('c3'), t, 13 * B, .22, 1.2); pop($('c4'), t, 14 * B, .22, 1.15); pop($('c5'), t, 14.5 * B, .22, 1.15); }
      $('c1').style.transform = 'scale(' + (1 + .02 * Math.exp(-(k / .12))) + ')';
    }
    // weißer Blitz auf den Szenenwechseln
    const cuts = KURZ ? [] : [4 * B, 8 * B, 12 * B]; let fl = 0;
    for (const c of cuts) if (t >= c && t < c + .15) fl = Math.max(fl, .55 * (1 - (t - c) / .15));
    $('fl').style.opacity = fl;
  };
  </script></body></html>`;
}

const FORMATS = [['', 1920, 1080], ['-vertical', 1080, 1920], ['-square', 1080, 1080]];
for (const v of VARIANTS) for (const [fmt, w, h] of FORMATS) {
  const name = `lernwerk-spot${v.suffix}${fmt}.mp4`, LEN = v.len, WAV = v.wav;
  const fdir = path.join(BUILD, `frames-${v.mode}-${w}x${h}`);
  rmSync(fdir, { recursive: true, force: true }); mkdirSync(fdir, { recursive: true });
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.route(/^(?!file:|data:|about:)/, r => r.abort());
  await p.setContent(page(w, h, v.mode));
  await p.evaluate(() => document.fonts.ready);
  for (let i = 0; i < LEN * FPS; i++) {
    await p.evaluate(t => window.frame(t), i / FPS);
    await p.screenshot({ path: path.join(fdir, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  await p.close();
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(fdir, 'f%04d.jpg'), '-i', WAV,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow',
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-t', String(LEN), '-movflags', '+faststart', path.join(DIR, name)]);
  console.log('fertig: video/' + name);
}
await browser.close();
