// Posting-Plan Januar–Mai 2027: 3 Beiträge pro Woche (Mo, Mi, Fr).
// Jeder neue Beitrag: Karussell 4:5, Hochformat-Video mit Sprecher, Untertiteln und eigener Musik, Titelbild, texte.txt.
// Inhalte: Lektionen und Quizfragen direkt aus kurse.js, Lerntipps aus tipps/index.html und plan-inhalte.mjs,
// App-Funktionen mit echten Bildern aus der App, saisonale Beiträge und Merch.
// Ausgabe (nicht im Repo, zu groß): material/build/plan/post-N/ · Kalender: material/social/plan/kalender.pdf + .csv
// Aufruf: node material/make_plan.mjs [--ohne-video] [Nummern …]
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { ROOT, fakten } from './fakten.mjs';
import { chromium, RED, INK, BG, MUTED, LINE, SITE, SHOP, pille, LOGO, fig, BIRNE, FRAGE, SL, rot, hoch, bild, handy, phone, machVideo, mot } from './social-kit.mjs';
import { TIPPS_EXTRA, TIPP_TAB, TIPP_AUSWAHL, FEATURES, SAISON, MERCH, SAY } from './plan-inhalte.mjs';

const require = createRequire(import.meta.url);
const { KURSE } = require(path.join(ROOT, 'kurse.js'));
const F = fakten();
const ARGS = process.argv.slice(2), OHNE_VIDEO = ARGS.includes('--ohne-video'), NUR = ARGS.filter(a => /^\d+$/.test(a)).map(Number);
const OUT = path.join(ROOT, 'material/build/plan'), KAL = path.join(ROOT, 'material/social/plan');
mkdirSync(OUT, { recursive: true }); mkdirSync(KAL, { recursive: true });

// Tipps aus tipps/index.html lesen (dort steht das Array TIPPS)
const tq = readFileSync(path.join(ROOT, 'tipps/index.html'), 'utf8');
const TIPPS = new Function(tq.slice(tq.indexOf('function L3'), tq.indexOf('// Lern-Check')) + 'return TIPPS;')();

// ---------- Hilfen ----------
const plain = s => s.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&shy;/g, '').replace(/\s+/g, ' ').trim();
let rs = 1; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const FACH = {
  Mathematik: ['red', '#mathe #mathematik', '➗'], Biologie: ['green', '#biologie #bio', '🧬'], Chemie: ['blue', '#chemie', '🧪'],
  Physik: ['yellow', '#physik', '⚡'], Geschichte: ['peach', '#geschichte', '🏛️'], Erdkunde: ['green', '#erdkunde #geographie', '🌍'],
  Englisch: ['blue', '#englisch #englischlernen', '🇬🇧'], Deutsch: ['red', '#deutsch #rechtschreibung', '✍️'], Informatik: ['yellow', '#informatik', '💻'],
};
const TAGS = '#lernen #schule #lerntipps #studytok #schüler #lernapp';
// Text für den Sprecher: Zeichen ausschreiben
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
const formel = t => t.replace(/([A-Z][a-z]?)([₀-₉]*)/g, (m, e, d) => ` ${e}${d ? ' ' + [...d].map(c => SUB[c]).join('') : ''}`).trim();
const sprich = s => plain(s).replace(/\S*[₀-₉]\S*/g, formel).replace(/Ludwig XVI\./g, 'Ludwig der Sechzehnte').replace(/Ludwig XIV\./g, 'Ludwig der Vierzehnte')
  .replace(/\bca\./g, 'circa').replace(/(\d)\s*–\s*(\d)/g, '$1 bis $2').replace(/(\d)\s*km\b/g, '$1 Kilometer').replace(/(\d)\s*cm\b/g, '$1 Zentimeter').replace(/(\d)\s*mm\b/g, '$1 Millimeter')
  .replace(/(\d)\/(\d)/g, '$1 durch $2').replace(/(\d)([a-z])\b/g, '$1 $2').replace(/[|Ω]/g, '').replace(/\bOH\b/g, 'O H').replace(/-\s*Ionen/g, ' Ionen').replace(/(\d),(\d)/g, '$1 Komma $2').replace(/²/g, ' hoch zwei').replace(/³/g, ' hoch drei').replace(/√/g, 'Wurzel aus ')
  .replace(/½/g, 'ein halb').replace(/¼/g, 'ein Viertel').replace(/⅒/g, 'ein Zehntel').replace(/(\d)\s*°C/g, '$1 Grad Celsius').replace(/°/g, ' Grad')
  .replace(/\s*%/g, ' Prozent').replace(/\s*≈\s*/g, ' ungefähr ').replace(/\s*=\s*/g, ' gleich ').replace(/\s*→\s*/g, ', dann ').replace(/\s*·\s*/g, ' mal ')
  .replace(/\s+:\s+/g, ' geteilt durch ').replace(/\s+[−-]\s+/g, ' minus ').replace(/\s*\+\s*/g, ' plus ').replace(/[−]/g, 'minus ').replace(/⁺/g, ' plus').replace(/⁻/g, ' minus')
  .replace(/×/g, ' mal ').replace(/…/g, '').replace(/\s*\/\s*/g, ' oder ').replace(/[()„“"]/g, '').replace(/\s+([,.])/g, '$1').replace(/([?!])\./g, '$1').replace(/\.{2,}/g, '.').replace(/\s+/g, ' ').trim();
const tsize = (t, base, breite = 900) => {
  const n = plain(t).length, w = Math.max(...plain(t).split(/[\s–-]+/).map(x => x.length));
  const s = n <= 16 ? base * 1.12 : n <= 30 ? base : n <= 50 ? base * .86 : n <= 75 ? base * .74 : base * .64;
  return Math.round(Math.min(s, breite / (w * 0.62))); // langes Wort darf nicht überstehen
};

// ---------- Bausteine ----------
// s: { pill, farbe, titel, sub, items, num, shot, opts, richtig, box }
function seite(s, v, cap) {
  const L = v ? 70 : 80, top = v ? 150 : 80, bot = v ? (cap ? 470 : 230) : 170;
  const T = tsize(s.titel, v ? 96 : 84), I = v ? 50 : 46, lang = (s.items || []).some(i => plain(i).length > 42);
  let inhalt = '';
  if (s.items) inhalt = `<div style="display:grid;gap:${v ? 22 : 18}px">${s.items.map((it, i) => `<div class="card" style="padding:${v ? 32 : 30}px 40px;font-size:${lang ? I - 5 : I}px;line-height:1.3;border-radius:26px;display:flex;gap:24px;align-items:center">
    ${s.num ? `<span class="syne" style="color:${RED};font-size:${I + 8}px;min-width:34px">${i + 1}</span>` : ''}<span>${it}</span></div>`).join('')}</div>`;
  if (s.opts) inhalt = optionen(s.opts, s.richtig ?? -1, v);
  if (s.shot) inhalt = `<div style="display:flex;justify-content:center">${phone(s.shot, v ? (cap ? 390 : 440) : (s.sub ? 350 : 380))}</div>`;
  if (s.box) inhalt = s.box;
  return `<div style="position:absolute;left:${L}px;right:${L}px;top:${top}px;bottom:${bot}px;display:flex;flex-direction:column">
    <div>${pille(s.pill, s.farbe, v ? 36 : 30)}<div class="syne" style="font-size:${T}px;line-height:1.04;margin-top:28px">${s.titel}</div>
    ${s.sub ? `<div style="font-size:${v ? 42 : 38}px;line-height:1.35;color:${MUTED};margin-top:20px">${s.sub}</div>` : ''}</div>
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;padding-top:30px">${inhalt}</div></div>`;
}
const optionen = (opts, richtig = -1, gross = false) => `<div style="display:grid;gap:${gross ? 24 : 20}px">${opts.map((o, i) => {
  const ok = i === richtig, F2 = o.length > 22 ? (gross ? 46 : 40) : (gross ? 54 : 48);
  return `<div class="card" style="padding:${gross ? 32 : 26}px 40px;font-size:${F2}px;line-height:1.25;border-radius:28px;display:flex;gap:26px;align-items:center;${ok ? 'border-color:#2E6A3E;background:#E2EFE5' : richtig >= 0 ? 'opacity:.45' : ''}">
    <span class="syne" style="color:${ok ? '#2E6A3E' : RED}">${'ABC'[i]}</span><span>${o}</span>${ok ? '<span style="margin-left:auto">✓</span>' : ''}</div>`; }).join('')}</div>`;
const FIGS = [{ augen: 'hoch', mund: 'o', extra: FRAGE }, { augen: 'auf', mund: 'lachen' }, { augen: ['auf', 'zwinker'], mund: 'lachen' }, { augen: 'stern', mund: 'gross' }, { augen: 'auf', mund: 'lachen', extra: BIRNE }];
const cover = (p, titel, sub, figur, extra = '') => rot(`${pille(p, 'weiss')}<div class="syne" style="font-size:${tsize(titel, 118)}px;line-height:1.02;margin-top:70px">${titel}</div>
  <div style="font-size:46px;line-height:1.3;margin-top:50px">${sub}<br>Wischen →</div>${extra}<div style="position:absolute;right:70px;bottom:70px">${fig(figur, 280)}</div>`);
const vcover = (p, titel, figur, bildHtml) => hoch(`<div style="position:absolute;left:70px;right:70px;top:150px">${pille(p, 'weiss', 36)}
  <div class="syne" style="font-size:${tsize(titel, 130)}px;line-height:1.03;margin-top:30px">${titel}</div></div>
  <div style="position:absolute;left:0;right:0;top:860px;display:flex;justify-content:center">${bildHtml || fig(figur, 420)}</div>`, RED);
const ende = (titel, sub, knopf, adresse) => `<div style="width:1080px;height:1350px;background:${BG};position:relative"><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 90px 80px">
  ${LOGO(190)}<div class="syne" style="font-size:${tsize(titel, 84)}px;line-height:1.08;margin-top:40px">${titel}</div>
  <div style="font-size:38px;line-height:1.4;margin-top:28px;color:${MUTED}">${sub}</div>
  <div style="margin-top:46px;font-size:44px"><span class="btn">${knopf}</span></div>
  <div style="font-size:34px;margin-top:36px">${adresse}<br><span style="color:${MUTED}">Link in der Bio</span></div></div></div>`;
const vende = (titel, sub, adresse = SITE) => hoch(`<div style="position:absolute;left:0;right:0;top:260px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 80px">
  ${LOGO(220, '#fff', RED)}<div class="syne" style="font-size:${tsize(titel, 104)}px;line-height:1.05;margin-top:50px">${titel}</div>
  <div style="font-size:46px;line-height:1.35;margin-top:40px;opacity:.95">${sub}</div><div style="font-size:42px;margin-top:40px;opacity:.9">${adresse}</div></div>`, RED);

// Produkt-Umrisse (wie in make_post3.mjs)
const schatten = '<ellipse cx="300" cy="625" rx="230" ry="14" fill="rgba(0,0,0,.08)"/>';
const PRODUKT = {
  shirt: (farbe, m) => `<div style="position:relative;width:600px;height:640px"><svg viewBox="0 0 600 640" width="600" height="640" style="position:absolute;inset:0">${schatten}
    <path d="M200 40 Q300 95 400 40 L555 110 L505 250 L445 225 L445 610 L155 610 L155 225 L95 250 L45 110 Z" fill="${farbe}" stroke="rgba(0,0,0,.12)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M200 40 Q300 95 400 40 Q300 125 200 40Z" fill="rgba(0,0,0,.12)"/></svg><img src="${m}" style="position:absolute;left:195px;top:190px;width:210px"></div>`,
  hoodie: (farbe, m) => `<div style="position:relative;width:600px;height:640px"><svg viewBox="0 0 600 640" width="600" height="640" style="position:absolute;inset:0">${schatten}
    <path d="M215 70 Q235 15 300 15 Q365 15 385 70 L540 135 L560 560 L490 570 L470 300 L455 300 L455 610 L145 610 L145 300 L130 300 L110 570 L40 560 L60 135 Z" fill="${farbe}" stroke="rgba(0,0,0,.12)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M225 75 Q300 165 375 75" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="6"/><path d="M280 120v70M320 120v70" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-linecap="round"/>
    <path d="M190 470 h220 v90 h-220z" fill="rgba(0,0,0,.08)"/></svg><img src="${m}" style="position:absolute;left:170px;top:220px;width:260px"></div>`,
  tasse: (_, m) => `<div style="position:relative;width:600px;height:640px"><svg viewBox="0 0 600 640" width="600" height="640" style="position:absolute;inset:0">${schatten}
    <path d="M470 250 q95 0 95 105 q0 105 -95 105" fill="none" stroke="#e9e7e4" stroke-width="34"/>
    <path d="M90 150 h380 v400 q0 60 -60 60 h-260 q-60 0 -60 -60z" fill="#fff" stroke="rgba(0,0,0,.1)" stroke-width="3"/>
    <ellipse cx="280" cy="150" rx="190" ry="26" fill="#f1efec" stroke="rgba(0,0,0,.1)" stroke-width="3"/></svg><img src="${m}" style="position:absolute;left:140px;top:300px;width:280px"></div>`,
};

// ---------- App-Bilder (einmal erzeugen, dann wiederverwenden) ----------
const browser = await chromium.launch();
const SHOTS = {};
async function shot(name) {
  if (SHOTS[name]) return SHOTS[name];
  let img;
  if (name.endsWith('.html')) img = await handy(browser, name);
  else if (name === 'pse') img = await handy(browser, 'app.html', async p => { await p.evaluate(() => document.getElementById('tab-wissen').click()); await p.getByText('Periodensystem', { exact: true }).first().click(); });
  else if (name === 'duell') img = await handy(browser, 'app.html', async p => { await p.evaluate(() => document.getElementById('tab-quiz').click()); await p.evaluate(() => { const h = [...document.querySelectorAll('h2,h3,b,strong')].find(e => /Duell mit/.test(e.textContent)); const box = h && (h.closest('.card') || h.parentElement); if (box) { const m = document.querySelector('#view-quiz, main') || box.parentElement; box.parentElement.prepend(box); } }); });
  else if (name === 'cards') img = await handy(browser, 'app.html', async p => { await p.click('#tab-cards'); await p.click('[data-a=startStudy]'); await p.click('#showBtn'); });
  else img = await handy(browser, 'app.html', async p => { await p.evaluate(id => document.getElementById('tab-' + id)?.click(), name); });
  return (SHOTS[name] = img);
}
// handy() scrollt am Ende nach oben – für das Duell den Ausschnitt behalten
// (deshalb dort scrollIntoView im fn; reicht als Bild der Üben-Seite mit Duell-Bereich)

// ---------- Beitrags-Typen → { titel, slides[], szenen[], texte } ----------
const used = new Set();
const qid = q => plain(q.q.de);
function frage(q, seed) {
  const opts = [q.o[0], q.o[1], q.o[2]].map(o => plain(o.de)); rs = seed * 7919 + 13;
  const r = seed % 3, ord = r === 0 ? [0, 1, 2] : r === 1 ? [1, 0, 2] : [1, 2, 0]; // richtige Antwort wandert durch A, B, C
  return { frage: plain(q.q.de), opts: ord.map(i => opts[i]), r, w: plain(q.w?.de || '') };
}
function waehle(kursIds, n) {
  const pools = kursIds.map(id => KURSE.find(k => k.id === id).lessons.flatMap(l => l.quiz).filter(q => q.o && q.o.length >= 3 && !used.has(qid(q))));
  const out = [];
  for (const streng of [true, false]) for (let runde = 0; out.length < n && runde < 12; runde++) for (const p of pools) {
    if (out.length >= n) break;
    const q = p.find(q => !used.has(qid(q)) && (streng ? q.q.de.length <= 75 && q.o.slice(0, 3).every(o => o.de.length <= 28) : q.q.de.length <= 115 && q.o.slice(0, 3).every(o => o.de.length <= 42)));
    if (q) { used.add(qid(q)); out.push(q); }
  }
  return out;
}

function lektion(k, n) {
  const [farbe, tags, emoji] = FACH[k.fach.de], ls = k.lessons.slice(0, 3);
  const q = frage(waehle([k.id], 1)[0], n);
  const titel = plain(k.title.de);
  const seiten = ls.map((l, i) => ({ pill: `Lektion ${i + 1}`, farbe, titel: plain(l.title.de), items: l.points.map(p => plain(p.de)),
    say: SAY[k.id]?.[i] || sprich(`${l.title.de}. ${l.points.map(p => p.de).join('. ')}.`) }));
  const fragS = { pill: 'Teste dich', farbe: 'yellow', titel: q.frage, opts: q.opts };
  const zahl = k.lessons.length;
  return {
    art: 'Lektion', thema: `${k.fach.de}: ${titel}`,
    slides: [cover(k.fach.de, `${titel}<br><span style="opacity:.8">in 60 Sekunden</span>`, `${zahl} Lektionen – das Wichtigste.`, FIGS[n % 5]),
      ...seiten.map((s, i) => SL(seite(s, false), i + 2, 7)), SL(seite(fragS, false), 5, 7), SL(seite({ ...fragS, pill: 'Auflösung', farbe: 'green', richtig: q.r, titel: q.frage }, false), 6, 7),
      ende(`Kurs: ${titel}`, `${zahl} Lektionen · Erklärvideos · Mini-Tests · Zertifikat<br>kostenlos, ohne Konto`, 'Kurs starten', SITE + '/kurse')],
    szenen: [{ html: vcover(k.fach.de, `${titel}<br><span style="opacity:.8">in 60 Sekunden</span>`, FIGS[n % 5]), text: `${titel} in 60 Sekunden!`, say: `${sprich(titel)} in sechzig Sekunden.` },
      ...seiten.map(s => ({ html: hoch(seite(s, true, false)), say: s.say, noCap: true, text: s.titel })),
      { html: hoch(seite(fragS, true, false)), say: k.fach.de === 'Englisch' ? 'Teste dich: Welche Antwort ist richtig?' : `Teste dich: ${sprich(q.frage)}`, tick: 3, noCap: true, text: q.frage },
      { html: hoch(seite({ ...fragS, pill: 'Auflösung', farbe: 'green', richtig: q.r }, true, true)), text: `Richtig: ${'ABC'[q.r]}`, say: `Richtig ist ${'ABC'[q.r]}${k.fach.de === 'Englisch' ? '' : ': ' + sprich(q.opts[q.r])}.` },
      { html: vende(`Kurs: ${titel}`, 'Erklärvideos, Mini-Tests<br>und Zertifikat – gratis'), text: 'Der ganze Kurs ist kostenlos. Link in der Bio!', min: 3.2 }],
    cap: { hook: `${titel} in 60 Sekunden ${emoji}`, tt: `${titel} in 60 Sekunden ${emoji} Das Wichtigste aus ${zahl} Lektionen – speichern für die nächste Arbeit! 📌`,
      ig: `${titel} – das Wichtigste in 60 Sekunden ${emoji}\n\n${seiten.map(s => `📌 ${s.titel}\n${s.items.map(i => '• ' + i).join('\n')}`).join('\n\n')}\n\n❓ Teste dich: ${q.frage} – Auflösung auf Bild 6!\n\nDer ganze Kurs mit Erklärvideos, Mini-Tests und Zertifikat – kostenlos, ohne Konto: Link in der Bio`,
      yt: `${titel} in 60 Sekunden #shorts`, ytd: `Das Wichtigste zu „${titel}“ (${k.fach.de}) in ${zahl} Lektionen. Ganzer Kurs kostenlos, ohne Konto: https://${SITE}/kurse/#${k.id}`,
      kommentar: `Wusstest du die Antwort auf die Testfrage? Schreib A, B oder C 👇 (Lösung: ${'ABC'[q.r]})`, tags: `${tags} ${TAGS}` },
  };
}

function quiz(name, farbe, kursIds, n) {
  const qs = waehle(kursIds, 5).map((q, i) => ({ ...frage(q, n + i * 2), fach: KURSE.find(k => k.lessons.some(l => l.quiz.includes(q))).fach.de }));
  const englisch = q => q.fach === 'Englisch';
  const fachTags = [...new Set(qs.map(q => FACH[q.fach][1]))].join(' ');
  const S = (q, i, r) => ({ pill: `Frage ${i + 1} · ${q.fach}`, farbe: FACH[q.fach][0], titel: q.frage, opts: q.opts, richtig: r });
  const aufl = `<div class="card" style="padding:16px 46px">${qs.map((q, i) => `<div style="display:flex;justify-content:space-between;gap:20px;align-items:center;padding:20px 0;${i < 4 ? `border-bottom:2px solid ${LINE};` : ''}font-size:38px">
    <span style="white-space:nowrap">${i + 1}. ${q.fach}</span><span class="syne" style="color:#2E6A3E;font-size:36px;text-align:right">${'ABC'[q.r]} · ${q.opts[q.r]}</span></div>`).join('')}</div>`;
  const kurz = q => q.w && q.w.length <= 80 && !englisch(q);
  const szenen = mitErkl => [
    { html: vcover('Quiz', `${name}<br><span style="opacity:.8">5 Fragen</span>`, FIGS[0]), text: `${name}: 5 Fragen. Schaffst du alle?`, say: `${name.replace('-Quiz', ' Quiz')}: fünf Fragen. Schaffst du alle?` },
    ...qs.flatMap((q, i) => [
      { html: hoch(seite(S(q, i, -1), true, false)), text: q.frage, say: englisch(q) ? `Frage ${i + 1}. Welche Antwort passt?` : `Frage ${i + 1}. ${sprich(q.frage)}`, tick: 3, noCap: true },
      { html: hoch(seite(S(q, i, q.r), true, true)), text: `${'ABC'[q.r]}: ${q.opts[q.r]}`, say: `${'ABC'[q.r]}${englisch(q) ? '' : ': ' + sprich(q.opts[q.r])}.${mitErkl && kurz(q) ? ' ' + sprich(q.w) : ''}` }]),
    { html: vende('Wie viele hattest du?', 'Schreib’s in die Kommentare!<br>Mehr Quiz in LernWerk'), text: 'Wie viele hattest du? Schreib es in die Kommentare!', min: 3.2 }];
  return {
    art: 'Quiz', thema: `${name}: 5 Fragen`, szenenAlt: szenen(false),
    slides: [cover('Quiz', `${name}<br>5 Fragen`, 'Schaffst du alle? Auflösung auf Bild 7.', FIGS[0]),
      ...qs.map((q, i) => SL(seite(S(q, i, -1), false), i + 2, 7)),
      SL(seite({ pill: 'Auflösung', farbe: 'green', titel: 'Wie viele hattest du?', box: aufl + `<div style="font-size:38px;margin-top:30px;color:${MUTED}">Alle 5? Schreib „5/5“ in die Kommentare 🏆</div>` }, false), 7, 7)],
    szenen: szenen(true),
    cap: { hook: `${name}: 5 Fragen – schaffst du alle? 🧠`, tt: `${name}: 5 Fragen – schaffst du alle? 🧠 Schreib dein Ergebnis in die Kommentare! 👇`,
      ig: `${name}: 5 Fragen – schaffst du alle? 🧠\n\nAuflösung auf dem letzten Bild. Nicht schummeln! 😄\nSchreib dein Ergebnis in die Kommentare: 3/5? 5/5? 👇\n\nMehr Quiz, Duelle mit Freunden und Probeprüfungen: LernWerk, kostenlos – Link in der Bio`,
      yt: `${name}: 5 Fragen – schaffst du alle? #shorts`, ytd: `Fünf Fragen mit Countdown. Mehr Quiz in LernWerk (kostenlos, ohne Konto): https://${SITE}`,
      kommentar: `Welche Frage war für dich die schwerste? 🤔`, tags: `#quiz ${fachTags} #schule #lernen #studytok`, loesung: qs.map((q, i) => `${i + 1} ${'ABC'[q.r]} (${q.opts[q.r]})`).join(' · ') },
  };
}

async function tipp(t, n) {
  const img = await shot(t.tab);
  const h = t.h, say = t.say || h;
  const s1 = { pill: 'Warum?', farbe: 'peach', titel: 'Darum funktioniert’s', box: `<div class="card" style="padding:44px 50px;font-size:46px;line-height:1.45">${t.w}</div>` };
  const s2 = { pill: 'So geht’s', farbe: 'green', titel: t.t, items: h, num: true };
  const s3 = { pill: 'In der App', farbe: 'red', titel: t.app, sub: 'In LernWerk – kostenlos, ohne Konto.', shot: img };
  return {
    art: 'Lerntipp', thema: t.t,
    slides: [cover('Lerntipp', t.t, 'Ein Trick, der wirklich hilft.', FIGS[n % 5]), SL(seite(s1, false), 2, 5), SL(seite(s2, false), 3, 5), SL(seite(s3, false), 4, 5),
      ende(t.t, 'Mehr Lerntipps und die passenden Werkzeuge:<br>kostenlos · ohne Konto · ohne Werbung', 'Jetzt ausprobieren', SITE)],
    szenen: [{ html: vcover('Lerntipp', t.t, FIGS[n % 5]), text: `Lerntipp: ${t.t}`, say: `Lerntipp: ${sprich(t.t)}.` },
      { html: hoch(seite(s1, true, false)), text: 'Darum funktioniert’s', say: sprich(t.w), noCap: true },
      ...h.map((_, i) => ({ html: hoch(seite({ ...s2, items: h.map((x, j) => j === i ? `<b>${x}</b>` : `<span style="opacity:.4">${x}</span>`) }, true, false)), say: sprich(say[i]), noCap: true, text: h[i] })),
      { html: hoch(seite(s3, true, true)), text: `In LernWerk: ${t.app}`, say: `In LernWerk hilft dir dabei: ${t.app}.` },
      { html: vende(t.t, 'Mehr Lerntipps in LernWerk<br>kostenlos · ohne Konto'), text: 'Speichern und ausprobieren!', min: 3.2 }],
    cap: { hook: `${t.t} 💡`, tt: `Lerntipp: ${t.t} 💡 Speichern für die nächste Arbeit! 📌`,
      ig: `Lerntipp: ${t.t} 💡\n\n${t.w}\n\nSo geht’s:\n${h.map((x, i) => `${i + 1}️⃣ ${x}`).join('\n')}\n\nIn LernWerk: ${t.app} – kostenlos, ohne Konto. Link in der Bio\n📌 Speichern für später!`,
      yt: `Lerntipp: ${t.t} #shorts`, ytd: `${t.w} Mehr Lerntipps: https://${SITE}/tipps/`,
      kommentar: 'Machst du das schon – oder probierst du es aus? 👇', tags: `${TAGS} #lernmethoden` },
  };
}

async function feature(f, n) {
  const img = await shot(f.shot);
  const s1 = { pill: 'In der App', farbe: 'red', titel: f.s1[0], sub: f.s1[1], shot: img };
  const s2 = { pill: 'Gut zu wissen', farbe: 'blue', titel: f.s2[0], items: f.s2[1] };
  return {
    art: 'App', thema: plain(f.titel),
    slides: [cover('LernWerk', f.titel, plain(f.s1[1]), FIGS[n % 5]), SL(seite(s1, false), 2, 4), SL(seite(s2, false), 3, 4),
      ende('LernWerk', 'Kostenlos · ohne Konto · ohne Werbung<br>funktioniert auch offline', 'App öffnen', SITE)],
    szenen: [{ html: vcover('LernWerk', f.titel, FIGS[n % 5]), text: plain(f.hook) },
      { html: hoch(seite(s1, true, true)), text: f.s1[2] },
      { html: hoch(seite(s2, true, true)), text: f.s2[2] },
      { html: vende('LernWerk', 'Kostenlos · ohne Konto<br>ohne Werbung'), text: 'Kostenlos, ohne Konto. Link in der Bio!', min: 3.2 }],
    cap: { hook: plain(f.titel), tt: `${plain(f.titel)} 📱 ${f.hook}`,
      ig: `${plain(f.titel)} 📱\n\n${f.s1[2]}\n\n${f.s2[1].join('\n')}\n\nLernWerk ist kostenlos, ohne Konto und ohne Werbung. Deine Daten bleiben auf deinem Gerät. Link in der Bio`,
      yt: `${plain(f.titel)} – LernWerk #shorts`, ytd: `${f.s1[2]} ${f.s2[2]} Kostenlos, ohne Konto: https://${SITE}`,
      kommentar: f.frage, tags: `${TAGS} #app` },
  };
}

async function saison(s, n) {
  const img = s.shot ? await shot(s.shot) : null;
  const [titel2, farbe, items, say, num] = s.seiten[0];
  const s1 = { pill: s.pill, farbe, titel: titel2, items, num };
  const s2 = img && { pill: 'In der App', farbe: 'red', titel: 'LernWerk hilft dir dabei', sub: 'Kostenlos, ohne Konto.', shot: img };
  const von = img ? 4 : 3;
  return {
    art: 'Saison', thema: plain(s.titel),
    slides: [cover(s.pill, s.titel, s.sub, FIGS[n % 5]), SL(seite(s1, false), 2, von), ...(img ? [SL(seite(s2, false), 3, von)] : []),
      ende(plain(s.titel), 'LernWerk – kostenlos · ohne Konto · ohne Werbung', 'App öffnen', SITE)],
    szenen: [{ html: vcover(s.pill, s.titel, FIGS[n % 5]), text: s.hook },
      { html: hoch(seite(s1, true, false)), say, noCap: true, text: titel2 },
      ...(img ? [{ html: hoch(seite(s2, true, true)), text: 'LernWerk hilft dir dabei – kostenlos, ohne Konto.' }] : []),
      { html: vende(plain(s.titel), 'Folg uns für mehr!'), text: s.frage.replace(/ 👇| 😬| 🎯| 🍀| 🐣| 😏/g, ''), min: 3.2 }],
    cap: { hook: plain(s.titel), tt: `${s.hook} ${plain(s.sub)}`,
      ig: `${plain(s.titel)}\n\n${s.sub}\n${items.map(i => '• ' + i).join('\n')}\n\n${s.frage}\nLernWerk – kostenlos, ohne Konto: Link in der Bio`,
      yt: `${plain(s.titel)} #shorts`, ytd: `${s.hook} LernWerk – kostenlos, ohne Konto: https://${SITE}`,
      kommentar: s.frage, tags: `${s.tags} ${TAGS}` },
  };
}

function merch(m, n) {
  const prod = PRODUKT[m.produkt](m.farbe, mot(m.motiv));
  const s1 = { pill: 'Merch', farbe: 'red', titel: m.titel, box: `<div style="display:flex;justify-content:center">${prod}</div>` };
  const s2 = { pill: 'So geht’s', farbe: 'green', titel: 'Im LernWerk-Shop', items: ['👕 Shirts, Hoodies, Tassen und mehr', '🎨 Viele Farben – du wählst', '🖨️ Gedruckt erst, wenn du bestellst'] };
  return {
    art: 'Merch', thema: m.titel,
    slides: [cover('Merch', m.titel, 'Neu im LernWerk-Shop.', FIGS[3]), SL(seite(s1, false), 2, 4), SL(seite(s2, false), 3, 4), ende('LernWerk-Merch', 'Shirts, Hoodies, Tassen und mehr', 'Zum Shop', SHOP)],
    szenen: [{ html: vcover('Merch', m.titel, null, `<div style="transform:scale(1.25);transform-origin:top center">${prod}</div>`), text: m.hook },
      { html: hoch(seite(s2, true, true)), text: 'Im Shop gibt es Shirts, Hoodies, Tassen und mehr – gedruckt erst, wenn du bestellst.' },
      { html: vende('LernWerk-Merch', 'Link in der Bio', SHOP), text: 'Zum Shop: Link in der Bio!', min: 3.2 }],
    cap: { hook: m.titel, tt: `${m.hook} 🛍️ Link in der Bio!`,
      ig: `${m.titel} 🛍️\n\n${m.hook}\nShirts, Hoodies, Tassen und mehr – in vielen Farben. Gedruckt wird erst, wenn du bestellst.\n\nShop: Link in der Bio\n${m.frage}`,
      yt: `${m.titel} – LernWerk-Merch #shorts`, ytd: `${m.hook} Shop: https://${SHOP}`, kommentar: m.frage, tags: '#merch #lernwerk #schule #lernen' },
  };
}

// ---------- Plan: Termine ----------
const tage = []; for (let d = new Date(Date.UTC(2027, 0, 1)); d < new Date(Date.UTC(2027, 5, 1)); d.setUTCDate(d.getUTCDate() + 1)) {
  const w = d.getUTCDay(); if (w === 1 || w === 3 || w === 5) tage.push(d.toISOString().slice(0, 10)); }
const FEST = {}; // Datum → Eintrag
const ALT = [['2027-01-01', 3, 'Merch: Lernen statt Scrollen (Neujahr)', 'Merch'], ['2027-01-04', 4, 'Lerntipp: Karteikarten-Trick', 'Lerntipp'], ['2027-01-06', 7, 'Quiz: 5 Fragen, 5 Fächer', 'Quiz'],
  ['2027-01-08', 5, 'Englisch: if-clauses in 60 Sekunden', 'Lektion'], ['2027-01-13', 6, 'Lerntipp: Handy weg, 25 Minuten', 'Lerntipp'], ['2027-01-15', 8, 'Hinter den Kulissen', 'Projekt']];
for (const [d, nr, thema, art] of ALT) FEST[d] = { alt: nr, thema, art };
for (const s of SAISON) FEST[s.datum] = { typ: 'saison', d: s };
for (const m of MERCH) FEST[m.datum] = { typ: 'merch', d: m };
// restliche Termine: Lektion, Tipp, Quiz, App gemischt
const TIPP_ORDNUNG = ['abfragen', 'eselsbruecke', 'erklaeren', 'anfangen', 'mischen', 'fehlerheft', 'bilder', 'lernzettel', 'schlaf', 'lernplatz', 'planen', 'mythos'];
const LISTEN = {
  lektion: ['pythagoras', 'photosynthese', 'revolution', 'strom', 'tenses', 'zelle', 'brueche', 'atom', 'komma', 'tektonik', 'gleichungen', 'genetik', 'industrie', 'optik', 'binaer', 'prozent', 'saeuren', 'mittelalter', 'oekosysteme', 'funktionen'].map(id => ({ typ: 'lektion', d: KURSE.find(k => k.id === id) })),
  tipp: [...TIPP_AUSWAHL.map(id => { const t = TIPPS.find(x => x.id === id); return { id, t: t.t.de, w: t.w.de, h: t.h.map(x => x.de), app: t.app.de, tab: TIPP_TAB[id] }; }), ...TIPPS_EXTRA]
    .map(d => ({ typ: 'tipp', d })).sort((a, b) => TIPP_ORDNUNG.indexOf(a.d.id) - TIPP_ORDNUNG.indexOf(b.d.id)),
  quiz: [['Mathe-Quiz', 'red', ['prozent', 'pythagoras', 'brueche']], ['Bio-Quiz', 'green', ['photosynthese', 'zelle', 'genetik', 'oekosysteme']], ['Geschichte-Quiz', 'peach', ['revolution', 'industrie', 'mittelalter']],
    ['Chemie-Quiz', 'blue', ['atom', 'saeuren']], ['Englisch-Quiz', 'blue', ['tenses', 'ifclauses']], ['Physik-Quiz', 'yellow', ['strom', 'optik']], ['Deutsch-Quiz', 'red', ['komma']],
    ['Mathe-Quiz 2', 'red', ['funktionen', 'gleichungen', 'prozent', 'brueche']], ['Informatik & Erdkunde', 'yellow', ['binaer', 'tektonik']], ['Mix-Quiz', 'green', KURSE.map(k => k.id)]].map(d => ({ typ: 'quiz', d })),
  app: FEATURES.map(d => ({ typ: 'app', d })),
};
const ANTEIL = { lektion: 20, tipp: 12, quiz: 10, app: 8 }, gezogen = { lektion: 0, tipp: 0, quiz: 0, app: 0 };
let letzte = '';
const PLAN = [];
for (const d of tage) {
  if (FEST[d]) { PLAN.push({ datum: d, ...FEST[d] }); continue; }
  const frei = Object.keys(ANTEIL).filter(k => gezogen[k] < LISTEN[k].length);
  frei.sort((a, b) => (gezogen[a] / ANTEIL[a]) - (gezogen[b] / ANTEIL[b]));
  const typ = frei.find(k => k !== letzte) || frei[0]; letzte = typ;
  PLAN.push({ datum: d, ...LISTEN[typ][gezogen[typ]++] });
}
let nr = 9; for (const p of PLAN) if (!p.alt) p.nr = nr++;

// Fragen für Lektionen zuerst reservieren (feste Reihenfolge, damit die Quiz-Beiträge andere Fragen bekommen)
const BAU = {};
for (const p of PLAN.filter(p => p.typ === 'lektion')) BAU[p.nr] = lektion(p.d, p.nr);
for (const p of PLAN.filter(p => p.typ === 'quiz')) BAU[p.nr] = quiz(p.d[0], p.d[1], p.d[2], p.nr);
for (const p of PLAN.filter(p => p.typ === 'merch')) BAU[p.nr] = merch(p.d, p.nr);
for (const p of PLAN.filter(p => ['tipp', 'app', 'saison'].includes(p.typ))) BAU[p.nr] = await (p.typ === 'tipp' ? tipp : p.typ === 'app' ? feature : saison)(p.d, p.nr);
for (const p of PLAN) if (!p.alt) { p.thema = BAU[p.nr].thema; p.art = BAU[p.nr].art; }

if (ARGS.includes('--says')) { for (const p of PLAN.filter(p => !p.alt)) for (const z of BAU[p.nr].szenen) console.log(p.nr, '|', plain(z.say ?? z.text ?? '')); await browser.close(); process.exit(0); }
const WT = { 1: 'Mo', 3: 'Mi', 5: 'Fr' }, MON = ['Januar', 'Februar', 'März', 'April', 'Mai'];
const datumDE = d => { const x = new Date(d + 'T12:00:00Z'); return `${WT[x.getUTCDay()]} ${x.getUTCDate()}.${x.getUTCMonth() + 1}.`; };

// ---------- Ausgabe ----------
for (const p of PLAN.filter(p => !p.alt && (!NUR.length || NUR.includes(p.nr)))) {
  const b = BAU[p.nr], dir = path.join(OUT, 'post-' + p.nr); mkdirSync(dir, { recursive: true });
  for (const [i, s] of b.slides.entries()) await bild(browser, path.join(dir, `instagram-${i + 1}.png`), 1080, 1350, s);
  await bild(browser, path.join(dir, 'titelbild.png'), 1080, 1920, b.szenen[0].html);
  let len = 0;
  if (!OHNE_VIDEO) {
    const arg = sz => ({ szenen: sz, seed: p.nr, out: path.join(dir, 'video-9x16.mp4'), tmp: path.join(ROOT, 'material/build/plan-tmp') });
    len = await machVideo(browser, arg(b.szenen));
    if (len > 59.5 && b.szenenAlt) len = await machVideo(browser, arg(b.szenenAlt));
  }
  const c = b.cap;
  writeFileSync(path.join(dir, 'texte.txt'), `BEITRAG ${p.nr} – ${p.thema}
Geplant: ${datumDE(p.datum)}${p.datum.slice(0, 4)} · gegen 17 Uhr posten
Video mit Sprecher und eigener Musik (frei von Rechten): keinen weiteren Sound wählen.${c.loesung ? `\nLösungen: ${c.loesung}` : ''}

TIKTOK  →  video-9x16.mp4  (Titelbild: titelbild.png)
${c.tt}
${c.tags}

INSTAGRAM  →  Karussell: instagram-1.png bis instagram-${b.slides.length}.png  (das Video zusätzlich als Reel)
${c.ig}
${c.tags}

YOUTUBE SHORTS  →  video-9x16.mp4
Titel: ${c.yt}
Beschreibung: ${c.ytd}
${c.tags.split(' ').slice(0, 5).join(' ')}

ERSTER KOMMENTAR
${c.kommentar}
`);
  console.log(`post-${p.nr} ${p.datum} ${p.art}: ${p.thema}${len ? ` (Video ${len.toFixed(1)} s)` : ''}`);
}

// Kalender (CSV + PDF)
writeFileSync(path.join(KAL, 'kalender.csv'), '\ufeffDatum;Tag;Beitrag;Art;Thema;Ordner\n' + PLAN.map(p => {
  const x = new Date(p.datum + 'T12:00:00Z'); return [p.datum.split('-').reverse().join('.'), WT[x.getUTCDay()], p.alt || p.nr, p.art, p.thema, p.alt ? `material/social/post-${p.alt}` : `post-${p.nr}`].join(';'); }).join('\n') + '\n');
const FARBE = { Lektion: '#E5EEF8', Lerntipp: '#E2EFE5', Quiz: '#FFF6BF', App: '#FCE3E6', Saison: '#FDE9DC', Merch: '#EEE', Projekt: '#EEE' };
const kalHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:14mm}body{font:11px/1.35 Inter,sans-serif;color:${INK}}h1{font:700 26px Syne;margin:0 0 4px}h2{font:700 17px Syne;margin:18px 0 6px;break-after:avoid}
table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:5px 6px;text-align:left;vertical-align:top}th{font-size:10px;color:${MUTED}}
.art{border-radius:99px;padding:1px 8px;font-size:10px;white-space:nowrap}.box{display:inline-block;width:11px;height:11px;border:1.5px solid #999;border-radius:3px;margin-right:3px}
p{color:${MUTED};margin:2px 0}tr{break-inside:avoid}</style></head><body>
<h1>LernWerk – Posting-Plan Januar bis Mai 2027</h1><p>3 Beiträge pro Woche (Mo, Mi, Fr), am besten gegen 17 Uhr. Jeder Ordner enthält Karussell, Video, Titelbild und texte.txt mit allen Texten.</p>
<p>Abhaken: T = TikTok · I = Instagram (Karussell + Reel) · Y = YouTube Shorts · Ordner „post-N“ liegen im Monats-Archiv.</p>
${MON.map((m, mi) => `<h2>${m}</h2><table><tr><th>Datum</th><th>Nr.</th><th>Art</th><th>Thema</th><th>T&nbsp;&nbsp;I&nbsp;&nbsp;Y</th></tr>
${PLAN.filter(p => +p.datum.slice(5, 7) === mi + 1).map(p => `<tr><td style="white-space:nowrap">${datumDE(p.datum)}</td><td>${p.alt || p.nr}</td><td><span class="art" style="background:${FARBE[p.art]}">${p.art}</span></td><td>${p.thema.replace(/&/g, '&amp;')}</td><td style="white-space:nowrap"><span class="box"></span><span class="box"></span><span class="box"></span></td></tr>`).join('')}</table>`).join('')}
</body></html>`;
{ const pg = await browser.newPage(); await pg.route(/^(?!data:|about:)/, r => r.abort());
  const { CSS } = await import('./social-kit.mjs'); await pg.setContent(kalHtml.replace('<style>', `<style>${CSS}`)); await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: path.join(KAL, 'kalender.pdf'), format: 'A4', printBackground: true }); await pg.close(); }
writeFileSync(path.join(OUT, 'plan.json'), JSON.stringify(PLAN.map(p => ({ datum: p.datum, nr: p.nr, alt: p.alt, art: p.art, thema: p.thema }))));
console.log(`Plan: ${PLAN.length} Termine, neu: ${PLAN.filter(p => !p.alt).length}`);
await browser.close();
