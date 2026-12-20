// Erklärvideos für die Kurse (lernwerk-fwspf.de/kurse) – ein Video pro Lektion.
// Alles lokal: Folien mit Playwright, Stimme mit Piper, Schnitt mit ffmpeg.
// Inhalt kommt direkt aus ../kurse.js – Video, Text und Test sagen also dasselbe.
//
// Aufruf:  node video/make_kursvideos.mjs              alle Kurse
//          node video/make_kursvideos.mjs prozent      nur ein Kurs
//          NARR_ONLY=1 node video/make_kursvideos.mjs  nur Sprechtexte ausgeben (zum Prüfen)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KURSE } from '../kurse.js';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const BUILD = path.join(HERE, 'build', 'kurse');
const OUT = path.join(ROOT, 'kurse', 'videos');
const VOICE = { de: path.join(HERE, 'voice', 'de_DE-thorsten-high.onnx'), en: path.join(HERE, 'voice', 'en_GB-alba-medium.onnx') };
const W = 1280, H = 720;
const RATE = 22050; // beide Stimmen haben 22 050 Hz, 16 Bit, mono

// ---------- Sprechtext ----------
// Texte, die sich nicht gut automatisch vorlesen lassen, bekommen hier einen festen Sprechtext.
const SAY = {
  'Erst + und −, dann · und :': 'Erst plus und minus, dann mal und geteilt.',
  'Umformung notieren: | + 4': 'Die Umformung notieren, zum Beispiel plus 4.',
  '3x − 4 = 11 → 3x = 15 → x = 5': '3 x minus 4 gleich 11, dann 3 x gleich 15, dann x gleich 5.',
  'Text → Gleichung → Lösung → Antwortsatz': 'Erst der Text, dann die Gleichung, dann die Lösung, dann der Antwortsatz.',
  'Basenpaare: A–T und G–C': 'Basenpaare: A mit T und G mit C.',
  'Dominant (A) setzt sich durch': 'Dominant, groß A, setzt sich durch.',
  'Rezessiv (a) zeigt sich nur bei aa': 'Rezessiv, klein a, zeigt sich nur bei klein a klein a.',
  'Aa × Aa → 3 : 1': 'Groß A klein a mal groß A klein a ergibt 3 zu 1.',
  'pH 7 = neutral': 'p H 7 ist neutral.',
  'unter 7 sauer, über 7 basisch': 'Unter 7 sauer, über 7 basisch.',
  '1 pH-Stufe = Faktor 10': 'Eine p H Stufe ist der Faktor 10.',
  'Säure: H₃O⁺-Ionen in Wasser': 'Säure: Oxonium Ionen in Wasser.',
  'Lauge: OH⁻-Ionen': 'Lauge: Hydroxid Ionen.',
  'Universalindikator: rot – grün – blau': 'Universalindikator: rot, grün, blau.',
  'Säure + Lauge → Salz + Wasser': 'Säure und Lauge ergeben Salz und Wasser.',
  'H₃O⁺ + OH⁻ → 2 H₂O': 'Oxonium Ion und Hydroxid Ion ergeben zwei Wassermoleküle.',
  'Beginn: England, 2. Hälfte 18. Jh.': 'Beginn: England, in der zweiten Hälfte des 18. Jahrhunderts.',
  'Deutschland: ab ca. 1830/1840': 'Deutschland: ab etwa 1830 bis 1840.',
  'Mitose: 2 gleiche Körperzellen (46)': 'Mitose: zwei gleiche Körperzellen mit je 46 Chromosomen.',
  '1 % = 1/100 = 0,01': '1 Prozent ist ein Hundertstel, also null Komma null eins.',
  '½ = 50 %, ¼ = 25 %, ⅒ = 10 %': 'Ein Halb sind 50 Prozent, ein Viertel 25 Prozent, ein Zehntel 10 Prozent.',
  '10 % = Komma eine Stelle nach links': '10 Prozent: Komma eine Stelle nach links.',
  'Rabatt: · (1 − p : 100)': 'Rabatt: mal, in Klammern, 1 minus p geteilt durch 100.',
  'Erhöhung: · (1 + p : 100)': 'Erhöhung: mal, in Klammern, 1 plus p geteilt durch 100.',
  '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂': 'Aus 6 Kohlenstoffdioxid und 6 Wasser werden 1 Glucose und 6 Sauerstoff.',
  'Lichtenergie → chemische Energie (Zucker)': 'Lichtenergie wird zu chemischer Energie im Zucker.',
  'Zu heiß → weniger Photosynthese': 'Zu heiß bedeutet weniger Photosynthese.',
  '1011₂ = 11': 'Binär eins null eins eins ist 11.',
  '13 = 1101₂': '13 ist binär eins eins null eins.',
  '1 Byte: 256 Werte (0 bis 255)': '1 Byte: 256 Werte, von 0 bis 255.',
  '1. Schale: max. 2, 2. Schale: max. 8': 'Erste Schale: höchstens 2, zweite Schale: höchstens 8.',
  'Kern: Protonen (+) und Neutronen (keine Ladung)': 'Kern: positiv geladene Protonen und Neutronen ohne Ladung.',
  'Hülle: Elektronen (−)': 'Hülle: negativ geladene Elektronen.',
  'Neutrales Atom: Elektronen = Protonen': 'Neutrales Atom: gleich viele Elektronen wie Protonen.',
  'm > 0: steigt, m < 0: fällt': 'm größer null: Die Gerade steigt. m kleiner null: Sie fällt.'
};
// Wörter, die in einem Kurs englisch gesprochen werden sollen
const EN_TERMS = { tenses: ['Simple Past', 'Present Perfect'] };

const ORD = ['', 'ersten', 'zweiten', 'dritten', 'vierten', 'fünften', 'sechsten', 'siebten', 'achten'];
const ROM = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8 };
const MONATE = 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember';
const ZAHL = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
  'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function unter100(n) {
  if (n < 20) return ZAHL[n];
  return (n % 10 ? ZAHL[n % 10] + 'und' : '') + ZEHNER[Math.floor(n / 10)];
}
function ordinal(n) { // 1 → erste, 14 → vierzehnte, 26 → sechsundzwanzigste
  const s = { 1: 'erste', 3: 'dritte', 7: 'siebte', 8: 'achte' }[n];
  if (s) return s;
  return unter100(n) + (n < 20 ? 'te' : 'ste');
}
// Jahreszahlen 1100–1999 wie üblich sprechen: 1789 → siebzehnhundertneunundachtzig
function jahr(n) { return unter100(Math.floor(n / 100)) + 'hundert' + unter100(n % 100); }

function normalize(s, kursId) {
  s = s.replace(/„|“|"/g, '').replace(/\s…\s(?=[A-ZÄÖÜ])/g, ' und so weiter. ').replace(/\s…$/, ' und so weiter.').replace(/…/g, '');
  s = s.replace(/\bca\. /g, 'circa ').replace(/\bmax\. /g, 'höchstens ');
  s = s.replace(/z\. B\./g, 'zum Beispiel').replace(/v\. Chr\./g, 'vor Christus');
  s = s.replace(/unter Ludwig XVI\./g, 'unter Ludwig dem Sechzehnten.').replace(/Ludwig XVI\./g, 'Ludwig der Sechzehnte');
  s = s.replace(/(\d)–(\d)/g, '$1 bis $2');
  // Tausendertrennung mit Leerzeichen (10 000) zusammenziehen, sonst liest Piper die Ziffern einzeln
  s = s.replace(/(^|[^\d])(\d{1,3}) (\d{3})(?!\d)/g, '$1$2$3');
  s = s.replace(new RegExp(`(^|[.:]\\s)(\\d{1,2})\\. (${MONATE})`, 'g'), (m, a, d, mo) => `${a}Am ${ordinal(+d)}n ${mo}`);
  s = s.replace(/\b(I|II|III|IV|V|VI|VII|VIII)\. Hauptgruppe/g, (m, r) => ORD[ROM[r]] + ' Hauptgruppe');
  s = s.replace(new RegExp(`\\b(Der|der) (\\d{1,2})\\. (${MONATE})`, 'g'), (m, a, d, mo) => `${a} ${ordinal(+d)} ${mo}`);
  s = s.replace(new RegExp(`\\b(\\d{1,2})\\. (${MONATE})`, 'g'), (m, d, mo) => `${ordinal(+d)}n ${mo}`);
  s = s.replace(/\b(\d{1,2})\. Jahrhundert/g, (m, d) => `${ordinal(+d)}n Jahrhundert`);
  if (kursId !== 'binaer') s = s.replace(/\b(1[1-9]\d\d)\b/g, (m, y) => jahr(+y));
  s = s.replace(/(\d+)⁸/g, '$1 hoch 8');
  s = s.replace(/√\(([^)]*)\)/g, 'die Wurzel aus $1').replace(/√(\d+)/g, 'die Wurzel aus $1');
  s = s.replace(/([a-zA-Z])²/g, '$1 Quadrat');
  s = s.replace(/([A-Z][a-z]?)₂/g, '$1 2'); // CO₂ → CO 2
  s = s.replace(/CO 2/g, 'C O 2').replace(/H 2O/g, 'H 2 O').replace(/O 2\b/g, 'O 2');
  s = s.replace(/y₂/g, 'y 2').replace(/y₁/g, 'y 1').replace(/x₂/g, 'x 2').replace(/x₁/g, 'x 1');
  s = s.replace(/\((-?[\d,]+)\|(-?[\d,]+)\)/g, '$1 Strich $2');
  s = s.replace(/(\d)\s?°C/g, '$1 Grad Celsius').replace(/(\d)°/g, '$1 Grad');
  s = s.replace(/(\d)\s?%/g, '$1 Prozent').replace(/(\d)\s?€/g, '$1 Euro');
  s = s.replace(/(\d)\s?km\b/g, '$1 Kilometer').replace(/(\d)\s?cm\b/g, '$1 Zentimeter').replace(/(\d)\s?mm\b/g, '$1 Millimeter')
    .replace(/(\d)\s?m\b/g, '$1 Meter').replace(/(\d)\s?Ω/g, '$1 Ohm').replace(/(\d)\s?V\b/g, '$1 Volt').replace(/(\d)\s?A\b/g, '$1 Ampere');
  s = s.replace(/\(Ω\)/g, '').replace(/\(V\)/g, '').replace(/\(A\)/g, '');
  s = s.replace(/\s·\s/g, ' mal ').replace(/\s:\s/g, ' geteilt durch ').replace(/\b(?!Quadrat)([A-ZÄÖÜ][a-zäöüß]{4,})\s=\s/g, '$1: ').replace(/\s=\s/g, ' gleich ')
    .replace(/(^|\s)\+\s?/g, '$1plus ').replace(/(^|\s)−\s?/g, '$1minus ');
  s = s.replace(/\s→\s/g, ', also ').replace(/\s–\s/g, ', ');
  s = s.replace(/\s?\(([^)]*)\)/g, ', $1,').replace(/,\s*([.,:;!?])/g, '$1');
  return s.replace(/\s+/g, ' ').replace(/\s+([.,:;!?])/g, '$1').replace(/([?!])\./g, '$1').trim();
}

// Sprechtext in Teile zerlegen: [en:…] wird mit der englischen Stimme gesprochen
function parts(say, kursId) {
  for (const term of EN_TERMS[kursId] || []) {
    // nur außerhalb von schon markierten [en:…]-Stellen ersetzen
    say = say.split(/(\[en:[^\]]*\])/).map(p => p.startsWith('[en:') ? p : p.split(term).join(`[en:${term}]`)).join('');
  }
  const out = [];
  for (const p of say.split(/(\[en:[^\]]*\]|…)/)) {
    if (!p.trim()) continue;
    if (p === '…') { out.push({ pause: 4 }); continue; } // Zeit zum Mitrechnen
    if (p.startsWith('[en:')) out.push({ voice: 'en', text: p.slice(4, -1).trim() });
    else { const t = normalize(p, kursId); if (t.replace(/[\s.,:;!?]/g, '')) out.push({ voice: 'de', text: t }); }
  }
  return out;
}

// ---------- Drehbuch einer Lektion ----------
const T = {
  lesson: { de: 'Lektion', en: 'Lesson', fr: 'Leçon' },
  merke: { de: 'Merke', en: 'Remember', fr: 'À retenir' },
  merkeSay: { de: 'Das Wichtigste in Kürze:', en: 'The key points:', fr: 'L’essentiel :' },
  merkeGen: {
    de: 'Hier ist das Wichtigste noch einmal zusammengefasst. Halte das Video an, wenn du es abschreiben möchtest.',
    en: 'Here is a summary of the key points. Pause the video if you want to copy them down.',
    fr: 'Voici un résumé de l’essentiel. Mets la vidéo en pause si tu veux le recopier.'
  },
  outro: {
    de: 'Jetzt bist du dran: Teste dich im Mini-Test.',
    en: 'Now it’s your turn: test yourself in the mini quiz.',
    fr: 'À toi de jouer : teste-toi avec le mini-quiz.'
  }
};
const GENERIC_MERKE = new Set(['tenses', 'ifclauses']); // Merksätze mit englischen Beispielen nicht vorlesen
const LANGS = ['de', 'en', 'fr'];

// Ausführliche Drehbücher (mindestens 5 Minuten pro Lektion) liegen in video/kursvideos/<kurs>.mjs.
// P(i) = Absatz i des Lektionstextes, S(…) = zusätzliche Szene mit Überschrift, Folienzeilen und Sprechtext.
const DREHBUCH = {};
for (const k of KURSE) {
  const f = path.join(HERE, 'kursvideos', `${k.id}.mjs`);
  if (fs.existsSync(f)) DREHBUCH[k.id] = (await import('file://' + f)).default;
}
const MIN_SEC = 300; // jede Lektion mindestens 5 Minuten

function script(k, li) {
  const l = k.lessons[li];
  const n = li + 1;
  const buch = DREHBUCH[k.id] && DREHBUCH[k.id][n];
  const segs = [];
  segs.push({
    kind: 'title',
    say: `${k.title.de}. ${T.lesson.de} ${n}: ${l.title.de}${/[.?!]$/.test(l.title.de) ? '' : '.'}`,
    sub: Object.fromEntries(LANGS.map(g => [g, [`${k.title[g]} – ${T.lesson[g]} ${n}: ${l.title[g]}`]]))
  });
  const absatz = i => {
    const x = l.text[i];
    return { kind: 'text', i, say: x.say || SAY[x.de] || x.de, sub: Object.fromEntries(LANGS.map(g => [g, sentences(x[g])])) };
  };
  if (buch) {
    for (const sc of buch) {
      if (sc.p !== undefined) { segs.push(absatz(sc.p)); continue; }
      segs.push({
        kind: 'scene', h: sc.h, lines: sc.lines, say: sc.say || sc.de, // sc.say: abweichender Sprechtext (optional)
        sub: Object.fromEntries(LANGS.map(g => [g, sentences(g === 'de' ? sc.de.replace(/\[en:([^\]]*)\]/g, '$1') : sc[g])]))
      });
    }
  } else l.text.forEach((x, i) => segs.push(absatz(i)));
  const gen = GENERIC_MERKE.has(k.id);
  segs.push({
    kind: 'merke',
    say: gen ? T.merkeGen.de : `${T.merkeSay.de} ${l.points.map(p => (SAY[p.de] || p.de).replace(/[.]?$/, '.')).join(' ')}`,
    sub: Object.fromEntries(LANGS.map(g => [g, gen ? sentences(T.merkeGen[g]) : [T.merkeSay[g], ...l.points.map(p => p[g])]]))
  });
  segs.push({ kind: 'outro', say: T.outro.de, sub: Object.fromEntries(LANGS.map(g => [g, [T.outro[g]]])) });
  for (const s of segs) s.parts = parts(s.say, k.id);
  return segs;
}
// Sätze trennen (nicht bei Zahlen wie „14.“ oder Abkürzungen wie „z. B.“)
function sentences(s) {
  const out = [];
  let cur = '';
  const toks = s.split(/(?<=[.!?])\s+/);
  for (const t of toks) {
    cur = cur ? cur + ' ' + t : t;
    if (/(\b\d{1,2}\.|\bz\. B\.|\bv\. Chr\.|\bXVI\.|\b[IV]+\.)$/.test(cur) || cur.length < 25) continue;
    out.push(cur); cur = '';
  }
  if (cur) { if (out.length && cur.length < 25) out[out.length - 1] += ' ' + cur; else out.push(cur); }
  return out;
}

// ---------- WAV ----------
function wavData(file) { // PCM-Daten einer Piper-WAV-Datei (16 Bit, mono, 22 050 Hz)
  const b = fs.readFileSync(file);
  let p = 12;
  while (p < b.length) {
    const id = b.toString('ascii', p, p + 4), len = b.readUInt32LE(p + 4);
    if (id === 'fmt ') {
      if (b.readUInt16LE(p + 10) !== 1 || b.readUInt32LE(p + 12) !== RATE || b.readUInt16LE(p + 22) !== 16) throw new Error('WAV-Format unerwartet: ' + file);
    }
    if (id === 'data') return b.subarray(p + 8, p + 8 + len);
    p += 8 + len + (len & 1);
  }
  throw new Error('keine Daten: ' + file);
}
const silence = sec => Buffer.alloc(Math.round(sec * RATE) * 2);
function writeWav(file, pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, pcm]));
}
const clipFile = p => path.join(BUILD, 'voice', createHash('sha1').update(p.voice + '|' + p.text).digest('hex').slice(0, 16) + '.wav');

function synthAll(allParts) {
  fs.mkdirSync(path.join(BUILD, 'voice'), { recursive: true });
  for (const v of ['de', 'en']) {
    const job = [], seen = new Set();
    for (const p of allParts) {
      const f = clipFile(p);
      if (p.voice !== v || seen.has(f) || fs.existsSync(f)) continue;
      seen.add(f); job.push({ text: p.text, file: f });
    }
    if (!job.length) continue;
    const jf = path.join(BUILD, `job-${v}.json`);
    fs.writeFileSync(jf, JSON.stringify(job));
    console.log(`Stimme ${v}: ${job.length} Sätze`);
    execFileSync('python3', [path.join(HERE, 'tts.py'), VOICE[v], jf], { stdio: ['ignore', 'ignore', 'inherit'] });
  }
}

// ---------- Folien (Stil A: hell und bunt, mit Lernie) ----------
// Jede Folie hat eine eigene Farbe; Listen erscheinen Zeile für Zeile (step = wie viele Zeilen schon sichtbar sind).
// Bilder: Emojis aus „Noto Color Emoji“ (nur im Video als Bild, die Schrift wird nicht mitgeliefert).
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LERNIE = fs.readFileSync(path.join(HERE, 'lernie.svg'), 'utf8');
const FARBEN = [['#FFE066', '#FF9F43'], ['#7BED9F', '#2ED573'], ['#70A1FF', '#5352ED'], ['#FF6B81', '#FF4757'], ['#ECCC68', '#FFA502'], ['#A29BFE', '#6C5CE7']];
const BILDER = {
  prozent: ['💯', '🏷️', '🧮', '📊', '🛒'], photosynthese: ['🌿', '☀️', '💧', '🍃', '🌳'], pythagoras: ['📐', '📏', '🔺', '🧮', '🏠'],
  funktionen: ['📈', '📉', '✏️', '🧮', '🚲'], zelle: ['🔬', '🦠', '🧫', '🌱', '🐘'], atom: ['⚛️', '🔬', '⚡', '🧪', '🔋'],
  strom: ['⚡', '💡', '🔋', '🔌', '🧲'], revolution: ['🇫🇷', '📜', '⚖️', '🏰', '🗳️'], tektonik: ['🌍', '🌋', '⛰️', '🌊', '🧭'],
  tenses: ['🇬🇧', '🕰️', '💬', '📖', '✈️'], komma: ['✍️', '📝', '📖', '💬', '🔍'], binaer: ['💻', '🔢', '💾', '🖥️', '💡'],
  gleichungen: ['⚖️', '🧮', '✏️', '🔢', '🎯'], genetik: ['🧬', '👪', '🔬', '🌱', '🐱'], saeuren: ['🧪', '🍋', '🧼', '💧', '🌈'],
  industrie: ['🏭', '🚂', '⚙️', '⛏️', '🧵'], brueche: ['🍕', '🍫', '➗', '🧮', '⏰'], mittelalter: ['🏰', '⚔️', '🛡️', '📜', '🌾'],
  oekosysteme: ['🌳', '🦊', '🐇', '🍄', '🐝'], optik: ['💡', '🔍', '🌈', '👓', '🪞'], ifclauses: ['🇬🇧', '🤔', '💭', '☔', '🚆']
};
const bilder = (k, n, anz) => { const b = BILDER[k.id] || ['📘', '✏️', '💡']; return Array.from({ length: anz }, (_, i) => b[(n + i) % b.length]); };
const SPRUCH = { title: 'Los geht’s!', text: 'Schau genau hin …', scene: 'Pass auf!', merke: 'Das merkst du dir!', outro: 'Du schaffst das!' };
// Wie viele Schritte (Bilder) eine Folie hat
function slideSteps(k, li, seg) {
  if (seg.kind === 'scene') return seg.lines.length;
  if (seg.kind === 'merke') return k.lessons[li].points.length;
  return 1;
}
function slideHtml(k, li, seg, total, step = 99) {
  const l = k.lessons[li], n = seg.n;
  const [c1, c2] = FARBEN[n % FARBEN.length];
  const pct = (n / (total - 1) * 100).toFixed(1);
  const items = arr => arr.map((x, i) => {
    const m = /^([✓✗]) (.*)$/.exec(x);
    return `<li class="${i < step ? 'on' : 'off'}${m ? (m[1] === '✓' ? ' ok' : ' no') : ''}" style="--c:${FARBEN[(n + i + 1) % FARBEN.length][1]}">${m ? `<span>${m[1]}</span>` : ''}${esc(m ? m[2] : x)}</li>`;
  }).join('');
  const len = arr => arr.join('').length + arr.length * 14;
  const lsize = arr => { // nach Textlänge und nach Zeilenzahl (5 Zeilen brauchen mehr Platz)
    const x = len(arr), n = x <= 70 ? 46 : x <= 130 ? 40 : x <= 200 ? 34 : x <= 260 ? 30 : 27;
    return Math.min(n, arr.length >= 5 ? 36 : arr.length === 4 ? 42 : 99);
  };
  let body = '';
  if (seg.kind === 'title') {
    body = `<div class="title"><div class="tx"><p class="kick">${esc(k.fach.de)} · ${esc(T.lesson.de)} ${li + 1} von ${k.lessons.length}</p>
      <h1>${esc(l.title.de)}</h1><p class="kurs">${esc(k.title.de)}</p></div><div class="art">${bilder(k, li, 3).map(b => `<span>${b}</span>`).join('')}</div></div>`;
  } else if (seg.kind === 'text') {
    const txt = l.text[seg.i].de;
    body = `<div class="text"><div class="em">${bilder(k, n, 1)[0]}</div><p style="font-size:${txt.length <= 140 ? 38 : txt.length <= 220 ? 34 : 30}px">${esc(txt)}</p></div>`;
  } else if (seg.kind === 'scene') {
    body = `<div class="scene"><p class="kick">${esc(seg.h)}</p><div class="row"><ul style="font-size:${lsize(seg.lines)}px">${items(seg.lines)}</ul>
      <div class="em">${bilder(k, n, Math.min(step, 3)).join('')}</div></div></div>`;
  } else if (seg.kind === 'merke') {
    const p = l.points.map(x => x.de);
    body = `<div class="merke"><h2><span>!</span>${esc(T.merke.de)}</h2><ul style="font-size:${Math.min(36, lsize(p))}px">${items(p)}</ul></div>`;
  } else {
    body = `<div class="title"><div class="tx"><p class="kick">${esc(k.title.de)}</p><h1>Jetzt bist du dran!</h1><p class="kurs">Mini-Test zu Lektion ${li + 1}</p></div>
      <div class="art"><span>✏️</span><span>🏆</span></div></div>`;
  }
  const font = (f, w) => `@font-face { font-family: '${f}'; src: url('file://${ROOT}/fonts/${f === 'Syne' ? 'syne-700' : 'inter-' + w}.woff2') format('woff2'); font-weight: ${w === 'medium' ? 500 : 700}; }`;
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
${font('Syne', 'bold')} ${font('Inter', 'medium')} ${font('Inter', 'bold')}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: ${W}px; height: ${H}px; overflow: hidden; position: relative; color: #1E1B2E; font-family: Inter, 'Noto Color Emoji', 'DejaVu Sans', sans-serif;
  background: radial-gradient(circle at 8% 12%, ${c1}66, transparent 40%), radial-gradient(circle at 92% 88%, ${c2}55, transparent 45%), #FFFBF2; }
.top { position: absolute; left: 0; right: 0; top: 0; height: 76px; display: flex; align-items: center; gap: 14px; padding: 0 70px; }
.logo { width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; font: 700 22px Syne; background: #FF4757; color: #fff; }
.brand { font: 700 20px Syne; } .crumb { margin-left: auto; font-size: 19px; color: #6B6680; }
.stage { position: absolute; left: 70px; right: 70px; top: 104px; bottom: 112px; display: flex; align-items: center; }
.kick { font-weight: 700; font-size: 24px; text-transform: uppercase; letter-spacing: .08em; color: ${c2}; }
.title { display: flex; align-items: center; gap: 40px; width: 100%; } .title .tx { flex: 1; }
.title h1 { font: 700 66px/1.08 Syne, Inter; margin: 14px 0 16px; } .title .kurs { font-size: 30px; color: #6B6680; }
.art { width: 340px; height: 340px; flex: none; border-radius: 50%; background: #fff; box-shadow: 0 16px 0 ${c1}; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 4px 18px; font-size: 96px; line-height: 1.15; }
.text { display: flex; gap: 34px; align-items: center; width: 100%; padding: 44px 50px; border-radius: 28px; background: #fff; box-shadow: 0 14px 0 ${c1}; }
.text p { line-height: 1.45; font-weight: 500; }
.em { font-size: 90px; line-height: 1.1; display: flex; flex-direction: column; align-items: center; gap: 6px; width: 150px; flex: none; }
.scene { width: 100%; } .scene .row { display: flex; align-items: center; gap: 30px; margin-top: 18px; }
ul { list-style: none; flex: 1; }
li { font-weight: 700; padding: .38em .6em; border-radius: 18px; margin-bottom: .32em; line-height: 1.25; background: #fff; border-left: 12px solid var(--c); box-shadow: 0 6px 0 rgba(0,0,0,.06); }
li.off { visibility: hidden; } li span { display: inline-block; width: 1.2em; } li.ok span { color: #2E6A3E; } li.no { color: #6B6680; } li.no span { color: #D10018; }
.merke { width: 100%; background: #fff; padding: 32px 44px 22px; border-radius: 28px; box-shadow: 0 14px 0 ${c1}; }
.merke h2 { font: 700 44px Syne, Inter; display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
.merke h2 span { width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; font-size: 32px; background: #FF4757; color: #fff; }
.merke li { box-shadow: none; background: #FFFBF2; }
.foot { position: absolute; left: 70px; bottom: 40px; display: flex; align-items: center; gap: 14px; font-size: 18px; color: #6B6680; }
.bar { width: 320px; height: 10px; border-radius: 9px; overflow: hidden; background: #EEE6D6; }
.bar b { display: block; height: 100%; width: ${pct}%; background: linear-gradient(90deg, #FF4757, #FFA502, #2ED573, #5352ED); }
.lernie { position: absolute; right: 34px; bottom: 14px; display: flex; align-items: flex-end; gap: 8px; }
.lernie .pet-svg { width: 104px; height: 104px; } .bub { font-weight: 700; font-size: 20px; padding: 10px 16px; border-radius: 16px 16px 4px 16px; margin-bottom: 64px; background: #1E1B2E; color: #fff; }
</style></head><body>
<div class="top"><div class="logo">L</div><div class="brand">LernWerk · Kurse</div><div class="crumb">${esc(k.title.de)} · ${esc(T.lesson.de)} ${li + 1}</div></div>
<div class="stage">${body}</div>
<div class="foot"><b class="bar"><b></b></b><span>lernwerk-fwspf.de/kurse</span></div>
<div class="lernie"><div class="bub">${SPRUCH[seg.kind]}</div>${LERNIE}</div>
</body></html>`;
}

// ---------- Untertitel ----------
const ts = sec => { const ms = Math.round(sec * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`; };
function vtt(timeline, lang) {
  let out = 'WEBVTT\n\n', n = 1;
  for (const t of timeline) {
    const lines = t.seg.sub[lang];
    const total = lines.reduce((a, s) => a + s.length, 0);
    let at = t.speechStart;
    for (const s of lines) {
      const d = (t.speechEnd - t.speechStart) * s.length / total;
      out += `${n++}\n${ts(at)} --> ${ts(at + d)}\n${s}\n\n`;
      at += d;
    }
  }
  return out;
}

// ---------- Hauptprogramm ----------
const only = process.argv[2], onlyLesson = Number(process.argv[3]) || 0; // z. B. „zelle 1“ = nur Lektion 1
const kurse = KURSE.filter(k => !only || k.id === only);
const jobs = [];
for (const k of kurse) k.lessons.forEach((_, li) => { if (!onlyLesson || onlyLesson === li + 1) jobs.push({ k, li, segs: script(k, li) }); });

if (process.env.NARR_ONLY) {
  for (const j of jobs) {
    // Dauer wie beim Schnitt: vorhandene Sprachclips exakt, fehlende geschätzt (ca. 17,5 Zeichen pro Sekunde)
    let neu = 0;
    const clipSec = p => {
      if (p.pause) return p.pause;
      const f = clipFile(p);
      if (fs.existsSync(f)) return (fs.statSync(f).size - 44) / 2 / RATE;
      neu++; return p.text.length / 17.5;
    };
    const est = j.segs.reduce((a, s, si) => a + (si ? 0.5 : 0.8) + 0.8 +
      s.parts.reduce((b, p, i) => b + clipSec(p) + (i ? 0.25 : 0), 0), 0);
    console.log(`\n### ${j.k.id}-${j.li + 1}  (ca. ${Math.round(est)} s${neu ? `, ${neu} neue Teile geschätzt` : ''})`);
    if (process.env.NARR_ONLY !== 'len')
      for (const s of j.segs) console.log('  ' + s.parts.map(p => p.pause ? '[PAUSE]' : p.voice === 'en' ? `[EN: ${p.text}]` : p.text).join(' '));
  }
  process.exit(0);
}

synthAll(jobs.flatMap(j => j.segs.flatMap(s => s.parts.filter(p => !p.pause))));
fs.mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });

const LEAD = 0.5, TAIL = 0.8, GAP = 0.25;
for (const { k, li, segs } of jobs) {
  const name = `${k.id}-${li + 1}`;
  const dir = path.join(BUILD, name);
  fs.mkdirSync(dir, { recursive: true });
  const pcm = [], timeline = [], list = [];
  let lastImg = '';
  let t = 0;
  const total = segs.length;
  segs.forEach((s, i) => { s.n = i; });
  for (const [si, seg] of segs.entries()) {
    const clips = seg.parts.map(p => p.pause ? silence(p.pause) : wavData(clipFile(p)));
    const speech = clips.reduce((a, c, i) => a + c.length / 2 / RATE + (i ? GAP : 0), 0);
    const lead = si === 0 ? 0.8 : LEAD;
    const dur = lead + speech + TAIL;
    pcm.push(silence(lead));
    clips.forEach((c, i) => { if (i) pcm.push(silence(GAP)); pcm.push(c); });
    pcm.push(silence(TAIL));
    timeline.push({ seg, start: t, speechStart: t + lead, speechEnd: t + lead + speech });
    t += dur;
    // Listen erscheinen Zeile für Zeile: die Sprechzeit wird gleichmäßig auf die Zeilen verteilt
    const steps = slideSteps(k, li, seg);
    for (let step = 1; step <= steps; step++) {
      lastImg = path.join(dir, `s${si}-${step}.png`);
      const html = path.join(dir, `s${si}-${step}.html`);
      fs.writeFileSync(html, slideHtml(k, li, seg, total, step));
      await page.goto('file://' + html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const over = await page.evaluate(() => { const s = document.querySelector('.stage'); return s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1; });
      if (over) console.log(`  ACHTUNG: Folie ${si} von ${name} ist zu voll`);
      await page.screenshot({ path: lastImg });
      const d = steps === 1 ? dur : step === 1 ? lead + speech / steps : step === steps ? speech / steps + TAIL : speech / steps;
      list.push(`file '${lastImg}'\nduration ${d.toFixed(3)}`);
      if (si === 0) await page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: 'jpeg', quality: 80 });
    }
  }
  list.push(`file '${lastImg}'`); // letztes Bild nochmal (concat-Eigenheit)
  fs.writeFileSync(path.join(dir, 'list.txt'), list.join('\n') + '\n');
  writeWav(path.join(dir, 'audio.wav'), Buffer.concat(pcm));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error',
    '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'),
    '-i', path.join(dir, 'audio.wav'),
    '-vf', 'fps=12,scale=out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'stillimage', '-crf', '28', '-g', '240',
    '-force_key_frames', timeline.map(x => x.start.toFixed(3)).join(','),
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '48k', '-ac', '1',
    '-movflags', '+faststart', '-shortest', path.join(OUT, `${name}.mp4`)]);
  for (const g of LANGS) fs.writeFileSync(path.join(OUT, `${name}.${g}.vtt`), vtt(timeline, g));
  if (t < MIN_SEC && DREHBUCH[k.id]) console.log(`  ACHTUNG: ${name} ist kürzer als ${MIN_SEC} s`);
  const mb = (fs.statSync(path.join(OUT, `${name}.mp4`)).size / 1e6).toFixed(2);
  console.log(`${name}: ${t.toFixed(1)} s, ${mb} MB`);
}
await browser.close();
