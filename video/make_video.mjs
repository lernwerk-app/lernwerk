// LernWerk – Werbevideo aus der echten App, komplett per Code.
//
// Ablauf:
//   1. Aufnahme: Playwright öffnet index.html mit erfundenen Demo-Daten und fester Uhrzeit,
//      klickt das Drehbuch durch und speichert nach jeder Änderung einen Screenshot.
//      Dabei entsteht eine Zeitleiste (wann welches Bild, wo der Mauszeiger ist, wann geklickt wird).
//   2. Zusammensetzen: Eine zweite Seite (compose.html) baut jedes Videobild aus diesen
//      Screenshots: Fenster, Mauszeiger, Klick-Welle, Untertitel, Überblendung, leichter Zoom.
//   3. Kodieren: ffmpeg macht daraus MP4 (H.264) und wir schreiben die Untertitel als SRT.
//
// Start:  node video/make_video.mjs            (beide Formate)
//         node video/make_video.mjs landscape  (nur 16:9)
// Nichts wird aus dem Internet geladen. Die App-Datei wird nicht verändert.

import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { demoState, NOW } from './demo-state.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = pathToFileURL(path.join(HERE, '..', 'index.html')).href;
const BUILD = path.join(HERE, 'build');
const FPS = 30;
const XF = 0.3; // Überblendung zwischen Szenen (Sekunden)
// Chromium-Schalter für gleiche Pixel bei jedem Lauf (ein Raster-Thread, keine GPU)
const DET = ['--disable-gpu', '--disable-gpu-rasterization', '--num-raster-threads=1', '--disable-partial-raster', '--disable-skia-runtime-opts'];

// Zwei Formate: Querformat (Beamer) und Hochformat (Handy)
const FORMATS = {
  landscape: {
    out: 'lernwerk-promo.mp4', W: 1920, H: 1080,
    vw: 1280, vh: 720, dsf: 1.5,            // App-Fenster in CSS-Pixeln und Aufnahme-Schärfe
    win: { x: 160, y: 30, w: 1600, h: 900 }, // wo das App-Fenster im Video sitzt
    cap: { y: 948, h: 104, font: 44 },       // Untertitel-Band unter dem Fenster
    zoom: 1.04, cursor: 20
  },
  portrait: {
    out: 'lernwerk-promo-vertical.mp4', W: 1080, H: 1920,
    vw: 412, vh: 672, dsf: 2.5,
    win: { x: 50, y: 50, w: 980, h: 1598 },
    cap: { y: 1690, h: 150, font: 42 },
    zoom: 1.04, cursor: 16
  }
};

// Untertitel (kurze deutsche Sätze) – stehen hier an einer Stelle
const CAP = {
  today: 'Alles Wichtige für heute auf einen Blick.',
  cards: 'Karteikarten, die dann wiederkommen, wenn du sie brauchst.',
  quiz: 'Quiz aus deinen eigenen Karten.',
  plan: 'Aufgaben und Prüfungen im Griff.',
  prog: 'Sieh, wie du besser wirst.',
  fun: 'Fokus-Timer und Spaß beim Lernen.',
  share: 'Stapel teilen: QR-Code oder Ausdruck.',
  look: 'Hell, dunkel, drei Sprachen.'
};
const CARDS = {
  title: { big: 'LERNWERK', line: 'Lernen, das bleibt.' },
  end: { big: 'LERNWERK', line: 'kostenlos, ohne Konto, deine Daten bleiben bei dir.', small: 'Ein Schulprojekt.' }
};

/* =====================================================================
   1. Aufnahme
   ===================================================================== */
async function capture(fmtName) {
  const F = FORMATS[fmtName];
  const dir = path.join(BUILD, fmtName);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const browser = await chromium.launch({
    args: ['--lang=de-DE', '--font-render-hinting=none', ...DET],
    env: { ...process.env, LANG: 'de_DE.UTF-8', LANGUAGE: 'de', LC_ALL: 'de_DE.UTF-8' } // Datumsfelder auf Deutsch
  });
  const context = await browser.newContext({
    viewport: { width: F.vw, height: F.vh }, deviceScaleFactor: F.dsf,
    locale: 'de-DE', timezoneId: 'Europe/Berlin', reducedMotion: 'no-preference'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // Kein Netz: alles außer lokalen Dateien wird blockiert
  await page.route(/^(?!file:)/, r => r.abort());

  // Feste Uhrzeit: Timer der App laufen nur, wenn wir die Uhr weiterdrehen
  await page.clock.install({ time: new Date(NOW) });
  await page.clock.pauseAt(new Date(+new Date(NOW) + 1000)); // Uhr anhalten (sonst läuft sie in Echtzeit weiter)
  await page.addInitScript(state => {
    localStorage.clear();
    localStorage.setItem('lernapp', state);
    // Zufall mit festem Startwert → jedes Mal dasselbe Quiz, derselbe Boss, dasselbe Konfetti
    let seed = 20260316;
    Math.random = () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    window.__reseed = v => { seed = v; }; // pro Szene neu → unabhängig von allem davor
    window.print = () => {};                                       // kein Druckdialog
    Element.prototype.requestFullscreen = () => Promise.resolve(); // Fenstergröße bleibt gleich
    // Nur für die Aufnahme: keine CSS-Animationen (Bewegung machen wir selbst), keine Scrollbalken
    document.addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style');
      st.textContent = `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}
        html{scrollbar-width:none;scroll-behavior:auto!important}::-webkit-scrollbar{display:none}`;
      document.head.appendChild(st);
    });
  }, JSON.stringify(demoState()));

  await page.goto(APP);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(200);

  // ----- Zeitleiste -----
  const tl = { fmt: fmtName, scenes: [], shots: [], moves: [], clicks: [] };
  let T = 0;                          // Videozeit in Sekunden
  let cur = { x: F.vw * 0.6, y: F.vh * 0.6 }; // Mauszeiger (CSS-Pixel im App-Fenster)
  let n = 0;

  const snap = async () => {
    const file = `s${String(++n).padStart(4, '0')}.png`;
    await page.screenshot({ path: path.join(dir, file) });
    tl.shots.push({ t: +T.toFixed(4), file });
  };
  const wait = s => { T += s; };
  const center = async (sel, dx = 0.5, dy = 0.5) => {
    const b = await page.locator(sel).first().boundingBox();
    if (!b) throw new Error('nicht sichtbar: ' + sel);
    return { x: b.x + b.width * dx, y: b.y + b.height * dy };
  };
  const moveTo = async (sel, dur = 0.5, dx, dy) => {
    const p = typeof sel === 'string' ? await center(sel, dx, dy) : sel;
    tl.moves.push({ t0: T, t1: T + dur, from: { ...cur }, to: p });
    cur = p; T += dur;
  };
  const click = async (sel, dur = 0.5, after) => {
    await moveTo(sel, dur);
    wait(0.08);
    tl.clicks.push({ t: T, ...cur });
    await page.locator(sel).first().click();
    await page.clock.runFor(40);
    if (after) await after();
    wait(0.12);
    await snap();
  };
  const typeText = async (text, perChar = 0.055) => {
    for (const ch of text) { await page.keyboard.type(ch); wait(perChar); await snap(); }
  };
  // Seite (oder die Uhr der App) in Videozeit laufen lassen und dabei filmen
  const run = async (sec, appMsPerSec = 1000) => {
    const frames = Math.round(sec * FPS);
    let done = 0; // ganze Millisekunden, damit jeder Lauf genau gleich tickt
    for (let i = 1; i <= frames; i++) {
      const ms = Math.round(i * appMsPerSec / FPS) - done; done += ms;
      await page.clock.runFor(ms); wait(1 / FPS); await snap();
    }
  };
  // Weich scrollen (vor der Kamera)
  const scrollTo = async (y, dur = 0.6) => {
    const y0 = await page.evaluate(() => scrollY);
    const y1 = await page.evaluate(y => Math.min(y, document.documentElement.scrollHeight - innerHeight), y);
    const frames = Math.round(dur * FPS);
    for (let i = 1; i <= frames; i++) {
      const k = i / frames, e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      await page.evaluate(y => scrollTo(0, y), Math.round(y0 + (y1 - y0) * e));
      wait(1 / FPS); await snap();
    }
  };
  const top = async sel => page.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
  // Szene beginnen: Untertitel + Zoom-Mittelpunkt
  const scene = async (name, caption, focusSel, zoom = F.zoom) => {
    if (tl.scenes.length) tl.scenes[tl.scenes.length - 1].t1 = T;
    await page.evaluate(v => window.__reseed(v), 1000 + tl.scenes.length);
    const f = focusSel ? await center(focusSel) : { x: F.vw / 2, y: F.vh / 2 };
    tl.scenes.push({ name, caption, t0: T, t1: null, kind: 'app', zoom, fx: f.x, fy: f.y });
    tl.moves.push({ t0: T, t1: T, from: { ...cur }, to: { ...cur } });
    await snap();
  };
  const card = (name, dur) => {
    if (tl.scenes.length) tl.scenes[tl.scenes.length - 1].t1 = T;
    tl.scenes.push({ name, kind: 'card', t0: T, t1: T + dur });
    T += dur;
  };
  const tab = async k => { await page.clock.runFor(6000); await page.click('#tab-' + k); await page.clock.runFor(50); await page.evaluate(() => scrollTo(0, 0)); };
  const portrait = fmtName === 'portrait';

  // ===== Drehbuch =====
  card('title', 2.4);

  // 1. Heute
  await scene('today', CAP.today, '.hero');
  wait(0.3);
  await moveTo('.grid.cols-4 > :nth-child(3)', 0.6);
  wait(0.5);
  await moveTo('.pet-card, .hero', 0.55, 0.3, 0.5);
  wait(0.3);
  await moveTo('.hero [data-a="startStudy"]', 0.55);
  wait(0.3);

  // 2. Karten lernen
  tl.clicks.push({ t: T - 0.1, ...cur });
  await page.click('.hero [data-a="startStudy"]'); await page.clock.runFor(50);
  await scene('cards', CAP.cards, '.flash, .card');
  wait(0.35);
  await click('#showBtn', 0.55);
  wait(0.6);
  await click('[data-a="rate"][data-r="good"]', 0.5);
  wait(0.5);
  await click('#showBtn', 0.45);
  wait(0.5);
  await click('[data-a="rate"][data-r="easy"]', 0.45);
  wait(0.55);

  // 3. Quiz
  await page.click('[data-a="stopStudy"]'); await tab('quiz');
  await scene('quiz', CAP.quiz, '.card');
  await click('[data-a="startQuiz"]', 0.6);
  wait(0.5);
  const right = () => page.evaluate(() => quiz.qs[quiz.i].options.indexOf(quiz.qs[quiz.i].a));
  let r = await right();
  await click(`[data-a="answer"][data-n="${r}"]`, 0.55);
  wait(0.7);
  await click('#nextQ', 0.45);
  wait(0.35);
  r = await right();
  await click(`[data-a="answer"][data-n="${(r + 1) % 4}"]`, 0.5);
  wait(0.9);

  // 4. Planer und Prüfung
  await tab('plan');
  await scene('plan', CAP.plan, 'form[data-f="addTask"]');
  await click('form[data-f="addTask"] input[name="t"]', 0.5);
  await typeText('Mathe: Übungsblatt 4');
  wait(0.2);
  await click('form[data-f="addTask"] button', 0.45);
  wait(0.5);
  await click('#tab-exam', 0.6);
  wait(0.3);
  if (portrait) await scrollTo(await top('.list') - 260, 0.5); else wait(0.5); // gleiche Länge in beiden Formaten
  await moveTo('.list li:first-child .item-sub, .list li:first-child', 0.6, 0.35, 0.5);
  wait(0.9);

  // 5. Fortschritt
  await tab('prog');
  await scene('prog', CAP.prog, '.grid');
  wait(0.4);
  await moveTo('.chart, .grid.cols-2 .card', 0.5);
  wait(0.4);
  const erfolge = await page.evaluate(() => [...document.querySelectorAll('h2')].find(h => /Erfolge/.test(h.textContent)).getBoundingClientRect().top + scrollY);
  await scrollTo(erfolge - (portrait ? 120 : 260), 0.8);
  wait(0.7);

  // 6. Fokus-Modus und Spiel
  await tab('focus');
  await page.click('#zenBtn'); await page.clock.runFor(50);
  // Querformat: Überschrift oben, dann passt auch das Maskottchen ganz hinein; Hochformat: Timer-Ring oben zeigen
  await page.evaluate(p => {
    const top = document.querySelector('.fm-label').getBoundingClientRect().top + scrollY;
    scrollTo(0, p ? 0 : top - 8);
  }, portrait);
  await scene('focus', CAP.fun, '.fm');
  wait(0.3);
  await click('#timerBtn', 0.5);
  await run(1.3, 1000 * 2.4); // Zeitraffer: der Timer läuft sichtbar
  wait(0.2);

  await page.click('#zenExit'); await page.clock.runFor(50);
  await tab('cards');
  await page.evaluate(() => document.getElementById('bossBtn').scrollIntoView({ block: 'center' }));
  await scene('boss', CAP.fun, '#bossBtn');
  // Tagesziel fehlt nur noch 1 Karte → der Boss-Treffer löst das Konfetti aus
  await page.evaluate(() => { S.log[today()].c = S.goal - 1; });
  // Im Hochformat springt der Fokus auf Knöpfe weiter unten → Ansicht auf die Boss-Arena ausrichten
  const arena = () => page.evaluate(p => {
    const a = document.querySelector('.boss-arena');
    scrollTo(0, p && a ? Math.max(0, a.getBoundingClientRect().top + scrollY - 12) : 0);
  }, portrait);
  await click('#bossBtn', 0.45, arena);
  wait(0.3);
  await click('[data-a="bossShow"]', 0.45, arena);
  wait(0.25);
  await click('[data-a="bossRate"][data-r="good"], [data-a="bossRate"]', 0.4, arena);
  await run(1.1, 1000); // Treffer + Tagesziel → Konfetti
  wait(0.1);

  // Zeitrunde
  await page.click('#bossQuit'); await page.clock.runFor(6000);
  await page.evaluate(() => document.getElementById('sprintBtn').scrollIntoView({ block: 'center' }));
  await page.click('#sprintBtn'); await page.clock.runFor(50);
  cur = { x: F.vw * 0.62, y: F.vh * 0.45 }; // Zeiger nicht in der Ecke stehen lassen
  await scene('sprint', CAP.fun, '.card');
  await run(0.6, 1000 * 3.2 / 0.6); // 3-2-1 schnell
  wait(0.2);
  await click('[data-a="sprintReveal"]', 0.4);
  await click('[data-a="sprintYes"]', 0.35);
  await run(0.5, 1000);

  // 7. Teilen und Drucken
  await page.click('#sprintCancel'); await page.clock.runFor(50);
  await page.selectOption('#deckFilter', 'Französisch A1'); await page.clock.runFor(50);
  for (let i = 0; i < 40 && await page.locator('#shareQr[disabled]').count(); i++) { await page.clock.runFor(50); await page.waitForTimeout(20); }
  await page.evaluate(() => document.getElementById('shareBox').scrollIntoView({ block: 'center' }));
  await scene('share', CAP.share, '#shareBox');
  await click('#shareQr', 0.55);
  wait(1.2);
  await page.click('#qrClose'); await page.clock.runFor(50);
  // Druckansicht (wie sie aufs Papier kommt)
  await page.click('[data-a="printDeck"]'); await page.clock.runFor(50);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => scrollTo(0, 0));
  await scene('print', CAP.share, '#pr', 1.03);
  wait(1.2);
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => document.body.classList.remove('print-deck'));

  // 8. Hell/Dunkel und Sprachen
  await page.selectOption('#deckFilter', ''); await page.clock.runFor(50);
  await tab('today');
  await scene('look', CAP.look, '.hero');
  await click('#themeBtn', 0.6);
  wait(0.5);
  await page.evaluate(() => { document.querySelector('.settings').open = true; });
  await scrollTo(await top('#langSel') - F.vh * (portrait ? 0.35 : 0.45), 0.5);
  await moveTo('#langSel', 0.35);
  for (const l of ['fr', 'en']) {
    wait(0.1);
    tl.clicks.push({ t: T, ...cur });
    await page.selectOption('#langSel', l); await page.clock.runFor(50);
    wait(0.1); await snap();
    wait(0.45);
  }
  await scrollTo(0, 0.4);
  wait(0.4);

  card('end', 3.4);
  tl.scenes[tl.scenes.length - 1].t1 = T;
  tl.duration = T;

  await browser.close();
  if (errors.length) console.warn('Fehler in der App:', errors);
  fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(tl, null, 1));
  return tl;
}

/* =====================================================================
   2. Zusammensetzen (jedes Videobild einzeln, deshalb genau und wiederholbar)
   ===================================================================== */
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const clamp01 = k => Math.max(0, Math.min(1, k));

function cursorAt(tl, t) {
  let p = tl.moves[0] ? tl.moves[0].from : { x: 0, y: 0 };
  for (const m of tl.moves) {
    if (t < m.t0) break;
    const k = m.t1 > m.t0 ? ease((t - m.t0) / (m.t1 - m.t0)) : 1;
    p = { x: m.from.x + (m.to.x - m.from.x) * k, y: m.from.y + (m.to.y - m.from.y) * k };
  }
  return p;
}
function layerAt(tl, sc, t) {
  let shot = null;
  for (const s of tl.shots) { if (s.t <= t + 1e-6 && s.t >= sc.t0 - 1e-6) shot = s; else if (s.t > t) break; }
  const k = clamp01((t - sc.t0) / (sc.t1 - sc.t0));
  const z = 1 + (sc.zoom - 1) * (k * k * (3 - 2 * k)); // sanft schneller, dann langsamer
  const c = cursorAt(tl, t);
  const clk = tl.clicks.filter(x => t >= x.t && t < x.t + 0.5 && x.t >= sc.t0 - 0.2).pop();
  return {
    img: shot && shot.file, z, fx: sc.fx, fy: sc.fy, cx: c.x, cy: c.y,
    press: clk ? Math.max(0, 1 - (t - clk.t) / 0.15) : 0,
    ripple: clk ? { x: clk.x, y: clk.y, k: (t - clk.t) / 0.5 } : null
  };
}
// Alles, was in einem Videobild zu sehen ist
function frameState(tl, t) {
  const sc = tl.scenes.find(s => t >= s.t0 && t < s.t1) || tl.scenes[tl.scenes.length - 1];
  const i = tl.scenes.indexOf(sc);
  const prev = tl.scenes[i - 1];
  const st = { layers: [], card: null, caption: null };
  const fade = prev ? clamp01((t - sc.t0) / XF) : 1;
  const addApp = (s, tt, op) => st.layers.push({ ...layerAt(tl, s, tt), op });
  if (sc.kind === 'card') {
    if (prev && prev.kind === 'app' && fade < 1) addApp(prev, prev.t1 - 1e-4, 1);
    st.card = { name: sc.name, k: t - sc.t0, op: prev ? fade : 1 };
  } else {
    if (prev && prev.kind === 'app' && fade < 1) addApp(prev, prev.t1 - 1e-4, 1);
    addApp(sc, t, fade);
    if (prev && prev.kind === 'card' && fade < 1) st.card = { name: prev.name, k: t - prev.t0, op: 1 - fade };
  }
  const cap = captionAt(tl, t);
  if (cap) st.caption = cap;
  return st;
}
// Untertitel: gleiche Texte hintereinander bleiben einfach stehen
function captionGroups(tl) {
  const groups = [];
  for (const s of tl.scenes) {
    if (s.kind !== 'app') continue;
    const g = groups[groups.length - 1];
    if (g && g.text === s.caption && Math.abs(g.end - s.t0) < 1e-6) g.end = s.t1;
    else groups.push({ text: s.caption, start: s.t0 + 0.15, end: s.t1 });
  }
  return groups;
}
function captionAt(tl, t) {
  const g = captionGroups(tl).find(x => t >= x.start && t < x.end);
  if (!g) return null;
  return { text: g.text, op: Math.min(clamp01((t - g.start) / 0.25), clamp01((g.end - t) / 0.2)) };
}

function composeHtml(F) {
  const font = pathToFileURL(path.join(HERE, '..', 'fonts', 'syne-700.woff2')).href;
  const s = F.win.w / F.vw;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url('${font}') format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; }
html, body { width: ${F.W}px; height: ${F.H}px; overflow: hidden; }
body { background: linear-gradient(150deg, #FBD3BD 0%, #F9C1A3 55%, #F4AE8C 100%); font-family: 'Syne', 'DejaVu Sans', sans-serif; }
.win { position: absolute; left: ${F.win.x}px; top: ${F.win.y}px; width: ${F.win.w}px; height: ${F.win.h}px;
  border-radius: 18px; overflow: hidden; background: #F5F4F2; box-shadow: 0 24px 60px rgba(120, 30, 10, .28), 0 2px 6px rgba(0,0,0,.12); }
.stage { position: absolute; left: 0; top: 0; width: ${F.vw}px; height: ${F.vh}px; }
.stage img { width: ${F.vw}px; height: ${F.vh}px; display: block; }
.cur { position: absolute; width: ${F.cursor}px; height: ${F.cursor}px; margin: -${F.cursor / 2}px 0 0 -${F.cursor / 2}px; border-radius: 50%;
  background: rgba(28, 27, 26, .82); border: 3px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,.35); }
.rip { position: absolute; border-radius: 50%; border: 3px solid #E2001A; background: rgba(226, 0, 26, .12); }
.cap { position: absolute; left: 50%; top: ${F.cap.y}px; transform: translateX(-50%); max-width: ${F.W - 80}px;
  min-height: ${F.cap.h}px; display: flex; align-items: center; padding: 14px 40px 14px 34px; border-radius: 16px;
  background: rgba(28, 27, 26, .88); color: #fff; font-size: ${F.cap.font}px; line-height: 1.2; font-weight: 700;
  border-left: 10px solid #E2001A; text-align: left; white-space: nowrap; }
.portrait .cap { white-space: normal; width: ${F.W - 100}px; justify-content: center; text-align: center; }
.card { position: absolute; inset: 0; background: #E2001A; color: #fff; display: flex; flex-direction: column;
  align-items: center; justify-content: center; text-align: center; padding: 60px; }
.logo { width: ${F.W > F.H ? 120 : 150}px; height: ${F.W > F.H ? 120 : 150}px; border-radius: 22px; background: #fff; color: #E2001A;
  font-size: ${F.W > F.H ? 84 : 104}px; display: flex; align-items: center; justify-content: center; margin-bottom: 40px; }
.big { font-size: ${F.W > F.H ? 168 : 124}px; letter-spacing: .02em; line-height: 1; }
.bar { width: 160px; height: 12px; background: #FFEC00; margin: 34px 0 30px; border-radius: 6px; }
.line { font-family: Georgia, 'DejaVu Serif', serif; font-size: ${F.W > F.H ? 54 : 56}px; color: #FFF4EC; max-width: 1500px; line-height: 1.25; }
.small { font-size: 40px; margin-top: 36px; color: #F9C1A3; }
</style></head><body class="${F.W > F.H ? 'landscape' : 'portrait'}"><div id="root"></div>
<script>
const F = ${JSON.stringify(F)}, S = ${s}, CARDS = ${JSON.stringify(CARDS)};
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const eOut = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
function cardHtml(c) {
  const d = CARDS[c.name];
  const a = eOut(c.k / 0.6), b = eOut((c.k - 0.35) / 0.6), e = eOut((c.k - 0.7) / 0.6);
  return '<div class="card" style="opacity:' + c.op + '">'
    + '<div class="logo" style="opacity:' + a + ';transform:scale(' + (0.8 + 0.2 * a) + ')">L</div>'
    + '<div class="big" style="opacity:' + a + ';transform:translateY(' + (30 * (1 - a)) + 'px)">' + esc(d.big) + '</div>'
    + '<div class="bar" style="transform:scaleX(' + b + ')"></div>'
    + '<div class="line" style="opacity:' + b + '">' + esc(d.line) + '</div>'
    + (d.small ? '<div class="small" style="opacity:' + e + '">' + esc(d.small) + '</div>' : '') + '</div>';
}
window.setFrame = async st => {
  let h = '';
  for (const L of st.layers) {
    const r = L.ripple ? 8 + 34 * eOut(L.ripple.k) : 0;
    h += '<div class="win" style="opacity:' + L.op + '"><div class="stage" style="transform-origin:0 0;transform:scale(' + S + ')">'
      + '<div class="stage" style="transform-origin:' + L.fx + 'px ' + L.fy + 'px;transform:scale(' + L.z + ')">'
      + '<img src="' + L.img + '">'
      + (L.ripple ? '<div class="rip" style="left:' + (L.ripple.x - r) + 'px;top:' + (L.ripple.y - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px;opacity:' + (1 - L.ripple.k) + '"></div>' : '')
      + '<div class="cur" style="left:' + L.cx + 'px;top:' + L.cy + 'px;transform:scale(' + (1 - 0.25 * L.press) + ')"></div>'
      + '</div></div></div>';
  }
  if (st.caption) h += '<div class="cap" style="opacity:' + st.caption.op + '">' + esc(st.caption.text) + '</div>';
  if (st.card) h += cardHtml(st.card);
  document.getElementById('root').innerHTML = h;
  await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
};
</script></body></html>`;
}

async function compose(fmtName, tl, opts = {}) {
  const F = FORMATS[fmtName];
  const dir = path.join(BUILD, fmtName);
  const htmlPath = path.join(dir, 'compose.html');
  fs.writeFileSync(htmlPath, composeHtml(F));
  const browser = await chromium.launch({ args: ['--font-render-hinting=none', ...DET] });
  const page = await browser.newPage({ viewport: { width: F.W, height: F.H }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(htmlPath).href);
  await page.evaluate(() => document.fonts.load("700 40px 'Syne'"));
  const url = f => pathToFileURL(path.join(dir, f)).href;
  const frame = async t => {
    const st = frameState(tl, t);
    st.layers.forEach(L => { L.img = url(L.img); });
    await page.evaluate(s => window.setFrame(s), st);
    return page.screenshot({ type: 'png' });
  };

  if (opts.poster) { // Vorschaubild: Heute-Bildschirm mit Titelzeile
    const sc = tl.scenes.find(s => s.name === 'today');
    const st = { layers: [{ ...layerAt(tl, sc, sc.t0 + 0.4), op: 1 }], caption: { text: 'LernWerk – Lernen, das bleibt.', op: 1 } };
    st.layers[0].img = url(st.layers[0].img);
    st.layers[0].cx = -100; // kein Mauszeiger auf dem Standbild
    await page.evaluate(s => window.setFrame(s), st);
    await page.screenshot({ path: opts.poster });
  }

  const total = Math.round(tl.duration * FPS);
  const out = path.join(HERE, F.out);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
    '-map', '0:v', '-map', '1:a', '-shortest',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart',
    '-metadata', 'title=LernWerk', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  for (let i = 0; i < total; i++) {
    const png = await frame(i / FPS);
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) process.stdout.write(`  ${fmtName}: Bild ${i}/${total}\n`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  return out;
}

/* =====================================================================
   3. Untertitel (SRT)
   ===================================================================== */
function srtTime(s) {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
}
function writeSrt(tl, file) {
  const items = [];
  const title = tl.scenes.find(s => s.name === 'title'), end = tl.scenes.find(s => s.name === 'end');
  items.push({ start: title.t0 + 0.3, end: title.t1, text: 'LERNWERK – ' + CARDS.title.line });
  items.push(...captionGroups(tl));
  items.push({ start: end.t0 + 0.4, end: end.t1, text: 'LernWerk – ' + CARDS.end.line + '\n' + CARDS.end.small });
  fs.writeFileSync(file, items.map((x, i) => `${i + 1}\n${srtTime(x.start)} --> ${srtTime(x.end)}\n${x.text}\n`).join('\n'));
}

/* ===================================================================== */
const which = process.argv[2] ? [process.argv[2]] : ['landscape', 'portrait'];
for (const f of which) {
  console.log('Aufnahme:', f);
  const tl = await capture(f);
  console.log(`  ${tl.shots.length} Screenshots, ${tl.duration.toFixed(2)} s`);
  if (process.env.CAPTURE_ONLY) continue;
  console.log('Zusammensetzen:', f);
  await compose(f, tl, { poster: f === 'landscape' ? path.join(HERE, 'poster.png') : null });
  if (f === 'landscape') writeSrt(tl, path.join(HERE, 'lernwerk-promo.srt'));
}
console.log('Fertig.');
