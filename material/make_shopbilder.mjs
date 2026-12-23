// Bilder für die Einstellungen im Spreadshop (Größen so, wie der Shop-Editor sie verlangt):
//   material/merch/shop-bilder/header-logo.png   – 380 × 68, durchsichtig (Logo oben im Shop)
//   material/merch/shop-bilder/favicon.png       – 192 × 192 (Symbol im Browser-Tab)
//   material/merch/shop-bilder/rechnungslogo.png – 760 × 136 (Logo auf Rechnungen)
//   material/merch/shop-bilder/teaser.jpg        – 1920 × 700, Mitte frei (dort steht der Teaser-Text)
//   material/merch/shop-bilder/ueber-uns.jpg     – 664 × 400 („Über den Shop“)
// Alle unter 400 KB. Alles lokal. Aufruf: node material/make_shopbilder.mjs
import { createRequire } from 'module';
import { readFileSync, mkdirSync, statSync } from 'fs';
import path from 'path';
import { ROOT } from './fakten.mjs';
import { lernie } from './lernie-figur.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = path.join(ROOT, 'material/merch/shop-bilder'); mkdirSync(OUT, { recursive: true });
const b64 = f => readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
const RED = '#E2001A', INK = '#1C1B1A', BG = '#F5F4F2';
const CSS = `@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-semibold.woff2')}) format('woff2'); font-weight: 600; }
  * { margin: 0; padding: 0; box-sizing: border-box; } body { background: transparent; overflow: hidden; }`;
const LOGO = (s, bg = RED, fg = '#fff') => `<svg viewBox="0 0 512 512" width="${s}" height="${s}"><rect width="512" height="512" rx="96" fill="${bg}"/><path d="M176 112h64v232h120v56H176z" fill="${fg}"/></svg>`;
const BIRNE = `<g transform="translate(82 22)"><circle r="6.5" fill="#FFEC00" stroke="${INK}" stroke-width="1.6"/><rect x="-3" y="6" width="6" height="4" rx="1" fill="${INK}"/><path d="M-12 -4h-4M12 -4h4M0 -12v-4M-9 -11l-3-3M9 -11l3-3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>`;
const fig = (o, s) => `<svg viewBox="2 2 116 116" width="${s}" height="${s}">${lernie(o)}</svg>`;
const wort = (s, farbe = INK) => `<div style="display:flex;align-items:center;gap:${s * .35}px;font:700 ${s}px 'Syne';color:${farbe};white-space:nowrap">${LOGO(s * 1.25)}<span>LernWerk <span style="color:${RED}">Merch</span></span></div>`;
const pille = (t, bg, ink, s) => `<span style="display:inline-block;font:600 ${s}px 'Inter';padding:.45em 1em;border-radius:99px;background:${bg};color:${ink}">● ${t}</span>`;

const browser = await chromium.launch();
async function bild(name, w, h, body, opt = {}) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.route(/^(?!data:|about:)/, r => r.abort());
  await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  const file = path.join(OUT, name);
  await p.screenshot({ path: file, omitBackground: !!opt.transparent, ...(name.endsWith('.jpg') ? { type: 'jpeg', quality: 88 } : {}) });
  await p.close();
  const kb = statSync(file).size / 1024;
  if (kb > 400) throw new Error(name + ' ist größer als 400 KB');
  console.log(`fertig: material/merch/shop-bilder/${name} (${w}×${h}, ${kb.toFixed(0)} KB)`);
}
await bild('header-logo.png', 380, 68, `<div style="height:68px;display:flex;align-items:center;justify-content:center">${wort(29)}</div>`, { transparent: true });
await bild('rechnungslogo.png', 760, 136, `<div style="height:136px;display:flex;align-items:center;justify-content:center">${wort(58)}</div>`, { transparent: true });
await bild('favicon.png', 192, 192, LOGO(192));
await bild('teaser.jpg', 1920, 700, `<div style="width:1920px;height:700px;background:${BG};position:relative;overflow:hidden">
  <div style="position:absolute;left:-60px;top:-60px;width:420px;height:420px;border-radius:50%;background:#FCE3E6"></div>
  <div style="position:absolute;right:-80px;bottom:-90px;width:480px;height:480px;border-radius:50%;background:#FFF7A3"></div>
  <div style="position:absolute;left:110px;top:170px;text-align:center">${fig({ augen: 'stern', mund: 'gross' }, 330)}<div style="margin-top:14px">${pille('Super!', '#FFF7A3', '#7A6C00', 30)}</div></div>
  <div style="position:absolute;right:110px;top:150px;text-align:center">${fig({ augen: 'zu', mund: 'gross', extra: BIRNE }, 360)}<div style="margin-top:6px">${pille('Kapiert!', '#FCE3E6', '#D10018', 30)}</div></div>
  <div style="position:absolute;left:460px;top:90px">${pille('Lernen &gt; Scrollen', '#E5EEF8', '#33689E', 24)}</div>
  <div style="position:absolute;right:500px;bottom:90px">${pille('Prüfungsmodus: AN', '#E2EFE5', '#2E6A3E', 24)}</div></div>`);
await bild('ueber-uns.jpg', 664, 400, `<div style="width:664px;height:400px;background:${RED};color:#fff;display:flex;align-items:center;gap:30px;padding:0 44px">
  <div style="flex:none;background:#fff;border-radius:50%;width:230px;height:230px;display:flex;align-items:center;justify-content:center">${fig({}, 200)}</div>
  <div><div style="font:700 40px/1.05 'Syne'">Klick –<br>und kapiert!</div>
  <div style="font:600 19px/1.45 'Inter';margin-top:18px;opacity:.95">Kostenlose Lern-App<br>ohne Konto · ohne Werbung</div>
  <div style="font:600 17px 'Inter';margin-top:16px;border:2px solid #fff;border-radius:99px;padding:8px 18px;display:inline-block">lernwerk-fwspf.de</div></div></div>`);
await browser.close();
