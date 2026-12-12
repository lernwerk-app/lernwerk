/* Automatische Tests für logic.js
   Starten mit:  npm test
   Jeder test() prüft eine Sache. assert.equal(a, b) bricht ab, wenn a ≠ b. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');

// Ein "Zufall", der immer gleich ist → Tests liefern immer dasselbe Ergebnis
function fakeRandom() {
  let x = 0.123;
  return () => (x = (x * 9301 + 0.49297) % 1);
}

test('Datum: Tage addieren, auch über Monats- und Jahresgrenzen', () => {
  assert.equal(L.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(L.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(L.daysBetween('2026-12-06', '2026-12-20'), 14);
  assert.equal(L.daysBetween('2026-03-28', '2026-03-30'), 2); // Zeitumstellung
});

test('Lernkartei: Gut = ein Fach weiter, Leicht = zwei, Nochmal = Fach 0', () => {
  const card = { id: 'x', q: 'Hund', a: 'dog', deck: 'Englisch', box: 1, due: '2026-12-06' };
  const day = '2026-12-06';
  assert.deepEqual([L.rateCard(card, 'good', day).box, L.rateCard(card, 'good', day).due], [2, '2026-12-09']);
  assert.deepEqual([L.rateCard(card, 'easy', day).box, L.rateCard(card, 'easy', day).due], [3, '2026-12-13']);
  assert.deepEqual([L.rateCard(card, 'again', day).box, L.rateCard(card, 'again', day).due], [0, day]);
  assert.equal(L.rateCard({ ...card, box: 5 }, 'easy', day).box, 5); // nicht über Fach 5
  assert.equal(card.box, 1); // Original bleibt unverändert
});

test('Lernkartei: nur fällige Karten werden gelernt', () => {
  const cards = [{ a: 'x', due: '2026-12-01' }, { a: 'x', due: '2026-12-06' }, { a: 'x', due: '2026-12-07' }];
  assert.equal(L.dueCards(cards, '2026-12-06').length, 2);
});

test('Quiz: braucht mindestens 4 verschiedene Antworten', () => {
  const three = ['a', 'b', 'b', 'c'].map((a, i) => ({ id: String(i), q: 'F' + i, a }));
  assert.equal(L.makeQuiz(three), null);
});

test('Quiz: max. 10 Fragen, 4 Optionen, richtige Antwort ist dabei, keine Doppelten', () => {
  const cards = Array.from({ length: 15 }, (_, i) => ({ id: String(i), q: 'F' + i, a: 'A' + i }));
  const qs = L.makeQuiz(cards, fakeRandom());
  assert.equal(qs.length, 10);
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.a));
    assert.equal(new Set(q.options).size, 4);
  }
});

test('CSV: Semikolon, Kopfzeile, Anführungszeichen und Zeilenumbruch im Feld', () => {
  const csv = 'Frage;Antwort;Stapel\r\n"Was ist ""H2O""?";Wasser;Chemie\n"Zwei\nZeilen";ok;\n\n';
  const cards = L.cardsFromCSV(csv, 'Allgemein');
  assert.equal(cards.length, 2);
  assert.deepEqual(cards[0], { q: 'Was ist "H2O"?', a: 'Wasser', deck: 'Chemie' });
  assert.deepEqual(cards[1], { q: 'Zwei\nZeilen', a: 'ok', deck: 'Allgemein' });
});

test('CSV: Komma als Trennzeichen, Zeilen ohne Antwort werden übersprungen', () => {
  const cards = L.cardsFromCSV('Hund,dog,Englisch\nnur Frage\n"a, b",c', 'X');
  assert.deepEqual(cards, [{ q: 'Hund', a: 'dog', deck: 'Englisch' }, { q: 'a, b', a: 'c', deck: 'X' }]);
});

test('CSV: Export und Import ergeben wieder dieselben Karten', () => {
  const cards = [{ q: 'a;b', a: 'sagt "hi"', deck: 'D' }, { q: 'x', a: 'y', deck: 'E' }];
  assert.deepEqual(L.cardsFromCSV(L.cardsToCSV(cards), 'Z'), cards);
});

test('Serie: zählt Tage in Folge, heute darf noch leer sein', () => {
  const log = { '2026-12-03': { c: 1, m: 0 }, '2026-12-04': { c: 0, m: 25 }, '2026-12-05': { c: 4, m: 0 } };
  assert.equal(L.streak(log, '2026-12-06'), 3); // heute noch nichts → ab gestern
  assert.equal(L.streak({ ...log, '2026-12-06': { c: 2, m: 0 } }, '2026-12-06'), 4);
  assert.equal(L.streak(log, '2026-12-08'), 0); // Lücke → Serie vorbei
});

test('Prüfungsplan: unsichere Karten auf die Tage verteilen', () => {
  const cards = [0, 1, 2, 3, 4].map(box => ({ box, deck: 'Bio' })).concat([{ box: 0, deck: 'Mathe' }]);
  assert.deepEqual(L.examPlan(cards, { d: '2026-12-08', deck: '' }, '2026-12-06'), { daysLeft: 2, weak: 4, perDay: 2 });
  assert.equal(L.examPlan(cards, { d: '2026-12-08', deck: 'Bio' }, '2026-12-06').weak, 3);
  assert.equal(L.examPlan(cards, { d: '2026-12-06', deck: '' }, '2026-12-06').perDay, 4); // Prüfung heute
});

test('Migration: alte oder kaputte Daten werden ergänzt, nichts geht verloren', () => {
  const old = { lang: 'en', cards: [{ id: 'k', deck: 'D', q: 'Q', a: 'A', box: 9, due: '2026-01-01' }],
    tasks: [{ id: 't', t: 'HA', d: '2026-12-07', done: true }], log: { '2026-12-05': { c: 1, m: 0 } }, goal: 30 };
  const s = L.migrate(old, '2026-12-06');
  assert.equal(s.lang, 'en');
  assert.equal(s.cards[0].box, 5); // auf gültigen Bereich begrenzt
  assert.equal(s.tasks[0].done, true);
  assert.equal(s.goal, 30);
  assert.equal(s.name, '');
  assert.deepEqual(s.exams, []);
  assert.equal(L.migrate(null, '2026-12-06').lang, 'de');
});

test('Begrüßung je nach Uhrzeit', () => {
  assert.equal(L.greetingKey(8), 'morning');
  assert.equal(L.greetingKey(14), 'day');
  assert.equal(L.greetingKey(21), 'evening');
});

test('Fokus: Pause passt zur Lernzeit', () => {
  assert.equal(L.breakFor(25), 5);
  assert.equal(L.breakFor(45), 10);
  assert.equal(L.breakFor(180), 15);
  assert.equal(L.FOCUS_OPTIONS[0], 25);
  assert.equal(L.FOCUS_OPTIONS.at(-1), 180);
});

test('Fokus: Minuten pro Fach zusammenzählen, ältere Tage ohne Fächer gehen auch', () => {
  const log = {
    '2026-12-05': { c: 0, m: 70, s: { Mathe: 25, Englisch: 45 } },
    '2026-12-06': { c: 0, m: 25, s: { Mathe: 25 } },
    '2026-12-01': { c: 3, m: 25 } // alte Daten ohne "s"
  };
  assert.deepEqual(L.subjectMinutes(log), [{ subject: 'Mathe', m: 50 }, { subject: 'Englisch', m: 45 }]);
});

test('Kalender: 42 Tage ab Montag', () => {
  const days = L.monthGrid(2026, 11); // Dezember 2026, der 1. ist ein Dienstag
  assert.equal(days.length, 42);
  assert.equal(days[0], '2026-11-30'); // Montag davor
  assert.equal(days[1], '2026-12-01');
  assert.equal(L.parseIso(days[0]).getDay(), 1); // 1 = Montag
  assert.equal(L.monthGrid(2026, 5)[0], '2026-06-01'); // Juni 2026 beginnt an einem Montag
});

test('Beispiel-Stapel: keine doppelten Karten', () => {
  const have = [{ q: 'Hund', deck: 'Englisch' }];
  const incoming = [{ q: ' hund ', deck: 'Englisch' }, { q: 'Hund', deck: 'Tiere' }, { q: 'Katze', deck: 'Englisch' }];
  assert.deepEqual(L.onlyNew(have, incoming).map(c => c.deck + ':' + c.q), ['Tiere:Hund', 'Englisch:Katze']);
});

test('Migration: Bilder nur als data:image, Timer-Einstellungen werden geprüft', () => {
  const s = L.migrate({ cards: [
    { q: 'a', a: 'b', img: 'data:image/jpeg;base64,AAA' },
    { q: 'c', a: 'd', img: 'javascript:alert(1)' }
  ], focusMin: 999 }, '2026-12-06');
  assert.equal(s.cards[0].img, 'data:image/jpeg;base64,AAA');
  assert.equal(s.cards[1].img, '');
  assert.equal(s.focusMin, 25);
  assert.equal(L.migrate({ focusMin: 90 }, '2026-12-06').focusMin, 90);
});

test('Plan für heute: Karten, Ziel, Aufgaben, Prüfungen und Zeit', () => {
  const day = '2026-12-06';
  const state = {
    goal: 10,
    log: { [day]: { c: 4, m: 0 } },
    cards: [
      { a: 'x', box: 0, due: day, deck: 'Bio' }, { a: 'x', box: 1, due: '2026-12-01', deck: 'Bio' }, // 2 fällig
      { a: 'x', box: 2, due: '2026-12-09', deck: 'Bio' }, { a: 'x', box: 4, due: '2026-12-20', deck: 'Bio' }
    ],
    tasks: [
      { id: 'a', t: 'alt, offen', d: '2026-12-04', done: false },   // überfällig → dabei
      { id: 'b', t: 'alt, erledigt', d: '2026-12-03', done: true }, // erledigt + alt → nicht dabei
      { id: 'c', t: 'heute, erledigt', d: day, done: true },        // heute → dabei, mit Haken
      { id: 'd', t: 'morgen', d: '2026-12-07', done: false }        // Zukunft → nicht dabei
    ],
    exams: [
      { id: 'e1', t: 'Bio-Test', d: '2026-12-08', deck: 'Bio' },     // in 2 Tagen, 3 unsichere Karten → 2 pro Tag
      { id: 'e2', t: 'weit weg', d: '2027-02-01', deck: '' },       // > 14 Tage → nicht dabei
      { id: 'e3', t: 'vorbei', d: '2026-12-01', deck: '' }          // vorbei → nicht dabei
    ]
  };
  const plan = L.dailyPlan(state, day);
  assert.deepEqual(plan.items.map(i => i.kind + ':' + i.done), [
    'cards:false', 'goal:false', 'task:false', 'task:true', 'exam:true'
  ]);
  assert.equal(plan.items[2].late, 2);
  assert.equal(plan.items[4].perDay, 2);
  // Noch fehlen: Tagesziel 10 − 4 = 6 Karten (mehr als 2 fällige) → 6 × 0,5 = 3 Minuten
  assert.equal(plan.minutes, 3);
  assert.equal(plan.allDone, false);
});

test('Plan für heute: alles erledigt, wenn Ziel erreicht und nichts offen ist', () => {
  const day = '2026-12-06';
  const plan = L.dailyPlan({ goal: 5, log: { [day]: { c: 5, m: 0 } }, cards: [], tasks: [], exams: [] }, day);
  assert.equal(plan.allDone, true);
  assert.equal(plan.minutes, 0);
  // Ohne Karten-Aktivität gibt es keinen Karten-Punkt, nur das Tagesziel
  assert.deepEqual(plan.items.map(i => i.kind), ['cards', 'goal']);
});

test('Fokus: Minuten pro Fach nur in einem Zeitraum (heute / diese Woche)', () => {
  const log = {
    '2026-11-29': { c: 0, m: 30, s: { Mathe: 30 } },   // Sonntag der Vorwoche
    '2026-11-30': { c: 0, m: 45, s: { Englisch: 45 } }, // Montag
    '2026-12-06': { c: 0, m: 25, s: { Mathe: 25 } }     // Sonntag
  };
  assert.deepEqual(L.subjectMinutes(log, '2026-12-06', '2026-12-06'), [{ subject: 'Mathe', m: 25 }]);
  assert.deepEqual(L.subjectMinutes(log, L.weekStart('2026-12-06'), '2026-12-06'),
    [{ subject: 'Englisch', m: 45 }, { subject: 'Mathe', m: 25 }]);
  assert.equal(L.subjectMinutes(log).length, 2); // ohne Zeitraum: alles
});

test('Woche beginnt am Montag', () => {
  assert.equal(L.weekStart('2026-12-06'), '2026-11-30'); // Sonntag → Montag davor
  assert.equal(L.weekStart('2026-11-30'), '2026-11-30'); // Montag bleibt
  assert.equal(L.weekStart('2026-12-02'), '2026-11-30'); // Mittwoch
});

test('Kalendertag: Prüfungen, Aufgaben, fällige Karten und Lerntage', () => {
  const day = '2026-12-06';
  const state = {
    cards: [{ a: 'x', due: '2026-12-01' }, { a: 'x', due: day }, { a: 'x', due: '2026-12-09' }, { a: 'x', due: '2026-12-09' }],
    tasks: [{ id: 'a', t: 'HA', d: '2026-12-09', done: false }, { id: 'b', t: 'fertig', d: '2026-12-09', done: true }],
    exams: [{ id: 'e', t: 'Bio', d: '2026-12-09' }],
    log: { '2026-12-01': { c: 5, m: 25 } }
  };
  const today = L.calendarDay(state, day, day);
  assert.equal(today.cards, 2);             // heute: überfällige + heutige
  const future = L.calendarDay(state, '2026-12-09', day);
  assert.equal(future.cards, 2);
  assert.equal(future.exams.length, 1);
  assert.equal(future.tasks.length, 2);
  assert.equal(future.openTasks, 1);
  const past = L.calendarDay(state, '2026-12-01', day);
  assert.equal(past.cards, 0);              // Vergangenheit: keine fälligen Karten anzeigen
  assert.equal(past.learned, true);
  assert.deepEqual([past.reviewed, past.minutes], [5, 25]);
});

test('Epoche: geplant, aktuell (mit Resttagen und Fortschritt), abgeschlossen', () => {
  const ep = { name: 'Biologie: Zelle', from: '2026-12-01', to: '2026-12-10' }; // 10 Tage
  assert.deepEqual(L.epochStatus(ep, '2026-11-28'), { state: 'upcoming', startsIn: 3 });
  assert.deepEqual(L.epochStatus(ep, '2026-12-01'), { state: 'current', daysLeft: 9, progress: 10 });
  assert.deepEqual(L.epochStatus(ep, '2026-12-10'), { state: 'current', daysLeft: 0, progress: 100 });
  assert.deepEqual(L.epochStatus(ep, '2026-12-11'), { state: 'done' });
});

test('Epoche: aktuelle finden, Tage im Kalender, Stapel zuerst lernen', () => {
  const eps = [
    { id: 'a', from: '2026-12-01', to: '2026-12-20', deck: 'Bio' },
    { id: 'b', from: '2027-01-05', to: '2027-01-30', deck: 'Mathe' }
  ];
  assert.equal(L.currentEpoch(eps, '2026-12-06').id, 'a');
  assert.equal(L.currentEpoch(eps, '2026-12-25'), null);
  assert.deepEqual(L.epochsOn(eps, '2027-01-05').map(e => e.id), ['b']);
  const cards = [{ id: 1, deck: 'Mathe' }, { id: 2, deck: 'Bio' }, { id: 3, deck: 'Mathe' }, { id: 4, deck: 'Bio' }];
  assert.deepEqual(L.prioritize(cards, 'Bio').map(c => c.id), [2, 4, 1, 3]);
  assert.deepEqual(L.prioritize(cards, '').map(c => c.id), [1, 2, 3, 4]); // ohne Stapel: unverändert
});

test('Migration: Epochen fehlen in alten Daten → leere Liste; vertauschte Daten werden korrigiert', () => {
  assert.deepEqual(L.migrate({ cards: [] }, '2026-12-06').epochen, []);
  const s = L.migrate({ epochen: [{ name: 'X', from: '2026-12-20', to: '2026-12-01' }, { name: 'ohne Datum' }] }, '2026-12-06');
  assert.equal(s.epochen.length, 1);
  assert.deepEqual([s.epochen[0].from, s.epochen[0].to], ['2026-12-01', '2026-12-20']);
  assert.equal(s.v, 11);
});

test('Cornell: jede Zeile der Stichwörter wird eine Karte ohne Antwort', () => {
  const note = { t: 'Bio: Zelle', cue: 'Was ist ein Zellkern?\n\n  Was machen Mitochondrien?  \nWas ist ein Zellkern?\n' };
  assert.deepEqual(L.cueToCards(note, 'Notiz'), [
    { q: 'Was ist ein Zellkern?', a: '', deck: 'Bio: Zelle' },
    { q: 'Was machen Mitochondrien?', a: '', deck: 'Bio: Zelle' }
  ]);
  assert.equal(L.cueToCards({ t: '  ', cue: 'Frage' }, 'Notiz')[0].deck, 'Notiz'); // ohne Titel
  assert.deepEqual(L.cueToCards({ t: 'X', cue: '' }, 'Notiz'), []);
});

test('Karten ohne Antwort: bleiben gespeichert, werden aber nicht gelernt und nicht abgefragt', () => {
  const s = L.migrate({ cards: [{ q: 'offen', a: '', due: '2026-12-01' }, { q: '', a: 'x' }] }, '2026-12-06');
  assert.equal(s.cards.length, 1);          // ohne Frage → weg, ohne Antwort → bleibt
  assert.equal(L.dueCards(s.cards, '2026-12-06').length, 0);
  const cards = ['a', 'b', 'c', 'd'].map((a, i) => ({ id: String(i), q: 'F' + i, a })).concat([{ id: 'x', q: 'leer', a: '' }]);
  const qs = L.makeQuiz(cards, () => 0.3);
  assert.ok(qs.every(q => q.id !== 'x' && !q.options.includes('')));
});

test('Migration: alte Notizen werden "free", Cornell-Felder bleiben erhalten', () => {
  const s = L.migrate({ notes: [{ id: 'a', t: 'Alt', x: 'Text' }, { id: 'b', type: 'cornell', t: 'C', cue: 'F?', body: 'B', sum: 'S' }] }, '2026-12-06');
  assert.deepEqual(s.notes[0], { id: 'a', type: 'free', t: 'Alt', x: 'Text', cue: '', body: '', sum: '', points: [], expl: null, sk: [] });
  assert.deepEqual([s.notes[1].type, s.notes[1].cue, s.notes[1].body, s.notes[1].sum], ['cornell', 'F?', 'B', 'S']);
  assert.equal(s.v, 11);
});

test('Erklär-Modus: Kernpunkte aus Text, Ergebnis berechnen', () => {
  assert.deepEqual(L.parsePoints('  DNA im Zellkern \n\nHülle mit Poren\n'), ['DNA im Zellkern', 'Hülle mit Poren']);
  assert.deepEqual(L.parsePoints(''), []);
  assert.equal(L.feynmanScore(2, 3), 0.67);
  assert.equal(L.feynmanScore(0, 4), 0);
  assert.equal(L.feynmanScore(0, 0), null); // ohne Kernpunkte kein Ergebnis
});

test('Erklär-Modus: wenig → Fach 0, viel → Fach +1, Mitte → Fach bleibt', () => {
  const day = '2026-12-06';
  const card = { id: 'k', q: 'Zellkern?', a: 'DNA', box: 2, due: '2026-12-01' };
  assert.deepEqual(L.applyFeynman(card, 0.25, day), { ...card, box: 0, due: day, expl: 0.25 });
  assert.deepEqual(L.applyFeynman(card, 1, day), { ...card, box: 3, due: '2026-12-13', expl: 1 });
  assert.deepEqual(L.applyFeynman(card, 0.67, day), { ...card, expl: 0.67 });
  assert.equal(L.feynmanRating(0.5), null);
  assert.equal(L.feynmanRating(0.8), 'good');
});

test('Migration: Karten bekommen points und expl', () => {
  const s = L.migrate({ cards: [{ q: 'a', a: 'b' }, { q: 'c', a: 'd', points: ['x', 'y'], expl: 0.5 }] }, '2026-12-06');
  assert.deepEqual([s.cards[0].points, s.cards[0].expl], [[], null]);
  assert.deepEqual([s.cards[1].points, s.cards[1].expl], [['x', 'y'], 0.5]);
});

test('Mindmap: Text umbrechen und Knotengröße', () => {
  assert.deepStrictEqual(L.wrapText('Photosynthese in Pflanzen'), ['Photosynthese in', 'Pflanzen']);
  assert.deepStrictEqual(L.wrapText(''), ['']);
  assert.strictEqual(L.wrapText('a b c d e f g h i j k l m n o p q r s t u v w x y z a b c d e f g h i j k l m n o p q r s t u v w x y z').length, 4);
  assert.deepStrictEqual(L.wrapText('Donaudampfschifffahrt'), ['Donaudampfschiff', 'fahrt']);
  assert.ok(L.nodeSize(['ab']).w >= 90);
});

test('Mindmap: verschieben, verbinden, löschen', () => {
  let m = { id: 'm', title: 'T', nodes: [{ id: 'a', x: 500, y: 300, text: 'A', color: 'red' }, { id: 'b', x: 100, y: 100, text: 'B', color: 'blue' }], links: [] };
  m = L.moveNode(m, 'a', 5000, -10);
  assert.strictEqual(m.nodes[0].x, L.MAP_W - 40);
  assert.strictEqual(m.nodes[0].y, 30);
  m = L.toggleLink(m, 'a', 'b');
  assert.strictEqual(m.links.length, 1);
  assert.strictEqual(L.toggleLink(m, 'a', 'a').links.length, 1); // nicht mit sich selbst
  assert.strictEqual(L.toggleLink(m, 'b', 'a').links.length, 0); // Richtung egal → wieder aus
  m = L.removeNode(m, 'b');
  assert.deepStrictEqual(m.links, []);
  assert.strictEqual(m.nodes.length, 1);
});

test('Migration: Mindmaps (v6) aufräumen, alte Daten ohne maps', () => {
  assert.deepStrictEqual(L.migrate({}, '2026-01-01').maps, []);
  const s = L.migrate({ maps: [{ id: 'm', nodes: [{ id: 'a', x: 'x', color: 'lila' }, { id: 'b', x: 200, y: 200, text: 'B' }, null],
    links: [{ from: 'a', to: 'b' }, { from: 'a', to: 'weg' }, { from: 'b', to: 'b' }] }, 'kaputt'] }, '2026-01-01');
  assert.strictEqual(s.maps.length, 1);
  assert.strictEqual(s.maps[0].nodes.length, 2);
  assert.strictEqual(s.maps[0].nodes[0].color, 'blue');
  assert.strictEqual(s.maps[0].nodes[0].x, L.MAP_W / 2);
  assert.deepStrictEqual(s.maps[0].links, [{ from: 'a', to: 'b' }]);
});
