// Bilder und Texte für die Social-Media-Profile (Instagram, TikTok, YouTube):
//   material/social/profilbild-rot.png    – 1080 × 1080, rotes Feld mit weißem „L“ (wie das App-Symbol)
//   material/social/profilbild-weiss.png  – 1080 × 1080, weißer Grund, rotes Logo-Feld
//   material/social/youtube-banner.png    – 2560 × 1440, wichtiger Inhalt in der Mitte (1546 × 423, überall sichtbar)
//   material/social/profiltexte.txt       – Name und Beschreibungen zum Kopieren
// Das „L“ ist dieselbe Form wie in icons/icon.svg. Alles lokal, nichts aus dem Netz.
// Aufruf: node material/make_social.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { ROOT } from './fakten.mjs';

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
await browser.close();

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
`);
console.log('fertig: material/social/profiltexte.txt');
