// Tests für Probeprüfung, Arbeitsblätter und Labor (ueben.js)
const test = require('node:test');
const assert = require('node:assert');
const U = require('../ueben.js');

test('Antworten prüfen: Artikel, Akzente, Tippfehler, mehrere Lösungen', () => {
  assert.equal(U.answerMatch('Hund', 'der Hund'), 'right');
  assert.equal(U.answerMatch('the dog', 'dog / hound'), 'right');
  assert.equal(U.answerMatch('ecole', 'l’école'), 'right');
  assert.equal(U.answerMatch('Photosyntese', 'Photosynthese'), 'close');
  assert.equal(U.answerMatch('Katze', 'Hund'), 'wrong');
  assert.equal(U.answerMatch('', 'Hund'), 'wrong');
  assert.equal(U.answerMatch('cat', 'car'), 'wrong'); // kurze Wörter: kein Tippfehler-Bonus
  assert.equal(U.editDistance('kitten', 'sitting'), 3);
});

test('Noten 1–6 nach Prozent', () => {
  assert.deepEqual([100, 92, 91, 81, 80, 67, 66, 50, 49, 30, 29, 0].map(U.gradeFor), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
});

test('Probeprüfung aus Karten: Arten im Wechsel, Auswertung', () => {
  const cards = 'abcdefgh'.split('').map((x, i) => ({ id: 'c' + i, q: 'Frage ' + x, a: 'Antwort ' + x }));
  const tasks = U.examFromCards(cards, 6, ['mc', 'type', 'tf'], U.seeded(7));
  assert.deepEqual(tasks.map(t => t.kind), ['mc', 'type', 'tf', 'mc', 'type', 'tf']);
  assert.equal(tasks[0].options.length, 4);
  assert.ok(tasks[0].options.includes(tasks[0].a));
  const answers = tasks.map(t => t.kind === 'mc' ? t.options.indexOf(t.a) : t.kind === 'tf' ? (t.truth ? 'yes' : 'no') : t.a);
  assert.deepEqual(U.examScore(tasks, answers), { ok: [true, true, true, true, true, true], right: 6, n: 6, pct: 100, grade: 1 });
  assert.equal(U.examScore(tasks, []).grade, 6);
  assert.equal(U.examFromCards(cards.slice(0, 3), 5, ['mc']), null);
  // gleicher Startwert → gleiche Prüfung
  assert.deepEqual(U.examFromCards(cards, 6, ['mc'], U.seeded(3)), U.examFromCards(cards, 6, ['mc'], U.seeded(3)));
});

test('Kreuzworträtsel: Wörter kreuzen sich, Buchstaben passen, Nummern stimmen', () => {
  const items = ['Photosynthese', 'Chlorophyll', 'Sauerstoff', 'Zucker', 'Licht', 'Wasser', 'Blatt', 'Wurzel'].map(w => ({ word: w, clue: 'Hinweis ' + w }));
  const cw = U.crossword(items, U.seeded(5));
  assert.ok(cw && cw.words.length >= 4);
  for (const w of cw.words) {
    for (let i = 0; i < w.word.length; i++) {
      const x = w.dir === 'a' ? w.x + i : w.x, y = w.dir === 'a' ? w.y : w.y + i;
      assert.equal(cw.cells[y][x], w.word[i]);
    }
  }
  assert.equal(cw.words[0].n, 1);
  assert.equal(U.puzzleWord('Größe'), 'GROESSE');
  assert.equal(U.puzzleWord('zwei Wörter'), '');
});

test('Wortsuche: alle gelegten Wörter stehen im Raster', () => {
  const ws = U.wordSearch(['Hund', 'Katze', 'Maus', 'Vogel', 'Fisch'], U.seeded(11));
  assert.ok(ws.words.length >= 4);
  for (const w of ws.words) {
    const s = [...w.word].map((_, i) => ws.grid[w.y + w.dy * i][w.x + w.dx * i]).join('');
    assert.equal(s, w.word);
  }
});

test('Stromkreis: Reihe und parallel', () => {
  assert.deepEqual(U.circuit('reihe', 12, 2, 4), { R: 6, I: 2, U1: 4, U2: 8, I1: 2, I2: 2, P: 24 });
  const p = U.circuit('parallel', 12, 4, 12);
  assert.deepEqual([p.R, p.I, p.I1, p.I2, p.U1], [3, 4, 3, 1, 12]);
  assert.equal(U.circuit('reihe', 12, 0, 4), null);
});

test('Funktionen: Nullstellen und Scheitel', () => {
  assert.deepEqual(U.linInfo(2, -4), { zero: 2, yInt: -4 });
  assert.deepEqual(U.quadInfo(1, 2, -4).zeros, [0, 4]);
  assert.deepEqual(U.quadInfo(1, 0, 1).zeros, []);
  assert.deepEqual(U.quadInfo(-1, 3, 0).zeros, [3]);
});

test('Reaktionsgleichungen: Formeln lesen, Lösungen stimmen', () => {
  assert.deepEqual(U.parseFormula('Ca(OH)2'), { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(U.parseFormula('C6H12O6'), { C: 6, H: 12, O: 6 });
  assert.throws(() => U.parseFormula('xy'));
  for (const r of U.REACTIONS) {
    const left = r.sol.slice(0, r.l.length), right = r.sol.slice(r.l.length);
    assert.ok(U.isBalanced(r, left, right), r.id);
    assert.equal(r.n.length, 3);
  }
  assert.equal(U.isBalanced(U.REACTIONS[0], [1, 1], [1]), false);
  assert.equal(U.subFormula('H2O'), 'H₂O');
});

test('Vokabeln: Themen vollständig, Konjugation, j’', () => {
  const V = require('../vokabeln.js');
  for (const tp of V.VOK_TOPICS) {
    assert.equal(tp.n.length, 3);
    for (const l of ['en', 'fr']) { assert.equal(tp[l].length, 15, tp.id + l); for (const w of tp[l]) assert.equal(w.length, 2); }
  }
  assert.equal(V.EN_IRREGULAR.length, 40);
  assert.deepEqual(V.frConjugate('parler'), ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent']);
  assert.deepEqual(V.frConjugate('finir'), ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent']);
  assert.deepEqual(V.frConjugate('vendre'), ['vends', 'vends', 'vend', 'vendons', 'vendez', 'vendent']);
  assert.equal(V.frConjugate('être')[3], 'sommes');
  assert.equal(V.frSubject(0, 'ai'), 'j’');
  assert.equal(V.frSubject(0, 'suis'), 'je ');
  const c = V.vokCards('schule', 'en');
  assert.equal(c.length, 15);
  assert.equal(require('../ueben.js').answerMatch('notebook', c[4].a), 'right');
});
