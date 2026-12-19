/* =====================================================================
   LernWerk – logic.js
   Hier steht nur die "reine" Logik: Funktionen, die Daten bekommen und
   Daten zurückgeben. Kein HTML, kein localStorage.
   Vorteil: Man kann sie mit automatischen Tests prüfen (siehe tests/).
   Im Browser werden die Funktionen einfach global verfügbar,
   in Node (für die Tests) über module.exports am Ende der Datei.
   ===================================================================== */

/* ---------- Datum ----------
   Wir speichern Daten als Text "JJJJ-MM-TT" (z. B. "2026-12-06").
   So kann man sie direkt vergleichen: "2026-12-01" < "2026-12-06". */

function pad(n) {
  return String(n).padStart(2, '0');
}

// Ein Date-Objekt in "JJJJ-MM-TT" umwandeln (lokale Zeit, nicht UTC!)
function isoDate(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

// "JJJJ-MM-TT" wieder in ein Date-Objekt umwandeln (Mitternacht, lokale Zeit)
function parseIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function today() {
  return isoDate(new Date());
}

// n Tage zu einem Datum addieren (n darf auch negativ sein)
function addDays(iso, n) {
  const d = parseIso(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

// Wie viele Tage liegen zwischen a und b? (b später → positive Zahl)
// Math.round gleicht die Zeitumstellung (23 oder 25 Stunden) aus.
function daysBetween(a, b) {
  return Math.round((parseIso(b) - parseIso(a)) / 86400000);
}

// Eindeutige ID: Zeitstempel + Zufall, beides als kurzer Text
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ---------- Spaced Repetition (Lernkartei) ----------
   Jede Karte liegt in einem Fach (box) von 0 bis 5.
   Je höher das Fach, desto länger dauert es bis zur nächsten Wiederholung. */

const INTERVALS = [0, 1, 3, 7, 14, 30]; // Tage bis zur nächsten Wiederholung

// Gibt eine NEUE Karte zurück (die alte wird nicht verändert).
// rating: 'again' (Nochmal), 'good' (Gut) oder 'easy' (Leicht)
function rateCard(card, rating, todayIso) {
  let box;
  if (rating === 'again') box = 0;
  else if (rating === 'good') box = Math.min(5, card.box + 1);
  else box = Math.min(5, card.box + 2); // 'easy'
  return { ...card, box: box, due: addDays(todayIso, INTERVALS[box]) };
}

// Alle Karten, die heute (oder früher) fällig sind
// Karten ohne Antwort (z. B. frisch aus einer Cornell-Notiz) sind noch "unfertig"
// und werden erst gelernt, wenn die Antwort ergänzt ist.
function dueCards(cards, todayIso) {
  return cards.filter(c => c.due <= todayIso && c.a.trim() !== '');
}

/* ---------- Quiz ---------- */

// Fisher-Yates-Mischen. rnd ist austauschbar, damit Tests immer
// dasselbe Ergebnis bekommen können.
function shuffle(list, rnd = Math.random) {
  const a = list.slice(); // Kopie, Original bleibt unverändert
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Baut bis zu 10 Multiple-Choice-Fragen aus den eigenen Karten.
// Falsche Antworten (Distraktoren) kommen von anderen Karten.
// Gibt null zurück, wenn es weniger als 4 verschiedene Antworten gibt.
function makeQuiz(allCards, rnd = Math.random) {
  const cards = allCards.filter(c => c.a.trim() !== ''); // nur Karten mit Antwort
  const answers = [...new Set(cards.map(c => c.a.trim()))]; // Set = ohne Doppelte
  if (answers.length < 4) return null;
  return shuffle(cards, rnd).slice(0, 10).map(card => {
    const right = card.a.trim();
    const wrong = shuffle(answers.filter(a => a !== right), rnd).slice(0, 3);
    return { id: card.id, q: cardFront(card), a: right, options: shuffle([right, ...wrong], rnd) };
  });
}

/* ---------- CSV ----------
   Format: Frage;Antwort;Stapel
   Erlaubt sind ; oder , als Trennzeichen und Felder in "Anführungszeichen"
   (darin steht "" für ein echtes Anführungszeichen). */

function parseCSV(text) {
  const firstLine = text.split('\n')[0];
  const sep = firstLine.includes(';') ? ';' : ',';
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  // Zeichen für Zeichen durchgehen (ein kleiner "Zustandsautomat")
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; } // "" → "
      else if (ch === '"') inQuotes = false;                         // Ende Zitat
      else field += ch;                                              // auch \n erlaubt
    } else if (ch === '"') inQuotes = true;
    else if (ch === sep) { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (ch !== '\r') field += ch; // \r von Windows-Zeilenenden ignorieren
  }
  row.push(field);
  rows.push(row);
  // leere Zeilen entfernen
  return rows.filter(r => r.some(f => f.trim() !== ''));
}

// Macht aus CSV-Text eine Liste {q, a, deck}. Kopfzeile wird übersprungen.
function cardsFromCSV(text, defaultDeck) {
  const rows = parseCSV(text);
  const head = (rows[0] && rows[0][0] || '').trim().toLowerCase();
  if (['frage', 'question'].includes(head)) rows.shift();
  return rows
    .map(r => ({ q: (r[0] || '').trim(), a: (r[1] || '').trim() || clozeAnswer((r[0] || '').trim()), deck: (r[2] || '').trim() || defaultDeck }))
    .filter(c => c.q && c.a);
}

function csvField(s) {
  // Anführungszeichen nur, wenn nötig; " wird zu ""
  return /[;"\n,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function cardsToCSV(cards) {
  const lines = ['Frage;Antwort;Stapel'];
  cards.forEach(c => lines.push([c.q, c.a, c.deck].map(csvField).join(';')));
  return lines.join('\n');
}

/* ---------- Fortschritt ----------
   log sieht so aus: { "2026-12-06": { c: 12, m: 25 } }
   c = wiederholte Karten, m = Lernminuten */

function isActive(log, iso) {
  const day = log[iso];
  return !!day && (day.c > 0 || day.m > 0);
}

// Wie viele Tage in Folge wurde gelernt?
// Wenn heute noch nichts passiert ist, zählt die Serie ab gestern weiter.
function streak(log, todayIso) {
  let day = isActive(log, todayIso) ? todayIso : addDays(todayIso, -1);
  let count = 0;
  while (isActive(log, day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

// Summe über alle Tage, z. B. total(log, 'c') = alle Wiederholungen
function total(log, key) {
  return Object.values(log).reduce((sum, d) => sum + (d[key] || 0), 0);
}

// Die 5 Erfolge: Name + erreicht ja/nein
// Erfolge: ok = geschafft, have/need = Fortschritt (für die Anzeige „3 / 7“).
// kurse: Kurs-Fortschritt (aus der App und von der Kurs-Seite zusammengeführt)
function achievements(state, todayIso, kurse = state.kurse || {}) {
  const s = streak(state.log, todayIso);
  const reviews = total(state.log, 'c');
  const safe = state.cards.filter(c => c.box >= 3).length;
  const passed = Object.values(kurse).filter(k => k && k.cert).length;
  const sketches = (state.notes || []).filter(n => n.sk && n.sk.length).length;
  const duelsWon = (state.duels || []).filter(d => duelWinner(d) === 'me').length;
  const list = [
    ['a1', state.cards.length, 1], ['a2', reviews, 50], ['a6', reviews, 500],
    ['a3', s, 3], ['a4', s, 7], ['a7', s, 14], ['a8', s, 30],
    ['a5', total(state.log, 'm'), 25], ['a9', safe, 25], ['a10', safe, 100],
    ['a11', passed, 1], ['a12', passed, 3], ['a13', sketches, 1], ['a14', duelsWon, 1]
  ];
  return list.map(([key, have, need]) => ({ key, ok: have >= need, have: Math.min(have, need), need }));
}

/* ---------- Countdown ----------
   Eigene Termine (Ferien, Geburtstag, …): { id, t, d: "JJJJ-MM-TT", y: jährlich wiederholen? } */
const EVENT_MAX = 50;
function cleanEvents(x) {
  return (Array.isArray(x) ? x : []).filter(e => e && typeof e === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && String(e.t || '').trim())
    .slice(0, EVENT_MAX).map(e => ({ id: typeof e.id === 'string' ? e.id.slice(0, 20) : uid(), t: String(e.t).trim().slice(0, 60), d: e.d, y: !!e.y }));
}
// Nächster Termin eines Ereignisses ab heute (jährlich: dieses oder nächstes Jahr; 29.2. → 28.2. in Nicht-Schaltjahren)
function nextOccurrence(ev, todayIso) {
  if (!ev.y) return ev.d;
  const [, mm, dd] = ev.d.split('-');
  const at = year => {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return year + '-' + mm + '-' + (mm === '02' && dd === '29' && !leap ? '28' : dd);
  };
  const y = Number(todayIso.slice(0, 4));
  const d = at(y);
  return d >= todayIso ? d : at(y + 1);
}
// Prüfungen + eigene Termine, die noch kommen, sortiert: { id, t, d, n (Tage), kind: 'exam' | 'event', y }
function countdown(state, todayIso, max = 4) {
  const items = [
    ...state.exams.filter(e => e.d >= todayIso).map(e => ({ id: e.id, t: e.t, d: e.d, kind: 'exam', y: false })),
    ...(state.events || []).map(e => ({ id: e.id, t: e.t, d: nextOccurrence(e, todayIso), kind: 'event', y: e.y })).filter(e => e.d >= todayIso)
  ];
  return items.sort((a, b) => a.d.localeCompare(b.d) || a.t.localeCompare(b.t)).slice(0, max)
    .map(e => ({ ...e, n: daysBetween(todayIso, e.d) }));
}

/* ---------- Duell ----------
   Beide spielen dieselben Fragen. Alles steckt im Link – es gibt keinen Server.
   Herausforderung: { v:1, id, by: Name, s: Punkte, ms: Zeit, deck, q: [[Frage, Antwort, Option, Option, Option, Option]] }
   Antwort-Code:    { v:1, id, by, s, ms }   */
const DUEL_N = 10;
const DUEL_TEXT = 140; // so lang darf eine Frage/Antwort im Duell sein (sonst wird der QR-Code zu groß)
const DUEL_MAX = 20;   // so viele Duelle merkt sich die App
const cut = (x, n) => String(x == null ? '' : x).slice(0, n);
function makeDuel(cards, rnd = Math.random) {
  const usable = cards.filter(c => c.a.trim() && cardFront(c).length <= DUEL_TEXT && c.a.trim().length <= DUEL_TEXT);
  const qs = makeQuiz(usable, rnd);
  if (!qs) return null;
  return qs.slice(0, DUEL_N).map(q => ({ q: q.q, a: q.a, options: q.options }));
}
function duelId(rnd = Math.random) {
  return Array.from({ length: 8 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(rnd() * 32)]).join('');
}
const cleanName = n => cut(n, 24).trim();
const cleanScore = (s, n) => clamp(Math.floor(Number(s) || 0), 0, n);
const cleanMs = ms => clamp(Math.floor(Number(ms) || 0), 0, 3600000);
// Herausforderung aus einem Link prüfen (nicht vertrauenswürdig!) → Objekt oder null
function cleanDuel(x) {
  if (!x || typeof x !== 'object' || x.v !== 1 || !/^[a-z0-9]{8}$/.test(x.id) || !Array.isArray(x.q)) return null;
  const q = x.q.slice(0, DUEL_N).filter(r => Array.isArray(r) && r.length === 6).map(r => {
    const [qq, a, ...options] = r.map(v => cut(v, DUEL_TEXT));
    return { q: qq, a, options };
  }).filter(r => r.q && r.a && r.options.includes(r.a));
  if (q.length < 4) return null;
  return { id: x.id, by: cleanName(x.by), s: cleanScore(x.s, q.length), ms: cleanMs(x.ms), deck: cut(x.deck, 60), q };
}
function duelPack(duel, by, score, ms) {
  return { v: 1, id: duel.id, by: cleanName(by), s: score, ms, deck: duel.deck, q: duel.q.map(r => [r.q, r.a, ...r.options]) };
}
function cleanDuelReply(x, n = DUEL_N) {
  if (!x || typeof x !== 'object' || x.v !== 1 || !/^[a-z0-9]{8}$/.test(x.id)) return null;
  return { id: x.id, by: cleanName(x.by), s: cleanScore(x.s, n), ms: cleanMs(x.ms) };
}
// Gespeicherte Duelle: { id, deck, n, d, me: {s, ms} | null, them: {by, s, ms} | null }
function cleanDuels(x) {
  const part = (p, n) => p && typeof p === 'object' ? { by: cleanName(p.by), s: cleanScore(p.s, n), ms: cleanMs(p.ms) } : null;
  return (Array.isArray(x) ? x : []).filter(d => d && typeof d === 'object' && /^[a-z0-9]{8}$/.test(d.id)).slice(-DUEL_MAX).map(d => {
    const n = clamp(Math.floor(Number(d.n) || DUEL_N), 1, DUEL_N);
    return { id: d.id, deck: cut(d.deck, 60), n, d: /^\d{4}-\d{2}-\d{2}$/.test(d.d) ? d.d : '', me: part(d.me, n), them: part(d.them, n) };
  });
}
// Wer hat gewonnen? Mehr Punkte; bei Gleichstand die kürzere Zeit. null = noch offen
function duelWinner(d) {
  if (!d || !d.me || !d.them) return null;
  if (d.me.s !== d.them.s) return d.me.s > d.them.s ? 'me' : 'them';
  if (d.me.ms !== d.them.ms) return d.me.ms < d.them.ms ? 'me' : 'them';
  return 'draw';
}
// Duell merken oder ergänzen (neueste zuletzt, höchstens DUEL_MAX)
function upsertDuel(list, entry) {
  const old = list.find(d => d.id === entry.id);
  const merged = old ? { ...old, ...Object.fromEntries(Object.entries(entry).filter(([, v]) => v != null)) } : entry;
  return [...list.filter(d => d.id !== entry.id), merged].slice(-DUEL_MAX);
}

/* ---------- Lernies Welt: Zimmer, Hüte, Farben ----------
   Münzen werden nicht gespeichert, sondern berechnet: halbe XP + 10 pro Abzeichen − Ausgaben.
   So kann man sie nicht „verlieren“ und alte Daten haben sofort ein Guthaben.
   Art: hat (Hut), eyes (Brille), color (Farbe des Maskottchens, Index in PET_COLORS),
   wall (Wand), floor (Boden), item (Möbel – mehrere gleichzeitig aufstellbar). */
const WORLD_ITEMS = {
  flower: { kind: 'hat', price: 15 }, cap: { kind: 'hat', price: 20 }, beanie: { kind: 'hat', price: 25 },
  party: { kind: 'hat', price: 30 }, phones: { kind: 'hat', price: 50 }, tophat: { kind: 'hat', price: 60 }, grad: { kind: 'hat', price: 80 },
  glasses: { kind: 'eyes', price: 25 }, shades: { kind: 'eyes', price: 40 },
  c4: { kind: 'color', price: 40, n: 4 }, c5: { kind: 'color', price: 40, n: 5 }, c6: { kind: 'color', price: 40, n: 6 }, c7: { kind: 'color', price: 60, n: 7 },
  mint: { kind: 'wall', price: 20 }, sky: { kind: 'wall', price: 20 }, stripes: { kind: 'wall', price: 30 }, stars: { kind: 'wall', price: 45 },
  tiles: { kind: 'floor', price: 20 }, grass: { kind: 'floor', price: 35 },
  plant: { kind: 'item', price: 15 }, poster: { kind: 'item', price: 15 }, lamp: { kind: 'item', price: 20 }, rug: { kind: 'item', price: 25 },
  window: { kind: 'item', price: 30 }, beanbag: { kind: 'item', price: 30 }, globe: { kind: 'item', price: 30 }, shelf: { kind: 'item', price: 35 },
  guitar: { kind: 'item', price: 40 }, desk: { kind: 'item', price: 45 }, fish: { kind: 'item', price: 70 }
};
function cleanWorld(x) {
  const w = x && typeof x === 'object' ? x : {};
  const own = [...new Set(Array.isArray(w.own) ? w.own.filter(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(WORLD_ITEMS, id)) : [])];
  const pick = (id, kind) => (own.includes(id) && WORLD_ITEMS[id].kind === kind ? id : '');
  return {
    spent: Math.max(0, Math.floor(Number(w.spent) || 0)),
    own,
    hat: pick(w.hat, 'hat'), eyes: pick(w.eyes, 'eyes'), wall: pick(w.wall, 'wall'), floor: pick(w.floor, 'floor'),
    place: Array.isArray(w.place) ? [...new Set(w.place.filter(id => own.includes(id) && WORLD_ITEMS[id].kind === 'item'))] : []
  };
}
// Guthaben (nie unter 0 anzeigen)
function worldCoins(state, todayIso) {
  const got = achievements(state, todayIso).filter(a => a.ok).length;
  return Math.max(0, Math.floor((state.pet ? state.pet.xp : 0) / 2) + 10 * got - state.world.spent);
}
// Kaufen: gibt die neue Welt zurück – oder null, wenn schon gekauft / zu teuer / unbekannt.
// Gekauftes wird gleich benutzt (angezogen, gestrichen, aufgestellt).
function worldBuy(world, id, coins) {
  const it = WORLD_ITEMS[id];
  if (!it || world.own.includes(id) || coins < it.price) return null;
  return worldUse({ ...world, own: [...world.own, id], spent: world.spent + it.price }, id, true);
}
// Benutzen / ablegen. on = true: immer anziehen / aufstellen
function worldUse(world, id, on = false) {
  const it = WORLD_ITEMS[id];
  if (!it || !world.own.includes(id)) return world;
  if (it.kind === 'item') {
    const has = world.place.includes(id);
    return { ...world, place: has && !on ? world.place.filter(x => x !== id) : has ? world.place : [...world.place, id] };
  }
  if (it.kind === 'color') return world; // Farbe setzt die App in S.pet.kind
  return { ...world, [it.kind]: world[it.kind] === id && !on ? '' : id };
}

/* ---------- Ergebnisse für die Lehrkraft ----------
   Nach dem Quiz zeigt die Schülerin / der Schüler einen QR-Code mit Name, Stapel, Punkten und den
   falsch beantworteten Fragen. Die Lehrkraft scannt ihn und sammelt die Ergebnisse auf ihrem Gerät.
   Kein Server: alles steckt im Link nach „#“. Daten aus Links sind nicht vertrauenswürdig → prüfen. */
const RES_MAX = 300, RES_WRONG = 10, RES_TEXT = 80;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
function resultPack(id, by, deck, score, n, d, wrong) {
  return { v: 1, id, by: cleanName(by), deck: cut(deck, 60), s: score, n, d,
    w: [...new Set(wrong.map(q => cut(q, RES_TEXT).trim()).filter(Boolean))].slice(0, RES_WRONG) };
}
function cleanResult(x) {
  if (!x || typeof x !== 'object' || x.v !== 1 || !/^[a-z0-9]{8}$/.test(x.id)) return null;
  const by = cleanName(x.by);
  if (!by) return null; // ohne Namen ist ein Ergebnis für die Lehrkraft wertlos
  const n = clamp(Math.floor(Number(x.n) || 0), 1, 50);
  const w = Array.isArray(x.w) ? x.w.filter(q => typeof q === 'string').map(q => cut(q, RES_TEXT).trim()).filter(Boolean).slice(0, RES_WRONG) : [];
  return { v: 1, id: x.id, by, deck: cut(x.deck, 60).trim(), s: cleanScore(x.s, n), n, d: ISO_DAY.test(x.d) ? x.d : '', w };
}
function cleanResults(x) {
  const seen = new Set();
  return (Array.isArray(x) ? x : []).map(cleanResult).filter(r => r && !seen.has(r.id) && seen.add(r.id)).slice(-RES_MAX);
}
// Neues Ergebnis anhängen (dasselbe zweimal gescannt → nur einmal)
function addResult(list, r) {
  return list.some(x => x.id === r.id) ? list : [...list, r].slice(-RES_MAX);
}
// Überblick: Anzahl, Durchschnitt in %, die häufigsten falschen Fragen
function resultStats(list) {
  if (!list.length) return { n: 0, avg: 0, missed: [] };
  const avg = Math.round(list.reduce((a, r) => a + r.s / r.n, 0) / list.length * 100);
  const count = {};
  list.forEach(r => r.w.forEach(q => { count[q] = (count[q] || 0) + 1; }));
  const missed = Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
  return { n: list.length, avg, missed };
}
// Tabelle für Excel / Numbers (Semikolon, wie beim Karten-Export)
function resultsToCSV(list) {
  const lines = ['Name;Stapel;Richtig;Fragen;Prozent;Datum;Falsch beantwortet'];
  list.forEach(r => lines.push([r.by, r.deck, String(r.s), String(r.n), String(Math.round(r.s / r.n * 100)), r.d, r.w.join(' | ')].map(csvFieldSafe).join(';')));
  return lines.join('\n');
}
// Wie csvField, aber Zellen, die mit = + - @ beginnen, bekommen ein ' davor (sonst rechnet Excel sie als Formel)
function csvFieldSafe(s) { return csvField(/^[=+\-@]/.test(s) ? "'" + s : s); }

/* ---------- Stapel aus Text einfügen ----------
   Pro Zeile eine Karte: „Frage – Antwort“. Erlaubte Trenner (der erste, der vorkommt, zählt):
   Tabulator (aus Tabellen kopiert), Semikolon, Gedankenstrich/Bindestrich mit Leerzeichen, „ = “, „: “.
   Aufzählungszeichen und Nummern am Zeilenanfang werden entfernt. */
const PASTE_SEPS = ['\t', ';', ' – ', ' — ', ' - ', ' = ', ': '];
function parseCardLines(text) {
  const cards = [], bad = [];
  String(text || '').split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/^\s*(?:[•*·▪-]\s+|\d{1,3}[.)]\s+)/, '').trim();
    if (!line) return;
    const sep = PASTE_SEPS.find(x => line.includes(x));
    const at = sep ? line.indexOf(sep) : -1;
    const q = at > 0 ? line.slice(0, at).trim() : '', a = at > 0 ? line.slice(at + sep.length).trim() : '';
    if (!q || !a || q.length > DECK_LIMITS.text || a.length > DECK_LIMITS.text || cards.length >= DECK_LIMITS.cards) bad.push(i + 1);
    else cards.push({ q, a });
  });
  return { cards, bad };
}

/* ---------- Probeprüfungen: { d: Datum, src: Quelle (Text), n: Aufgaben, pct, g: Note } ---------- */
const PP_MAX = 30;
function cleanPpLog(x) {
  return (Array.isArray(x) ? x : []).filter(e => e && typeof e === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(e.d)).slice(-PP_MAX).map(e => ({
    d: e.d, src: String(e.src || '').slice(0, 80), n: clamp(Math.floor(Number(e.n) || 0), 0, 100),
    pct: clamp(Math.round(Number(e.pct) || 0), 0, 100), g: clamp(Math.round(Number(e.g) || 6), 1, 6)
  }));
}
/* ---------- Lesen & Sehen: Schrift, Abstände, Kontrast, Bewegung, Vorlesen ---------- */
function cleanA11y(x) {
  const a = x && typeof x === 'object' ? x : {};
  return { font: a.font === 'easy' ? 'easy' : 'std', space: !!a.space, contrast: !!a.contrast, motion: !!a.motion, tts: a.tts !== false, rate: [0.8, 1, 1.2].includes(a.rate) ? a.rate : 1 };
}

/* ---------- Skizzen in Notizen ----------
   Striche auf einer Fläche von 600 × 400: { c: Farbe (0–5), w: Breite (1–12), p: [x1, y1, x2, y2, …] (ganze Zahlen) } */
const SKETCH_W = 600, SKETCH_H = 400, SKETCH_COLORS = ['#1f1f1f', '#e2001a', '#1d5fbf', '#1a7f37', '#b35c00', '#ffffff'];
const SKETCH_MAX_STROKES = 400, SKETCH_MAX_POINTS = 20000;
function cleanSketch(x) {
  if (!Array.isArray(x)) return [];
  const out = [];
  let pts = 0;
  for (const s of x.slice(0, SKETCH_MAX_STROKES)) {
    if (!s || typeof s !== 'object' || !Array.isArray(s.p)) continue;
    const p = [];
    for (let i = 0; i + 1 < s.p.length && pts < SKETCH_MAX_POINTS; i += 2, pts++) {
      p.push(clamp(Math.round(Number(s.p[i]) || 0), 0, SKETCH_W), clamp(Math.round(Number(s.p[i + 1]) || 0), 0, SKETCH_H));
    }
    if (p.length >= 2) out.push({ c: clamp(Math.floor(Number(s.c) || 0), 0, SKETCH_COLORS.length - 1), w: clamp(Math.round(Number(s.w) || 3), 1, 12), p });
  }
  return out;
}
// Skizze als SVG-Pfade (für Vorschau und Druck) – nur Zahlen, darum sicher
function sketchSvg(sk, cls = '') {
  const paths = sk.map(s => {
    const d = s.p.length === 2 ? `M${s.p[0]} ${s.p[1]}l0.1 0` : 'M' + s.p.join(' ').replace(/(\d+ \d+) /g, '$1L').replace(/L$/, '');
    return `<path d="${d}" stroke="${SKETCH_COLORS[s.c]}" stroke-width="${s.w}"/>`;
  }).join('');
  return `<svg class="${cls}" viewBox="0 0 ${SKETCH_W} ${SKETCH_H}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

// Prüfungsplan: Wie viele Karten pro Tag, damit bis zur Prüfung alle
// "unsicheren" Karten (Fach unter 3) einmal gelernt sind?
function examPlan(cards, exam, todayIso) {
  const daysLeft = daysBetween(todayIso, exam.d);
  const weak = cards.filter(c => c.box < 3 && (!exam.deck || c.deck === exam.deck)).length;
  const perDay = Math.ceil(weak / Math.max(1, daysLeft));
  return { daysLeft, weak, perDay };
}

/* ---------- Plan für heute ----------
   Stellt automatisch zusammen, was heute ansteht. Gibt ein einfaches Objekt zurück:
   { items: [...], minutes, allDone }. Jedes item hat kind und done (erledigt ja/nein). */

const MIN_PER_CARD = 0.5; // Schätzung: ca. 30 Sekunden pro Karte (10 Karten ≈ 5 Minuten)

function dailyPlan(state, todayIso) {
  const reviewed = (state.log[todayIso] || {}).c || 0; // heute schon wiederholte Karten
  const due = dueCards(state.cards, todayIso).length;   // noch fällige Karten
  const items = [];

  // 1. Fällige Karten (nur zeigen, wenn es heute überhaupt etwas zu wiederholen gab)
  if (due > 0 || reviewed > 0) items.push({ kind: 'cards', due, reviewed, done: due === 0 });

  // 2. Tagesziel
  items.push({ kind: 'goal', reviewed, goal: state.goal, done: reviewed >= state.goal });

  // 3. Aufgaben: überfällige (noch offen) und alle von heute (auch erledigte, damit man den Haken sieht)
  state.tasks
    .filter(x => (x.d < todayIso ? !x.done : x.d === todayIso))
    .sort((a, b) => a.d.localeCompare(b.d))
    .forEach(x => items.push({
      kind: 'task', id: x.id, t: x.t, late: daysBetween(x.d, todayIso), done: x.done
    }));

  // 4. Prüfungen in den nächsten 14 Tagen mit Karten-Empfehlung (gleiche Rechnung wie im Prüfungs-Tab)
  let examCards = 0;
  state.exams
    .map(e => ({ e, p: examPlan(state.cards, e, todayIso) }))
    .filter(x => x.p.daysLeft >= 0 && x.p.daysLeft <= 14)
    .sort((a, b) => a.p.daysLeft - b.p.daysLeft)
    .forEach(({ e, p }) => {
      examCards += p.perDay;
      items.push({ kind: 'exam', id: e.id, t: e.t, daysLeft: p.daysLeft, perDay: p.perDay, done: reviewed >= p.perDay });
    });

  // Geschätzte Zeit für das, was noch fehlt: die größte offene Kartenzahl zählt
  const cardsLeft = Math.max(due, examCards - reviewed, state.goal - reviewed, 0);
  return {
    items,
    minutes: Math.ceil(cardsLeft * MIN_PER_CARD),
    allDone: items.every(i => i.done)
  };
}

// Statistik pro Stapel: Anzahl Karten und wie viele schon sicher (Fach 3+)
function deckStats(cards) {
  const stats = {};
  cards.forEach(c => {
    stats[c.deck] = stats[c.deck] || { deck: c.deck, total: 0, safe: 0 };
    stats[c.deck].total++;
    if (c.box >= 3) stats[c.deck].safe++;
  });
  return Object.values(stats).sort((x, y) => x.deck.localeCompare(y.deck));
}

// Begrüßung je nach Uhrzeit
function greetingKey(hour) {
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 18) return 'day';
  return 'evening';
}

/* ---------- Fokus-Timer ---------- */

// Erlaubte Lernzeiten in Minuten (von 25 Minuten bis 3 Stunden)
const FOCUS_OPTIONS = [25, 30, 45, 60, 90, 120, 150, 180];

// Passende Pause: kurze Lernzeit → kurze Pause, lange Lernzeit → längere Pause
function breakFor(min) {
  if (min <= 30) return 5;
  if (min <= 60) return 10;
  return 15;
}

// Lernminuten pro Fach zusammenzählen.
// Im Log steht pro Tag z. B. s: { Mathe: 25, Englisch: 45 }
// from/to (optional, "JJJJ-MM-TT"): nur Tage in diesem Zeitraum zählen. Ohne Angabe: alle Tage.
function subjectMinutes(log, from = '0000-00-00', to = '9999-99-99') {
  const sum = {};
  Object.keys(log).forEach(iso => {
    if (iso < from || iso > to) return; // Tag liegt außerhalb des Zeitraums
    const subjects = log[iso].s || {};
    for (const name in subjects) sum[name] = (sum[name] || 0) + subjects[name];
  });
  return Object.keys(sum)
    .map(name => ({ subject: name, m: sum[name] }))
    .sort((a, b) => b.m - a.m); // meiste Minuten zuerst
}

// Montag der Woche, in der iso liegt (Woche beginnt am Montag, wie in Deutschland üblich)
function weekStart(iso) {
  const shift = (parseIso(iso).getDay() + 6) % 7; // Montag = 0 … Sonntag = 6
  return addDays(iso, -shift);
}

/* ---------- Kalender ---------- */

// Gibt 42 Tage (6 Wochen) zurück, damit jeder Monat in das Raster passt.
// Die erste Zeile beginnt am Montag vor (oder am) 1. des Monats.
// month: 0 = Januar … 11 = Dezember (wie bei JavaScript-Date)
function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const shift = (first.getDay() + 6) % 7; // getDay(): Sonntag = 0 → umrechnen auf Montag = 0
  const start = addDays(isoDate(first), -shift);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

// Was passiert an einem Kalendertag? Gibt ein einfaches Objekt zurück.
// Fällige Karten: heute zählen auch alle überfälligen mit (die sind ja heute dran),
// an späteren Tagen nur die Karten mit genau diesem Fälligkeitsdatum, an vergangenen Tagen 0.
function calendarDay(state, iso, todayIso) {
  let cards = 0;
  if (iso === todayIso) cards = dueCards(state.cards, todayIso).length;
  if (iso > todayIso) cards = state.cards.filter(c => c.due === iso && c.a.trim() !== '').length;
  const log = state.log[iso] || { c: 0, m: 0 };
  return {
    exams: state.exams.filter(e => e.d === iso),
    tasks: state.tasks.filter(x => x.d === iso),
    openTasks: state.tasks.filter(x => x.d === iso && !x.done).length,
    cards,
    learned: isActive(state.log, iso),
    reviewed: log.c || 0,
    minutes: log.m || 0
  };
}

/* ---------- Epochen (Waldorf-Epochenunterricht) ----------
   Eine Epoche ist ein Zeitraum, in dem ein Fach im Mittelpunkt steht,
   z. B. { name: 'Biologie: Zelle', from: '2026-12-01', to: '2026-12-21', deck: 'Biologie' } */

// Status einer Epoche an einem Tag: geplant, aktuell oder abgeschlossen
function epochStatus(ep, todayIso) {
  if (todayIso < ep.from) return { state: 'upcoming', startsIn: daysBetween(todayIso, ep.from) };
  if (todayIso > ep.to) return { state: 'done' };
  const total = daysBetween(ep.from, ep.to) + 1;    // Anzahl Tage inkl. erstem und letztem
  const passed = daysBetween(ep.from, todayIso) + 1; // wie viele davon schon begonnen haben
  return { state: 'current', daysLeft: daysBetween(todayIso, ep.to), progress: Math.round(passed / total * 100) };
}

// Die aktuelle Epoche (falls mehrere: die, die am frühesten begonnen hat) oder null
function currentEpoch(epochen, todayIso) {
  return epochen
    .filter(ep => epochStatus(ep, todayIso).state === 'current')
    .sort((a, b) => a.from.localeCompare(b.from))[0] || null;
}

// Alle Epochen, die einen bestimmten Tag enthalten (für das Band im Kalender)
function epochsOn(epochen, iso) {
  return epochen.filter(ep => ep.from <= iso && iso <= ep.to);
}

// Karten des Epochen-Stapels nach vorne holen, Reihenfolge sonst unverändert
function prioritize(cards, deck) {
  if (!deck) return cards;
  return cards.filter(c => c.deck === deck).concat(cards.filter(c => c.deck !== deck));
}

/* ---------- Cornell-Notizen ---------- */

// Jede nicht leere Zeile im Feld "Stichwörter/Fragen" wird eine Karte.
// Die Antwort bleibt leer: die Schülerin / der Schüler soll sie selbst formulieren.
// Stapel = Titel der Notiz (oder defaultDeck, wenn die Notiz keinen Titel hat).
function cueToCards(note, defaultDeck) {
  const deck = note.t.trim() || defaultDeck;
  const lines = note.cue.split('\n').map(line => line.trim()).filter(line => line !== '');
  return [...new Set(lines)].map(q => ({ q, a: '', deck })); // Set: gleiche Zeile nur einmal
}

/* ---------- Erklär-Modus (Feynman-Methode, ohne KI) ----------
   Man erklärt eine Karte in eigenen Worten und hakt danach ab, welche
   selbst notierten Kernpunkte man erwähnt hat. */

// Text → Liste von Kernpunkten (eine Zeile = ein Punkt, leere Zeilen weg)
function parsePoints(text) {
  return String(text || '').split('\n').map(line => line.trim()).filter(line => line !== '');
}

// Anteil der abgehakten Punkte (0 bis 1, auf 2 Stellen gerundet); ohne Punkte → null
function feynmanScore(ticked, total) {
  if (!total) return null;
  return Math.round(ticked / total * 100) / 100;
}

// Wie wirkt das Ergebnis auf die Karte? Wenig erwähnt → wie "Nochmal",
// fast alles → wie "Gut", dazwischen bleibt das Fach gleich.
function feynmanRating(score) {
  if (score < 0.5) return 'again';
  if (score >= 0.8) return 'good';
  return null;
}

// Neue Karte mit gespeichertem Ergebnis (expl) und ggf. neuem Fach
function applyFeynman(card, score, todayIso) {
  const rating = feynmanRating(score);
  const rated = rating ? rateCard(card, rating, todayIso) : card;
  return { ...rated, expl: score };
}

/* ---------- Beispiel-Stapel ---------- */

// Nur die Karten zurückgeben, die es noch nicht gibt (gleiche Frage im gleichen Stapel)
function onlyNew(existing, incoming) {
  const key = c => c.deck + '\u0000' + c.q.trim().toLowerCase();
  const known = new Set(existing.map(key));
  return incoming.filter(c => !known.has(key(c)));
}

/* ---------- Gespeicherte Daten prüfen / ergänzen (Migration) ----------
   Egal ob die Daten von einer älteren Version, aus einem Backup oder ganz
   neu sind: migrate() sorgt dafür, dass alle Felder vorhanden sind.
   So gehen alte Daten beim Update nicht kaputt. */

/* ---------------------------------------------------------------------
   Mindmaps: { id, title, nodes: [{ id, x, y, text, color }], links: [{ from, to }] }
   Koordinaten im Zeichenfeld MAP_W × MAP_H (wird im Browser passend skaliert).
   --------------------------------------------------------------------- */
const MAP_W = 1000;
const MAP_H = 640;
const MAP_COLORS = ['red', 'peach', 'green', 'blue', 'yellow']; // Farben der Schule

// Zahl auf einen Bereich begrenzen
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

// Knotentext in Zeilen umbrechen (max. Zeichen pro Zeile, höchstens 4 Zeilen)
function wrapText(text, max = 16) {
  const lines = [];
  let line = '';
  for (let word of String(text).split(/\s+/).filter(Boolean)) {
    while (word.length > max) { // sehr lange Wörter teilen
      if (line) { lines.push(line); line = ''; }
      lines.push(word.slice(0, max));
      word = word.slice(max);
    }
    if (!line) line = word;
    else if ((line + ' ' + word).length <= max) line += ' ' + word;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  if (lines.length > 4) { lines.length = 4; lines[3] = lines[3].slice(0, max - 1) + '…'; }
  return lines.length ? lines : [''];
}

// Größe eines Knotens (Rechteck) aus seinen Zeilen
function nodeSize(lines) {
  const longest = Math.max(...lines.map(l => l.length));
  return { w: Math.max(90, longest * 10 + 32), h: lines.length * 22 + 22 };
}

// Knoten verschieben, aber im Zeichenfeld lassen
function moveNode(map, id, x, y) {
  return { ...map, nodes: map.nodes.map(n => (n.id === id
    ? { ...n, x: Math.round(clamp(x, 40, MAP_W - 40)), y: Math.round(clamp(y, 30, MAP_H - 30)) } : n)) };
}

// Knoten löschen – und alle Verbindungen, die zu ihm führen
function removeNode(map, id) {
  return { ...map, nodes: map.nodes.filter(n => n.id !== id), links: map.links.filter(l => l.from !== id && l.to !== id) };
}

// Verbindung an/aus (Richtung egal). Ein Knoten kann nicht mit sich selbst verbunden werden.
function toggleLink(map, a, b) {
  if (a === b) return map;
  const same = l => (l.from === a && l.to === b) || (l.from === b && l.to === a);
  return map.links.some(same)
    ? { ...map, links: map.links.filter(l => !same(l)) }
    : { ...map, links: [...map.links, { from: a, to: b }] };
}

// Mindmap aus gespeicherten Daten aufräumen (falsche Werte, Verbindungen ins Leere)
function cleanMap(m) {
  const nodes = (Array.isArray(m.nodes) ? m.nodes : []).filter(n => n && n.id).map(n => ({
    id: String(n.id),
    x: Math.round(clamp(Number(n.x) || MAP_W / 2, 40, MAP_W - 40)),
    y: Math.round(clamp(Number(n.y) || MAP_H / 2, 30, MAP_H - 30)),
    text: String(n.text || ''),
    color: MAP_COLORS.includes(n.color) ? n.color : 'blue'
  }));
  const ids = new Set(nodes.map(n => n.id));
  const links = (Array.isArray(m.links) ? m.links : [])
    .filter(l => l && ids.has(l.from) && ids.has(l.to) && l.from !== l.to)
    .map(l => ({ from: l.from, to: l.to }));
  return { id: m.id || uid(), title: String(m.title || ''), nodes, links };
}

// Hefte und Konspekte aufräumen; Konspekte ohne gültiges Heft fallen weg
function cleanHefte(d) {
  const hefte = (Array.isArray(d.hefte) ? d.hefte : []).filter(h => h && typeof h === 'object').map(h => ({
    id: h.id || uid(),
    name: String(h.name || ''),
    color: MAP_COLORS.includes(h.color) ? h.color : 'blue'
  }));
  const ids = new Set(hefte.map(h => h.id));
  const konspekte = (Array.isArray(d.konspekte) ? d.konspekte : []).filter(k => k && k.id && ids.has(k.heft)).map(k => ({
    id: String(k.id),
    heft: k.heft,
    title: String(k.title || ''),
    paper: ['grid', 'lines', 'blank'].includes(k.paper) ? k.paper : 'grid',
    pages: Math.max(1, Math.min(50, Number(k.pages) || 1)),
    updated: typeof k.updated === 'string' ? k.updated : ''
  }));
  return { hefte, konspekte };
}

// Sprachen der Oberfläche (Texte für uk/ru/tr/ar stehen in lang.js)
const LANG_IDS = ['de', 'en', 'fr', 'uk', 'ru', 'tr', 'ar'];

function migrate(raw, todayIso) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const list = x => (Array.isArray(x) ? x : []);
  return {
    v: 13, // Versionsnummer des Datenformats (3: Epochen, 4: Cornell-Notizen + Karten ohne Antwort, 5: Kernpunkte, 6: Mindmaps, 7: Hefte, 8: Spiel, 9: Noten, 10: Kurse, 11: Countdown, Duelle, Skizzen, 12: Probeprüfungen, Lesen & Sehen, 13: Klassen-Ergebnisse)
    lang: LANG_IDS.includes(d.lang) ? d.lang : 'de',
    name: typeof d.name === 'string' ? d.name : '',
    goal: Number(d.goal) > 0 ? Number(d.goal) : 20,
    theme: ['auto', 'light', 'dark'].includes(d.theme) ? d.theme : 'auto',
    big: !!d.big,
    focusMin: FOCUS_OPTIONS.includes(Number(d.focusMin)) ? Number(d.focusMin) : 25,
    focusSubject: typeof d.focusSubject === 'string' ? d.focusSubject : '',
    // Seit Version 4 sind Karten ohne Antwort erlaubt (aus Cornell-Notizen) – die Frage muss aber da sein
    cards: list(d.cards).filter(c => c && c.q).map(c => ({
      id: c.id || uid(),
      deck: c.deck || 'Allgemein',
      q: String(c.q),
      a: String(c.a || ''),
      box: Math.min(5, Math.max(0, Number(c.box) || 0)),
      due: typeof c.due === 'string' ? c.due : todayIso,
      // Bild nur übernehmen, wenn es wirklich ein eingebettetes Bild ist (Sicherheit)
      img: typeof c.img === 'string' && c.img.startsWith('data:image/') ? c.img : '',
      // Version 5: Kernpunkte für den Erklär-Modus und das letzte Ergebnis (0–1 oder null)
      points: list(c.points).map(String),
      expl: typeof c.expl === 'number' ? c.expl : null
    })),
    // xp: gab es für diese Aufgabe schon Punkte? (alte erledigte Aufgaben zählen als „schon bekommen“)
    tasks: list(d.tasks).map(t => ({ id: t.id || uid(), t: String(t.t || ''), d: t.d || todayIso, done: !!t.done, xp: !!t.xp || !!t.done })),
    // Notizen: type 'free' (nur Text x) oder 'cornell' (cue = Stichwörter/Fragen, body = Notizen,
    // sum = Zusammenfassung). Alle Felder sind immer da, damit beim Umschalten nichts verloren geht.
    notes: list(d.notes).map(n => ({
      id: n.id || uid(),
      type: n.type === 'cornell' ? 'cornell' : 'free',
      t: String(n.t || ''),
      x: String(n.x || ''),
      cue: String(n.cue || ''),
      body: String(n.body || ''),
      sum: String(n.sum || ''),
      points: list(n.points).map(String),
      expl: typeof n.expl === 'number' ? n.expl : null,
      sk: cleanSketch(n.sk) // Version 11: Skizze (leer = keine)
    })),
    exams: list(d.exams).map(e => ({ id: e.id || uid(), t: String(e.t || ''), d: e.d || todayIso, deck: e.deck || '' })),
    // Neu in Version 3: Epochen. Fehlt das Feld (alte Daten), gibt es eine leere Liste.
    // Ist "bis" vor "von", werden die Daten getauscht.
    epochen: list(d.epochen).filter(ep => ep && ep.from && ep.to).map(ep => ({
      id: ep.id || uid(),
      name: String(ep.name || ''),
      from: ep.from <= ep.to ? ep.from : ep.to,
      to: ep.from <= ep.to ? ep.to : ep.from,
      deck: ep.deck || ''
    })),
    // Neu in Version 6: Mindmaps
    maps: list(d.maps).filter(m => m && typeof m === 'object').map(cleanMap),
    // Neu in Version 7: handschriftliche Hefte (je Fach) und ihre Konspekte.
    // Hier steht nur die Übersicht – der Inhalt der Seiten und Fotos liegt in IndexedDB (hefte.js).
    ...cleanHefte(d),
    inkFinger: d.inkFinger !== false, // mit dem Finger zeichnen? (aus, wenn ein Stift benutzt wird)
    log: d.log && typeof d.log === 'object' ? d.log : {},
    // Neu in Version 8: Spiel (Maskottchen, Ton, Rekorde, Fokus-Geräusche)
    ...cleanGame(d),
    // Neu in Version 9: Noten für den Notenrechner. Fehlt das Feld (alte Daten), gibt es eine leere Liste.
    grades: cleanGrades(d.grades),
    // Neu in Version 10: Fortschritt in den Kursen (kurse.js). Fehlt das Feld, gibt es ein leeres Objekt.
    kurse: cleanKurse(d.kurse),
    // Neu in Version 11: eigene Termine für den Countdown und Duelle mit Freunden
    events: cleanEvents(d.events),
    // Neu in Version 12: Ergebnisse der Probeprüfungen und Einstellungen für Lesen & Sehen
    ppLog: cleanPpLog(d.ppLog),
    a11y: cleanA11y(d.a11y),
    duels: cleanDuels(d.duels),
    // Neu in Version 13: gesammelte Quiz-Ergebnisse der Klasse (nur auf dem Gerät der Lehrkraft)
    results: cleanResults(d.results),
    // Neu in Version 13: „Ich bin Lehrkraft“ – zeigt Projektor und Klassen-Ergebnisse (nur Ansicht, kein Konto)
    teacher: d.teacher === true,
    // Neu in Version 13: Lernies Welt (Käufe mit Münzen)
    world: cleanWorld(d.world)
  };
}

/* Kurse: { kursId: { l: [erledigte Lektionen], best: bestes Ergebnis in %, cert: Zertifikat oder null } }
   Importierte Daten sind nicht vertrauenswürdig – darum wird jedes Feld geprüft. */
// Zusatzangaben eines Zertifikats aus der Prüfung unter Aufsicht (alles optional, nur Text)
function certExtra(c) {
  const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  if (c.auf !== true) return {};
  return { auf: true, klasse: str(c.klasse, 12), aufsicht: str(c.aufsicht, 60), nr: str(c.nr, 24), von: str(c.von, 8), bis: str(c.bis, 8),
    log: Array.isArray(c.log) ? c.log.filter(x => typeof x === 'string').slice(0, 30).map(x => x.slice(0, 140)) : [] };
}
function cleanKurse(x) {
  const out = {};
  if (!x || typeof x !== 'object' || Array.isArray(x)) return out;
  const pct = n => clamp(Math.round(Number(n) || 0), 0, 100);
  for (const id of Object.keys(x).slice(0, 50)) {
    const k = x[id];
    if (!/^[a-z0-9-]{1,30}$/.test(id) || !k || typeof k !== 'object') continue;
    const l = Array.isArray(k.l) ? [...new Set(k.l.filter(i => Number.isInteger(i) && i >= 0 && i < 50))].sort((a, b) => a - b) : [];
    const c = k.cert;
    const cert = c && typeof c === 'object' && typeof c.name === 'string' && c.name.trim() &&
      typeof c.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.date) && typeof c.code === 'string'
      ? { name: c.name.trim().slice(0, 60), date: c.date, pct: pct(c.pct), code: c.code.slice(0, 20), ...certExtra(c) } : null;
    out[id] = { l, best: pct(k.best), cert };
  }
  return out;
}

/* ---------------------------------------------------------------------
   Spiel: Maskottchen, Erfahrungspunkte (XP), Boss, Zeitrunde
   --------------------------------------------------------------------- */
const AMBIENTS = ['off', 'rain', 'wave', 'noise', 'cafe'];
const PET_NAME_MAX = 16;
const STREAK_MILESTONES = [3, 7, 14, 30];
const SPRINT_SEC = 60;

// Objekt mit nur gültigen Zahlen (für Rekorde und XP pro Tag)
function numMap(x) {
  const out = {};
  if (x && typeof x === 'object' && !Array.isArray(x)) {
    for (const k of Object.keys(x)) { const n = Number(x[k]); if (Number.isFinite(n) && n >= 0) out[String(k)] = Math.floor(n); }
  }
  return out;
}
function cleanPetName(name) { return (typeof name === 'string' ? name.trim().slice(0, PET_NAME_MAX).trim() : '') || 'Lernie'; }
function cleanGame(d) {
  const p = d.pet && typeof d.pet === 'object' ? d.pet : {};
  const fx = d.fx && typeof d.fx === 'object' ? d.fx : {};
  const fun = d.fun && typeof d.fun === 'object' ? d.fun : {};
  const vol = Number(fx.vol);
  return {
    pet: { name: cleanPetName(p.name), kind: Number.isInteger(p.kind) && p.kind >= 0 && p.kind <= 7 ? p.kind : 0, xp: Math.max(0, Math.floor(Number(p.xp) || 0)), on: p.on !== false },
    snd: d.snd === true, // Ton ist am Anfang AUS
    rec: numMap(d.rec),  // Zeitrunde: bester Wert pro Stapel ('*' = alle Stapel)
    fx: { amb: AMBIENTS.includes(fx.amb) ? fx.amb : 'off', vol: Number.isFinite(vol) ? clamp(vol, 0, 1) : 0.4 },
    xpLog: numMap(d.xpLog),
    // An welchem Tag gab es zuletzt den Tagesziel-Bonus / die Serien-Feier? (nur einmal pro Tag)
    fun: { goal: typeof fun.goal === 'string' ? fun.goal : '', ms: typeof fun.ms === 'string' ? fun.ms : '' }
  };
}

// Level aus XP: Level n+1 braucht insgesamt 20·n(n+1)/2 XP → 20, 60, 120, 200 …
// Ohne XP ist man Level 1.
function levelXp(n) { return 10 * n * (n + 1); } // XP für den Schritt auf Level n+1
function petLevel(xp) {
  let n = 0;
  while (xp >= levelXp(n + 1)) n++;
  const from = levelXp(n), to = levelXp(n + 1);
  return { level: n + 1, from, to, into: xp - from, need: to - xp, pct: Math.round((xp - from) / (to - from) * 100) };
}
function petStage(level) { return level >= 10 ? 'Legend' : level >= 6 ? 'Pro' : level >= 3 ? 'Teen' : 'Baby'; }

// Stimmung nach dem letzten aktiven Tag: heute → happy, gestern → ok, vor 2–3 Tagen → sleepy, länger → waiting
function lastActive(log, todayIso) {
  const days = Object.keys(log || {}).filter(k => k <= todayIso && isActive(log, k)).sort();
  return days.length ? days[days.length - 1] : null;
}
function petMood(log, todayIso) {
  const last = lastActive(log, todayIso);
  if (!last) return 'ok'; // noch nie gelernt → einfach bereit
  const n = daysBetween(last, todayIso);
  return n === 0 ? 'happy' : n === 1 ? 'ok' : n <= 3 ? 'sleepy' : 'waiting';
}

// Einfacher, fester Hash (FNV-1a) → gleicher Stapelname = gleicher Boss
function hashStr(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
// Aussehen des Bosses: Form, Farbe, Augen, Hörner, Name (Indizes in Wortlisten)
function bossLook(deck, nA = 8, nB = 8) {
  const h = hashStr(deck || '*');
  return { shape: h % 3, color: (h >>> 2) % 4, eyes: (h >>> 4) % 3, horns: (h >>> 6) % 3, a: (h >>> 8) % nA, b: (h >>> 13) % nB };
}
// Schwache Karten: Fach 0–2 und mit Antwort; im gewählten Stapel oder alle
function weakCards(cards, deck) {
  return cards.filter(c => c.box <= 2 && c.a.trim() && (!deck || c.deck === deck));
}
// Für den Kampf: die schwächsten zuerst (bei Gleichstand zufällig), höchstens 20
function bossPick(cards, deck, rnd = Math.random) {
  return shuffle(weakCards(cards, deck), rnd).sort((a, b) => a.box - b.box).slice(0, 20);
}
// Boss-Treffer und Heilen: nie unter 0, nie über das Maximum
function bossHit(hp) { return Math.max(0, hp - 1); }
function bossHeal(hp, max) { return Math.min(max, hp + 1); }

// Zeitrunde: Restzeit aus Zeitstempeln (stimmt auch, wenn der Browser den Tab bremst)
function sprintLeft(end, now) { return Math.max(0, Math.ceil((end - now) / 1000)); }
// Nächste Karte ohne Wiederholung; ist der Stapel durch, wird neu gemischt
function sprintNext(sp, rnd = Math.random) {
  if (!sp.order.length) {
    sp.order = shuffle(sp.pool, rnd);
    // nicht zweimal dieselbe Karte direkt hintereinander (an der Grenze zwischen zwei Runden)
    if (sp.order.length > 1 && sp.order[0] === sp.last) [sp.order[0], sp.order[1]] = [sp.order[1], sp.order[0]];
  }
  sp.last = sp.order.shift();
  return sp.last;
}
function recordKey(deck) { return deck || '*'; }

/* ---------------------------------------------------------------------
   Gerät wechseln (ohne Konto, ohne Server)
   Die Lerndaten werden komprimiert, in Stücke geteilt und als Links in QR-Codes
   gezeigt. Der Teil nach „#“ eines Links wird von Browsern NIE an einen Server
   geschickt – die Daten gehen also direkt von Bildschirm zu Kamera.
   Per QR übertragen: alles außer Kartenbildern und Hefte-Inhalten (zu groß).
   --------------------------------------------------------------------- */
const TRANSFER_CHUNK = 900; // Zeichen pro QR-Code (klein genug, damit Kameras ihn sicher lesen)
const TRANSFER_MAX = 40;    // mehr Codes wären unpraktisch → dann Datei benutzen

// Was in den QR-Code kommt: Lerndaten ohne Bilder und ohne Hefte
function transferData(s) {
  const { hefte, konspekte, inkFinger, ...rest } = s;
  return { ...rest, cards: s.cards.map(c => ({ ...c, img: '' })) };
}

// Zahlen für die Anzeige „wird übertragen / bleibt hier“
function transferSummary(s) {
  return {
    cards: s.cards.length, notes: s.notes.length, tasks: s.tasks.length, exams: s.exams.length,
    epochen: s.epochen.length, maps: (s.maps || []).length, days: Object.keys(s.log || {}).length,
    images: s.cards.filter(c => c.img).length, hefte: (s.hefte || []).length, konspekte: (s.konspekte || []).length
  };
}

// Ankommende Daten übernehmen: ersetzt die Lerndaten, aber die Hefte dieses Geräts bleiben,
// und Kartenbilder bleiben bei Karten erhalten, die es hier schon gibt (gleiche id).
function applyTransfer(local, incoming, todayIso) {
  const imgs = Object.fromEntries(local.cards.filter(c => c.img).map(c => [c.id, c.img]));
  return migrate({
    ...incoming,
    cards: (Array.isArray(incoming.cards) ? incoming.cards : []).map(c => ({ ...c, img: imgs[c.id] || '' })),
    hefte: local.hefte, konspekte: local.konspekte, inkFinger: local.inkFinger
  }, todayIso);
}

// Text in gleich große Stücke teilen
function splitChunks(text, size = TRANSFER_CHUNK) {
  const parts = [];
  for (let i = 0; i < text.length; i += size) parts.push(text.slice(i, i + size));
  return parts.length ? parts : [''];
}

// Link-Ende "#lw=ID.NR.ANZAHL.DATEN" lesen; bei allem Ungültigen → null
function parseTransferHash(hash) {
  const m = /^#lw=([A-Za-z0-9]{4,12})\.(\d{1,2})\.(\d{1,2})\.([A-Za-z0-9_-]*)$/.exec(String(hash || ''));
  if (!m) return null;
  const i = Number(m[2]);
  const n = Number(m[3]);
  if (n < 1 || n > TRANSFER_MAX || i < 1 || i > n) return null;
  return { id: m[1], i, n, data: m[4] };
}

// Base64url: wie Base64, aber nur Zeichen, die in Links erlaubt sind
function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(text) {
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, ch => ch.charCodeAt(0));
}
// Daten → kurzer Text. "z" = komprimiert (deflate), "j" = ohne Kompression (alte Browser)
async function encodeTransfer(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream === 'undefined') return 'j' + toBase64Url(bytes);
  const packed = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  return 'z' + toBase64Url(new Uint8Array(packed));
}
async function decodeTransfer(text) {
  const bytes = fromBase64Url(text.slice(1));
  if (text[0] === 'j') return JSON.parse(new TextDecoder().decode(bytes));
  const plain = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  return JSON.parse(plain);
}

/* ---------------------------------------------------------------------
   Stapel teilen (mit Mitschülern) und drucken
   Format: {"lernwerk":1,"deck":"Name","cards":[{"q":"…","a":"…"}]}
   Geteilt werden NUR Stapelname, Fragen und Antworten – nie Lernstand, ids oder andere Daten.
   --------------------------------------------------------------------- */
const DECK_LIMITS = { link: 6000, payload: 200000, file: 1048576, cards: 500, text: 500, name: 60 };

// Was geteilt wird: Karten des Stapels (in der Reihenfolge, in der sie angelegt wurden)
function deckShareData(cards, deck) {
  return { lernwerk: 1, deck, cards: cards.filter(c => c.deck === deck && c.q.trim() && c.a.trim()).map(c => ({ q: c.q, a: c.a })) };
}

// Fremde Daten prüfen (Link oder Datei). Ungültig → null. Alles außer deck/q/a wird ignoriert.
function validateDeck(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.lernwerk !== 1 || !Array.isArray(obj.cards)) return null;
  const deck = (typeof obj.deck === 'string' ? obj.deck.trim().slice(0, DECK_LIMITS.name).trim() : '') || 'Import';
  const cards = obj.cards
    .filter(c => c && typeof c === 'object' && typeof c.q === 'string' && typeof c.a === 'string')
    .map(c => ({ q: c.q.trim(), a: c.a.trim() }))
    .filter(c => c.q && c.a && c.q.length <= DECK_LIMITS.text && c.a.length <= DECK_LIMITS.text) // zu lange Karten fallen weg
    .slice(0, DECK_LIMITS.cards);
  return cards.length ? { deck, cards } : null;
}

// Stapel → Text für den Link: "z." + komprimiert (wenn der Browser das kann), sonst ohne Präfix
async function encodeDeck(obj, compress = typeof CompressionStream !== 'undefined') {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  if (!compress) return toBase64Url(bytes);
  const packed = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  return 'z.' + toBase64Url(new Uint8Array(packed));
}
// Link-Text → geprüfter Stapel oder null (wirft nie)
async function decodeDeck(payload) {
  try {
    if (typeof payload !== 'string' || payload.length > DECK_LIMITS.payload) return null;
    const packed = payload.startsWith('z.');
    const body = packed ? payload.slice(2) : payload;
    if (!/^[A-Za-z0-9_-]+$/.test(body)) return null;
    const bytes = fromBase64Url(body);
    const text = packed
      ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
      : new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (text.length > DECK_LIMITS.file) return null;
    return validateDeck(JSON.parse(text));
  } catch (e) { return null; }
}
// Datei-Text → geprüfter Stapel oder null
function parseDeckFile(text) {
  try { return typeof text === 'string' && text.length <= DECK_LIMITS.file ? validateDeck(JSON.parse(text)) : null; } catch (e) { return null; }
}

// Adresse der Seite ohne #… (bei file:// ist location.origin "null")
function pageBase(loc) {
  return loc.origin && loc.origin !== 'null' ? loc.origin + loc.pathname : String(loc.href).split('#')[0];
}
// Links für WhatsApp und Telegram (öffnen nur die App – LernWerk schickt selbst nichts)
function shareUrls(text, link) {
  return {
    wa: 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + link),
    tg: 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text)
  };
}
// Dateiname: klein, nur a–z/0–9, sonst "-"; max. 40 Zeichen
function deckSlug(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'stapel';
}

// Importieren: neue Karten (neue id, Fach 0, heute fällig); gleiche Frage+Antwort im selben Stapel wird übersprungen
function importDeckCards(cards, deck, incoming, todayIso) {
  const key = c => c.q + '\u0000' + c.a;
  const seen = new Set(cards.filter(c => c.deck === deck).map(key));
  const added = [];
  for (const c of incoming) {
    if (seen.has(key(c))) continue;
    seen.add(key(c));
    added.push({ id: uid(), deck, q: c.q, a: c.a, box: 0, due: todayIso, img: '', points: [], expl: null });
  }
  return { cards: [...cards, ...added], added: added.length };
}

// Druck-Seiten: je 8 Karten eine Vorder- und eine Rückseite. Auf der Rückseite sind links und rechts
// in jeder Zeile getauscht – so liegt beim beidseitigen Druck (Spiegelung an der langen Kante)
// jede Antwort genau hinter ihrer Frage. Leere Plätze = null.
function printSheets(cards, perPage = 8, cols = 2) {
  const sheets = [];
  for (let i = 0; i < cards.length; i += perPage) {
    const chunk = cards.slice(i, i + perPage);
    const front = Array.from({ length: perPage }, (_, k) => (k < chunk.length ? chunk[k] : null));
    const back = front.map((_, k) => {
      const row = Math.floor(k / cols);
      const col = k % cols;
      return front[row * cols + (cols - 1 - col)];
    });
    sheets.push({ front, back });
  }
  return sheets;
}
// Schriftgröße nach Textlänge
function printSize(text) { return text.length > 250 ? 's' : text.length > 120 ? 'm' : ''; }

/* ---------------------------------------------------------------------
   Testphase mit Feedback: Link „…/#test=07“ → 60 Minuten ausprobieren, dann bewerten.
   Das Feedback geht nur über das eigene E-Mail-Programm des Testers raus (mailto),
   es gibt keinen Server.
   --------------------------------------------------------------------- */
const TEST_MIN = 60;
const FEEDBACK_MAIL = 'hlahazindenys@gmail.com'; // dieselbe Adresse wie im Impressum
const FB_MAX = 600; // Zeichen pro Textfeld (mailto-Links dürfen nicht zu lang werden)

// Tester-Nummer aus der Adresse lesen; nur kurze, harmlose Zeichen
function parseTestHash(hash) {
  const m = /^#test=([A-Za-z0-9_-]{1,12})$/.exec(String(hash || ''));
  return m ? m[1] : null;
}
// Gespeicherten Teststand prüfen (kommt aus localStorage → nicht vertrauen)
function cleanTest(x) {
  if (!x || typeof x !== 'object' || !parseTestHash('#test=' + x.code)) return null;
  const d = x.draft && typeof x.draft === 'object' ? x.draft : {};
  const txt = v => (typeof v === 'string' ? v.slice(0, FB_MAX) : '');
  return {
    code: x.code,
    start: Number.isFinite(x.start) ? x.start : Date.now(),
    auto: !!x.auto, // Formular nach Ablauf schon einmal von selbst geöffnet?
    sent: !!x.sent, // auf „Senden“ getippt?
    draft: {
      stars: [1, 2, 3, 4, 5].includes(d.stars) ? d.stars : 0,
      like: txt(d.like), better: txt(d.better), bugs: txt(d.bugs),
      again: ['yes', 'maybe', 'no'].includes(d.again) ? d.again : '',
      name: txt(d.name).slice(0, 40)
    }
  };
}
// Restliche Minuten (aufgerundet, nie unter 0)
function testLeft(start, now) { return Math.max(0, Math.ceil((start + TEST_MIN * 60000 - now) / 60000)); }
function testUsed(start, now) { return Math.max(0, Math.round((now - start) / 60000)); }
// Fertige E-Mail (Betreff + Text). Immer Deutsch, weil sie an den Entwickler geht.
function feedbackMail(test, now, version) {
  const d = test.draft;
  const again = { yes: 'Ja', maybe: 'Vielleicht', no: 'Nein' }[d.again] || '–';
  const block = (title, v) => `${title}:\n${v.trim() || '–'}\n`;
  const subject = `LernWerk Feedback – Tester ${test.code} – ${'★'.repeat(d.stars)}${'☆'.repeat(5 - d.stars)}`;
  const body = [
    `Tester: ${test.code}${d.name.trim() ? ' (' + d.name.trim() + ')' : ''}`,
    `Bewertung: ${d.stars} von 5 Sternen`,
    `Weiter benutzen: ${again}`,
    `Testzeit: ${testUsed(test.start, now)} Minuten · App-Version ${version}`,
    '',
    block('Das hat gefallen', d.like),
    block('Das sollte besser werden', d.better),
    block('Gefundene Fehler', d.bugs)
  ].join('\n');
  return { to: FEEDBACK_MAIL, subject, body };
}
/* Feedback-Formular (Google Forms): Link wird nur geöffnet, wenn man darauf tippt – vorher wird nichts geladen.
   Leer = Knopf wird nicht angezeigt. Nur echte Google-Forms-Adressen sind erlaubt. */
const FEEDBACK_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScR8m-aRoriLzkuPvVFZ4-UjSggcJmtWH0bKjOitinTBY2Cuw/viewform';
const KURS_FEEDBACK_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScDDK4m5ockyaJ5n39ce7PBVuLKcuNwbzuYOdUwbtlHOCQWXA/viewform'; // eigenes Formular für die Kurse (leer = Knöpfe auf der Kurs-Seite ausgeblendet)
function feedbackFormUrl(url = FEEDBACK_FORM) {
  const u = String(url || '').trim();
  return /^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)[A-Za-z0-9_\-\/?=&.%]+$/.test(u) ? u : '';
}
function mailtoLink(mail) {
  return 'mailto:' + mail.to + '?subject=' + encodeURIComponent(mail.subject) + '&body=' + encodeURIComponent(mail.body);
}

/* ---------------------------------------------------------------------
   Lückenkarten: "Die Hauptstadt von Frankreich ist {{Paris}}."
   Vorne steht die Lücke, hinten der ganze Satz. Die Antwort (a) sind die Wörter in den Lücken.
   --------------------------------------------------------------------- */
const CLOZE_RE = /\{\{([^{}]+?)\}\}/g;
const CLOZE_GAP = '[…]';

function hasCloze(q) { return /\{\{[^{}]+?\}\}/.test(String(q || '')); }
function clozeWords(q) { return [...String(q || '').matchAll(CLOZE_RE)].map(m => m[1].trim()).filter(Boolean); }
function clozeAnswer(q) { return clozeWords(q).join(' · '); }
// Vorderseite: Lücken statt Wörter
function clozeFront(q) { return String(q || '').replace(CLOZE_RE, CLOZE_GAP); }
// Satz in Stücke teilen: { t: Text, gap: war es eine Lücke? } – zum Hervorheben auf der Rückseite
function clozeParts(q) {
  const parts = [];
  let last = 0;
  const s = String(q || '');
  for (const m of s.matchAll(CLOZE_RE)) {
    if (m.index > last) parts.push({ t: s.slice(last, m.index), gap: false });
    parts.push({ t: m[1], gap: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) parts.push({ t: s.slice(last), gap: false });
  return parts;
}
// Was auf der Vorderseite einer Karte steht (normale Karte: einfach die Frage)
function cardFront(c) { return hasCloze(c.q) ? clozeFront(c.q) : c.q; }

/* ---------------------------------------------------------------------
   Notenrechner (Noten 1–6, 1 = sehr gut). Schriftliche Noten zählen doppelt (w = 2).
   --------------------------------------------------------------------- */
const GRADE_SUB_MAX = 40;

// "2", "2+", "2-", "2,5", "2.5", "2-3" → Zahl; Unsinn → null
function parseGrade(text) {
  const s = String(text || '').trim().replace(',', '.').replace(/\s+/g, '');
  let m = /^([1-6])\s*([+-])$/.exec(s);
  if (m) return clamp(Number(m[1]) + (m[2] === '+' ? -0.25 : 0.25), 1, 6);
  m = /^([1-5])-([2-6])$/.exec(s); // "2-3" = zwischen 2 und 3
  if (m && Number(m[2]) === Number(m[1]) + 1) return Number(m[1]) + 0.5;
  if (!/^\d(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= 6 ? n : null;
}

function cleanGrades(x) {
  return (Array.isArray(x) ? x : []).filter(g => g && typeof g === 'object').map(g => ({
    id: typeof g.id === 'string' && g.id ? g.id : uid(),
    sub: String(g.sub || '').trim().slice(0, GRADE_SUB_MAX),
    n: Number(g.n),
    w: g.w === 2 ? 2 : 1
  })).filter(g => g.sub && Number.isFinite(g.n) && g.n >= 1 && g.n <= 6)
    .map(g => ({ ...g, n: Math.round(g.n * 100) / 100 }));
}

// Gewichteter Durchschnitt, auf 2 Stellen gerundet (null, wenn keine Noten)
function gradeAvg(list) {
  const w = list.reduce((s, g) => s + g.w, 0);
  if (!w) return null;
  return Math.round(list.reduce((s, g) => s + g.n * g.w, 0) / w * 100) / 100;
}

// Pro Fach: Durchschnitt und Anzahl; dazu der Gesamtschnitt (Mittel der Fächer)
function gradeStats(grades) {
  const subs = [...new Set(grades.map(g => g.sub))].sort((a, b) => a.localeCompare(b, 'de'));
  const list = subs.map(sub => {
    const gs = grades.filter(g => g.sub === sub);
    return { sub, avg: gradeAvg(gs), n: gs.length, grades: gs };
  });
  const all = list.length ? Math.round(list.reduce((s, x) => s + x.avg, 0) / list.length * 100) / 100 : null;
  return { subs: list, all };
}

// Welche Note braucht man in der nächsten Arbeit (Gewicht w), damit der Schnitt höchstens "target" ist?
// Ergebnis: { need, state }; state 'ok' = machbar, 'safe' = jede Note reicht, 'no' = nicht mehr zu schaffen
function neededGrade(list, target, w) {
  const sum = list.reduce((s, g) => s + g.n * g.w, 0);
  const W = list.reduce((s, g) => s + g.w, 0);
  const need = (target * (W + w) - sum) / w;
  if (need >= 6) return { need: 6, state: 'safe' };
  if (need < 1) return { need: Math.round(need * 100) / 100, state: 'no' };
  return { need: Math.floor(need * 10 + 1e-9) / 10, state: 'ok' }; // abrunden: lieber etwas strenger
}

/* ---------------------------------------------------------------------
   Suche über alles: Karten, Notizen, Mindmaps, Hefte, Prüfungen, Aufgaben, Epochen, Noten
   --------------------------------------------------------------------- */
// Klein, ohne Akzente: "Ärger" findet man mit "arger", "élève" mit "eleve"
function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

// Ausschnitt um die Fundstelle (ca. 80 Zeichen)
function snippet(text, query, len = 80) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  const i = fold(s).indexOf(fold(query));
  if (i < 0 || s.length <= len) return s.slice(0, len) + (s.length > len ? '…' : '');
  const start = Math.max(0, i - Math.floor(len / 3));
  return (start > 0 ? '…' : '') + s.slice(start, start + len) + (start + len < s.length ? '…' : '');
}

function searchAll(s, query, max = 30) {
  const q = fold(query).trim();
  if (q.length < 2) return [];
  const words = q.split(/\s+/);
  const hit = text => { const f = fold(text); return words.every(w => f.includes(w)); };
  const out = [];
  // text = wird durchsucht; shown = was als zweite Zeile erscheint (Standard: Ausschnitt aus text)
  const add = (kind, id, title, text, extra = {}, shown = null) => {
    if (hit(title + ' ' + text)) out.push({ kind, id, title: String(title || ''), sub: shown !== null ? shown : snippet(text, words[0]), ...extra });
  };
  s.cards.forEach(c => add('card', c.id, cardFront(c), c.a + ' ' + c.q.replace(CLOZE_RE, '$1'), { deck: c.deck }, snippet(c.a, words[0])));
  s.notes.forEach(n => add('note', n.id, n.t, [n.x, n.cue, n.body, n.sum].join(' ')));
  (s.maps || []).forEach(m => add('map', m.id, m.title, (m.nodes || []).map(x => x.text).join(' · ')));
  (s.hefte || []).forEach(h => add('heft', h.id, h.name, ''));
  (s.konspekte || []).forEach(k => {
    const h = (s.hefte || []).find(x => x.id === k.heft);
    add('kon', k.id, k.title, h ? h.name : '');
  });
  s.exams.forEach(e => add('exam', e.id, e.t, e.deck, { d: e.d }));
  s.tasks.forEach(x => add('task', x.id, x.t, '', { d: x.d }));
  s.epochen.forEach(ep => add('epoch', ep.id, ep.name, ep.deck, { d: ep.from }));
  [...new Set((s.grades || []).map(g => g.sub))].forEach(sub => add('grade', sub, sub, ''));
  return out.slice(0, max);
}

/* ---------------------------------------------------------------------
   Einführung beim ersten Start: nur für neue Nutzer (noch keine eigenen Daten)
   --------------------------------------------------------------------- */
const INTRO_STEPS = ['welcome', 'cards', 'write', 'plan'];
function isFreshStart(s) {
  return !s.cards.length && !s.notes.length && !s.tasks.length && !s.exams.length &&
    !s.epochen.length && !(s.maps || []).length && !(s.hefte || []).length && !Object.keys(s.log || {}).length;
}

// Nur in Node (Tests): Funktionen exportieren. Im Browser gibt es "module" nicht.
if (typeof module !== 'undefined') {
  module.exports = {
    LANG_IDS,
    cleanKurse, PP_MAX, cleanPpLog, cleanA11y, EVENT_MAX, cleanEvents, nextOccurrence, countdown,
    DUEL_N, DUEL_TEXT, DUEL_MAX, makeDuel, duelId, cleanDuel, duelPack, cleanDuelReply, cleanDuels, duelWinner, upsertDuel,
    WORLD_ITEMS, cleanWorld, worldCoins, worldBuy, worldUse,
    RES_MAX, resultPack, cleanResult, cleanResults, addResult, resultStats, resultsToCSV, parseCardLines,
    SKETCH_W, SKETCH_H, SKETCH_COLORS, SKETCH_MAX_STROKES, SKETCH_MAX_POINTS, cleanSketch, sketchSvg,
    CLOZE_GAP, hasCloze, clozeWords, clozeAnswer, clozeFront, clozeParts, cardFront,
    parseGrade, cleanGrades, gradeAvg, gradeStats, neededGrade, fold, snippet, searchAll, INTRO_STEPS, isFreshStart,
    TEST_MIN, FEEDBACK_MAIL, FB_MAX, parseTestHash, cleanTest, testLeft, testUsed, feedbackMail, mailtoLink, FEEDBACK_FORM, KURS_FEEDBACK_FORM, feedbackFormUrl,
    AMBIENTS, STREAK_MILESTONES, SPRINT_SEC, cleanGame, cleanPetName, levelXp, petLevel, petStage, lastActive, petMood, hashStr, bossLook, weakCards, bossPick, bossHit, bossHeal, sprintLeft, sprintNext, recordKey,
    isoDate, parseIso, today, addDays, daysBetween, uid, INTERVALS,
    rateCard, dueCards, shuffle, makeQuiz, parseCSV, cardsFromCSV, cardsToCSV,
    streak, total, achievements, examPlan, deckStats, greetingKey, migrate,
    FOCUS_OPTIONS, breakFor, subjectMinutes, monthGrid, onlyNew, dailyPlan, MIN_PER_CARD, weekStart, calendarDay, epochStatus, currentEpoch, epochsOn, prioritize, cueToCards, parsePoints, feynmanScore, feynmanRating, applyFeynman,
    MAP_W, MAP_H, MAP_COLORS, cleanHefte,
    TRANSFER_CHUNK, TRANSFER_MAX, DECK_LIMITS, deckShareData, validateDeck, encodeDeck, decodeDeck, parseDeckFile, pageBase, shareUrls, deckSlug, importDeckCards, printSheets, printSize, transferData, transferSummary, applyTransfer, splitChunks, parseTransferHash, encodeTransfer, decodeTransfer, clamp, wrapText, nodeSize, moveNode, removeNode, toggleLink, cleanMap
  };
}
