// Druckvorlagen für einen Merch-Shop mit Druck auf Bestellung (z. B. Spreadshop von Spreadshirt):
//   material/merch/motive/*.png    – PNG mit durchsichtigem Hintergrund, 4000 px breit, nur volle Farben (kein Halbtransparent)
//                                    „-hell“ = für helle Textilien (dunkle Schrift), „-dunkel“ = für dunkle Textilien (weiße Schrift)
//   material/merch/vorschau.png    – alle Motive auf T-Shirt, Hoodie, Tasse und Beutel (nur zur Ansicht, nicht hochladen)
//   material/merch/anleitung-ru.txt – Schritt für Schritt: Shop eröffnen und Motive hochladen (Russisch)
// Lernie, Logo und Sprüche sind eigene Entwürfe von LernWerk. Alles lokal, nichts aus dem Netz.
// Aufruf: node material/make_merch.mjs
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import path from 'path';
import { ROOT } from './fakten.mjs';
import { lernie } from './lernie-figur.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = path.join(ROOT, 'material/merch'), MOT = path.join(OUT, 'motive');
rmSync(MOT, { recursive: true, force: true }); mkdirSync(MOT, { recursive: true });
const b64 = f => readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
const RED = '#E2001A', INK = '#1C1B1A', BREITE = 4000;
const CSS = `@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${b64('syne-700.woff2')}) format('woff2'); font-weight: 700; }
  @font-face { font-family: 'Inter'; src: url(data:font/woff2;base64,${b64('inter-semibold.woff2')}) format('woff2'); font-weight: 600; }
  * { margin: 0; padding: 0; box-sizing: border-box; } body { background: transparent; }
  .m { white-space: nowrap; display: inline-flex; flex-direction: column; align-items: center; padding: 20px; font-family: 'Syne'; font-weight: 700; line-height: 1; }`;
// Druck: keine Halbtransparenz – Bäckchen als volle Mischfarbe
const fig = (o, s) => `<svg viewBox="2 2 116 116" width="${s}" height="${s}">${lernie(o).replace(/fill="#FF8FA0" opacity=".8"/g, 'fill="#F97285"')}</svg>`;
const LOGO = (s, bg = RED, fg = '#fff') => `<svg viewBox="0 0 512 512" width="${s}" height="${s}"><rect width="512" height="512" rx="96" fill="${bg}"/><path d="M176 112h64v232h120v56H176z" fill="${fg}"/></svg>`;
const BIRNE = `<g transform="translate(82 22)"><circle r="6.5" fill="#FFEC00" stroke="${INK}" stroke-width="1.6"/><rect x="-3" y="6" width="6" height="4" rx="1" fill="${INK}"/><path d="M-12 -4h-4M12 -4h4M0 -12v-4M-9 -11l-3-3M9 -11l3-3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>`;
const PILLE = { yellow: ['#FFF7A3', '#7A6C00'], green: ['#E2EFE5', '#2E6A3E'], blue: ['#E5EEF8', '#33689E'], red: ['#FCE3E6', '#D10018'], peach: ['#FDE6DA', '#9C4520'] };
const GEFUEHLE = [
  [{ augen: 'stern', mund: 'gross' }, 'Super!', 'yellow'],
  [{ augen: ['auf', 'zwinker'], mund: 'lachen' }, 'Weiter so!', 'green'],
  [{ augen: 'zu', mund: 'gross', extra: BIRNE }, 'Kapiert!', 'red'],
  [{ augen: 'hoch', mund: 'o', extra: `<text x="93" y="36" font-family="Syne" font-weight="700" font-size="22" fill="${INK}">?</text>` }, 'Hmm …?', 'peach'],
  [{ augen: 'auf', mund: 'lachen', extra: `<path d="M100 40 q5 8 0 11 q-5 -3 0 -11z" fill="#5BB8F5"/>` }, 'Fast da!', 'blue'],
  [{ augen: 'zu', mund: 'schief' }, 'Pause!', 'blue'],
];

// Motive: [Name, (Schriftfarbe) => HTML, nur eine Fassung?]
const MOTIVE = [
  ['logo', c => `<div class="m" style="flex-direction:row;gap:60px">${c === INK ? LOGO(300) : LOGO(300, '#fff', RED)}<span style="font-size:240px;color:${c}">LernWerk</span></div>`],
  ['lernie', () => `<div class="m">${fig({}, 1000)}</div>`, true],
  ['kapiert', c => `<div class="m">${fig({ augen: 'zu', mund: 'gross', extra: BIRNE }, 800)}<span style="font-size:230px;color:${c};margin-top:30px">Kapiert!</span></div>`],
  ['klick-und-kapiert', c => `<div class="m" style="align-items:flex-start">${c === INK ? LOGO(200) : LOGO(200, '#fff', RED)}<span style="font-size:250px;color:${c};margin-top:70px">Klick –</span><span style="font-size:250px;color:${RED};margin-top:20px">und kapiert!</span></div>`],
  ['lernen-statt-scrollen', c => `<div class="m" style="align-items:flex-start"><span style="font-size:260px;color:${c}">Lernen &gt;</span>
    <span style="font-size:260px;color:${c};margin-top:30px;position:relative">Scrollen<i style="position:absolute;left:-12px;right:-12px;top:52%;height:34px;background:${RED};border-radius:17px"></i></span></div>`],
  ['pruefungsmodus-an', c => `<div class="m" style="flex-direction:row;gap:70px"><span style="font-size:200px;color:${c}">Prüfungs-<br>modus</span>
    <span style="display:flex;flex-direction:column;align-items:center;gap:26px"><span style="width:330px;height:180px;border-radius:90px;background:${RED};position:relative;display:block"><i style="position:absolute;right:18px;top:18px;width:144px;height:144px;border-radius:50%;background:#fff"></i></span>
    <span style="font:600 110px 'Inter';color:${RED}">AN</span></span></div>`],
  ['lernie-gefuehle', c => `<div class="m" style="display:inline-grid;grid-template-columns:repeat(3,620px);gap:60px 40px">${GEFUEHLE.map(([o, t, f]) =>
    `<div style="display:flex;flex-direction:column;align-items:center">${fig(o, 520)}<span style="font:600 76px 'Inter';margin-top:20px;padding:22px 52px;border-radius:99px;background:${PILLE[f][0]};color:${PILLE[f][1]}">● ${t}</span></div>`).join('')}</div>`, true],
];

const browser = await chromium.launch();
async function motiv(name, html) {
  // erst messen, dann so schärfer rendern, dass das Bild genau BREITE Pixel breit wird
  const ctx0 = await browser.newContext(), p0 = await ctx0.newPage();
  const seite = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${html}</body></html>`;
  await p0.route(/^(?!data:|about:)/, r => r.abort()); await p0.setContent(seite); await p0.evaluate(() => document.fonts.ready);
  const w = await p0.locator('.m').evaluate(e => e.getBoundingClientRect().width); await ctx0.close();
  const ctx = await browser.newContext({ viewport: { width: Math.ceil(w) + 50, height: 3000 }, deviceScaleFactor: BREITE / w }), p = await ctx.newPage();
  await p.route(/^(?!data:|about:)/, r => r.abort()); await p.setContent(seite); await p.evaluate(() => document.fonts.ready);
  await p.locator('.m').screenshot({ path: path.join(MOT, name + '.png'), omitBackground: true });
  await ctx.close();
}
const liste = [];
for (const [name, fn, einzeln] of MOTIVE) {
  if (einzeln) { await motiv(name, fn(INK)); liste.push(name); }
  else { await motiv(name + '-hell', fn(INK)); await motiv(name + '-dunkel', fn('#fff')); liste.push(name + '-hell', name + '-dunkel'); }
}
console.log('fertig: material/merch/motive/ (' + liste.length + ' PNG)');

// Vorschau: Motive auf einfachen Produkt-Umrissen (nur Ansicht)
const bild = n => 'data:image/png;base64,' + readFileSync(path.join(MOT, n + '.png')).toString('base64');
const SHIRT = f => `<svg viewBox="0 0 300 320" width="300" height="320" style="position:absolute;inset:0"><path d="M95 20 q55 30 110 0 l75 35 -28 62 -30 -12 v195 h-144 v-195 l-30 12 -28 -62z" fill="${f}" stroke="rgba(0,0,0,.18)" stroke-width="2"/></svg>`;
const HOODIE = f => `<svg viewBox="0 0 300 320" width="300" height="320" style="position:absolute;inset:0"><path d="M95 30 q20 -30 55 -30 q35 0 55 30 l75 30 -22 200 -30 -4 v54 h-156 v-54 l-30 4 -22 -200z" fill="${f}" stroke="rgba(0,0,0,.18)" stroke-width="2"/><path d="M110 32 q40 40 80 0" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/></svg>`;
const BEUTEL = `<svg viewBox="0 0 300 320" width="300" height="320" style="position:absolute;inset:0"><path d="M100 90 v-40 q50 -60 100 0 v40" fill="none" stroke="#d8cdb8" stroke-width="12"/><rect x="50" y="85" width="200" height="225" fill="#EFE6D4" stroke="rgba(0,0,0,.15)" stroke-width="2"/></svg>`;
const TASSE = `<svg viewBox="0 0 300 320" width="300" height="320" style="position:absolute;inset:0"><path d="M235 130 q55 0 55 50 q0 50 -55 50" fill="none" stroke="#e5e5e5" stroke-width="18"/><rect x="45" y="80" width="195" height="210" rx="16" fill="#fff" stroke="rgba(0,0,0,.15)" stroke-width="2"/></svg>`;
const prod = (form, motivName, x, y, w, label) => `<figure style="position:relative;width:300px;height:360px">${form}<img src="${bild(motivName)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px">
  <figcaption style="position:absolute;bottom:0;left:0;right:0;text-align:center;font:600 15px 'Inter';color:#444">${label}</figcaption></figure>`;
const VS = [
  prod(SHIRT('#fff'), 'klick-und-kapiert-hell', 95, 95, 110, 'T-Shirt weiß · klick-und-kapiert-hell'),
  prod(SHIRT('#1d1d1f'), 'lernie', 115, 95, 70, 'T-Shirt schwarz · lernie'),
  prod(SHIRT('#E2001A'), 'logo-dunkel', 95, 80, 110, 'T-Shirt rot · logo-dunkel (Brust)'),
  prod(HOODIE('#2b3442'), 'lernen-statt-scrollen-dunkel', 100, 100, 100, 'Hoodie navy · lernen-statt-scrollen-dunkel'),
  prod(HOODIE('#d9d6d0'), 'kapiert-hell', 112, 95, 76, 'Hoodie grau · kapiert-hell'),
  prod(TASSE, 'pruefungsmodus-an-hell', 65, 150, 155, 'Tasse · pruefungsmodus-an-hell'),
  prod(TASSE, 'lernie-gefuehle', 70, 115, 145, 'Tasse · lernie-gefuehle'),
  prod(BEUTEL, 'kapiert-hell', 105, 130, 90, 'Beutel · kapiert-hell'),
];
const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
await p.route(/^(?!data:|about:)/, r => r.abort());
await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS} body{background:#F5F4F2;padding:30px 40px;font-family:Inter}
  h1{font:700 30px Syne;margin-bottom:6px} p{font:600 15px Inter;color:#6B6966;margin-bottom:16px} .g{display:grid;grid-template-columns:repeat(4,300px);gap:10px}</style></head>
  <body><h1>LernWerk Merch – Vorschau</h1><p>Nur zur Ansicht. Hochladen: die PNG-Dateien aus „motive“.</p><div class="g">${VS.join('')}</div></body></html>`);
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: path.join(OUT, 'vorschau.png'), fullPage: true });
await browser.close();
console.log('fertig: material/merch/vorschau.png');

writeFileSync(path.join(OUT, 'anleitung-ru.txt'), `МЕРЧ LERNWERK – КАК ОТКРЫТЬ МАГАЗИН БЕСПЛАТНО (Spreadshop)

ФАЙЛЫ
  motive/*.png  – загружать вот эти. Прозрачный фон, 4000 px в ширину.
     …-hell.png    → для светлых вещей (белые, серые, светлые)
     …-dunkel.png  → для тёмных вещей (чёрные, тёмно-синие, красные)
     lernie.png и lernie-gefuehle.png – одна версия, подходят на любой цвет
  vorschau.png  – только посмотреть, как это выглядит. НЕ загружать.

ПЕРЕД НАЧАЛОМ
  • Тебе нет 18 → регистрируй магазин вместе с родителями (на их имя или с их согласия).
    Проверь это в условиях Spreadshirt при регистрации.
  • Если продаёшь регулярно – в Германии это может считаться промыслом (Gewerbe).
    Обсуди с родителями, нужен ли Gewerbeanmeldung и Impressum магазина.

ШАГИ
  1. Открой spreadshop.com (или spreadshirt.de → «Shop eröffnen»). Регистрация бесплатная.
  2. Название магазина: LernWerk → адрес будет примерно lernwerk-merch.myspreadshop.de
  3. В кабинете партнёра: «Designs hochladen» → выбери файлы из папки motive.
     При загрузке подтверди, что права на рисунок твои (Lernie и логотип – твои собственные).
  4. Для каждого дизайна выбери товары:
     • klick-und-kapiert, lernen-statt-scrollen, kapiert → футболки, худи (спереди по центру)
     • logo → маленьким на груди слева, или на кепку/сумку
     • lernie → футболки, наклейки, сумки
     • pruefungsmodus-an, lernie-gefuehle → кружки
     Светлая вещь → файл -hell, тёмная вещь → файл -dunkel.
  5. Цена: Spreadshirt ставит базовую цену, ты добавляешь свою наценку (Provision / Designpreis).
     Реально: 2–4 € за вещь. Слишком дорого – никто не купит.
  6. Оформи магазин: логотип (social/profilbild-rot.png), цвет #E2001A, текст «Klick – und kapiert!».
  7. Закажи сначала ОДНУ вещь себе – проверь качество печати и цвета.
  8. Только потом делись ссылкой (Instagram-профиль, TikTok-профиль).

ВАЖНО
  • Печать, оплату, доставку и возвраты делает Spreadshirt – тебе ничего не надо хранить и отправлять.
  • Заработок выплачивают раз в месяц (если набралась минимальная сумма).
  • Ссылку на магазин на сайт lernwerk-fwspf.de ставить только по отдельному решению.
`);
console.log('fertig: material/merch/anleitung-ru.txt');
