// Social-Media-Beiträge 4–8 (je Karussell 4:5, Hochformat-Video mit Sprecher, Untertiteln und eigener Musik, Titelbild, Texte):
//   post-4  Lerntipp: Karteikarten-Trick (Wiederholen kurz vor dem Vergessen) – Abstände aus logic.js (INTERVALS)
//   post-5  Englisch: if-clauses in 60 Sekunden (englische Sätze mit englischer Stimme)
//   post-6  Lerntipp: 25 Minuten Fokus
//   post-7  Quiz: 5 Fragen aus 5 Fächern, mit Countdown
//   post-8  Hinter den Kulissen: wie LernWerk entstanden ist (Zahlen aus fakten.mjs)
// Ausgabe: material/social/post-N/. Aufruf: node material/make_posts.mjs [4 5 …]  (ohne Zahl: alle)
import { writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { ROOT, fakten } from './fakten.mjs';
import { chromium, RED, INK, BG, MUTED, LINE, SITE, pille, LOGO, fig, BIRNE, FRAGE, SL, kopf, rot, hoch, bild, handy, phone, machVideo } from './social-kit.mjs';

const require = createRequire(import.meta.url);
const { INTERVALS } = require(path.join(ROOT, 'logic.js'));
const F = fakten();
const NUR = process.argv.slice(2).map(Number);
const browser = await chromium.launch();

// ---------- Bausteine ----------
const mitte = (inner, top = 470) => `<div style="position:absolute;left:80px;right:80px;top:${top}px">${inner}</div>`;
const vkopf = (p, farbe, titel, size = 100) => `<div style="position:absolute;left:70px;right:70px;top:150px">${pille(p, farbe, 36)}
  <div class="syne" style="font-size:${size}px;line-height:1.03;margin-top:30px">${titel}</div></div>`;
const vmitte = (inner, top = 640) => `<div style="position:absolute;left:70px;right:70px;top:${top}px">${inner}</div>`;
const ende = (titel, sub, knopf, adresse) => `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 90px 80px">
  ${LOGO(190)}<div class="syne" style="font-size:84px;line-height:1.08;margin-top:40px">${titel}</div>
  <div style="font-size:38px;line-height:1.4;margin-top:28px;color:${MUTED}">${sub}</div>
  <div style="margin-top:46px;font-size:44px"><span class="btn">${knopf}</span></div>
  <div style="font-size:34px;margin-top:36px">${adresse}<br><span style="color:${MUTED}">Link in der Bio</span></div></div>`;
const vende = (titel, sub) => hoch(`<div style="position:absolute;left:0;right:0;top:260px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 80px">
  ${LOGO(220, '#fff', RED)}<div class="syne" style="font-size:${titel.length > 16 ? 92 : 110}px;line-height:1.05;margin-top:50px">${titel.replace(': ', ':<br>')}</div>
  <div style="font-size:46px;line-height:1.35;margin-top:40px;opacity:.95">${sub}</div><div style="font-size:42px;margin-top:40px;opacity:.9">${SITE}</div></div>`, RED);
const zeile = (l, r, farbe = INK) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:24px 0;border-bottom:2px solid ${LINE};font-size:44px"><span>${l}</span><span class="syne" style="font-size:50px;color:${farbe}">${r}</span></div>`;
const satz = (en, formel) => `<div class="card" style="padding:44px 50px"><div style="font-size:54px;line-height:1.3">${en}</div>
  <div style="font-size:34px;color:${MUTED};margin-top:22px;padding-top:20px;border-top:2px solid ${LINE}">${formel}</div></div>`;
const TAGS = { lernen: '#lernen #schule #lerntipps #studytok #schüler #lernapp' };

async function beitrag(n, { slides, szenen, seed, texte }) {
  if (NUR.length && !NUR.includes(n)) return;
  const OUT = path.join(ROOT, 'material/social/post-' + n); mkdirSync(OUT, { recursive: true });
  for (const [i, s] of slides.entries()) await bild(browser, path.join(OUT, `instagram-${i + 1}.png`), 1080, 1350, s);
  await bild(browser, path.join(OUT, 'titelbild.png'), 1080, 1920, szenen[0].html);
  const len = await machVideo(browser, { szenen, seed, out: path.join(OUT, 'video-9x16.mp4'), tmp: path.join(ROOT, 'material/build/post' + n + '-tmp') });
  writeFileSync(path.join(OUT, 'texte.txt'), texte.trim() + '\n');
  console.log(`fertig: material/social/post-${n}/ (${slides.length} Bilder, Video ${len.toFixed(1)} s)`);
}

// ===== Beitrag 4: Karteikarten-Trick =====
const faecher = INTERVALS.slice(1).map((d, i) => [i + 1, d === 1 ? '1 Tag' : d + ' Tage']);
const fachKaesten = (gross = false) => `<div style="display:flex;gap:${gross ? 16 : 14}px;align-items:flex-end">${faecher.map(([nr, d], i) =>
  `<div class="card" style="flex:1;padding:${gross ? 26 : 22}px 8px;text-align:center;border-radius:24px;height:${(gross ? 200 : 170) + i * (gross ? 50 : 40)}px;display:flex;flex-direction:column;justify-content:flex-end">
   <div class="syne" style="font-size:${gross ? 64 : 56}px;color:${RED}">${nr}</div><div style="font-size:${gross ? 30 : 27}px;color:${MUTED};margin-top:8px">${d}</div></div>`).join('')}</div>`;
const kurve = `<svg viewBox="0 0 900 420" width="100%"><path d="M60 30 V370 H880" fill="none" stroke="${LINE}" stroke-width="4"/>
  <path d="M60 50 C150 250 260 320 870 350" fill="none" stroke="#C9C4BE" stroke-width="8" stroke-dasharray="18 14"/>
  <path d="M60 50 C110 150 150 175 190 185 L190 60 C260 150 310 170 360 175 L360 60 C470 120 540 135 620 140 L620 60 C730 90 800 100 870 102" fill="none" stroke="${RED}" stroke-width="9" stroke-linejoin="round"/>
  <text x="560" y="320" font-family="Inter" font-weight="600" font-size="30" fill="${MUTED}">ohne Wiederholung</text>
  <text x="640" y="190" font-family="Inter" font-weight="600" font-size="30" fill="${RED}">mit Wiederholung</text>
  <text x="70" y="405" font-family="Inter" font-weight="600" font-size="26" fill="${MUTED}">Zeit →</text></svg>`;
const KARTEN = await handy(browser, 'app.html', async p => { await p.click('#tab-cards'); await p.click('[data-a=startStudy]'); await p.click('#showBtn'); });
await beitrag(4, {
  seed: 4,
  slides: [
    rot(`${pille('Lerntipp', 'weiss')}<div class="syne" style="font-size:118px;line-height:1.02;margin-top:70px">Vokabeln gelernt –<br>3 Tage später weg?</div>
      <div style="font-size:46px;margin-top:60px">So vergisst du weniger.<br>Wischen →</div><div style="position:absolute;right:70px;bottom:70px">${fig({ augen: 'hoch', mund: 'o', extra: FRAGE }, 300)}</div>`),
    SL(kopf('Ganz normal', 'peach', 'Dein Gehirn sortiert aus', 'Was du nicht wiederholst, hält es für unwichtig – und vergisst es schnell.') + mitte(`<div class="card" style="padding:40px">${kurve}</div>`, 560), 2, 6),
    SL(kopf('Der Trick', 'green', 'Wiederholen, kurz bevor du vergisst', 'Mit jedem Mal wird der Abstand größer:') + mitte(fachKaesten(), 620), 3, 6),
    SL(kopf('So geht’s', 'blue', 'Gewusst? Ein Fach weiter.', 'Nicht gewusst? Zurück an den Anfang – und gleich noch mal.') + mitte(`<div style="display:grid;gap:26px">
      <div class="card" style="padding:36px 44px;font-size:46px;display:flex;justify-content:space-between"><span style="color:#2E6A3E">✓ Gewusst</span><span class="syne">Fach 2 → 3</span></div>
      <div class="card" style="padding:36px 44px;font-size:46px;display:flex;justify-content:space-between"><span style="color:${RED}">✗ Nicht gewusst</span><span class="syne">→ heute noch mal</span></div></div>`, 600), 4, 6),
    SL(kopf('In der App', 'red', 'LernWerk plant das für dich', 'Du tippst nur: Nochmal · Gut · Leicht', 76) + `<div style="position:absolute;left:50%;top:520px;transform:translateX(-50%)">${phone(KARTEN, 330)}</div>`, 5, 6),
    `<div style="width:1080px;height:1350px;background:${BG};position:relative">${ende('Karteikarten mit Plan', 'Kostenlos · ohne Konto · ohne Werbung', 'Jetzt lernen', SITE)}</div>`,
  ],
  szenen: [
    { html: hoch(`${vkopf('Lerntipp', 'weiss', 'Vokabeln gelernt –<br>3 Tage später weg?', 110)}<div style="position:absolute;left:50%;top:780px;transform:translateX(-50%)">${fig({ augen: 'hoch', mund: 'o', extra: FRAGE }, 420)}</div>`, RED),
      text: 'Vokabeln gelernt – und drei Tage später ist alles weg?' },
    { html: hoch(`${vkopf('Ganz normal', 'peach', 'Dein Gehirn sortiert aus')}${vmitte(`<div class="card" style="padding:40px">${kurve}</div>`, 700)}`),
      text: 'Das ist normal: Was du nicht wiederholst, vergisst dein Gehirn schnell.' },
    { html: hoch(`${vkopf('Der Trick', 'green', 'Wiederholen, kurz bevor du vergisst', 92)}${vmitte(fachKaesten(true), 820)}`),
      text: 'Der Trick: Wiederhole kurz, bevor du vergisst – mit immer größeren Abständen.' },
    { html: hoch(`${vkopf('Gewusst?', 'green', 'Ein Fach weiter.<br><span style="color:${MUTED}">Kommt seltener.</span>')}${vmitte(fachKaesten(true), 820)}`),
      text: 'Karten, die du kannst, wandern ein Fach weiter und kommen seltener dran.' },
    { html: hoch(`${vkopf('Nicht gewusst?', 'red', 'Zurück an den Anfang.<br><span style="color:${MUTED}">Heute noch mal.</span>')}<div style="position:absolute;left:50%;top:700px;transform:translateX(-50%)">${fig({ augen: 'zu', mund: 'schief' }, 380)}</div>`),
      text: 'Karten, die du nicht kannst, fangen wieder vorne an.' },
    { html: hoch(`${vkopf('In der App', 'red', 'LernWerk plant das für dich', 92)}<div style="position:absolute;left:50%;top:560px;transform:translateX(-50%)">${phone(KARTEN, 400)}</div>`),
      text: 'LernWerk macht das automatisch für dich.' },
    { html: vende('Karteikarten mit Plan', 'Kostenlos · ohne Konto<br>ohne Werbung'), text: 'Kostenlos, ohne Konto. Link in der Bio!', min: 3.2 },
  ],
  texte: `VIERTER BEITRAG – Lerntipp „Vokabeln gelernt – 3 Tage später weg?“
Video mit Sprecher und eigener Musik (frei von Rechten): keinen weiteren Sound wählen.

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
Vokabeln gelernt – 3 Tage später weg? 😩 Mit diesem Trick nicht mehr. Speichern für die nächste Arbeit! 📌
${TAGS.lernen} #vokabeln #karteikarten

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-6.png
Vokabeln gelernt – und 3 Tage später ist alles weg? 😩 Das ist ganz normal.

Der Trick: wiederholen, KURZ BEVOR du vergisst – mit immer größeren Abständen:
📦 Fach 1: nach ${faecher[0][1]}
📦 Fach 2: nach ${faecher[1][1]}
📦 Fach 3: nach ${faecher[2][1]}
📦 Fach 4: nach ${faecher[3][1]}
📦 Fach 5: nach ${faecher[4][1]}
✅ Gewusst → ein Fach weiter
❌ Nicht gewusst → zurück an den Anfang

In LernWerk passiert das automatisch – kostenlos, ohne Konto: Link in der Bio
📌 Speichern für die nächste Vokabelarbeit!
${TAGS.lernen} #vokabeln #karteikarten #lernmethoden

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: Vokabeln nach 3 Tagen vergessen? Dieser Trick hilft #shorts
Beschreibung: Wiederholen kurz vor dem Vergessen – mit Lernkartei (5 Fächer). LernWerk plant das automatisch: https://${SITE}
${TAGS.lernen} #vokabeln

ERSTER KOMMENTAR
Wie lernst du Vokabeln gerade? A) Heft abdecken B) Karteikarten C) gar nicht 😅`,
});

// ===== Beitrag 5: if-clauses =====
const TYP = [
  ['Typ 1', 'green', 'Was wahrscheinlich passiert', 'If it rains, I <b class="r">will</b> stay at home.', 'if + simple present → will + Grundform', 'If it rains, I will stay at home.'],
  ['Typ 2', 'blue', 'Was unwahrscheinlich oder nur gedacht ist', 'If I <b class="r">were</b> rich, I <b class="r">would</b> buy a horse.', 'if + simple past → would + Grundform', 'If I were rich, I would buy a horse.'],
  ['Typ 3', 'peach', 'Was hätte sein können – zu spät', 'If I <b class="r">had learned</b>, I <b class="r">would have passed</b>.', 'if + past perfect → would have + 3. Form', 'If I had learned, I would have passed.'],
];
await beitrag(5, {
  seed: 5,
  slides: [
    rot(`${pille('Englisch', 'weiss')}<div class="syne" style="font-size:130px;line-height:1;margin-top:70px">if-clauses<br>in 60 Sek.</div>
      <div style="font-size:46px;margin-top:60px">3 Typen, 1 Merksatz.<br>Wischen →</div><div style="position:absolute;right:70px;bottom:70px">${fig({ augen: ['auf', 'zwinker'], mund: 'lachen' }, 290)}</div>`),
    ...TYP.map(([t, f, was, en, formel], i) => SL(kopf(t, f, was, '', 76) + mitte(satz(en, formel), 560), i + 2, 6)),
    SL(kopf('Merksatz', 'yellow', '1 möglich · 2 unwahrscheinlich · 3 zu spät', '', 76) + mitte(`<div class="card" style="padding:44px 50px;font-size:46px;line-height:1.5">
      ⚠️ Im if-Satz steht <b class="r">nie</b> will oder would.<br>✔️ If-Satz vorne → <b class="r">Komma</b>.</div>`, 600), 5, 6),
    `<div style="width:1080px;height:1350px;background:${BG};position:relative">${ende('Kurs: if-clauses', '3 Erklärvideos · Mini-Tests · Zertifikat<br>kostenlos, ohne Konto', 'Kurs starten', SITE + '/kurse')}</div>`,
  ],
  szenen: [
    { html: hoch(`${vkopf('Englisch', 'weiss', 'if-clauses<br>in 60 Sekunden', 130)}<div style="position:absolute;left:50%;top:820px;transform:translateX(-50%)">${fig({ augen: ['auf', 'zwinker'], mund: 'lachen' }, 400)}</div>`, RED),
      text: 'If-Clauses in sechzig Sekunden: drei Typen, ein Merksatz.', say: 'Iff-Kläuses in sechzig Sekunden: drei Typen, ein Merksatz.' },
    ...TYP.flatMap(([t, f, was, en, formel, say]) => {
      const h = hoch(`${vkopf(t, f, was, 84)}${vmitte(satz(en, formel), 720)}`);
      return [{ html: h, text: `${t}: ${was}.`, say: `${t.replace('Typ ', 'Typ ').replace('1', 'eins').replace('2', 'zwei').replace('3', 'drei')}: ${was.replace('–', ',')}.` },
              { html: h, text: en, say, lang: 'en' }];
    }),
    { html: hoch(`${vkopf('Merksatz', 'yellow', '1 möglich<br>2 unwahr&shy;scheinlich<br>3 zu spät', 88)}${vmitte(`<div class="card" style="padding:40px 46px;font-size:46px">⚠️ Im if-Satz: nie will oder would!</div>`, 900)}`),
      text: 'Merksatz: eins möglich, zwei unwahrscheinlich, drei zu spät. Und im if-Satz steht nie will oder would.', say: 'Merksatz: eins möglich, zwei unwahrscheinlich, drei zu spät. Und im iff-Satz steht nie will oder wudd.' },
    { html: vende('Kurs: if-clauses', 'Erklärvideos, Mini-Tests<br>und Zertifikat – gratis'), text: 'Der ganze Kurs ist kostenlos. Link in der Bio!', min: 3.2 },
  ],
  texte: `FÜNFTER BEITRAG – Englisch „if-clauses in 60 Sekunden“
Video mit Sprecher (deutsch + englische Beispielsätze) und eigener Musik: keinen weiteren Sound wählen.

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
if-clauses in 60 Sekunden 🇬🇧 Typ 1, 2, 3 – nie wieder verwechseln. Merksatz am Ende! 💡
#englisch #ifclauses #grammatik #englischlernen ${TAGS.lernen}

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-6.png
if-clauses in 60 Sekunden 🇬🇧

1️⃣ Typ 1 – wahrscheinlich: If it rains, I will stay at home.
2️⃣ Typ 2 – unwahrscheinlich: If I were rich, I would buy a horse.
3️⃣ Typ 3 – zu spät: If I had learned, I would have passed.

💡 Merksatz: 1 möglich · 2 unwahrscheinlich · 3 zu spät
⚠️ Im if-Satz steht nie will oder would!

Der ganze Kurs mit Erklärvideos, Mini-Tests und Zertifikat – kostenlos: Link in der Bio
Schreib deinen eigenen Typ-2-Satz in die Kommentare 👇
#englisch #ifclauses #grammatik ${TAGS.lernen}

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: if-clauses in 60 Sekunden – Typ 1, 2, 3 #shorts
Beschreibung: Die drei Typen der if-clauses mit Merksatz. Ganzer Kurs (kostenlos, ohne Konto): https://${SITE}/kurse/#ifclauses
#englisch #ifclauses #grammatik

ERSTER KOMMENTAR
Welcher Typ ist das? „If I had a dog, I would call it Lernie.“ 🤖 Auflösung morgen!
(Lösung für dich: Typ 2)`,
});

// ===== Beitrag 6: 25 Minuten Fokus =====
const FOKUS = await handy(browser, 'app.html', async p => { await p.evaluate(() => document.getElementById('tab-focus').click()); });
const schritte = [['📵', 'Handy in einen anderen Raum'], ['⏱️', '25 Minuten: nur eine Aufgabe'], ['🚶', '5 Minuten Pause: aufstehen, trinken'], ['🔁', 'Nach 4 Runden: lange Pause']];
const liste = (gross = false) => `<div style="display:grid;gap:${gross ? 24 : 20}px">${schritte.map(([e, t], i) =>
  `<div class="card" style="padding:${gross ? 34 : 28}px 40px;font-size:${gross ? 46 : 42}px;display:flex;align-items:center;gap:26px;border-radius:28px"><span class="syne" style="color:${RED};font-size:${gross ? 56 : 50}px;width:40px">${i + 1}</span><span>${e} ${t}</span></div>`).join('')}</div>`;
await beitrag(6, {
  seed: 6,
  slides: [
    rot(`${pille('Lerntipp', 'weiss')}<div class="syne" style="font-size:140px;line-height:1;margin-top:70px">Handy weg.<br>25 Minuten.</div>
      <div style="font-size:46px;margin-top:60px">Der Fokus-Trick, der wirklich hilft.<br>Wischen →</div><div style="position:absolute;right:70px;bottom:70px">${fig({ augen: 'auf', mund: 'lachen' }, 290)}</div>`),
    SL(kopf('Warum 25?', 'yellow', 'Kurz genug zum Anfangen. Lang genug zum Schaffen.', '', 76) + mitte(`<div class="card" style="padding:50px;text-align:center"><div class="syne" style="font-size:200px;color:${RED};line-height:1">25:00</div>
      <div style="font-size:40px;color:${MUTED};margin-top:20px">„Nur 25 Minuten“ – das schafft jeder.</div></div>`, 600), 2, 6),
    SL(kopf('So geht’s', 'green', '4 Schritte', '', 84) + mitte(liste(), 430), 3, 6),
    SL(kopf('Abgelenkt?', 'blue', 'Gedanke aufschreiben – später erledigen', 'Zettel neben dich legen. Nicht sofort nachgucken.', 76) + mitte(`<div class="card" style="padding:44px 50px;font-size:44px;line-height:1.6;transform:rotate(-2deg)">☐ Mama wegen Samstag fragen<br>☐ Was war nochmal mit dem Ausflug?<br>☐ Neues Video von …</div>`, 680), 4, 6),
    SL(kopf('In der App', 'red', 'Fokus-Timer in LernWerk', 'Fach wählen, Zeit wählen, los.', 76) + `<div style="position:absolute;left:50%;top:500px;transform:translateX(-50%)">${phone(FOKUS, 330)}</div>`, 5, 6),
    `<div style="width:1080px;height:1350px;background:${BG};position:relative">${ende('Fokus-Timer', 'Kostenlos · ohne Konto · ohne Werbung', 'Jetzt fokussieren', SITE)}</div>`,
  ],
  szenen: [
    { html: hoch(`${vkopf('Lerntipp', 'weiss', 'Handy weg.<br>25 Minuten.', 140)}<div style="position:absolute;left:50%;top:800px;transform:translateX(-50%)">${fig({ augen: 'auf', mund: 'lachen' }, 400)}</div>`, RED),
      text: 'Du kannst dich nicht konzentrieren? Probier das hier.' },
    { html: hoch(`${vkopf('Schritt 1', 'red', 'Handy in einen anderen Raum.')}<div style="position:absolute;left:0;right:0;top:760px;text-align:center;font-size:300px">📵</div>`),
      text: 'Erstens: Handy weg. Nicht umgedreht – in einen anderen Raum.' },
    { html: hoch(`${vkopf('Schritt 2', 'green', '25 Minuten.<br>Eine Aufgabe.')}${vmitte(`<div class="card" style="padding:50px;text-align:center"><div class="syne" style="font-size:220px;color:${RED};line-height:1">25:00</div></div>`, 780)}`),
      text: 'Zweitens: fünfundzwanzig Minuten nur an einer Aufgabe arbeiten.' },
    { html: hoch(`${vkopf('Schritt 3', 'blue', '5 Minuten Pause.')}<div style="position:absolute;left:50%;top:700px;transform:translateX(-50%)">${fig({ augen: 'zu', mund: 'schief' }, 400)}</div>`),
      text: 'Drittens: fünf Minuten Pause. Aufstehen, was trinken – nicht aufs Handy.' },
    { html: hoch(`${vkopf('Schritt 4', 'yellow', 'Nach 4 Runden:<br>lange Pause.')}${vmitte(liste(true), 720)}`),
      text: 'Und nach vier Runden machst du eine lange Pause.' },
    { html: hoch(`${vkopf('In der App', 'red', 'Fokus-Timer', 100)}<div style="position:absolute;left:50%;top:480px;transform:translateX(-50%)">${phone(FOKUS, 420)}</div>`),
      text: 'Den Fokus-Timer gibt es in LernWerk.' },
    { html: vende('Fokus-Timer', 'Kostenlos · ohne Konto<br>ohne Werbung'), text: 'Kostenlos, ohne Konto. Link in der Bio!', min: 3.2 },
  ],
  texte: `SECHSTER BEITRAG – Lerntipp „Handy weg. 25 Minuten.“
Video mit Sprecher und eigener Musik: keinen weiteren Sound wählen.

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
Kannst dich beim Lernen nicht konzentrieren? 📵 Probier 25 Minuten. Nur 25. 💪
${TAGS.lernen} #fokus #konzentration #pomodoro

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-6.png
Handy weg. 25 Minuten. 📵⏱️

So geht der Fokus-Trick:
1️⃣ Handy in einen anderen Raum (nicht nur umdrehen!)
2️⃣ 25 Minuten nur EINE Aufgabe
3️⃣ 5 Minuten Pause – aufstehen, trinken, nicht scrollen
4️⃣ Nach 4 Runden eine lange Pause

💡 Abgelenkt? Gedanken auf einen Zettel schreiben und später erledigen.

Den Fokus-Timer gibt’s in LernWerk – kostenlos, ohne Konto: Link in der Bio
Wie lange schaffst du ohne Handy? 👇
${TAGS.lernen} #fokus #konzentration #pomodoro

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: Handy weg, 25 Minuten – der Fokus-Trick zum Lernen #shorts
Beschreibung: 25 Minuten lernen, 5 Minuten Pause, nach 4 Runden eine lange Pause. Fokus-Timer in LernWerk (kostenlos): https://${SITE}
${TAGS.lernen} #fokus

ERSTER KOMMENTAR
Challenge: Heute eine Runde 25 Minuten ohne Handy. Wer ist dabei? 🙋`,
});

// ===== Beitrag 7: Quiz =====
const FRAGEN = [
  ['Mathe', 'red', '3² + 4² = ?', ['7', '25', '49'], 1, 'Neun plus sechzehn ist fünfundzwanzig.', 'Drei hoch zwei plus vier hoch zwei – was kommt raus?'],
  ['Biologie', 'green', 'Das „Kraftwerk“ der Zelle?', ['Zellkern', 'Mitochondrium', 'Ribosom'], 1, 'Das Mitochondrium liefert die Energie.', 'Welches ist das Kraftwerk der Zelle?'],
  ['Chemie', 'blue', 'pH 7 ist …', ['neutral', 'sauer', 'basisch'], 0, 'pH sieben ist neutral, wie reines Wasser.', 'pH sieben ist … sauer, neutral oder basisch?'],
  ['Englisch', 'peach', 'If I ___ you, I would ask her.', ['am', 'was', 'were'], 2, 'If I were you – Typ zwei.', 'Welches Wort fehlt?'],
  ['Geschichte', 'yellow', 'Wann fiel die Berliner Mauer?', ['1989', '1990', '1961'], 0, 'Am neunten November neunzehnhundertneunundachtzig.', 'Wann fiel die Berliner Mauer?'],
];
const optionen = (opts, richtig = -1, gross = false) => `<div style="display:grid;gap:${gross ? 26 : 22}px">${opts.map((o, i) => {
  const ok = i === richtig;
  return `<div class="card" style="padding:${gross ? 34 : 28}px 44px;font-size:${gross ? 56 : 50}px;border-radius:28px;display:flex;gap:28px;align-items:center;${ok ? `border-color:#2E6A3E;background:#E2EFE5` : richtig >= 0 ? 'opacity:.45' : ''}">
    <span class="syne" style="color:${ok ? '#2E6A3E' : RED}">${'ABC'[i]}</span><span>${o}</span>${ok ? '<span style="margin-left:auto">✓</span>' : ''}</div>`; }).join('')}</div>`;
await beitrag(7, {
  seed: 7,
  slides: [
    rot(`${pille('Quiz', 'weiss')}<div class="syne" style="font-size:130px;line-height:1.02;margin-top:70px">5 Fragen.<br>5 Fächer.</div>
      <div class="syne" style="font-size:70px;margin-top:40px">Schaffst du alle?</div><div style="font-size:42px;margin-top:50px">Auflösung auf Bild 7 →</div>
      <div style="position:absolute;right:70px;bottom:70px">${fig({ augen: 'hoch', mund: 'o', extra: FRAGE }, 280)}</div>`),
    ...FRAGEN.map(([fach, f, frage, opts], i) => SL(kopf(`Frage ${i + 1} · ${fach}`, f, frage, '', 84) + mitte(optionen(opts), 560), i + 2, 7)),
    SL(kopf('Auflösung', 'green', 'Wie viele hattest du?', '', 84) + mitte(`<div class="card" style="padding:20px 50px">${FRAGEN.map(([fach, , , opts, r], i) => zeile(`${i + 1}. ${fach}`, `${'ABC'[r]} · ${opts[r]}`, '#2E6A3E')).join('')}</div>
      <div style="font-size:40px;margin-top:36px;color:${MUTED}">Alle 5? Schreib „5/5“ in die Kommentare 🏆</div>`, 400), 7, 7),
  ],
  szenen: [
    { html: hoch(`${vkopf('Quiz', 'weiss', '5 Fragen.<br>5 Fächer.', 140)}<div class="syne" style="position:absolute;left:70px;top:720px;font-size:80px">Schaffst du alle?</div>
      <div style="position:absolute;left:50%;top:900px;transform:translateX(-50%)">${fig({ augen: 'hoch', mund: 'o', extra: FRAGE }, 400)}</div>`, RED),
      text: 'Fünf Fragen aus fünf Fächern. Schaffst du alle?' },
    ...FRAGEN.flatMap(([fach, f, frage, opts, r, erkl, say], i) => [
      { html: hoch(`${vkopf(`Frage ${i + 1} · ${fach}`, f, frage, 96)}${vmitte(optionen(opts, -1, true), 760)}`), text: frage, say, tick: 3, noCap: true },
      { html: hoch(`${vkopf(`Frage ${i + 1} · ${fach}`, f, frage, 96)}${vmitte(optionen(opts, r, true), 760)}`), text: `${'ABC'[r]}: ${erkl}`, say: `${'ABC'[r]}. ${erkl}` },
    ]),
    { html: vende('Wie viele hattest du?', 'Schreib’s in die Kommentare!<br>Mehr Quiz in LernWerk'), text: 'Wie viele hattest du? Schreib es in die Kommentare!', min: 3.2 },
  ],
  texte: `SIEBTER BEITRAG – Quiz „5 Fragen, 5 Fächer – schaffst du alle?“
Video mit Sprecher, Countdown-Ticken und eigener Musik: keinen weiteren Sound wählen.
Lösungen: 1 B (25) · 2 B (Mitochondrium) · 3 A (neutral) · 4 C (were) · 5 A (1989)

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
5 Fragen, 5 Fächer – schaffst du alle? 🧠 Schreib dein Ergebnis in die Kommentare! 👇
#quiz #allgemeinwissen #schule #studytok #lernen #challenge

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-7.png
5 Fragen. 5 Fächer. Schaffst du alle? 🧠
Mathe, Bio, Chemie, Englisch, Geschichte – Auflösung auf dem letzten Bild!
Schreib dein Ergebnis in die Kommentare: 3/5? 5/5? 👇
Mehr Quiz und Duelle mit Freunden: LernWerk, kostenlos – Link in der Bio
#quiz #allgemeinwissen #schule #lernen #studytok

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: 5 Fragen aus 5 Fächern – schaffst du alle? #shorts
Beschreibung: Mathe, Biologie, Chemie, Englisch, Geschichte – mit Countdown. Mehr Quiz in LernWerk (kostenlos): https://${SITE}
#quiz #schule #allgemeinwissen

ERSTER KOMMENTAR
Ich hätte bei Frage 3 fast falsch getippt 😅 Welche war für dich die schwerste?`,
});

// ===== Beitrag 8: Hinter den Kulissen =====
const zahlen = [[F.kurse, 'Kurse'], [F.videos, 'Erklärvideos'], [F.faecher.length, 'Fächer'], [F.sprachen.length, 'Sprachen']];
const zahlKacheln = (g = false) => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:${g ? 26 : 22}px">${zahlen.map(([z, t]) =>
  `<div class="card" style="padding:${g ? 40 : 34}px;text-align:center"><div class="syne" style="font-size:${g ? 120 : 104}px;color:${RED};line-height:1">${z}</div><div style="font-size:${g ? 40 : 36}px;color:${MUTED};margin-top:12px">${t}</div></div>`).join('')}</div>`;
const prob = ['💸 Abo nach 7 Tagen', '📢 Werbung zwischen den Karten', '👤 Konto mit E-Mail', '📊 Daten gehen an Firmen'];
const probListe = g => `<div style="display:grid;gap:${g ? 22 : 18}px">${prob.map(p => `<div class="card" style="padding:${g ? 30 : 26}px 40px;font-size:${g ? 46 : 42}px;border-radius:26px;text-decoration:line-through;text-decoration-color:${RED};text-decoration-thickness:4px">${p}</div>`).join('')}</div>`;
await beitrag(8, {
  seed: 8,
  slides: [
    rot(`${pille('Hinter den Kulissen', 'weiss')}<div class="syne" style="font-size:112px;line-height:1.03;margin-top:70px">Ich habe in der 9. Klasse eine Lern-App gebaut.</div>
      <div style="font-size:46px;margin-top:50px">So ist LernWerk entstanden.<br>Wischen →</div><div style="position:absolute;right:70px;bottom:70px">${fig({ augen: 'stern', mund: 'gross' }, 270)}</div>`),
    SL(kopf('Das Problem', 'peach', 'Lern-Apps nerven', 'Das hat mich bei anderen Apps gestört:', 84) + mitte(probListe(false), 560), 2, 6),
    SL(kopf('Meine Idee', 'green', 'Eine Lern-App, die einfach nur hilft', '', 76) + mitte(`<div class="card" style="padding:40px 50px;font-size:48px;line-height:1.75">✅ kostenlos<br>✅ ohne Konto<br>✅ ohne Werbung<br>✅ funktioniert offline<br>✅ Daten bleiben auf deinem Gerät</div>`, 520), 3, 6),
    SL(kopf('Was drin ist', 'blue', 'Halbjahresarbeit mit Folgen', '', 84) + mitte(zahlKacheln(false), 470), 4, 6),
    SL(kopf('Ehrlich gesagt', 'yellow', 'Beim Programmieren hat mir KI geholfen', '', 76) + mitte(`<div class="card" style="padding:44px 50px;font-size:44px;line-height:1.5">
      Die Idee, was rein soll, was raus fliegt – und das Testen mit echten Schülern: das war meine Arbeit.<br><br><span style="color:${MUTED}">Und das Feedback von euch.</span></div>`, 560), 5, 6),
    `<div style="width:1080px;height:1350px;background:${BG};position:relative">${ende('Was soll als Nächstes rein?', 'Schreib’s in die Kommentare – ich lese alles.', 'App ausprobieren', SITE)}</div>`,
  ],
  szenen: [
    { html: hoch(`${vkopf('Hinter den Kulissen', 'weiss', 'Ich habe in der 9. Klasse eine Lern-App gebaut.', 104)}<div style="position:absolute;left:50%;top:860px;transform:translateX(-50%)">${fig({ augen: 'stern', mund: 'gross' }, 380)}</div>`, RED),
      text: 'Ich habe in der neunten Klasse eine Lern-App gebaut. So ist sie entstanden.' },
    { html: hoch(`${vkopf('Das Problem', 'peach', 'Lern-Apps nerven.')}${vmitte(probListe(true), 640)}`),
      text: 'Viele Lern-Apps wollen ein Abo, zeigen Werbung oder brauchen ein Konto.' },
    { html: hoch(`${vkopf('Meine Idee', 'green', 'Einfach nur lernen.')}${vmitte(`<div class="card" style="padding:44px 54px;font-size:52px;line-height:1.75">✅ kostenlos<br>✅ ohne Konto<br>✅ ohne Werbung<br>✅ offline</div>`, 640)}`),
      text: 'Also habe ich eine gebaut: kostenlos, ohne Konto, ohne Werbung.' },
    { html: hoch(`${vkopf('Was drin ist', 'blue', 'Halbjahresarbeit<br>mit Folgen.')}${vmitte(zahlKacheln(true), 700)}`),
      text: `Heute: ${F.kurse} Kurse, ${F.videos} Erklärvideos, Karteikarten, Quiz und Prüfungsmodus.`,
      say: `Heute gibt es ${F.kurse} Kurse, ${F.videos} Erklärvideos, Karteikarten, Quiz und einen Prüfungsmodus.` },
    { html: hoch(`${vkopf('Ehrlich gesagt', 'yellow', 'Beim Programmieren hat mir KI geholfen.', 92)}<div style="position:absolute;left:50%;top:760px;transform:translateX(-50%)">${fig({ augen: ['auf', 'zwinker'], mund: 'lachen' }, 400)}</div>`),
      text: 'Ehrlich: Beim Programmieren hat mir KI geholfen. Die Ideen und die Tests mit echten Schülern kamen von mir.' },
    { html: vende('Was soll als Nächstes rein?', 'Schreib’s in die Kommentare!'), text: 'Was soll als Nächstes in die App? Schreib es in die Kommentare!', min: 3.2 },
  ],
  texte: `ACHTER BEITRAG – Hinter den Kulissen „Ich habe in der 9. Klasse eine Lern-App gebaut“
Video mit Sprecher und eigener Musik: keinen weiteren Sound wählen.
Bitte vorher lesen: Stimmt alles so für dich? Besonders Bild 5 („Beim Programmieren hat mir KI geholfen …“) – ehrlich bleiben ist wichtig.
Noch besser: Dieses Video selbst einsprechen oder mit eigenem Gesicht aufnehmen (Persönliches kommt am besten an).

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
Ich habe in der 9. Klasse eine Lern-App gebaut 🤯 Kostenlos, ohne Konto, ohne Werbung. Was soll als Nächstes rein? 👇
#schulprojekt #lernapp #studytok #schule #programmieren #lernen

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-6.png
Ich habe in der 9. Klasse eine Lern-App gebaut. 🤯

Was mich an anderen Apps genervt hat: Abo nach 7 Tagen, Werbung, Konto mit E-Mail.
Also habe ich LernWerk gemacht – als Halbjahresarbeit:
✅ kostenlos ✅ ohne Konto ✅ ohne Werbung ✅ offline

Heute: ${F.kurse} Kurse, ${F.videos} Erklärvideos, ${F.faecher.length} Fächer, ${F.sprachen.length} Sprachen.
Ehrlich gesagt: Beim Programmieren hat mir KI geholfen. Ideen, Entscheidungen und das Testen mit echten Schülern waren meine Arbeit.

Was soll als Nächstes rein? Schreib’s in die Kommentare – ich lese alles. 👇
App: Link in der Bio
#schulprojekt #lernapp #schule #programmieren #lernen

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: Ich habe in der 9. Klasse eine Lern-App gebaut #shorts
Beschreibung: LernWerk – kostenlos, ohne Konto, ohne Werbung. ${F.kurse} Kurse mit ${F.videos} Erklärvideos, Karteikarten, Quiz und Prüfungsmodus: https://${SITE}
#schulprojekt #lernapp

ERSTER KOMMENTAR
Was fehlt dir noch in einer Lern-App? Jede Idee landet auf meiner Liste 📝`,
});

await browser.close();
