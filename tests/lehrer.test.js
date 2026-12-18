// Ergebnisse für die Lehrkraft und „Stapel aus Text einfügen“
const test = require('node:test');
const assert = require('node:assert');
const L = require('../logic.js');

test('Ergebnis: packen und prüfen', () => {
  const p = JSON.parse(JSON.stringify(L.resultPack('abcd2345', '  Mia  ', 'Physik', 7, 10, '2026-12-18', ['F1', 'F1', 'x'.repeat(200)])));
  const r = L.cleanResult(p);
  assert.equal(r.by, 'Mia');
  assert.equal(r.s, 7);
  assert.deepEqual(r.w, ['F1', 'x'.repeat(80)]); // doppelt → einmal, lang → gekürzt
});
test('Ergebnis: fremde Daten werden abgelehnt oder begrenzt', () => {
  assert.equal(L.cleanResult(null), null);
  assert.equal(L.cleanResult({ v: 1, id: 'abcd2345', by: '', s: 1, n: 2 }), null); // ohne Namen
  assert.equal(L.cleanResult({ v: 1, id: '<script>', by: 'A', s: 1, n: 2 }), null);
  const r = L.cleanResult({ v: 1, id: 'abcd2345', by: 'A', s: 999, n: 10, d: 'gestern', w: [1, '<b>', {}] });
  assert.equal(r.s, 10);
  assert.equal(r.d, '');
  assert.deepEqual(r.w, ['<b>']); // Text bleibt Text – escapt wird beim Anzeigen
});
test('Ergebnisse: doppelt gescannt zählt einmal, Statistik', () => {
  const a = L.cleanResult({ v: 1, id: 'aaaa2345', by: 'A', s: 5, n: 10, w: ['Kraft', 'Arbeit'] });
  const b = L.cleanResult({ v: 1, id: 'bbbb2345', by: 'B', s: 10, n: 10, w: [] });
  const c = L.cleanResult({ v: 1, id: 'cccc2345', by: 'C', s: 0, n: 10, w: ['Kraft'] });
  let list = L.addResult([], a);
  list = L.addResult(list, a);
  list = L.addResult(L.addResult(list, b), c);
  assert.equal(list.length, 3);
  const st = L.resultStats(list);
  assert.equal(st.avg, 50);
  assert.deepEqual(st.missed[0], ['Kraft', 2]);
  assert.equal(L.cleanResults([a, a, b, null, 5]).length, 2);
});
test('Ergebnisse: CSV schützt vor Formeln', () => {
  const r = L.cleanResult({ v: 1, id: 'aaaa2345', by: '=HYPERLINK("x")', deck: 'D;1', s: 1, n: 2, d: '2026-12-18', w: ['a', 'b'] });
  const csv = L.resultsToCSV([r]).split('\n');
  assert.equal(csv.length, 2);
  assert.ok(csv[1].startsWith('"\'=HYPERLINK(""x"")";"D;1";1;2;50;2026-12-18;a | b'));
});
test('migrate: Ergebnisse bleiben erhalten, alte Daten bekommen eine leere Liste', () => {
  assert.deepEqual(L.migrate({}).results, []);
  const s = L.migrate({ results: [{ v: 1, id: 'aaaa2345', by: 'A', s: 1, n: 2 }] });
  assert.equal(s.results.length, 1);
});
test('Text einfügen: Trenner, Aufzählungen, Fehler', () => {
  const { cards, bad } = L.parseCardLines([
    'Einheit der Kraft – Newton',
    '2. go - went - gone',
    '• Watt = Einheit der Leistung',
    'Formel W\tW = G · p / 100',
    'Zellkern: steuert die Zelle',
    '',
    'nur eine Frage ohne Antwort',
    'Frage;'
  ].join('\r\n'));
  assert.deepEqual(cards, [
    { q: 'Einheit der Kraft', a: 'Newton' },
    { q: 'go', a: 'went - gone' },
    { q: 'Watt', a: 'Einheit der Leistung' },
    { q: 'Formel W', a: 'W = G · p / 100' },
    { q: 'Zellkern', a: 'steuert die Zelle' }
  ]);
  assert.deepEqual(bad, [7, 8]);
  assert.deepEqual(L.parseCardLines('').cards, []);
});
test('migrate: Lehrkraft-Schalter nur bei echtem true', () => {
  assert.equal(L.migrate({}).teacher, false);
  assert.equal(L.migrate({ teacher: 'ja' }).teacher, false);
  assert.equal(L.migrate({ teacher: true }).teacher, true);
});
