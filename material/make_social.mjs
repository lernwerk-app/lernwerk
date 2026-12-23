// Bilder und Texte für die Social-Media-Profile (Instagram, TikTok, YouTube):
//   material/social/profilbild-rot.png    – 1080 × 1080, rotes Feld mit weißem „L“ (wie das App-Symbol)
//   material/social/profilbild-weiss.png  – 1080 × 1080, weißer Grund, rotes Logo-Feld
//   material/social/youtube-banner.png    – 2560 × 1440, wichtiger Inhalt in der Mitte (1546 × 423, überall sichtbar)
//   material/social/profiltexte.txt       – Name und Beschreibungen zum Kopieren
//   material/social/post-1/               – erster Beitrag: Video (TikTok, Reels, Shorts), Titelbild, Instagram-Karussell (5 Bilder), Texte
// Das „L“ ist dieselbe Form wie in icons/icon.svg. Alles lokal, nichts aus dem Netz.
// Aufruf: node material/make_social.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { ROOT } from './fakten.mjs';
import { copyFileSync, existsSync } from 'fs';
import { pathToFileURL } from 'url';
import { demoState, NOW } from '../video/demo-state.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = path.join(ROOT, 'material/social');
mkdirSync(OUT, { recursive: true });
const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');
const INTER = readFileSync(path.join(ROOT, 'fonts/inter-medium.woff2')).toString('base64');
const RED = '#E2001A';
const L = fill => `<path d="M176 112h64v232h120v56H176z" fill="${fill}"/>`; // aus icons/icon.svg
const CSS = `@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${INTER}) format('woff2'); font-weight: 500; }
  * { margin: 0; padding: 0; box-sizing: border-box; } body { overflow: hidden; }`;

const browser = await chromium.launch();
async function bild(file, w, h, body) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.route(/^(?!data:|about:)/, r => r.abort());
  await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, file) });
  await p.close();
  console.log('fertig: material/social/' + file);
}

// Profilbilder: werden rund zugeschnitten – das „L“ liegt sicher innerhalb des Kreises
await bild('profilbild-rot.png', 1080, 1080,
  `<svg viewBox="0 0 512 512" width="1080" height="1080"><rect width="512" height="512" fill="${RED}"/>${L('#fff')}</svg>`);
await bild('profilbild-weiss.png', 1080, 1080,
  `<svg viewBox="0 0 512 512" width="1080" height="1080"><rect width="512" height="512" fill="#fff"/>
   <g transform="translate(256 256) scale(.62) translate(-256 -256)"><rect width="512" height="512" rx="96" fill="${RED}"/>${L('#fff')}</g></svg>`);

// YouTube-Banner
await bild('youtube-banner.png', 2560, 1440, `<div style="width:2560px;height:1440px;background:${RED};color:#fff;display:flex;align-items:center;justify-content:center">
  <div style="display:flex;align-items:center;gap:70px">
    <svg viewBox="0 0 512 512" width="260" height="260"><rect width="512" height="512" rx="96" fill="#fff"/>${L(RED)}</svg>
    <div><div style="font:700 150px/1 'Syne'">LernWerk</div>
      <div style="font:700 64px 'Syne';margin-top:26px">Klick – und kapiert!</div>
      <div style="font:500 40px 'Inter';margin-top:22px;opacity:.92">kostenlos · ohne Konto · ohne Werbung · lernwerk-fwspf.de</div></div></div></div>`);
// ===== Erster Beitrag =====
const P1 = path.join(OUT, 'post-1'); mkdirSync(P1, { recursive: true });
// App-Bilder im Handy-Format (dunkel, Demo-Daten, Versionsnummer ausgeblendet)
const HIDE = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' +
  '::-webkit-scrollbar{display:none}html{scrollbar-width:none}.toast{display:none!important}footer .privacy{visibility:hidden!important}';
const KURSE_DEMO = JSON.stringify({ lang: 'de', kurse: { prozent: { l: [0, 1, 2, 3], best: 90, cert: null }, zelle: { l: [0, 1], best: 0, cert: null } } });
async function handy(file, fn) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.5, colorScheme: 'dark', hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.route(/^(?!file:|data:)/, r => r.abort());
  await page.clock.install({ time: new Date(NOW) });
  await page.addInitScript(([st, k, css]) => {
    if (!sessionStorage.getItem('demo')) { localStorage.clear(); localStorage.setItem('lernapp', st); localStorage.setItem('lernwerk-intro', '1'); localStorage.setItem('lernwerk-kurse', k); sessionStorage.setItem('demo', '1'); }
    document.addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = css; document.head.appendChild(e); });
  }, [JSON.stringify({ ...demoState(), theme: 'dark' }), KURSE_DEMO, HIDE]);
  await page.goto(pathToFileURL(path.join(ROOT, file)).href);
  await page.evaluate(() => document.fonts.ready);
  await fn(page); await page.clock.runFor(400); await page.evaluate(() => window.scrollTo(0, 0));
  const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
  await ctx.close();
  return 'data:image/jpeg;base64,' + buf.toString('base64');
}
const IMG = {
  karten: await handy('app.html', async p => { await p.click('#tab-cards'); await p.click('[data-a=startStudy]'); await p.click('#showBtn'); }),
  kurse: await handy('kurse/index.html', async () => {}),
  quiz: await handy('app.html', async p => { await p.click('#tab-quiz'); }),
};
const LOGO = (size, bg = '#fff', fg = RED) => `<svg viewBox="0 0 512 512" width="${size}" height="${size}"><rect width="512" height="512" rx="96" fill="${bg}"/>${L(fg)}</svg>`;
const phone = img => `<div style="width:420px;height:909px;border-radius:52px;overflow:hidden;box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 0 12px #2a2a2a;background:#000">
  <img src="${img}" style="width:100%;height:100%;object-fit:cover;object-position:top;display:block"></div>`;
const head = (n, txt, sub) => `<div style="font:700 30px 'Inter';color:#FF3347;letter-spacing:.12em">${n} / 5</div>
  <div style="font:700 74px/1.05 'Syne';margin-top:18px">${txt}</div><div style="font:500 34px/1.35 'Inter';color:#bbb;margin-top:18px">${sub}</div>`;
const SLIDE = (bg, inner, fuss = true) => `<div style="width:1080px;height:1350px;background:${bg};color:#fff;position:relative;overflow:hidden">${inner}
  ${fuss ? '' : '<!--'}<div style="position:absolute;right:56px;bottom:48px;display:flex;align-items:center;gap:16px;font:700 34px 'Syne'">${LOGO(56, bg === RED ? '#fff' : RED, bg === RED ? RED : '#fff')}LernWerk</div>${fuss ? '' : '-->'}</div>`;
const dark = 'radial-gradient(circle at 50% 75%, #3a0a10 0, #111 60%)';
const shot = (n, t, sub, img) => SLIDE(dark, `<div style="position:absolute;left:80px;right:80px;top:80px">${head(n, t, sub)}</div>
  <div style="position:absolute;left:50%;top:520px;transform:translateX(-50%)">${phone(img)}</div>`);
// Karussell 4:5 (1080 × 1350) – so groß zeigt Instagram Bilder im Feed
await bild('post-1/instagram-1.png', 1080, 1350, SLIDE(RED, `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 90px">
  <div style="font:700 150px/1 'Syne'">Morgen<br>Test?</div>
  <div style="font:700 64px/1.15 'Syne';margin-top:50px">Klick – und kapiert!</div>
  <div style="font:500 36px 'Inter';margin-top:36px;opacity:.9">Wischen →</div></div>`));
await bild('post-1/instagram-2.png', 1080, 1350, shot(2, 'Karteikarten, die mitdenken', 'Was du kannst, kommt später wieder. Was nicht, gleich noch mal.', IMG.karten));
await bild('post-1/instagram-3.png', 1080, 1350, shot(3, 'Kurse mit Erklärvideos', 'Kurze Lektionen, Mini-Tests und am Ende ein Zertifikat.', IMG.kurse));
await bild('post-1/instagram-4.png', 1080, 1350, shot(4, 'Quiz & Duell', 'Allein üben oder Freunde per QR-Code herausfordern.', IMG.quiz));
await bild('post-1/instagram-5.png', 1080, 1350, SLIDE(RED, `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 80px">
  ${LOGO(220)}<div style="font:700 110px 'Syne';margin-top:44px">LernWerk</div>
  <div style="font:700 50px/1.3 'Syne';margin-top:40px">Kostenlos.<br>Ohne Konto.<br>Ohne Werbung.</div>
  <div style="font:500 38px 'Inter';margin-top:44px;border:3px solid #fff;border-radius:99px;padding:16px 40px">Link in der Bio · lernwerk-fwspf.de</div></div>`, false));
// Titelbild für das Video (9:16); wichtig: alles in der Mitte, weil Instagram im Profil nur die Mitte zeigt
await bild('post-1/titelbild.png', 1080, 1920, `<div style="width:1080px;height:1920px;background:${RED};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
  <div style="font:700 140px/1 'Syne'">Morgen<br>Test?</div>
  <div style="margin:70px 0">${LOGO(200)}</div>
  <div style="font:700 72px 'Syne'">Klick – und kapiert!</div></div>`);
await browser.close();
const VID = path.join(ROOT, 'video/lernwerk-spot-klick-vertical.mp4');
if (existsSync(VID)) { copyFileSync(VID, path.join(P1, 'video-9x16.mp4')); console.log('fertig: material/social/post-1/video-9x16.mp4'); }
else console.log('Hinweis: zuerst SPOT=klick node video/make_spot.mjs ausführen, dann kommt das Video dazu.');
const TAGS = '#lernen #schule #lernapp #karteikarten #prüfung #lerntipps #schüler #studytok';
writeFileSync(path.join(P1, 'texte.txt'), `ERSTER BEITRAG – was wohin

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
Morgen Test? 😬 Klick – und kapiert! 📚
LernWerk: Karteikarten, Kurse & Quiz in einer App – kostenlos, ohne Konto, ohne Werbung.
👉 lernwerk-fwspf.de
${TAGS} #fyp

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-5.png (in dieser Reihenfolge)
Morgen Test? 😬 Dann wisch mal →

LernWerk ist eine kostenlose Lern-App für die Schule:
📚 Karteikarten, die mitdenken
🎬 Kurse mit Erklärvideos und Zertifikat
⚔️ Quiz & Duell mit Freunden

Ohne Konto. Ohne Werbung. Deine Daten bleiben auf deinem Gerät.
👉 Link in der Bio: lernwerk-fwspf.de

${TAGS}

INSTAGRAM REEL (optional, 1–2 Tage später)  →  video-9x16.mp4, Titelbild: titelbild.png
Klick – und kapiert! 📚 Morgen Test? Mit LernWerk lernst du in Minuten statt Stunden. Link in der Bio.
${TAGS}

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: Morgen Test? Klick – und kapiert! 📚 #shorts
Beschreibung:
LernWerk – die kostenlose Lern-App: Karteikarten, Kurse mit Erklärvideos, Quiz und Duell. Ohne Konto, ohne Werbung, funktioniert offline.
👉 https://lernwerk-fwspf.de
${TAGS} #shorts
`);
console.log('fertig: material/social/post-1/texte.txt');

// Texte (ohne Zahlen, die sich ändern können)
writeFileSync(path.join(OUT, 'profiltexte.txt'), `NAME (überall gleich)
LernWerk – Lern-App

INSTAGRAM – Bio (max. 150 Zeichen)
📚 Klick – und kapiert!
Karteikarten, Kurse & Quiz in einer App
✅ kostenlos · ohne Konto · ohne Werbung
👇 Jetzt ausprobieren
Link: https://lernwerk-fwspf.de

TIKTOK – Bio (max. 80 Zeichen)
Klick – und kapiert! 📚 Lern-App: kostenlos, ohne Konto, ohne Werbung

YOUTUBE – Kanalbeschreibung
Klick – und kapiert! 📚

LernWerk ist eine kostenlose Lern-App für die Schule – entwickelt von einem Schüler als Halbjahresarbeit.

✅ Karteikarten mit Wiederholungs-Plan (Leitner-System)
✅ Kurse mit Erklärvideos, Mini-Tests und Zertifikat
✅ Quiz, Duell mit Freunden, Probeprüfungen
✅ Notizen, Mindmaps, Lernplaner und Fokus-Timer
✅ Funktioniert offline, auf Handy, Tablet und Computer

🔒 Ohne Konto, ohne Werbung, ohne Tracking – deine Daten bleiben auf deinem Gerät.

👉 Jetzt ausprobieren: https://lernwerk-fwspf.de
🛍️ Merch mit Lernie: https://lernwerk-merch.myspreadshop.de
📸 Instagram: https://www.instagram.com/lernwerk.app
🎵 TikTok: https://www.tiktok.com/@lernwerk.app

LINKS IM PROFIL (wo mehrere Links möglich sind)
  Instagram (Profil bearbeiten → Links, bis zu 5):  1. https://lernwerk-fwspf.de  (Titel: LernWerk App)
                                                     2. https://lernwerk-merch.myspreadshop.de  (Titel: Merch)
                                                     3. https://www.youtube.com/@LernWerkLern-App  (Titel: YouTube)
  YouTube (Kanal anpassen → Allgemeine Informationen → Links):
      LernWerk App → https://lernwerk-fwspf.de
      Merch        → https://lernwerk-merch.myspreadshop.de
      Instagram    → https://www.instagram.com/lernwerk.app
      TikTok       → https://www.tiktok.com/@lernwerk.app
  TikTok (Profil bearbeiten → Website): https://lernwerk-fwspf.de
      Hinweis: Das Website-Feld zeigt TikTok oft erst ab 1000 Followern oder mit Unternehmenskonto.
      Bis dahin in der Bio: „lernwerk-fwspf.de“ als Text.

PROFILE
  YouTube:   https://www.youtube.com/@LernWerkLern-App
  TikTok:    https://www.tiktok.com/@lernwerk.app
  Instagram: https://www.instagram.com/lernwerk.app
  Merch:     https://lernwerk-merch.myspreadshop.de
`);
console.log('fertig: material/social/profiltexte.txt');
