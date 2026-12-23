// Eine Karte pro Merch-Design: Bild, welche Datei hochladen, Name, Beschreibung, Tags, Produkte mit Farben, Position und Preis.
// Ausgabe: material/merch/design-karten.pdf (Russische Hinweise, deutsche Texte zum Kopieren). Alles lokal.
// Aufruf: node material/make_designkarten.mjs  (vorher make_merch.mjs)
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import path from 'path';
import { ROOT } from './fakten.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const MOT = path.join(ROOT, 'material/merch/motive');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const img = f => 'data:image/png;base64,' + readFileSync(path.join(MOT, f + '.png')).toString('base64');

// Produkt-Zeilen: [Produkt, Farben, Datei, Position/Größe, Kundenpreis]
const D = [
  { name: 'LernWerk Logo', dateien: ['logo-hell', 'logo-dunkel'],
    text: 'Das LernWerk-Logo – schlicht, rot, klein auf der Brust.',
    tags: 'lernwerk, logo, lernen, schule, lernapp, minimalistisch, rot, schüler, app, klein',
    p: [['Premium Bio T-Shirt (Männer/Frauen)', 'weiß, hellgrau', 'logo-hell', 'Brust links, ca. 9 cm breit', '23,99 €'],
        ['Premium Bio T-Shirt (Männer/Frauen)', 'schwarz, navy, rot', 'logo-dunkel', 'Brust links, ca. 9 cm breit', '23,99 €'],
        ['Premium Bio Hoodie', 'schwarz, navy', 'logo-dunkel', 'Brust links, ca. 10 cm', '35,99 €'],
        ['Kappe / Cap', 'schwarz, navy', 'logo-dunkel', 'vorne mittig, so groß wie möglich', 'Basispreis + 3 €'],
        ['Stoffbeutel', 'natur', 'logo-hell', 'mittig, ca. 20 cm', 'Basispreis + 2 €']] },
  { name: 'Lernie', dateien: ['lernie'],
    text: 'Lernie, das rote Maskottchen von LernWerk. Gute Laune beim Lernen.',
    tags: 'lernie, roboter, maskottchen, süß, lernen, schule, kawaii, rot, niedlich, robot',
    p: [['Premium Bio T-Shirt', 'alle Farben außer rot', 'lernie', 'vorne mittig, ca. 20 cm', '23,99 €'],
        ['Kinder Premium Bio T-Shirt', 'weiß, grau, blau', 'lernie', 'vorne mittig, ca. 16 cm', '19,99 €'],
        ['Kappe / Cap', 'schwarz, navy, weiß', 'lernie', 'vorne mittig', 'Basispreis + 3 €'],
        ['Sticker', '—', 'lernie', 'ganze Fläche (Konturschnitt)', 'Basispreis + 0,50 €'],
        ['Tasse', 'weiß', 'lernie', 'eine Seite, groß', 'Basispreis + 2 €']] },
  { name: 'Kapiert!', dateien: ['kapiert-hell', 'kapiert-dunkel'],
    text: 'Lernie hat\'s kapiert – und du auch. Für alle, bei denen der Groschen gefallen ist.',
    tags: 'kapiert, lernen, schule, roboter, idee, glühbirne, lustig, schüler, verstanden, lernie',
    p: [['Unisex Hoodie / Premium Bio Hoodie', 'hellgrau, weiß', 'kapiert-hell', 'vorne mittig, ca. 22 cm', '33,99 € / 35,99 €'],
        ['Premium Bio Hoodie', 'schwarz, navy', 'kapiert-dunkel', 'vorne mittig, ca. 22 cm', '35,99 €'],
        ['Premium Bio T-Shirt', 'weiß / schwarz', 'kapiert-hell / -dunkel', 'vorne mittig, ca. 22 cm', '23,99 €'],
        ['Stoffbeutel', 'natur', 'kapiert-hell', 'mittig, ca. 22 cm', 'Basispreis + 2 €']] },
  { name: 'Klick – und kapiert!', dateien: ['klick-und-kapiert-hell', 'klick-und-kapiert-dunkel'],
    text: 'Der LernWerk-Spruch: Ein Klick, und der Stoff sitzt.',
    tags: 'spruch, lernen, schule, prüfung, schüler, typografie, lernwerk, motivation, text, klick',
    p: [['Premium Bio T-Shirt', 'weiß, hellgrau', 'klick-und-kapiert-hell', 'vorne mittig, ca. 25 cm', '23,99 €'],
        ['Premium Bio T-Shirt', 'schwarz, navy', 'klick-und-kapiert-dunkel', 'vorne mittig, ca. 25 cm', '23,99 €'],
        ['Premium Bio Hoodie', 'schwarz', 'klick-und-kapiert-dunkel', 'vorne mittig, ca. 25 cm', '35,99 €']] },
  { name: 'Lernen > Scrollen', dateien: ['lernen-statt-scrollen-hell', 'lernen-statt-scrollen-dunkel'],
    text: 'Weniger Handy, mehr Hirn. Für alle, die lieber lernen als endlos scrollen.',
    tags: 'lernen, scrollen, handy, social media, spruch, lustig, schule, motivation, digital detox, schüler',
    p: [['Premium Bio Hoodie', 'navy, schwarz', 'lernen-statt-scrollen-dunkel', 'vorne mittig, ca. 26 cm', '35,99 €'],
        ['Unisex Hoodie', 'hellgrau', 'lernen-statt-scrollen-hell', 'vorne mittig, ca. 26 cm', '33,99 €'],
        ['Premium Bio T-Shirt', 'weiß / schwarz', '-hell / -dunkel', 'vorne mittig, ca. 26 cm', '23,99 €'],
        ['Tasse', 'weiß', 'lernen-statt-scrollen-hell', 'eine Seite', 'Basispreis + 2 €']] },
  { name: 'Prüfungsmodus: AN', dateien: ['pruefungsmodus-an-hell', 'pruefungsmodus-an-dunkel'],
    text: 'Schalter umgelegt – jetzt wird gelernt. Perfekt für die Prüfungszeit.',
    tags: 'prüfung, prüfungsmodus, klausur, abitur, lernen, schule, tasse, motivation, prüfungszeit, schalter',
    p: [['Tasse', 'weiß', 'pruefungsmodus-an-hell', 'beide Seiten (Rundumdruck, falls möglich)', 'Basispreis + 2 €'],
        ['Tasse zweifarbig', 'schwarz innen', 'pruefungsmodus-an-hell', 'eine Seite', 'Basispreis + 2 €'],
        ['Premium Bio Hoodie', 'schwarz, navy', 'pruefungsmodus-an-dunkel', 'vorne mittig, ca. 26 cm', '35,99 €'],
        ['Premium Bio T-Shirt', 'weiß / schwarz', '-hell / -dunkel', 'vorne mittig, ca. 26 cm', '23,99 €']] },
  { name: 'Lernie – alle Gefühle', dateien: ['lernie-gefuehle'],
    text: 'Super!, Weiter so!, Kapiert!, Hmm …?, Fast da!, Pause! – Lernie zeigt, wie Lernen sich anfühlt.',
    tags: 'lernie, roboter, gefühle, emojis, süß, lernen, schule, tasse, kawaii, stimmung',
    p: [['Tasse', 'weiß', 'lernie-gefuehle', 'Rundumdruck / so breit wie möglich', 'Basispreis + 2 €'],
        ['Premium Bio T-Shirt', 'weiß, hellgrau', 'lernie-gefuehle', 'vorne mittig, ca. 26 cm', '23,99 €'],
        ['Stoffbeutel', 'natur', 'lernie-gefuehle', 'mittig, ca. 26 cm', 'Basispreis + 2 €'],
        ['Kinder Premium Bio T-Shirt', 'weiß', 'lernie-gefuehle', 'vorne mittig, ca. 20 cm', '19,99 €']] },
];

const feld = (k, v) => `<div class="f"><b>${k}</b><div class="v">${esc(v)}</div></div>`;
const karte = (d, i) => `<section><div class="kopf"><span class="nr">${i + 1} / ${D.length}</span><h2>${esc(d.name)}</h2></div>
  <div class="bilder">${d.dateien.map(f => `<figure class="${f.endsWith('dunkel') ? 'dk' : ''}"><img src="${img(f)}"><figcaption>${f}.png</figcaption></figure>`).join('')}</div>
  <p class="hin">Загрузить: ${d.dateien.map(f => `<code>motive/${f}.png</code>`).join(' и ')}. ${d.dateien.length > 1 ? 'Это два <b>отдельных</b> дизайна, но название и теги одинаковые.' : 'Подходит на любой цвет.'}</p>
  ${feld('Name (Designname)', d.name)}${feld('Beschreibung', d.text)}${feld('Tags', d.tags)}
  <table><tr><th>Товар (Produkt)</th><th>Цвета ткани</th><th>Файл</th><th>Где и какого размера</th><th>Kundenpreis</th></tr>
  ${d.p.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></section>`;

const html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><style>
  body{font:12.5px/1.45 Arial,sans-serif;color:#1C1B1A;margin:0}
  section{page-break-after:always;padding:4mm 2mm} section:last-child{page-break-after:auto}
  .kopf{display:flex;align-items:baseline;gap:12px;border-bottom:3px solid #E2001A;padding-bottom:6px} h2{margin:0;font-size:26px} .nr{color:#E2001A;font-weight:bold}
  .bilder{display:flex;gap:14px;margin:12px 0} figure{margin:0;flex:1;background:#F5F4F2;border-radius:10px;padding:14px;text-align:center}
  figure.dk{background:#1d1d1f;color:#ddd} figure img{max-width:100%;max-height:200px} figcaption{font:11px monospace;margin-top:6px}
  .hin{background:#FCE3E6;border-radius:8px;padding:8px 12px} code{background:#fff;padding:1px 5px;border-radius:4px}
  .f{margin:8px 0} .f b{display:block;font-size:11px;color:#6B6966;text-transform:uppercase;letter-spacing:.05em}
  .v{border:1px solid #E7E4E0;border-radius:6px;padding:7px 10px;margin-top:3px;background:#fff;user-select:all}
  table{border-collapse:collapse;width:100%;margin-top:12px} td,th{border:1px solid #E7E4E0;padding:6px 8px;text-align:left;vertical-align:top} th{background:#F5F4F2}
  .titel h1{color:#E2001A;margin:0 0 10px} .titel li{margin:5px 0}
</style></head><body>
<section class="titel"><h1>LernWerk Merch — карточки дизайнов</h1>
<p>Одна страница на дизайн: что загрузить и что вписать. Тексты на немецком можно копировать прямо из PDF.</p>
<ul>
<li><b>Как загрузить:</b> Partnerbereich → Designs → <i>Designs hochladen</i> → файл из папки <code>motive/</code>.</li>
<li>После загрузки вписать <b>Name</b>, <b>Beschreibung</b> и <b>Tags</b> (теги через запятую).</li>
<li>Затем <b>Produkte auswählen</b>: отметь товары и цвета ткани из таблицы, поставь дизайн в нужное место и сделай его нужного размера.</li>
<li><b>-hell</b> = для светлых тканей, <b>-dunkel</b> = для тёмных и красных. Не путай: тёмный текст на чёрной футболке не будет виден.</li>
<li><b>Kundenpreis</b> ставится в «Preise &amp; Rabatte → Preise im Shop», один раз на каждый тип товара (а не на каждый дизайн).</li>
<li>Размеры примерные: если Spreadshirt не даёт поставить так большой, ставь максимально возможный.</li>
<li>Если товара из таблицы у Spreadshirt нет, возьми самый похожий.</li>
</ul></section>
${D.map(karte).join('')}</body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage();
await page.route(/^(?!data:|about:)/, r => r.abort());
await page.setContent(html);
await page.pdf({ path: path.join(ROOT, 'material/merch/design-karten.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' } });
await browser.close();
console.log('fertig: material/merch/design-karten.pdf');
