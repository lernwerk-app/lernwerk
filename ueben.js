/* =====================================================================
   LernWerk – ueben.js
   Reine Funktionen (ohne Browser) für:
   1. Probeprüfung: Aufgaben bauen, Antworten prüfen, Note 1–6
   2. Arbeitsblätter: Kreuzworträtsel, Wortsuche, Zuordnung, Test
   3. Labor: Stromkreis, Funktionen, Reaktionsgleichungen
   Läuft im Browser (normales <script>) und in Node (Tests).
   ===================================================================== */

/* ---------- Zufall mit Startwert (gleicher Startwert = gleiches Blatt, z. B. Variante A/B) ---------- */
function seeded(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => { // mulberry32
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mix(list, rnd) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------- 1. Probeprüfung ---------- */
// Text für den Vergleich: klein, ohne Akzente, ohne Satzzeichen, einfache Leerzeichen
function normAnswer(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
// Abstand zwischen zwei Wörtern (wie viele Buchstaben man ändern muss)
function editDistance(a, b) {
  if (a === b) return 0;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}
// Eingetippte Antwort prüfen: 'right', 'close' (kleiner Tippfehler, zählt als richtig) oder 'wrong'.
// Mehrere erlaubte Antworten können mit „/“ oder „;“ getrennt sein (z. B. „the dog / dog“).
function answerMatch(given, right) {
  const g = normAnswer(given);
  if (!g) return 'wrong';
  const options = String(right || '').split(/[\/;]/).map(normAnswer).filter(Boolean);
  // Artikel am Anfang sind egal („der Hund“ = „Hund“, „the dog“ = „dog“)
  const strip = s => s.replace(/^(der|die|das|ein|eine|the|a|an|le|la|les|l|un|une|to)\s+/, '');
  for (const o of options) {
    if (g === o || strip(g) === strip(o)) return 'right';
  }
  for (const o of options) {
    const tol = strip(o).length >= 8 ? 2 : strip(o).length >= 4 ? 1 : 0;
    if (tol && editDistance(strip(g), strip(o)) <= tol) return 'close';
  }
  return 'wrong';
}
// Note aus Prozent (Beispiel-Notenschlüssel, wie er an vielen Schulen benutzt wird)
const GRADE_STEPS = [[92, 1], [81, 2], [67, 3], [50, 4], [30, 5], [0, 6]];
function gradeFor(pct) {
  for (const [min, g] of GRADE_STEPS) if (pct >= min) return g;
  return 6;
}
/* Aufgaben aus Karten bauen. Arten: 'mc' (4 Antworten), 'type' (eintippen), 'tf' (stimmt das?).
   cards: Karten mit Antwort; n: Anzahl; kinds: erlaubte Arten. Ergebnis: [{ kind, q, a, options?, shown? }] */
function examFromCards(cards, n, kinds, rnd = Math.random) {
  const usable = cards.filter(c => c.a && c.a.trim());
  const answers = [...new Set(usable.map(c => c.a.trim()))];
  if (usable.length < 4 || answers.length < 4 || !kinds.length) return null;
  return mix(usable, rnd).slice(0, n).map((c, i) => {
    const q = typeof cardFront === 'function' ? cardFront(c) : c.q;
    const a = c.a.trim();
    const kind = kinds[i % kinds.length];
    const wrong = mix(answers.filter(x => x !== a), rnd);
    if (kind === 'mc') return { kind, id: c.id, q, a, options: mix([a, ...wrong.slice(0, 3)], rnd) };
    if (kind === 'tf') {
      const truth = rnd() < 0.5;
      return { kind, id: c.id, q, a, shown: truth ? a : wrong[0], truth };
    }
    return { kind: 'type', id: c.id, q, a };
  });
}
// Eine Aufgabe auswerten: true / false (bei 'type' zählt auch ein kleiner Tippfehler)
function examCheck(task, answer) {
  if (answer === undefined || answer === null || answer === '') return false;
  if (task.kind === 'mc') return task.options[answer] === task.a;
  if (task.kind === 'tf') return (answer === 'yes') === task.truth;
  return answerMatch(answer, task.a) !== 'wrong';
}
function examScore(tasks, answers) {
  const ok = tasks.map((task, i) => examCheck(task, answers[i]));
  const right = ok.filter(Boolean).length;
  const pct = tasks.length ? Math.round(right / tasks.length * 100) : 0;
  return { ok, right, n: tasks.length, pct, grade: gradeFor(pct) };
}

/* ---------- 2. Arbeitsblätter ---------- */
// Nur Buchstaben, groß, für Rätsel (ä → AE usw.). Leer, wenn das Wort nicht passt.
function puzzleWord(s, max = 14) {
  const w = String(s || '').trim().toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS')
    .normalize('NFD').replace(/[̀-ͯ]/g, '');
  return /^[A-Z]{3,}$/.test(w) && w.length <= max ? w : '';
}
/* Kreuzworträtsel: Wörter werden nacheinander so gelegt, dass sie sich kreuzen.
   items: [{ word, clue }] → { w, h, cells: [[Buchstabe|null]], words: [{ word, clue, x, y, dir: 'a'|'d', n }] } */
function crossword(items, rnd = Math.random, size = 15) {
  const list = mix(items.filter(it => puzzleWord(it.word, size)), rnd)
    .map(it => ({ ...it, word: puzzleWord(it.word, size) }))
    .sort((a, b) => b.word.length - a.word.length).slice(0, 16);
  if (list.length < 2) return null;
  const S = 40; // Arbeitsfläche, wird am Ende zugeschnitten
  const grid = Array.from({ length: S }, () => Array(S).fill(null));
  const placed = [];
  const get = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? null : grid[y][x]);
  const fits = (w, x, y, dir) => {
    const dx = dir === 'a' ? 1 : 0, dy = dir === 'a' ? 0 : 1;
    if (get(x - dx, y - dy) || get(x + dx * w.length, y + dy * w.length)) return -1; // Anfang/Ende frei
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const cx = x + dx * i, cy = y + dy * i;
      if (cx < 0 || cy < 0 || cx >= S || cy >= S) return -1;
      const c = grid[cy][cx];
      if (c) { if (c !== w[i]) return -1; cross++; continue; }
      // Nachbarn quer zur Richtung müssen frei sein (sonst entstehen falsche Wörter)
      if (get(cx + dy, cy + dx) || get(cx - dy, cy - dx)) return -1;
    }
    return cross;
  };
  const put = (it, x, y, dir) => {
    const dx = dir === 'a' ? 1 : 0, dy = dir === 'a' ? 0 : 1;
    for (let i = 0; i < it.word.length; i++) grid[y + dy * i][x + dx * i] = it.word[i];
    placed.push({ word: it.word, clue: it.clue, x, y, dir });
  };
  put(list[0], Math.floor((S - list[0].word.length) / 2), Math.floor(S / 2), 'a');
  for (const it of list.slice(1)) {
    let best = null;
    for (const p of placed) {
      for (let i = 0; i < p.word.length; i++) {
        for (let j = 0; j < it.word.length; j++) {
          if (p.word[i] !== it.word[j]) continue;
          const dir = p.dir === 'a' ? 'd' : 'a';
          const px = p.dir === 'a' ? p.x + i : p.x, py = p.dir === 'a' ? p.y : p.y + i;
          const x = dir === 'a' ? px - j : px, y = dir === 'a' ? py : py - j;
          const c = fits(it.word, x, y, dir);
          if (c > 0 && (!best || c > best.c || (c === best.c && rnd() < 0.3))) best = { x, y, dir, c };
        }
      }
    }
    if (best) put(it, best.x, best.y, best.dir);
  }
  if (placed.length < 2) return null;
  // zuschneiden
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (const p of placed) {
    const ex = p.dir === 'a' ? p.x + p.word.length - 1 : p.x, ey = p.dir === 'a' ? p.y : p.y + p.word.length - 1;
    x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, ex); y1 = Math.max(y1, ey);
  }
  const cells = [];
  for (let y = y0; y <= y1; y++) cells.push(grid[y].slice(x0, x1 + 1));
  // Nummern: von oben links nach unten rechts
  const starts = [...new Set(placed.map(p => (p.y - y0) * 1000 + (p.x - x0)))].sort((a, b) => a - b);
  const words = placed.map(p => ({ ...p, x: p.x - x0, y: p.y - y0, n: starts.indexOf((p.y - y0) * 1000 + (p.x - x0)) + 1 }))
    .sort((a, b) => a.n - b.n);
  return { w: x1 - x0 + 1, h: y1 - y0 + 1, cells, words, skipped: list.length - placed.length };
}
/* Wortsuche: Wörter waagerecht, senkrecht oder diagonal (nicht rückwärts – für Klasse 5–10 fair genug) */
function wordSearch(words, rnd = Math.random, size = 12) {
  const list = [...new Set(words.map(w => puzzleWord(w, size)).filter(Boolean))].sort((a, b) => b.length - a.length).slice(0, 14);
  if (list.length < 2) return null;
  const grid = Array.from({ length: size }, () => Array(size).fill(''));
  const dirs = [[1, 0], [0, 1], [1, 1]];
  const placed = [];
  for (const w of list) {
    let done = false;
    for (let tries = 0; tries < 200 && !done; tries++) {
      const [dx, dy] = dirs[Math.floor(rnd() * dirs.length)];
      const x = Math.floor(rnd() * (size - dx * (w.length - 1)));
      const y = Math.floor(rnd() * (size - dy * (w.length - 1)));
      let ok = true;
      for (let i = 0; i < w.length && ok; i++) { const c = grid[y + dy * i][x + dx * i]; if (c && c !== w[i]) ok = false; }
      if (!ok) continue;
      for (let i = 0; i < w.length; i++) grid[y + dy * i][x + dx * i] = w[i];
      placed.push({ word: w, x, y, dx, dy });
      done = true;
    }
  }
  const ABC = 'ABCDEFGHIJKLMNOPRSTUVWZ'; // ohne seltene Buchstaben (Q, X, Y) – sieht natürlicher aus
  const filled = grid.map(row => row.map(c => c || ABC[Math.floor(rnd() * ABC.length)]));
  return { size, grid: filled, words: placed };
}

/* ---------- 3. Labor ---------- */
// Stromkreis mit Spannungsquelle U und zwei Widerständen in Reihe oder parallel
function circuit(mode, U, R1, R2) {
  if (!(U >= 0) || !(R1 > 0) || !(R2 > 0)) return null;
  const r = x => Math.round(x * 1000) / 1000;
  if (mode === 'reihe') {
    const R = R1 + R2, I = U / R;
    return { R: r(R), I: r(I), U1: r(I * R1), U2: r(I * R2), I1: r(I), I2: r(I), P: r(U * I) };
  }
  const R = 1 / (1 / R1 + 1 / R2), I1 = U / R1, I2 = U / R2;
  return { R: r(R), I: r(I1 + I2), U1: r(U), U2: r(U), I1: r(I1), I2: r(I2), P: r(U * (I1 + I2)) };
}
// Funktionen: Werte, Nullstellen, Scheitel
function linInfo(m, b) {
  return { zero: m === 0 ? null : -b / m, yInt: b };
}
function quadInfo(a, d, e) {
  // y = a(x − d)² + e → Nullstellen, wenn −e/a ≥ 0
  if (a === 0) return { vertex: [d, e], zeros: [] };
  const q = -e / a;
  const zeros = q < 0 ? [] : q === 0 ? [d] : [d - Math.sqrt(q), d + Math.sqrt(q)];
  return { vertex: [d, e], zeros, yInt: a * d * d + e };
}
// Summenformel lesen: „Ca(OH)2“ → { Ca: 1, O: 2, H: 2 }
function parseFormula(f) {
  const s = String(f).replace(/[₀-₉]/g, ch => String(ch.charCodeAt(0) - 0x2080));
  let i = 0;
  const num = () => { let n = ''; while (i < s.length && /\d/.test(s[i])) n += s[i++]; return n ? Number(n) : 1; };
  const group = () => {
    const out = {};
    while (i < s.length && s[i] !== ')') {
      let part;
      if (s[i] === '(') { i++; part = group(); if (s[i] !== ')') throw new Error('Klammer fehlt'); i++; }
      else {
        const m = /^[A-Z][a-z]?/.exec(s.slice(i));
        if (!m) throw new Error('Ungültig: ' + f);
        i += m[0].length; part = { [m[0]]: 1 };
      }
      const k = num();
      for (const el in part) out[el] = (out[el] || 0) + part[el] * k;
    }
    return out;
  };
  const res = group();
  if (i !== s.length) throw new Error('Ungültig: ' + f);
  return res;
}
// Atome auf einer Seite zählen: Stoffe mit Koeffizienten
function sideCount(formulas, coeffs) {
  const out = {};
  formulas.forEach((f, k) => {
    const c = parseFormula(f);
    for (const el in c) out[el] = (out[el] || 0) + c[el] * (coeffs[k] || 0);
  });
  return out;
}
function isBalanced(reaction, left, right) {
  if ([...left, ...right].some(c => !(c >= 1))) return false;
  const a = sideCount(reaction.l, left), b = sideCount(reaction.r, right);
  const els = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const el of els) if (a[el] !== b[el]) return false;
  return true;
}
// Reaktionen zum Ausgleichen (Lösung = kleinste ganze Zahlen)
const REACTIONS = [
  { id: 'h2o', l: ['H2', 'O2'], r: ['H2O'], sol: [2, 1, 2], n: ['Knallgas-Reaktion', 'Hydrogen burns', 'Combustion de l’hydrogène'] },
  { id: 'mgo', l: ['Mg', 'O2'], r: ['MgO'], sol: [2, 1, 2], n: ['Magnesium verbrennt', 'Magnesium burns', 'Combustion du magnésium'] },
  { id: 'nacl', l: ['Na', 'Cl2'], r: ['NaCl'], sol: [2, 1, 2], n: ['Kochsalz entsteht', 'Making table salt', 'Formation du sel'] },
  { id: 'ch4', l: ['CH4', 'O2'], r: ['CO2', 'H2O'], sol: [1, 2, 1, 2], n: ['Methan verbrennt', 'Methane burns', 'Combustion du méthane'] },
  { id: 'fe2o3', l: ['Fe', 'O2'], r: ['Fe2O3'], sol: [4, 3, 2], n: ['Eisen rostet', 'Iron rusts', 'Le fer rouille'] },
  { id: 'nh3', l: ['N2', 'H2'], r: ['NH3'], sol: [1, 3, 2], n: ['Ammoniak-Synthese', 'Making ammonia', 'Synthèse de l’ammoniac'] },
  { id: 'al2o3', l: ['Al', 'O2'], r: ['Al2O3'], sol: [4, 3, 2], n: ['Aluminium oxidiert', 'Aluminium oxidises', 'Oxydation de l’aluminium'] },
  { id: 'c3h8', l: ['C3H8', 'O2'], r: ['CO2', 'H2O'], sol: [1, 5, 3, 4], n: ['Propan verbrennt', 'Propane burns', 'Combustion du propane'] },
  { id: 'photo', l: ['CO2', 'H2O'], r: ['C6H12O6', 'O2'], sol: [6, 6, 1, 6], n: ['Fotosynthese', 'Photosynthesis', 'Photosynthèse'] },
  { id: 'neutral', l: ['HCl', 'NaOH'], r: ['NaCl', 'H2O'], sol: [1, 1, 1, 1], n: ['Neutralisation', 'Neutralisation', 'Neutralisation'] },
  { id: 'caoh', l: ['Ca', 'H2O'], r: ['Ca(OH)2', 'H2'], sol: [1, 2, 1, 1], n: ['Calcium in Wasser', 'Calcium in water', 'Calcium dans l’eau'] },
  { id: 'kclo3', l: ['KClO3'], r: ['KCl', 'O2'], sol: [2, 2, 3], n: ['Kaliumchlorat zerfällt', 'Potassium chlorate decomposes', 'Décomposition du chlorate de potassium'] },
  { id: 'thermit', l: ['Fe2O3', 'Al'], r: ['Al2O3', 'Fe'], sol: [1, 2, 1, 2], n: ['Thermit-Reaktion', 'Thermite reaction', 'Réaction aluminothermique'] },
  { id: 'c2h6', l: ['C2H6', 'O2'], r: ['CO2', 'H2O'], sol: [2, 7, 4, 6], n: ['Ethan verbrennt', 'Ethane burns', 'Combustion de l’éthane'] }
];
// Formel mit tiefgestellten Zahlen für die Anzeige
function subFormula(f) { return String(f).replace(/\d/g, d => String.fromCharCode(0x2080 + Number(d))); }

if (typeof module !== 'undefined') {
  module.exports = { seeded, mix, normAnswer, editDistance, answerMatch, GRADE_STEPS, gradeFor, examFromCards, examCheck, examScore,
    puzzleWord, crossword, wordSearch, circuit, linInfo, quadInfo, parseFormula, sideCount, isBalanced, REACTIONS, subFormula };
}
