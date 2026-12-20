// Blätter für Eltern, Schule und Klassenzimmer (A4, druckerfreundlich) – liegen in start/ und sind auf
// lernwerk-fwspf.de/lehrkraefte.html verlinkt:
//   start/elternbrief.pdf (+ .jpg Vorschau), start/datenschutz-merkblatt.pdf (+ .jpg), start/plakat-klasse.pdf (+ .jpg)
// Absichtlich ohne Zahlen (Kurse, Version …): Die Blätter bleiben richtig, auch wenn die App wächst.
// Knopf-Namen kommen aus der App (fakten.mjs), das Stand-Datum ist der Tag des Erzeugens.
// Aufruf: node material/make_briefe.mjs
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import path from 'path';
import { fakten, ROOT } from './fakten.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { qrMatrix, qrSvg } = require(path.join(ROOT, 'qr.js'));
const F = fakten(), U = F.ui;
const ue = s => String(s).replace(/&/g, '&amp;');
const qr = qrSvg(qrMatrix('https://lernwerk-fwspf.de', 'M'), 1);
const qr2 = qrSvg(qrMatrix('https://lernwerk-fwspf.de', 'M'), 2);
const FONT = f => 'data:font/woff2;base64,' + readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
// Maskottchen vom Kopf der Startseite (falls vorhanden)
const lern = (readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/<svg class="lw-l"[\s\S]*?<\/svg>/g) || [])[2] || '';

const css = `
@font-face{font-family:Syne;src:url(${FONT('syne-700.woff2')});font-weight:700}
@font-face{font-family:Inter;src:url(${FONT('inter-regular.woff2')});font-weight:400}
@font-face{font-family:Inter;src:url(${FONT('inter-semibold.woff2')});font-weight:600}
@page{size:A4;margin:0}*{margin:0;box-sizing:border-box}
body{font-family:Inter;color:#1C1B1A;font-size:3.75mm;line-height:1.5}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;padding:0 18mm;page-break-after:always}
.pg:last-child{page-break-after:auto}
.band{margin:0 -18mm;background:#E2001A;color:#fff;padding:11mm 18mm 9mm;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm}
.logo{display:flex;align-items:center;gap:2.5mm;font:700 6mm Syne}.m{width:9mm;height:9mm;border-radius:2.4mm;background:#fff;color:#E2001A;display:grid;place-items:center;font:700 6mm Syne}
.band h1{font:700 9.5mm/1.05 Syne;letter-spacing:-.02em;margin-top:6mm}.band .k{font-size:3.6mm;opacity:.92;margin-top:2mm}
.band .qr{background:#fff;border-radius:3mm;padding:2mm;width:27mm;flex:none}.band .qr svg{display:block;width:100%}
.band .qr span{display:block;color:#1C1B1A;font-size:2.4mm;text-align:center;margin-top:.6mm}
.meta{display:flex;gap:10mm;margin-top:6mm;font-size:3.4mm;color:#555}.meta span{flex:1;border-bottom:.3mm solid #999;padding-bottom:1mm}
h2{font:700 4.8mm Syne;margin:6mm 0 1.6mm;color:#1C1B1A}h2 i{font-style:normal;color:#E2001A;margin-right:2mm}
p+p{margin-top:2mm}ul{padding-left:5mm;margin-top:1.4mm}li+li{margin-top:1mm}b{font-weight:600}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:3mm}
.box{border:.35mm solid #E7E4E0;border-radius:3mm;padding:3.4mm 4mm}.box b.t{display:block;font:700 4.2mm Syne;color:#E2001A;margin-bottom:.8mm}
.note{background:#F7F5F3;border-radius:3mm;padding:3.4mm 4mm;margin-top:4mm;font-size:3.4mm}
.cut{position:absolute;left:18mm;right:18mm;bottom:12mm;border-top:.4mm dashed #999;padding-top:4mm;font-size:3.4mm}
.cut .sc{position:absolute;top:-2.6mm;left:0;background:#fff;padding-right:2mm;font-size:4mm;color:#999}
.cut .row{display:flex;gap:8mm;margin-top:6mm}.cut .row span{flex:1;border-bottom:.3mm solid #999;padding-bottom:1mm;color:#555}
table{width:100%;border-collapse:collapse;margin-top:2mm;font-size:3.35mm}th,td{text-align:left;vertical-align:top;padding:2mm 2.2mm;border-bottom:.3mm solid #E7E4E0}
th{font-weight:600;color:#555;font-size:3mm;background:#F7F5F3}td:first-child{font-weight:600;width:34%}
.foot{position:absolute;left:18mm;right:18mm;bottom:9mm;font-size:2.9mm;color:#777;display:flex;justify-content:space-between}
.no{display:flex;flex-wrap:wrap;gap:2mm;margin-top:2mm}.no span{border:.35mm solid #E7E4E0;border-radius:99mm;padding:1mm 3mm;font-size:3.2mm}
.no span:before{content:'✕ ';color:#E2001A;font-weight:600}
`;
const band = (title, kicker) => `<div class="band"><div><div class="logo"><span class="m">L</span>LernWerk</div><h1>${title}</h1><div class="k">${kicker}</div></div>
  <div class="qr">${qr}<span>lernwerk-fwspf.de</span></div></div>`;

const eltern = `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${css}
body{font-size:3.4mm;line-height:1.42}.band{padding:8mm 18mm 7mm}.band h1{margin-top:4mm;font-size:8.5mm}.band .qr{width:24mm}
.meta{margin-top:5mm}h2{margin:4.2mm 0 1.2mm;font-size:4.4mm}.grid{grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:2.6mm}
.box{padding:2.6mm 3mm;font-size:3.1mm;line-height:1.35}.box b.t{font-size:3.6mm}li+li{margin-top:.6mm}</style></head><body><div class="pg">
${band('Information für Eltern', 'Wir lernen im Unterricht mit der kostenlosen App LernWerk.')}
<div class="meta"><span>Klasse:</span><span>Fach:</span><span>Lehrkraft:</span></div>
<p style="margin-top:5mm">Liebe Eltern,</p>
<p>in unserem Unterricht nutzen wir die Lern-App <b>LernWerk</b>. Ihr Kind kann damit Karteikarten anlegen, mit einem Wiederholungssystem lernen, Kurse mit Erklärvideos durcharbeiten, sich in einem Quiz selbst testen und seine Prüfungen planen. Hier finden Sie das Wichtigste auf einen Blick.</p>
<div class="grid">
  <div class="box"><b class="t">Kostenlos</b>Keine Kosten, kein Abo, keine Werbung und keine In-App-Käufe.</div>
  <div class="box"><b class="t">Ohne Konto</b>Keine Anmeldung, keine E-Mail-Adresse, kein Passwort. Die App läuft im Browser.</div>
  <div class="box"><b class="t">Privat</b>Karten, Notizen und Lernstand bleiben im Browser des eigenen Geräts – nicht auf einem Server.</div>
  <div class="box"><b class="t">Auch offline</b>Nach dem ersten Öffnen auch ohne Internet – auf Handy, Tablet und Computer.</div>
</div>
<h2><i>1</i>So startet Ihr Kind</h2>
<p>Die Adresse <b>lernwerk-fwspf.de</b> im Browser öffnen oder den QR-Code oben mit der Handy-Kamera scannen. Wer möchte, kann die App über „Zum Startbildschirm hinzufügen“ wie eine normale App ablegen. Eine Installation aus einem App-Store ist nicht nötig.</p>
<h2><i>2</i>Was mit Daten passiert</h2>
<ul>
<li>LernWerk setzt <b>keine Cookies</b> und verwendet <b>keine Analyse- oder Tracking-Dienste</b>.</li>
<li>Beim Aufruf der Website verarbeitet der Hoster (GitHub Pages) technisch notwendige Daten wie die IP-Adresse.</li>
<li>Ein Ergebnis sieht die Lehrkraft nur, wenn Ihr Kind ihr selbst einen QR-Code zeigt – nach einem Quiz („Ergebnis an Lehrkraft“) oder nach dem Abschlusstest eines Kurses. Der Code enthält zum Beispiel Name und Punktzahl. Die Lehrkraft scannt ihn; das Ergebnis wird nur auf ihrem Gerät gespeichert.</li>
<li>Alle Details stehen in der Datenschutzerklärung: <b>lernwerk-fwspf.de/datenschutz.html</b></li>
</ul>
<h2><i>3</i>So können Sie unterstützen</h2>
<ul>
<li>Lassen Sie sich einen Stapel zeigen und fragen Sie Ihr Kind ab – das macht beiden oft Spaß.</li>
<li>Kurz und regelmäßig wirkt am besten: 10 Minuten am Tag sind mehr wert als eine Stunde am Abend vor der Arbeit.</li>
<li>Hinweis: Wird der Browserverlauf samt Websitedaten gelöscht, sind auch die Lerndaten weg. Unter „${ue(U.einstellungen)}“ lässt sich vorher eine Sicherung speichern.</li>
</ul>
<p style="margin-top:3mm">Bei Fragen melden Sie sich gern bei mir. Mit freundlichen Grüßen</p>
<div class="cut"><span class="sc">✂</span><b>Bitte bis ____________ zurückgeben:</b> Ich habe die Information zur Lern-App LernWerk zur Kenntnis genommen.
  <div class="row"><span>Name des Kindes</span><span>Datum</span><span>Unterschrift</span></div></div>
</div></body></html>`;

const merk = `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${css}</style></head><body><div class="pg">
${band('Datenschutz auf einen Blick', 'Merkblatt für Schulleitung, Lehrkräfte und Datenschutzbeauftragte')}
<p style="margin-top:6mm">LernWerk ist eine kostenlose Lern-App im Browser und ein nichtkommerzielles Schulprojekt. Sie ist so gebaut, dass <b>keine Lerndaten an einen Server gehen</b>. Dieses Blatt fasst zusammen, welche Daten wo liegen.</p>
<h2>Was LernWerk nicht hat</h2>
<div class="no"><span>Benutzerkonto</span><span>Cookies</span><span>Analyse / Tracking</span><span>Werbung</span><span>Externe Schriften oder Skripte</span><span>KI-Dienste</span><span>In-App-Käufe</span></div>
<h2>Welche Daten wo liegen</h2>
<table><thead><tr><th>Daten</th><th>Wo gespeichert</th><th>Wer hat Zugriff</th></tr></thead><tbody>
<tr><td>Lerninhalte: Karten, Notizen, Hefte, Planer, Noten, Lernstand</td><td>Nur im Browser des Geräts (localStorage, IndexedDB)</td><td>Nur wer das Gerät benutzt</td></tr>
<tr><td>Vorname (freiwillig)</td><td>Nur im Browser des Geräts</td><td>Nur wer das Gerät benutzt</td></tr>
<tr><td>Geteilter Stapel, Duell, Quiz-Ergebnis, Ergebnis eines Kurs-Abschlusstests</td><td>Im Link bzw. QR-Code nach dem „#“. Diesen Teil schicken Browser nicht an den Server.</td><td>Wer den Link oder Code bekommt</td></tr>
<tr><td>Klassen-Ergebnisse (Quiz: Name, Stapel, Punkte, falsche Fragen; Kurs-Prüfung: Name, Klasse, Kurs, Prozent, Prüfcode)</td><td>Nur im Browser der Lehrkraft, nach dem Scannen</td><td>Nur die Lehrkraft; jederzeit löschbar</td></tr>
<tr><td>Persönlicher Lehrkraft-Code (Name der Lehrkraft, Ablaufdatum)</td><td>Nur im Browser der Lehrkraft; wird auf dem Gerät geprüft</td><td>Nur die Lehrkraft</td></tr>
<tr><td>Technische Zugriffsdaten (IP-Adresse, Browser, Uhrzeit)</td><td>Server-Logs beim Hoster GitHub Pages (USA, EU-US Data Privacy Framework)</td><td>GitHub, Inc.</td></tr>
</tbody></table>
<div class="foot"><span>LernWerk · lernwerk-fwspf.de</span><span>Seite 1 von 2</span></div>
</div><div class="pg" style="padding-top:14mm">
<div class="logo" style="color:#E2001A"><span class="m" style="background:#E2001A;color:#fff">L</span>LernWerk · Datenschutz auf einen Blick</div>
<h2>Rechtliche Einordnung (laut Datenschutzerklärung)</h2>
<ul>
<li>Die lokale Speicherung im Browser ist technisch erforderlich, damit die App funktioniert (§ 25 Abs. 2 Nr. 2 TDDDG); eine Einwilligung ist dafür nicht erforderlich.</li>
<li>Hosting und Server-Logs: berechtigtes Interesse an sicherer Bereitstellung (Art. 6 Abs. 1 lit. f DSGVO).</li>
<li>Freiwillige Wege nach außen öffnen sich nur nach einem Tippen: Teilen über WhatsApp/Telegram, das Feedback-Formular (Google Forms), E-Mail. Dafür gelten die Bestimmungen dieser Dienste.</li>
</ul>
<h2>Empfehlungen für den Unterricht</h2>
<ul>
<li>Für Quiz-Ergebnisse reicht ein Vorname oder ein Kürzel – ein voller Name ist nicht nötig. Für ein Zertifikat nach einer Prüfung unter Aufsicht wird der Name gebraucht.</li>
<li>Gesammelte Ergebnisse nach der Auswertung löschen. Einen CSV-Export so ablegen wie andere Notenlisten.</li>
<li>Links mit Namen (Duell, Ergebnis) nicht in offene Gruppen posten. Stapel-Links enthalten nur Fragen und Antworten.</li>
<li>Für Schüler:innen ohne eigenes Gerät: Stapel lassen sich als Karten oder Liste ausdrucken.</li>
</ul>
<div class="note">Dieses Merkblatt fasst die Datenschutzerklärung zusammen und ersetzt keine Prüfung durch die Schule. Maßgeblich ist die Datenschutzerklärung unter <b>lernwerk-fwspf.de/datenschutz.html</b>; Verantwortliche und Kontakt stehen im Impressum.</div>
<div class="foot"><span>LernWerk · lernwerk-fwspf.de · Stand: ${F.stand}</span><span>Seite 2 von 2</span></div>
</div></body></html>`;

const plakat = `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face{font-family:Syne;src:url(${FONT('syne-700.woff2')});font-weight:700}
@font-face{font-family:Inter;src:url(${FONT('inter-regular.woff2')});font-weight:400}@font-face{font-family:Inter;src:url(${FONT('inter-semibold.woff2')});font-weight:600}
@page{size:A4;margin:0}*{margin:0;box-sizing:border-box}body{width:210mm;height:297mm;font-family:Inter;color:#1C1B1A;position:relative;overflow:hidden}
.top{background:#E2001A;color:#fff;padding:16mm 18mm 14mm;position:relative}.logo{display:flex;align-items:center;gap:4mm;font:700 11mm Syne}.m{width:16mm;height:16mm;border-radius:4mm;background:#fff;color:#E2001A;display:grid;place-items:center;font-size:10mm}
h1{font:700 17mm/1 Syne;letter-spacing:-.03em;margin-top:12mm}.top p{font-size:6mm;margin-top:5mm;opacity:.95}
.lw-l{position:absolute;right:14mm;top:10mm;width:46mm}
.qr{width:112mm;margin:14mm auto 0;padding:5mm;border:1.2mm solid #1C1B1A;border-radius:7mm}.qr svg{display:block;width:100%}
.url{text-align:center;font:700 9mm Syne;margin-top:6mm}.hint{text-align:center;font-size:5mm;color:#555;margin-top:2mm}
.pts{position:absolute;left:18mm;right:18mm;bottom:14mm;display:grid;grid-template-columns:repeat(3,1fr);gap:5mm}
.pts div{border:.6mm solid #E7E4E0;border-radius:4mm;padding:4mm 5mm}.pts b{display:block;font:700 6mm Syne;color:#E2001A}.pts span{font-size:4.2mm;color:#444}
</style></head><body><div class="top"><div class="logo"><span class="m">L</span><span>LernWerk</span></div>
<h1>Scannen und<br>loslernen.</h1><p>Die kostenlose Lern-App – ohne Konto, ohne Werbung.</p>${lern}</div>
<div class="qr">${qr2}</div><div class="url">lernwerk-fwspf.de</div><div class="hint">Mit der Handy-Kamera scannen</div>
<div class="pts"><div><b>0 €</b><span>Kostenlos, ohne Abo und ohne Werbung</span></div><div><b>Kein Konto</b><span>Keine E-Mail, kein Passwort</span></div><div><b>Privat</b><span>Deine Daten bleiben auf deinem Gerät</span></div></div></body></html>`;

const b = await chromium.launch(); const p = await b.newPage();
for (const [name, html] of [['elternbrief', eltern], ['datenschutz-merkblatt', merk], ['plakat-klasse', plakat]]) {
  await p.setViewportSize({ width: 794, height: 1123 });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  // Passt alles auf die Seiten? Sonst lieber abbrechen als ein abgeschnittenes Blatt verteilen
  const voll = await p.evaluate(() => [...document.querySelectorAll('.pg')].some(e => e.scrollHeight > e.clientHeight + 1));
  if (voll) { console.error('FEHLER: Text passt nicht auf die Seite:', name); process.exitCode = 1; }
  await p.pdf({ path: path.join(ROOT, 'start', name + '.pdf'), format: 'A4', printBackground: true });
  await p.screenshot({ path: path.join(ROOT, 'start', name + '.jpg'), type: 'jpeg', quality: 80 });
  console.log('fertig: start/' + name + '.pdf');
}
await b.close();
