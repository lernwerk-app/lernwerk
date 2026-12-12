const test = require('node:test');
const assert = require('node:assert');
const L = require('../logic.js');

test('Lückenkarten: Vorderseite, Wörter, Antwort, Stücke', () => {
  const q = 'Die Hauptstadt von {{Frankreich}} ist {{ Paris }}.';
  assert.ok(L.hasCloze(q));
  assert.ok(!L.hasCloze('Was ist {das}?') && !L.hasCloze('{{}}'));
  assert.equal(L.clozeFront(q), 'Die Hauptstadt von […] ist […].');
  assert.deepEqual(L.clozeWords(q), ['Frankreich', 'Paris']);
  assert.equal(L.clozeAnswer(q), 'Frankreich · Paris');
  assert.deepEqual(L.clozeParts('A {{b}} c').map(p => [p.t, p.gap]), [['A ', false], ['b', true], [' c', false]]);
  assert.equal(L.cardFront({ q: 'Normal?' }), 'Normal?');
});

test('Lückenkarten: Quiz zeigt die Lücke, CSV füllt die Antwort', () => {
  const cards = ['a', 'b', 'c'].map((x, i) => ({ id: x, q: 'Frage ' + x, a: 'Antwort ' + x }))
    .concat([{ id: 'z', q: 'Wasser ist {{H2O}}', a: 'H2O' }]);
  const quiz = L.makeQuiz(cards, () => 0.5);
  assert.equal(quiz.find(x => x.id === 'z').q, 'Wasser ist […]');
  assert.deepEqual(L.cardsFromCSV('{{Berlin}} ist eine Stadt;;Erdkunde', 'X'), [{ q: '{{Berlin}} ist eine Stadt', a: 'Berlin', deck: 'Erdkunde' }]);
});

test('Noten lesen', () => {
  assert.equal(L.parseGrade('2'), 2);
  assert.equal(L.parseGrade('2+'), 1.75);
  assert.equal(L.parseGrade('3-'), 3.25);
  assert.equal(L.parseGrade('1+'), 1);
  assert.equal(L.parseGrade('6-'), 6);
  assert.equal(L.parseGrade('2,5'), 2.5);
  assert.equal(L.parseGrade('2-3'), 2.5);
  for (const bad of ['', '0', '7', 'gut', '2-4', '2.555', '<b>']) assert.equal(L.parseGrade(bad), null, bad);
});

test('Noten: Durchschnitt, Fächer, benötigte Note', () => {
  const g = L.cleanGrades([
    { sub: 'Mathe', n: 2, w: 2 }, { sub: 'Mathe', n: 3, w: 1 }, { sub: 'Deutsch', n: 1.75, w: 1 },
    { sub: '', n: 2 }, { sub: 'X', n: 9 }, null, { sub: 'Bio', n: 'zwei' }
  ]);
  assert.equal(g.length, 3);
  assert.equal(L.gradeAvg(g.filter(x => x.sub === 'Mathe')), 2.33);
  const st = L.gradeStats(g);
  assert.deepEqual(st.subs.map(x => [x.sub, x.avg, x.n]), [['Deutsch', 1.75, 1], ['Mathe', 2.33, 2]]);
  assert.equal(st.all, 2.04);
  const m = g.filter(x => x.sub === 'Mathe'); // Summe 7, Gewicht 3
  assert.deepEqual(L.neededGrade(m, 2, 2), { need: 1.5, state: 'ok' });   // (2·5 − 7) / 2 = 1,5
  assert.deepEqual(L.neededGrade(m, 1, 1).state, 'no');
  assert.deepEqual(L.neededGrade(m, 4, 1).state, 'safe');
  assert.deepEqual(L.neededGrade([], 2.5, 2), { need: 2.5, state: 'ok' });
});

test('Migration: Version 9 mit leerer Notenliste', () => {
  const s = L.migrate({ v: 8, cards: [] }, '2026-01-01');
  assert.equal(s.v, 11);
  assert.deepEqual(s.grades, []);
  assert.deepEqual(L.migrate({ grades: [{ id: 'g1', sub: 'Mathe', n: 2.5, w: 2 }] }, '2026-01-01').grades, [{ id: 'g1', sub: 'Mathe', n: 2.5, w: 2 }]);
});

test('Suche: über alles, ohne Akzente, mehrere Wörter', () => {
  const s = L.migrate({
    cards: [{ id: 'c1', q: 'Hauptstadt von {{Frankreich}}', a: 'Frankreich', deck: 'Erdkunde' }, { id: 'c2', q: 'Zelle', a: 'Zellkern' }],
    notes: [{ id: 'n1', t: 'Französische Revolution', x: 'Im Jahr 1789 begann die Revolution in Paris.' }],
    exams: [{ id: 'e1', t: 'Mathe-Arbeit', d: '2026-02-01' }],
    tasks: [{ id: 't1', t: 'Vokabeln élève lernen', d: '2026-01-02' }],
    hefte: [{ id: 'h1', name: 'Biologie' }], konspekte: [{ id: 'k1', heft: 'h1', title: 'Die Zelle' }],
    grades: [{ sub: 'Mathe', n: 2 }]
  }, '2026-01-01');
  assert.deepEqual(L.searchAll(s, 'zell').map(r => r.kind + ':' + r.id), ['card:c2', 'kon:k1']);
  assert.deepEqual(L.searchAll(s, 'eleve').map(r => r.id), ['t1']);
  assert.deepEqual(L.searchAll(s, 'revolution paris').map(r => r.id), ['n1']);
  assert.deepEqual(L.searchAll(s, 'mathe').map(r => r.kind), ['exam', 'grade']);
  const c = L.searchAll(s, 'frankreich')[0];
  assert.equal(c.title, 'Hauptstadt von […]');
  assert.deepEqual(L.searchAll(s, 'a'), []); // zu kurz
  assert.match(L.snippet('x '.repeat(100) + 'Treffer hier ' + 'y '.repeat(100), 'treffer'), /^….*Treffer hier.*…$/);
});

test('Einführung nur bei neuem Start', () => {
  assert.ok(L.isFreshStart(L.migrate({}, '2026-01-01')));
  assert.ok(!L.isFreshStart(L.migrate({ notes: [{ t: 'x' }] }, '2026-01-01')));
  assert.ok(!L.isFreshStart(L.migrate({ log: { '2026-01-01': { c: 1, m: 0 } } }, '2026-01-01')));
});
