// Anleitung zum Feedback-Bogen auf Papier (A4, eine Seite) – für die Testpersonen
//   material/fragebogen-anleitung.pdf
// Aufruf: node material/make_anleitung.mjs
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SYNE = readFileSync(path.join(ROOT, 'fonts/syne-700.woff2')).toString('base64');

// Ein Schritt: Nummer wie auf dem Bogen, Titel, Erklärung, optional Beispiel (schwach → besser)
const step = (n, title, text, weak, good) => `<div class="s"><b class="n">${n}</b><div>
  <h2>${title}</h2><p>${text}</p>
  ${weak ? `<div class="ex"><span class="bad">✗ zu ungenau: „${weak}“</span><span class="good">✓ besser: „${good}“</span></div>` : ''}
</div></div>`;

const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url(data:font/woff2;base64,${SYNE}) format('woff2'); font-weight: 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --red: #E2001A; --ink: #1C1B1A; --ink2: #45413C; --ink3: #6B6660; --line: #E2DDD6; --soft: #F5F3F0; --green: #2E6A3E; }
@page { size: A4; margin: 11mm 15mm 9mm; }
body { font: 9.2pt/1.36 system-ui, 'Segoe UI', Roboto, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
header { display: flex; gap: 3mm; align-items: center; border-bottom: .6mm solid var(--ink); padding-bottom: 3mm; }
.logo { display: inline-grid; place-items: center; background: var(--red); color: #fff; font: 700 6.5mm 'Syne'; width: 11mm; height: 11mm; border-radius: 3mm; }
h1 { font: 700 16pt/1.1 'Syne'; } h1 span { color: var(--red); }
header small { color: var(--ink3); font-size: 9pt; }
.before { background: var(--soft); border-radius: 3mm; padding: 3mm 4mm; margin: 3.5mm 0 1mm; }
.before h2 { font: 700 10.5pt 'Syne'; margin-bottom: 1mm; }
.before ul { padding-left: 4.5mm; } .before li { margin: .5mm 0; }
.s { display: flex; gap: 3mm; margin-top: 2.2mm; break-inside: avoid; }
.n { background: var(--red); color: #fff; border-radius: 50%; width: 6mm; height: 6mm; display: grid; place-items: center; font-size: 9pt; flex: none; margin-top: .3mm; }
.s h2 { font-size: 10pt; font-weight: 700; }
.s p { color: var(--ink2); }
.ex { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; margin-top: 1mm; font-size: 8.6pt; }
.ex span { border-radius: 1.5mm; padding: 1mm 2mm; }
.bad { background: #FBE9EA; color: #8A1020; } .good { background: #E7F2EA; color: var(--green); }
.marks { display: flex; gap: 6mm; align-items: center; margin-top: 1mm; font-size: 8.6pt; color: var(--ink2); }
.cb { display: inline-block; width: 4mm; height: 4mm; border: .35mm solid var(--ink); border-radius: .8mm; vertical-align: -.8mm; margin-right: 1.5mm; position: relative; }
.cb.x::before, .cb.x::after { content: ''; position: absolute; left: 50%; top: -15%; width: .45mm; height: 130%; background: var(--ink); }
.cb.x::before { transform: rotate(45deg); } .cb.x::after { transform: rotate(-45deg); }
.cb.fill { background: var(--ink); }
.end { margin-top: 3.5mm; border-top: .3mm solid var(--line); padding-top: 2.5mm; display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; font-size: 9pt; }
.end h2 { font: 700 10pt 'Syne'; margin-bottom: .8mm; }
.end b.red { color: var(--red); }
</style></head><body>
<header><span class="logo">L</span><div><h1>So füllst du den <span>Feedback-Bogen</span> aus</h1>
  <small>Kurze Anleitung für Testerinnen und Tester · LernWerk · Halbjahresarbeit von Denys Hlahazin, Klasse 9a</small></div></header>

<div class="before"><h2>Bevor du anfängst</h2><ul>
  <li><b>Erst testen, dann ausfüllen.</b> Probiere LernWerk in Ruhe aus (am besten etwa 60 Minuten) und lege ein paar eigene Karten an.</li>
  <li>Schreibe mit <b>Kugelschreiber</b> und gut lesbar. Ankreuzen mit einem deutlichen Kreuz. Verschrieben? Durchstreichen und daneben neu ankreuzen.</li>
  <li><b>Ehrlich ist am hilfreichsten.</b> Kritik ist erwünscht – es gibt keine falschen Antworten.</li>
  <li>Schreibe <b>keine Namen oder Daten von anderen Personen</b> auf den Bogen.</li>
</ul>
<div class="marks">So kreuzt du an: <span><span class="cb x"></span>richtig</span><span><span class="cb fill"></span>auch richtig</span><span style="color:#8A1020">✗ nicht nur einen Haken daneben setzen</span></div></div>

${step('i', 'Tester-Nr. und Datum', 'Die <b>Tester-Nr.</b> steht auf deiner Testkarte (z. B. „07“). Ohne Testkarte: einfach frei lassen. Beim <b>Datum</b> den Tag eintragen, an dem du getestet hast.')}
${step(1, 'Wie gefällt dir LernWerk insgesamt?', 'Kreuze <b>genau einen</b> Stern an: 1 = gefällt mir gar nicht, 5 = gefällt mir sehr. Nicht mehrere Sterne ausmalen.')}
${step(2, 'Was hast du ausprobiert?', 'Kreuze <b>alles</b> an, was du wirklich benutzt hast – auch wenn es nicht geklappt hat. Hast du etwas benutzt, das nicht in der Liste steht (z. B. Üben, Kurse, Wissen/Labor, Vokabeln), schreibe es bei Frage 4 oder 5 dazu.')}
${step(3, 'Wie leicht war die App zu bedienen?', 'Kreise <b>eine</b> Zahl ein: 1 = sehr leicht, 5 = sehr schwer. Achtung: Hier ist <b>1 das Beste</b> (anders als bei den Sternen).')}
${step(4, 'Was hat dir gefallen?', 'Nenne 1–3 Dinge und schreibe kurz, <b>warum</b>.', 'Alles gut.', 'Die Suche hat meine Karte sofort gefunden. Der Fokus-Timer mit Regen-Geräusch hilft mir.')}
${step(5, 'Was sollte besser werden?', 'Was war unklar, umständlich oder hat gefehlt? Ein Vorschlag, wie es besser wäre, hilft besonders.', 'Manches ist kompliziert.', 'Ich habe den Knopf zum Löschen einer Karte nicht gefunden. Er könnte direkt neben der Karte stehen.')}
${step(6, 'Hast du Fehler gefunden?', 'Schreibe <b>wo</b> (welcher Bereich), <b>was du gemacht hast</b> und <b>was dann passiert ist</b>. Kein Fehler? Schreibe „keine“.', 'Ging nicht.', 'Kalender, Handy: Ich habe einen Termin gespeichert, nach dem Neuladen war er weg.')}
${step(7, 'Würdest du LernWerk weiter benutzen?', 'Kreuze <b>eine</b> Antwort an: Ja, Vielleicht oder Nein. Wenn du magst, schreibe bei Frage 5 dazu, was dich überzeugen würde.')}
${step(8, 'Auf welchem Gerät hast du getestet?', 'Kreuze alle Geräte an, die du benutzt hast. Wenn du es weißt, schreibe den Browser dazu (z. B. „Handy, Chrome“ oder „iPad, Safari“).')}

<div class="end">
  <div><h2>Name</h2>Der Name ist <b>freiwillig</b>. Du kannst den Bogen auch ohne Namen abgeben. Die Antworten werden nur für die Halbjahresarbeit ausgewertet und nicht weitergegeben.</div>
  <div><h2>Abgeben</h2>Gib den ausgefüllten Bogen <b class="red">bei Denys in der Klasse 9a</b> ab (oder bei Frau Schwarz). Lieber online? In der App unter „Feedback geben“ gibt es auch ein Formular.<br><b>Danke für deine Hilfe!</b></div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: path.join(ROOT, 'material/fragebogen-anleitung.pdf'), format: 'A4', printBackground: true });
await page.setViewportSize({ width: 794, height: 1123 });
await page.emulateMedia({ media: 'print' });
await page.screenshot({ path: path.join(ROOT, 'material/build/fragebogen-anleitung.png'), fullPage: true });
await browser.close();
console.log('fertig: material/fragebogen-anleitung.pdf');
