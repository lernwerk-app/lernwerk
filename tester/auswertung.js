// Auswertung der Feedback-Mails aus der Testphase.
// Liest den Text, den LernWerk in die Mail schreibt (siehe feedbackMail in logic.js).
// Läuft im Browser (auswertung.html) und in Node (Tests).

const AW_MAX = 600;   // wie FB_MAX in logic.js
const AW_NAME = 40;
const AGAIN = { 'Ja': 'yes', 'Vielleicht': 'maybe', 'Nein': 'no' };
const BLOCKS = [
  ['like', 'Das hat gefallen'],
  ['better', 'Das sollte besser werden'],
  ['bugs', 'Gefundene Fehler']
];

// Text aufräumen: Windows-Zeilenenden, Zitat-Zeichen ("> ") aus Antworten und Weiterleitungen
function awNormalize(text) {
  return String(text || '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(line => line.replace(/^(\s*>\s?)+/, ''))
    .join('\n');
}

// Abschnitte der Reihe nach lesen: jeder Titel wird erst NACH dem vorigen gesucht,
// damit ein Titel im Text des Testers (z. B. bei „Fehler“) nichts durcheinanderbringt.
function awBlocks(chunk) {
  const pos = [];
  let from = 0;
  for (const [key, title] of BLOCKS) {
    const i = chunk.indexOf(title + ':\n', from);
    pos.push({ key, start: i < 0 ? -1 : i + title.length + 2, head: i });
    if (i >= 0) from = i + title.length + 2;
  }
  const out = {};
  pos.forEach((p, k) => {
    if (p.start < 0) { out[p.key] = ''; return; }
    const next = pos.slice(k + 1).find(x => x.head >= 0);
    const v = chunk.slice(p.start, next ? next.head : undefined).trim();
    out[p.key] = v === '–' || v === '-' ? '' : v.slice(0, AW_MAX);
  });
  return out;
}

// Ganzen eingefügten Text lesen: Es dürfen mehrere Mails hintereinander stehen.
// Gibt { items, skipped } zurück; skipped = Teile ohne gültige Bewertung.
function parseFeedback(text) {
  const clean = awNormalize(text);
  const parts = clean.split(/^(?=Tester:)/m).filter(p => /^Tester:/.test(p));
  const items = [];
  let skipped = 0;
  for (const p of parts) {
    const head = /^Tester:[ \t]*([A-Za-z0-9_-]{1,12})(?:[ \t]*\((.*)\))?[ \t]*$/m.exec(p);
    const stars = /^Bewertung:[ \t]*([1-5]) von 5/m.exec(p);
    if (!head || !stars) { skipped++; continue; }
    const again = /^Weiter benutzen:[ \t]*(\S+)/m.exec(p);
    const time = /^Testzeit:[ \t]*(\d{1,5}) Minuten(?:[ \t]*·[ \t]*App-Version[ \t]*([A-Za-z0-9.]{1,10}))?/m.exec(p);
    const item = {
      code: head[1],
      name: (head[2] || '').trim().slice(0, AW_NAME),
      stars: Number(stars[1]),
      again: (again && AGAIN[again[1]]) || '',
      minutes: time ? Number(time[1]) : null,
      version: time && time[2] ? time[2] : ''
    };
    Object.assign(item, awBlocks(p));
    items.push(item);
  }
  return { items, skipped };
}

// Neue Rückmeldungen übernehmen. Schickt jemand noch einmal, gilt die neuere (gleiche Nummer).
function mergeFeedback(list, items) {
  const out = list.slice();
  for (const it of items) {
    const i = out.findIndex(x => x.code === it.code);
    if (i >= 0) out[i] = Object.assign({}, it, { done: out[i].done || {} });
    else out.push(Object.assign({ done: { bugs: false, better: false } }, it));
  }
  return out.sort((a, b) => a.code.localeCompare(b.code, 'de', { numeric: true }));
}

// Gespeicherte Daten prüfen (localStorage gilt als nicht vertrauenswürdig)
function cleanList(x) {
  if (!Array.isArray(x)) return [];
  const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
  return x.filter(it => it && /^[A-Za-z0-9_-]{1,12}$/.test(it.code) && it.stars >= 1 && it.stars <= 5)
    .slice(0, 200)
    .map(it => ({
      code: it.code, name: str(it.name, AW_NAME), stars: Math.round(it.stars),
      again: ['yes', 'maybe', 'no'].includes(it.again) ? it.again : '',
      minutes: Number.isFinite(it.minutes) && it.minutes >= 0 ? Math.round(it.minutes) : null,
      version: str(it.version, 10),
      like: str(it.like, AW_MAX), better: str(it.better, AW_MAX), bugs: str(it.bugs, AW_MAX),
      done: { bugs: !!(it.done && it.done.bugs), better: !!(it.done && it.done.better) }
    }));
}

// Kennzahlen für die Übersicht
function feedbackStats(list) {
  const n = list.length;
  const stars = [0, 0, 0, 0, 0];
  const again = { yes: 0, maybe: 0, no: 0, none: 0 };
  let sum = 0, minSum = 0, minN = 0;
  for (const it of list) {
    stars[it.stars - 1]++;
    sum += it.stars;
    again[it.again || 'none']++;
    if (it.minutes != null) { minSum += it.minutes; minN++; }
  }
  return {
    n,
    avg: n ? Math.round(sum / n * 10) / 10 : 0,
    stars,
    again,
    yesPct: n ? Math.round(again.yes / n * 100) : 0,
    avgMin: minN ? Math.round(minSum / minN) : null,
    bugs: list.filter(it => it.bugs).length
  };
}

// Zahl mit deutschem Komma
function deNum(x) { return String(x).replace('.', ','); }

// Text-Zusammenfassung zum Einfügen in die Halbjahresarbeit
function summaryText(list) {
  const s = feedbackStats(list);
  if (!s.n) return 'Noch keine Rückmeldungen.';
  const pct = k => Math.round(s.again[k] / s.n * 100) + ' %';
  const lines = [
    'Auswertung der Testphase – LernWerk',
    '',
    `Rückmeldungen: ${s.n}`,
    `Durchschnittliche Bewertung: ${deNum(s.avg)} von 5 Sternen`,
    'Verteilung: ' + [5, 4, 3, 2, 1].map(k => `${k}★ ${s.stars[k - 1]}×`).join(', '),
    `Würden LernWerk weiter benutzen: Ja ${s.again.yes} (${pct('yes')}), Vielleicht ${s.again.maybe} (${pct('maybe')}), Nein ${s.again.no} (${pct('no')})`
  ];
  if (s.avgMin != null) lines.push(`Durchschnittliche Testzeit: ${s.avgMin} Minuten`);
  lines.push(`Rückmeldungen mit gefundenen Fehlern: ${s.bugs}`);
  for (const [key, title] of BLOCKS) {
    const rows = list.filter(it => it[key]);
    if (!rows.length) continue;
    lines.push('', title + ':');
    for (const it of rows) lines.push(`– (Tester ${it.code}) ${it[key].replace(/\s*\n\s*/g, ' ')}`);
  }
  return lines.join('\n');
}

if (typeof module !== 'undefined') {
  module.exports = { parseFeedback, mergeFeedback, cleanList, feedbackStats, summaryText, awNormalize };
}
