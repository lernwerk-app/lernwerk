// LernWerk – Erklärvideo mit Sprecher, komplett per Code aus der echten App.
//
// Ablauf:
//   0. Stimme: Piper (lokal, Stimme „Thorsten“) spricht jeden Satz des Sprechertexts als WAV.
//      Die Länge jedes Satzes bestimmt, wie lange eine Szene dauert.
//   1. Aufnahme: Playwright öffnet index.html mit erfundenen Demo-Daten und fester Uhrzeit,
//      klickt das Drehbuch durch und speichert nach jeder Änderung einen Screenshot.
//      Dabei entsteht eine Zeitleiste (Bilder, Mauszeiger, Klicks, gesprochene Sätze).
//   2. Zusammensetzen: compose.html baut jedes Videobild (Fenster, Zeiger, Klick-Welle,
//      Untertitel = gesprochener Satz, Überblendung, leichter Zoom).
//   3. Ton + Video: alle Sätze an ihre Stelle legen, ffmpeg macht MP4 (H.264 + AAC).
//
// Start:  node video/make_video.mjs            (beide Formate)
//         node video/make_video.mjs landscape  (nur 16:9)
// Nichts wird aus dem Internet geladen (das Stimm-Modell einmal vorher, siehe README).

import { createRequire } from 'module';
import { spawn, execFileSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { demoState, NOW } from './demo-state.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = pathToFileURL(path.join(HERE, '..', 'index.html')).href;
const BUILD = path.join(HERE, 'build');
const MODEL = path.join(HERE, 'voice', 'de_DE-thorsten-high.onnx');
const FPS = 30;
const XF = 0.3;      // Überblendung zwischen Szenen (Sekunden)
const GAP = 0.35;    // Pause zwischen zwei Sätzen
const LEAD = 0.35;   // Pause am Anfang einer Szene, bevor gesprochen wird
const TAIL = 0.45;   // Pause nach dem letzten Satz einer Szene
// Chromium-Schalter für gleiche Pixel bei jedem Lauf (ein Raster-Thread, keine GPU)
const DET = ['--disable-gpu', '--disable-gpu-rasterization', '--num-raster-threads=1', '--disable-partial-raster', '--disable-skia-runtime-opts'];

// Zwei Formate: Querformat (Beamer) und Hochformat (Handy)
const FORMATS = {
  landscape: {
    out: 'lernwerk-promo.mp4', W: 1920, H: 1080,
    vw: 1280, vh: 720, dsf: 1.5,             // App-Fenster in CSS-Pixeln und Aufnahme-Schärfe
    win: { x: 200, y: 22, w: 1520, h: 855 }, // wo das App-Fenster im Video sitzt
    cap: { y: 896, font: 40, max: 1720 },    // Untertitel unter dem Fenster (bis 2 Zeilen)
    zoom: 1.03, cursor: 20
  },
  portrait: {
    out: 'lernwerk-promo-vertical.mp4', W: 1080, H: 1920,
    vw: 412, vh: 672, dsf: 2.5,
    win: { x: 50, y: 50, w: 980, h: 1598 },
    cap: { y: 1682, font: 38, max: 1000 },
    zoom: 1.03, cursor: 16
  }
};

/* ---------------------------------------------------------------------
   Sprechertext: pro Szene einige kurze Sätze. Sie erscheinen auch als Untertitel.
   SAY ändert nur die Aussprache (z. B. „QR“), nicht den Untertitel.
   --------------------------------------------------------------------- */
const NARR = {
  title: ['Das ist LernWerk – eine kostenlose Lern-App für die Schule.',
    'Sie läuft im Browser, am Computer und auf dem Handy.'],
  today: ['Auf der Startseite siehst du alles für heute auf einen Blick.',
    'Wie viele Karten fällig sind, welche Aufgaben anstehen und wie lange deine Lernserie schon läuft.',
    'Dein Maskottchen Funki freut sich mit, wenn du dranbleibst.'],
  newcard: ['Mit Karteikarten lernst du Vokabeln, Begriffe und Formeln.',
    'Eine neue Karte ist schnell angelegt: Frage, Antwort, Stapel – fertig.'],
  cloze: ['Neu sind Lückenkarten: Du markierst ein Wort im Satz und klickst auf „Lücke“.',
    'Beim Lernen ist das Wort verdeckt. Die Antwort füllt LernWerk automatisch aus.'],
  study: ['Beim Lernen deckst du die Antwort auf und sagst ehrlich, wie gut du sie wusstest.',
    'Was du sicher kannst, kommt erst nach ein paar Tagen wieder. Schwere Karten übst du öfter.',
    'So lernst du genau das, was du noch nicht kannst.'],
  notes: ['Notizen schreibst du frei oder nach der Cornell-Methode.',
    'Links stehen Stichwörter und Fragen, rechts die Notizen, unten die Zusammenfassung.',
    'Aus den Fragen werden mit einem Klick Karteikarten.'],
  explain: ['Im Erklär-Modus erklärst du ein Thema in deinen eigenen Worten.',
    'Danach hakst du ab, welche Kernpunkte du genannt hast – und siehst, was noch fehlt.'],
  quiz: ['Das Quiz macht aus deinen Karten Fragen mit vier Antworten.',
    'Richtig wird grün, falsch wird rot – und du siehst sofort die richtige Lösung.'],
  hefte: ['In den Heften schreibst und zeichnest du wie auf Papier.',
    'Mit Stift, Finger oder Maus – kariert, liniert oder blanko.'],
  map: ['In der Mindmap sammelst du Ideen und verbindest sie miteinander.',
    'Neue Ideen hängst du einfach an.'],
  plan: ['Im Planer stehen deine Hausaufgaben mit Datum.',
    'Auch Epochen kannst du eintragen, mit dem passenden Kartenstapel.'],
  exam: ['Für jede Prüfung rechnet LernWerk aus, wie viele Karten du pro Tag lernen solltest.',
    'So bist du rechtzeitig fertig und musst nicht alles am letzten Abend lernen.'],
  grades: ['Neu ist auch der Notenrechner. Du trägst deine Noten ein, und LernWerk rechnet den Schnitt aus.',
    'Er sagt dir sogar, welche Note du in der nächsten Arbeit brauchst, um dein Ziel zu schaffen.'],
  cal: ['Der Kalender zeigt Prüfungen, Aufgaben und deine Lerntage im ganzen Monat.'],
  prog: ['Unter Fortschritt siehst du deine Lernserie, die letzten sieben Tage und deine Erfolge.',
    'So merkst du, wie du jeden Tag ein bisschen besser wirst.'],
  focus: ['Der Fokus-Timer hilft beim Dranbleiben: fünfundzwanzig Minuten lernen, dann Pause.',
    'Im Fokus-Modus wird alles dunkel und ruhig. Auf Wunsch läuft Regen oder Meeresrauschen.'],
  boss: ['Damit Lernen Spaß macht, gibt es Spiel-Elemente.',
    'Im Boss-Kampf besiegst du ein Monster mit deinen schwachen Karten. Jede gewusste Karte ist ein Treffer.',
    'Für jede Karte bekommst du Punkte, und Funki steigt im Level auf.'],
  sprint: ['In der Zeitrunde schaffst du in sechzig Sekunden so viele Karten wie möglich.'],
  share: ['Deine Stapel kannst du mit Freunden teilen: als Link, als QR-Code oder als Datei.'],
  print: ['Oder du druckst sie als Karteikarten zum Ausschneiden aus.'],
  sync: ['Mit „Gerät wechseln“ nimmst du deine Daten aufs Handy mit.',
    'Das geht über QR-Codes – ganz ohne Konto und ohne Server.'],
  search: ['Mit der Lupe oder Strg + K durchsuchst du alles auf einmal: Karten, Notizen, Hefte und Termine.',
    'Ein Klick auf einen Treffer, und du bist direkt dort.'],
  look: ['Es gibt ein helles und ein dunkles Design, eine große Schrift und drei Sprachen.'],
  end: ['LernWerk ist kostenlos und braucht kein Konto.',
    'Deine Daten bleiben bei dir, auf deinem Gerät.',
    'Ein Schulprojekt.'],
  credits: ['Entwickelt wurde LernWerk von Denys Hlahazin aus der neunten Klasse.',
    'Es ist eine Halbjahresarbeit an der Goetheschule, der Freien Waldorfschule Pforzheim.',
    'Betreut wurde die Arbeit von Frau Schwarz.',
    'Danke fürs Zuschauen!']
};
const SAY = [[/LernWerk/g, 'Lernwerk'], [/QR-Code/g, 'Ku-Er-Code'], [/Mindmap/g, 'Maindmäp'],
  [/Quiz/g, 'Kwiss'], [/Denys Hlahazin/g, 'Denis Hlahasin'], [/[„“]/g, ''], [/ – /g, ', '], [/Strg \+ K/g, 'Steuerung K']];
const say = text => SAY.reduce((s, [a, b]) => s.replace(a, b), text);

const CARDS = {
  title: { big: 'LERNWERK', line: 'Lernen, das bleibt.' },
  end: { big: 'LERNWERK', line: 'kostenlos, ohne Konto, deine Daten bleiben bei dir.', small: 'Ein Schulprojekt.' },
  // Abspann: wer die App gemacht hat (Logo der Schule mit deren Erlaubnis)
  credits: {
    logo: pathToFileURL(path.join(HERE, 'assets', 'schule-logo.png')).href,
    rows: [['Konzept und Umsetzung', 'Denys Hlahazin, 9. Klasse'], ['Betreuung', 'Frau Schwarz'], ['Halbjahresarbeit', 'Schuljahr 2026/27']],
    school: 'Goetheschule – Freie Waldorfschule Pforzheim'
  }
};

/* =====================================================================
   0. Stimme (WAV pro Satz, zwischengespeichert nach Text)
   ===================================================================== */
function readWav(file) {
  const b = fs.readFileSync(file);
  let p = 12, rate = 22050, data = null;
  while (p < b.length - 8) {
    const id = b.toString('ascii', p, p + 4), len = b.readUInt32LE(p + 4);
    if (id === 'fmt ') rate = b.readUInt32LE(p + 12);
    if (id === 'data') { data = b.subarray(p + 8, p + 8 + len); break; }
    p += 8 + len + (len % 2);
  }
  const pcm = new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length));
  return { rate, pcm, dur: pcm.length / rate };
}
function voices() {
  const dir = path.join(BUILD, 'voice');
  fs.mkdirSync(dir, { recursive: true });
  const all = {}, job = [];
  for (const [key, list] of Object.entries(NARR)) {
    all[key] = list.map(text => {
      const spoken = say(text);
      const file = path.join(dir, crypto.createHash('sha1').update(spoken).digest('hex').slice(0, 12) + '.wav');
      if (!fs.existsSync(file)) job.push({ text: spoken, file });
      return { text, file };
    });
  }
  if (job.length) {
    if (!fs.existsSync(MODEL)) throw new Error('Stimm-Modell fehlt: ' + MODEL + ' (siehe video/README.md)');
    const jobFile = path.join(dir, 'job.json');
    fs.writeFileSync(jobFile, JSON.stringify(job));
    execFileSync('python3', [path.join(HERE, 'tts.py'), MODEL, jobFile], { stdio: 'inherit' });
  }
  for (const list of Object.values(all)) for (const v of list) v.dur = readWav(v.file).dur;
  return all;
}

/* =====================================================================
   1. Aufnahme
   ===================================================================== */
async function capture(fmtName, VOICE) {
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
  page.on('dialog', d => d.dismiss()); // Hinweisfenster der App nicht abwarten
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
  const tl = { fmt: fmtName, scenes: [], shots: [], moves: [], clicks: [], voice: [] };
  let T = 0;                                  // Videozeit in Sekunden
  let cur = { x: F.vw * 0.6, y: F.vh * 0.6 }; // Mauszeiger (CSS-Pixel im App-Fenster)
  let n = 0;
  let lines = [];                             // Sätze der laufenden Szene (mit Startzeit)
  const portrait = fmtName === 'portrait';

  const snap = async () => {
    const file = `s${String(++n).padStart(4, '0')}.png`;
    await page.screenshot({ path: path.join(dir, file) });
    tl.shots.push({ t: T, file });
  };
  const wait = s => { T += s; };
  // warten, bis Satz i der Szene anfängt (Bild bleibt stehen)
  const at = i => { if (lines[i]) T = Math.max(T, lines[i].t); };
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
  const typeText = async (text, perChar = 0.05) => {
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
    const y1 = await page.evaluate(y => Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)), y);
    const frames = Math.round(dur * FPS);
    for (let i = 1; i <= frames; i++) {
      const k = i / frames, e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      await page.evaluate(y => scrollTo(0, y), Math.round(y0 + (y1 - y0) * e));
      wait(1 / FPS); await snap();
    }
  };
  const top = async sel => page.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
  // Mit dem Mauszeiger zeichnen (echte Zeiger-Ereignisse, das Heft speichert die Striche)
  const draw = async (pts, dur) => {
    const step = dur / pts.length;
    await moveTo(pts[0], 0.35);
    await page.mouse.move(pts[0].x, pts[0].y);
    await page.mouse.down();
    for (let i = 1; i < pts.length; i++) {
      tl.moves.push({ t0: T, t1: T + step, from: { ...cur }, to: pts[i] });
      cur = pts[i]; T += step;
      await page.mouse.move(pts[i].x, pts[i].y);
      if (i % 2 === 0 || i === pts.length - 1) { await page.clock.runFor(20); await snap(); }
    }
    await page.mouse.up();
    await page.clock.runFor(20);
  };

  // Vorherige Szene abschließen: mindestens so lang, bis alles gesagt ist
  const closeScene = () => {
    const last = lines[lines.length - 1];
    if (last) T = Math.max(T, last.t + last.dur + TAIL);
    if (tl.scenes.length) tl.scenes[tl.scenes.length - 1].t1 = T;
    lines = [];
  };
  const plan = (key, t0) => {
    let t = t0 + LEAD;
    lines = (VOICE[key] || []).map(v => { const l = { ...v, t }; t += v.dur + GAP; return l; });
    tl.voice.push(...lines.map(l => ({ t: +l.t.toFixed(3), dur: l.dur, text: l.text, file: path.relative(BUILD, l.file) })));
  };
  // Szene beginnen: Sprechertext, Zoom-Mittelpunkt
  const scene = async (name, focusSel, zoom = F.zoom) => {
    closeScene();
    await page.evaluate(v => window.__reseed(v), 1000 + tl.scenes.length);
    const f = focusSel ? await center(focusSel) : { x: F.vw / 2, y: F.vh / 2 };
    tl.scenes.push({ name, t0: T, t1: null, kind: 'app', zoom, fx: f.x, fy: f.y });
    tl.moves.push({ t0: T, t1: T, from: { ...cur }, to: { ...cur } });
    plan(name, T);
    await snap();
  };
  const card = (name, minDur) => {
    closeScene();
    tl.scenes.push({ name, kind: 'card', t0: T, t1: null });
    plan(name, T + 0.3);
    T += minDur;
  };
  const tab = async k => {
    await page.clock.runFor(6000); // Meldungen (Toasts) ablaufen lassen
    await page.click('#tab-' + k); await page.clock.runFor(50);
    await page.evaluate(() => scrollTo(0, 0));
  };
  const scrollInto = sel => page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel);

  // ===================== Drehbuch =====================
  card('title', 2.6);

  // Heute
  await scene('today', '.hero');
  await moveTo('.hero p', 0.7, 0.3, 0.5);
  at(1);
  await scrollTo(await top('.grid.cols-4') - F.vh * (portrait ? 0.25 : 0.55), 0.6);
  await moveTo('.grid.cols-4 > :nth-child(1)', 0.5);
  wait(0.5);
  await moveTo('.grid.cols-4 > :nth-child(2)', 0.5);
  wait(0.5);
  await moveTo('.grid.cols-4 > :nth-child(3)', 0.5);
  at(2);
  await scrollTo(await top('.pet-card') - 30, 0.6);
  await moveTo('.pet-card', 0.5, portrait ? 0.5 : 0.12, portrait ? 0.25 : 0.5);

  // Neue Karte anlegen
  await tab('cards');
  await scene('newcard', 'form[data-f="addCard"]');
  at(1);
  await click('#cardQ', 0.5);
  await typeText('la table');
  await click('form[data-f="addCard"] input[name="a"]', 0.4);
  await typeText('der Tisch');
  await click('form[data-f="addCard"] input[name="deck"]', 0.4);
  await typeText('Französisch A1', 0.035);
  await click('form[data-f="addCard"] button:not([type="button"])', 0.45);
  wait(0.4);

  // Lückenkarte
  await scene('cloze', 'form[data-f="addCard"]');
  await click('#cardQ', 0.5);
  await typeText('Die Mitochondrien liefern Energie.', 0.04);
  await page.evaluate(() => { const q = document.getElementById('cardQ'); q.setSelectionRange(4, 17); });
  wait(0.3); await snap();
  await click('form[data-f="addCard"] [data-cloze]', 0.5);
  wait(0.5);
  await click('form[data-f="addCard"] input[name="deck"]', 0.4);
  await page.keyboard.press('Control+A');
  await typeText('Biologie: Zelle', 0.035);
  at(1);
  await click('form[data-f="addCard"] button:not([type="button"])', 0.45);
  // Lückenkarte gleich lernen (nur dieser Stapel)
  await page.evaluate(() => scrollTo(0, 0));
  await page.evaluate(() => {
    const c = S.cards.find(x => x.q.includes('{{'));
    study = { queue: [c.id], shown: false, total: 1 }; render();
  });
  await page.clock.runFor(50);
  wait(0.3); await snap();
  await moveTo('.flash, .card', 0.5);
  wait(0.8);
  await click('#showBtn', 0.5);
  wait(1.2);
  await page.click('[data-a="stopStudy"]'); await page.clock.runFor(50);

  // Lernen mit Wiederholung
  await page.evaluate(() => scrollTo(0, 0));
  await page.click('section.card [data-a="startStudy"]'); await page.clock.runFor(50);
  await scene('study', '.flash, .card');
  wait(0.4);
  await click('#showBtn', 0.55);
  wait(0.6);
  await click('[data-a="rate"][data-r="good"]', 0.5);
  at(1);
  await click('#showBtn', 0.45);
  wait(0.5);
  await click('[data-a="rate"][data-r="easy"]', 0.45);
  wait(1.2);
  await click('#showBtn', 0.45);
  at(2);
  await click('[data-a="rate"][data-r="again"]', 0.45);

  // Notizen (Cornell)
  await page.click('[data-a="stopStudy"]');
  await tab('notes');
  await scene('notes', '.wide-note');
  await moveTo('.wide-note .seg button:last-child', 0.6);
  at(1);
  await moveTo('.wide-note .c-cue textarea', 0.5, 0.5, 0.3);
  wait(0.9);
  await moveTo('.wide-note .c-body textarea', 0.5, 0.4, 0.3);
  wait(0.9);
  await moveTo('.wide-note .c-sum textarea', 0.5, 0.4, 0.5);
  at(2);
  if (portrait) await scrollTo(await top('.wide-note [data-a="cueToCards"]') - 300, 0.5);
  await moveTo('.wide-note [data-a="cueToCards"]', 0.5);
  wait(0.6);

  // Erklär-Modus
  if (!portrait) await scrollTo(await top('.wide-note [data-a="explStart"]') - 420, 0.4);
  else await scrollTo(await top('.wide-note [data-a="explStart"]') - 400, 0.4);
  await click('.wide-note [data-a="explStart"]', 0.5, () => page.evaluate(() => scrollTo(0, 0)));
  await scene('explain', '#explText');
  await click('#explText', 0.5);
  await typeText('Der Zellkern enthält die DNA. Die Mitochondrien machen Energie.', 0.03);
  at(1);
  await click('[data-a="explReveal"]', 0.5);
  if (portrait) await scrollTo(await top('#point-0') - 200, 0.4);
  await click('#point-0', 0.45);
  await click('#point-1', 0.35);
  await moveTo('#point-2', 0.35);
  wait(0.3);
  await click('[data-a="explFinish"]', 0.5);
  wait(0.8);

  // Quiz
  await page.evaluate(() => { explain = null; });
  await tab('quiz');
  await scene('quiz', '.card');
  await click('[data-a="startQuiz"]', 0.6);
  wait(0.5);
  const right = () => page.evaluate(() => quiz.qs[quiz.i].options.indexOf(quiz.qs[quiz.i].a));
  let r = await right();
  await click(`[data-a="answer"][data-n="${r}"]`, 0.55);
  at(1);
  await click('#nextQ', 0.45);
  wait(0.35);
  r = await right();
  await click(`[data-a="answer"][data-n="${(r + 1) % 4}"]`, 0.5);
  wait(1.0);

  // Hefte
  await page.evaluate(() => { quiz = null; });
  await tab('hefte');
  await scene('hefte', '.heft');
  await click('[data-a="heftOpen"]', 0.55);
  wait(0.3);
  await click('[data-a="konOpen"]', 0.5, async () => {
    for (let i = 0; i < 50 && await page.locator('canvas.ink-page').count() === 0; i++) await page.waitForTimeout(50);
    await page.waitForTimeout(300); await page.clock.runFor(100);
    if (portrait) await page.evaluate(() => scrollTo(0, document.querySelector('canvas.ink-page').getBoundingClientRect().top + scrollY - 150));
  });
  at(1);
  {
    const b = await page.locator('canvas.ink-page').first().boundingBox();
    const cx = b.x + b.width * 0.45, cy = b.y + Math.min(b.height, F.vh - b.y) * 0.42;
    const rx = Math.min(b.width * 0.3, 170), ry = rx * 0.68;
    const ellipse = (x, y, a, c, k = 40) => Array.from({ length: k + 1 }, (_, i) => {
      const w = (i / k) * Math.PI * 2;
      return { x: x + a * Math.cos(w), y: y + c * Math.sin(w) };
    });
    await draw(ellipse(cx, cy, rx, ry), 1.1);                        // Zelle
    await click('#col-red', 0.4);
    await draw(ellipse(cx - rx * 0.2, cy, rx * 0.28, ry * 0.32, 26), 0.6); // Zellkern
    await draw([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ x: cx + rx * 0.35 + i * rx * 0.06, y: cy + ry * 0.25 + Math.sin(i) * 6 })), 0.35);
  }
  wait(0.4);

  // Mindmap
  await page.click('#inkBack').catch(() => {});
  await tab('map');
  if (!portrait) await page.evaluate(() => scrollTo(0, document.querySelector('.map-tools').getBoundingClientRect().top + scrollY - 30));
  else await page.evaluate(() => scrollTo(0, document.querySelector('.map-tools').getBoundingClientRect().top + scrollY - 140));
  await scene('map', '#mapSvg');
  await click('#node-a', 0.6);
  at(1);
  await click('#nodeAddBtn', 0.5);
  await click('#nodeText', 0.45);
  await page.keyboard.press('Control+A');
  await typeText('Vakuole', 0.07);
  wait(0.6);

  // Planer + Epochen
  await tab('plan');
  await scene('plan', 'form[data-f="addTask"]');
  await click('form[data-f="addTask"] input[name="t"]', 0.5);
  await typeText('Mathe: Übungsblatt 4', 0.045);
  await click('form[data-f="addTask"] button', 0.45);
  at(1);
  const epochTop = await page.evaluate(() => [...document.querySelectorAll('h2')].find(h => /Epochen/.test(h.textContent)).getBoundingClientRect().top + scrollY);
  await scrollTo(epochTop - (portrait ? 100 : 40), 0.7);
  await moveTo('section.card:last-of-type .list li .item-title, section.card .list li:last-child', 0.5, 0.3, 0.5);

  // Prüfungen
  await tab('exam');
  await scene('exam', '.list');
  if (portrait) await scrollTo(await top('.list') - 200, 0.5);
  await moveTo('.list li:first-child .item-sub, .list li:first-child', 0.6, 0.35, 0.5);
  at(1);
  await moveTo('.list li:nth-child(2) .item-sub, .list li:nth-child(2)', 0.6, 0.35, 0.5);

  // Noten und Rechner „Was brauche ich?“
  await scrollTo(await top('form[data-f="addGrade"]') - (portrait ? 20 : 30), 0.7);
  await scene('grades', 'form[data-f="addGrade"]');
  await click('#grSub', 0.5);
  await typeText('Mathe', 0.06);
  await click('#grN', 0.4);
  await typeText('2-', 0.12);
  await click('form[data-f="addGrade"] button', 0.45);
  wait(0.4);
  at(1);
  await scrollTo(await top('#grCalcSub') - F.vh * (portrait ? 0.3 : 0.35), 0.6);
  await moveTo('#grCalcSub', 0.45);
  for (const v of ['Mathe']) {
    wait(0.1); tl.clicks.push({ t: T, ...cur });
    await page.selectOption('#grCalcSub', v); await page.clock.runFor(50);
    wait(0.1); await snap();
  }
  wait(0.4);
  await moveTo('#grCalcTarget', 0.4);
  wait(0.1); tl.clicks.push({ t: T, ...cur });
  await page.selectOption('#grCalcTarget', '2.5'); await page.clock.runFor(50);
  wait(0.1); await snap();
  await moveTo('.grade-top .feedback', 0.5);

  // Kalender
  await tab('cal');
  await scene('cal', '.card');
  await click('[data-a="calDay"][data-d="2026-03-22"]', 0.7);
  wait(0.8);
  await moveTo('[data-a="calDay"][data-d="2026-03-30"]', 0.6);

  // Fortschritt
  await tab('prog');
  await scene('prog', '.grid');
  await moveTo('.chart', 0.6);
  at(1);
  const erfolge = await page.evaluate(() => [...document.querySelectorAll('h2')].find(h => /Erfolge/.test(h.textContent)).getBoundingClientRect().top + scrollY);
  await scrollTo(erfolge - (portrait ? 120 : 260), 0.8);

  // Fokus-Timer und Fokus-Modus
  await tab('focus');
  await scene('focus', '#ring, .card');
  await moveTo('#timerBtn', 0.6);
  at(1);
  await click('#zenBtn', 0.5, () => page.evaluate(p => {
    // Querformat: Überschrift oben, dann passt auch das Maskottchen ganz hinein; Hochformat: Timer-Ring oben
    const top = document.querySelector('.fm-label').getBoundingClientRect().top + scrollY;
    scrollTo(0, p ? 0 : top - 8);
  }, portrait));
  await moveTo('#fxAmb', 0.5);
  wait(0.1);
  tl.clicks.push({ t: T, ...cur });
  await page.selectOption('#fxAmb', 'rain'); await page.clock.runFor(50);
  if (!portrait) await page.evaluate(() => { const top = document.querySelector('.fm-label').getBoundingClientRect().top + scrollY; scrollTo(0, top - 8); });
  else await page.evaluate(() => scrollTo(0, 0));
  wait(0.12); await snap();
  await click('#timerBtn', 0.5);
  await run(1.5, 1000 * 2.4); // Zeitraffer: der Timer läuft sichtbar

  // Boss-Kampf
  await page.click('#timerBtn'); await page.selectOption('#fxAmb', 'off');
  await page.click('#zenExit'); await page.clock.runFor(50);
  await tab('cards');
  await scrollInto('#bossBtn');
  await scene('boss', '#bossBtn');
  await moveTo('#bossBtn', 0.6);
  at(1);
  // Tagesziel fehlt nur noch 1 Karte → der Boss-Treffer löst das Konfetti aus
  await page.evaluate(() => { S.log[today()].c = S.goal - 1; });
  // Im Hochformat springt der Fokus auf Knöpfe weiter unten → Ansicht auf die Boss-Arena ausrichten
  const arena = () => page.evaluate(p => {
    const a = document.querySelector('.boss-arena');
    scrollTo(0, p && a ? Math.max(0, a.getBoundingClientRect().top + scrollY - 12) : 0);
  }, portrait);
  await click('#bossBtn', 0.45, arena);
  wait(0.4);
  await click('[data-a="bossShow"]', 0.45, arena);
  wait(0.3);
  await click('[data-a="bossRate"][data-r="good"]', 0.4, arena);
  await run(1.2, 1000); // Treffer + Tagesziel → Konfetti
  at(2);
  await click('[data-a="bossShow"]', 0.45, arena);
  wait(0.3);
  await click('[data-a="bossRate"][data-r="good"]', 0.4, arena);

  // Zeitrunde
  await page.click('#bossQuit'); await page.clock.runFor(6000);
  await scrollInto('#sprintBtn');
  await page.click('#sprintBtn'); await page.clock.runFor(50);
  cur = { x: F.vw * 0.62, y: F.vh * 0.45 };
  await scene('sprint', '.card');
  await run(0.6, 1000 * 3.2 / 0.6); // 3-2-1 schnell
  wait(0.2);
  await click('[data-a="sprintReveal"]', 0.4);
  await click('[data-a="sprintYes"]', 0.35);
  await click('[data-a="sprintReveal"]', 0.35);
  await click('[data-a="sprintYes"]', 0.3);
  await run(0.6, 1000);

  // Teilen
  await page.click('#sprintCancel'); await page.clock.runFor(50);
  await page.selectOption('#deckFilter', 'Französisch A1'); await page.clock.runFor(50);
  for (let i = 0; i < 40 && await page.locator('#shareQr[disabled]').count(); i++) { await page.clock.runFor(50); await page.waitForTimeout(20); }
  await scrollInto('#shareBox');
  await scene('share', '#shareBox');
  await moveTo('#shareCopy', 0.6);
  wait(0.5);
  await click('#shareQr', 0.55);
  wait(0.6);

  // Drucken (Druckansicht so, wie sie aufs Papier kommt)
  await page.click('#qrClose'); await page.clock.runFor(50);
  await page.click('[data-a="printDeck"]'); await page.clock.runFor(50);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => scrollTo(0, 0));
  await scene('print', '#pr', 1.03);
  wait(1.5);
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => document.body.classList.remove('print-deck'));

  // Gerät wechseln
  await page.selectOption('#deckFilter', ''); await page.clock.runFor(50);
  await page.clock.runFor(6000);
  await page.click('#syncBtn'); await page.clock.runFor(100);
  for (let i = 0; i < 40 && await page.locator('#syncNext').count() === 0; i++) { await page.clock.runFor(50); await page.waitForTimeout(20); }
  await page.evaluate(() => scrollTo(0, 0));
  await scene('sync', '.sync-hero');
  await moveTo('.steps li:first-child', 0.6);
  wait(0.6);
  await moveTo('.steps li:nth-child(2)', 0.4);
  at(1);
  await scrollTo(await top('#syncNext') - F.vh * 0.75, 0.6);
  await click('#syncNext', 0.5);
  wait(0.6);

  // Suche über alles
  await page.click('#syncBack').catch(() => {});
  await tab('today');
  await scene('search', '#searchBtn');
  await click('#searchBtn', 0.6);
  wait(0.3);
  await typeText('Zelle', 0.09);
  wait(0.6);
  at(1);
  await moveTo('.gs-list li:nth-child(2) .gs-item', 0.5);
  await click('.gs-list li:nth-child(2) .gs-item', 0.3);
  wait(1);

  // Hell/Dunkel, Schrift und Sprachen
  await tab('today');
  await scene('look', '.hero');
  await click('#themeBtn', 0.6);
  wait(0.3);
  await click('#fontBtn', 0.4);
  wait(0.3);
  await click('#fontBtn', 0.3);
  await page.evaluate(() => { document.querySelector('.settings').open = true; });
  await scrollTo(await top('#langSel') - F.vh * (portrait ? 0.35 : 0.45), 0.5);
  await moveTo('#langSel', 0.35);
  for (const l of ['fr', 'en']) {
    wait(0.1);
    tl.clicks.push({ t: T, ...cur });
    await page.selectOption('#langSel', l); await page.clock.runFor(50);
    wait(0.1); await snap();
    wait(0.5);
  }

  card('end', 3.2);
  card('credits', 4);
  closeScene();
  T += 1.2; tl.scenes[tl.scenes.length - 1].t1 = T; // Abspann nach dem letzten Satz noch kurz stehen lassen
  tl.duration = T;

  await browser.close();
  if (errors.length) console.warn('Meldungen der App:', errors);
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
// Untertitel = der Satz, der gerade gesprochen wird (bleibt bis kurz vor dem nächsten stehen)
function captions(tl) {
  return tl.voice.map((v, i) => {
    const next = tl.voice[i + 1];
    const end = Math.min(v.t + v.dur + 0.6, next ? next.t - 0.1 : Infinity); // keine Überlappung
    return { text: v.text, start: v.t - 0.05, end };
  });
}
function captionAt(caps, t) {
  const c = caps.find(x => t >= x.start && t < x.end);
  if (!c) return null;
  return { text: c.text, op: Math.min(clamp01((t - c.start) / 0.15), clamp01((c.end - t) / 0.15)) };
}
// Alles, was in einem Videobild zu sehen ist
function frameState(tl, caps, t) {
  const sc = tl.scenes.find(s => t >= s.t0 && t < s.t1) || tl.scenes[tl.scenes.length - 1];
  const i = tl.scenes.indexOf(sc);
  const prev = tl.scenes[i - 1];
  const st = { layers: [], cards: [], caption: null };
  const fade = prev ? clamp01((t - sc.t0) / XF) : 1;
  const addApp = (s, tt, op) => st.layers.push({ ...layerAt(tl, s, tt), op });
  if (sc.kind === 'card') {
    if (prev && prev.kind === 'app' && fade < 1) addApp(prev, prev.t1 - 1e-4, 1);
    if (prev && prev.kind === 'card' && fade < 1) st.cards.push({ name: prev.name, k: t - prev.t0, op: 1 });
    st.cards.push({ name: sc.name, k: t - sc.t0, op: prev ? fade : 1 });
  } else {
    if (prev && prev.kind === 'app' && fade < 1) addApp(prev, prev.t1 - 1e-4, 1);
    addApp(sc, t, fade);
    if (prev && prev.kind === 'card' && fade < 1) st.cards.push({ name: prev.name, k: t - prev.t0, op: 1 - fade });
  }
  // Auf Titel- und Schlusskarte stehen die Worte schon groß im Bild
  if (sc.kind === 'app') st.caption = captionAt(caps, t);
  return st;
}

function composeHtml(F) {
  const font = pathToFileURL(path.join(HERE, '..', 'fonts', 'syne-700.woff2')).href;
  const s = F.win.w / F.vw;
  const land = F.W > F.H;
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
.cap { position: absolute; left: 50%; top: ${F.cap.y}px; transform: translateX(-50%); width: max-content; max-width: ${F.cap.max}px;
  padding: 14px 36px 16px 30px; border-radius: 16px; background: rgba(28, 27, 26, .9); color: #fff;
  font-size: ${F.cap.font}px; line-height: 1.22; font-weight: 700; border-left: 10px solid #E2001A; text-align: center; }
.card { position: absolute; inset: 0; background: #E2001A; color: #fff; display: flex; flex-direction: column;
  align-items: center; justify-content: center; text-align: center; padding: 60px; }
.logo { width: ${land ? 120 : 150}px; height: ${land ? 120 : 150}px; border-radius: 22px; background: #fff; color: #E2001A;
  font-size: ${land ? 84 : 104}px; display: flex; align-items: center; justify-content: center; margin-bottom: 40px; }
.big { font-size: ${land ? 168 : 124}px; letter-spacing: .02em; line-height: 1; }
.bar { width: 160px; height: 12px; background: #FFEC00; margin: 34px 0 30px; border-radius: 6px; }
.line { font-family: Georgia, 'DejaVu Serif', serif; font-size: ${land ? 54 : 56}px; color: #FFF4EC; max-width: 1500px; line-height: 1.25; }
.small { font-size: 40px; margin-top: 36px; color: #F9C1A3; }
.credits { background: #fff; color: #1C1B1A; }
.slogo { width: ${land ? 760 : 860}px; max-width: 90%; }
.school { font-family: Georgia, 'DejaVu Serif', serif; font-size: ${land ? 44 : 46}px; margin-top: 30px; color: #1C1B1A; }
.credits .bar { background: #E2001A; margin: 30px 0 26px; }
.credits dl { display: grid; grid-template-columns: ${land ? 'auto auto' : '1fr'}; gap: ${land ? '14px 36px' : '6px'}; text-align: ${land ? 'left' : 'center'}; }
.credits dt { font-size: ${land ? 30 : 30}px; color: #8A8784; align-self: baseline; }
.credits dd { margin: 0 0 ${land ? 0 : 18}px; font-size: ${land ? 40 : 44}px; align-self: baseline; }
</style></head><body><div id="root"></div>
<script>
const S = ${s}, CARDS = ${JSON.stringify(CARDS)};
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const eOut = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
function cardHtml(c) {
  const d = CARDS[c.name];
  if (d.logo) { // Abspann: weiß, Logo der Schule, Namen
    const a = eOut(c.k / 0.6), b = eOut((c.k - 0.5) / 0.6), e = eOut((c.k - 1) / 0.6);
    return '<div class="card credits" style="opacity:' + c.op + '">'
      + '<img class="slogo" src="' + d.logo + '" style="opacity:' + a + ';transform:translateY(' + (24 * (1 - a)) + 'px)">'
      + '<div class="school" style="opacity:' + b + '">' + esc(d.school) + '</div>'
      + '<div class="bar" style="transform:scaleX(' + b + ')"></div>'
      + '<dl style="opacity:' + e + '">' + d.rows.map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl></div>';
  }
  const a = eOut(c.k / 0.6), b = eOut((c.k - 0.35) / 0.6), e = eOut((c.k - 0.9) / 0.6);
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
  for (const c of st.cards || []) h += cardHtml(c);
  document.getElementById('root').innerHTML = h;
  await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
};
</script></body></html>`;
}

// Tonspur: jeden Satz an seine Zeit legen (16 Bit, mono)
function buildAudio(tl, file) {
  const rate = 22050;
  const out = new Int16Array(Math.ceil((tl.duration + 0.5) * rate));
  for (const v of tl.voice) {
    const w = readWav(path.join(BUILD, v.file));
    const o = Math.round(v.t * rate);
    for (let i = 0; i < w.pcm.length && o + i < out.length; i++) out[o + i] = w.pcm[i];
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + out.length * 2, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(out.length * 2, 40);
  fs.writeFileSync(file, Buffer.concat([h, Buffer.from(out.buffer)]));
}

async function compose(fmtName, tl, opts = {}) {
  const F = FORMATS[fmtName];
  const dir = path.join(BUILD, fmtName);
  const htmlPath = path.join(dir, 'compose.html');
  fs.writeFileSync(htmlPath, composeHtml(F));
  const wav = path.join(dir, 'voice.wav');
  buildAudio(tl, wav);
  const caps = captions(tl);
  const browser = await chromium.launch({ args: ['--font-render-hinting=none', ...DET] });
  const page = await browser.newPage({ viewport: { width: F.W, height: F.H }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(htmlPath).href);
  await page.evaluate(() => document.fonts.load("700 40px 'Syne'"));
  const url = f => pathToFileURL(path.join(dir, f)).href;
  const frame = async t => {
    const st = frameState(tl, caps, t);
    st.layers.forEach(L => { L.img = url(L.img); });
    await page.evaluate(s => window.setFrame(s), st);
    return page.screenshot({ type: 'png' });
  };

  if (opts.poster) { // Vorschaubild: Heute-Bildschirm mit Titelzeile
    const sc = tl.scenes.find(s => s.name === 'today');
    const st = { layers: [{ ...layerAt(tl, sc, sc.t0 + 0.2), op: 1 }], caption: { text: 'LernWerk – Lernen, das bleibt.', op: 1 } };
    st.layers[0].img = url(st.layers[0].img);
    st.layers[0].cx = -100; // kein Mauszeiger auf dem Standbild
    await page.evaluate(s => window.setFrame(s), st);
    await page.screenshot({ path: opts.poster });
  }

  const total = Math.round(tl.duration * FPS);
  const out = path.join(HERE, F.out);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-i', wav,
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    // Stimme: tiefe Brummtöne weg, gleichmäßige Lautstärke (−16 LUFS wie bei Online-Videos)
    '-af', 'highpass=f=70,acompressor=threshold=-22dB:ratio=2.5:attack=5:release=120,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-shortest', '-movflags', '+faststart',
    '-metadata', 'title=LernWerk', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  for (let i = 0; i < total; i++) {
    const png = await frame(i / FPS);
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) process.stdout.write(`  ${fmtName}: Bild ${i}/${total}\n`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  return out;
}

/* =====================================================================
   3. Untertitel (SRT) – genau die gesprochenen Sätze
   ===================================================================== */
function srtTime(s) {
  const ms = Math.round(Math.max(0, s) * 1000);
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
}
function writeSrt(tl, file) {
  const items = captions(tl);
  fs.writeFileSync(file, items.map((x, i) => `${i + 1}\n${srtTime(x.start)} --> ${srtTime(x.end)}\n${x.text}\n`).join('\n'));
}

/* ===================================================================== */
// Nur Titel-/Schluss-/Abspann-Karten als Standbild ansehen: CARD_PREVIEW=credits node video/make_video.mjs
if (process.env.CARD_PREVIEW) {
  for (const f of ['landscape', 'portrait']) {
    const F = FORMATS[f], dir = path.join(BUILD, 'preview');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, f + '.html'), composeHtml(F));
    const browser = await chromium.launch({ args: DET });
    const page = await browser.newPage({ viewport: { width: F.W, height: F.H } });
    await page.goto(pathToFileURL(path.join(dir, f + '.html')).href);
    await page.evaluate(() => document.fonts.load("700 40px 'Syne'"));
    await page.evaluate(n => window.setFrame({ layers: [], cards: [{ name: n, k: 5, op: 1 }] }), process.env.CARD_PREVIEW);
    await page.screenshot({ path: path.join(dir, f + '-' + process.env.CARD_PREVIEW + '.png') });
    await browser.close();
  }
  process.exit(0);
}
const VOICE = voices();
const which = process.argv[2] ? [process.argv[2]] : ['landscape', 'portrait'];
for (const f of which) {
  console.log('Aufnahme:', f);
  const tl = await capture(f, VOICE);
  console.log(`  ${tl.shots.length} Screenshots, ${tl.duration.toFixed(2)} s`);
  if (process.env.CAPTURE_ONLY) continue;
  console.log('Zusammensetzen:', f);
  await compose(f, tl, { poster: f === 'landscape' ? path.join(HERE, 'poster.png') : null });
  writeSrt(tl, path.join(HERE, f === 'landscape' ? 'lernwerk-promo.srt' : 'lernwerk-promo-vertical.srt'));
}
console.log('Fertig.');
