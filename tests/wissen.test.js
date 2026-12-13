// Tests für Countdown, Erfolge, Duell, Skizzen (logic.js) und Nachschlagen (wissen.js)
const test = require('node:test');
const assert = require('node:assert');
const L = require('../logic.js');
const W = require('../wissen.js');

test('Countdown: jährliche Termine springen ins nächste Jahr, 29.2. wird 28.2.', () => {
  assert.equal(L.nextOccurrence({ d: '2010-03-01', y: true }, '2026-12-12'), '2027-03-01');
  assert.equal(L.nextOccurrence({ d: '2010-12-12', y: true }, '2026-12-12'), '2026-12-12');
  assert.equal(L.nextOccurrence({ d: '2012-02-29', y: true }, '2026-12-12'), '2027-02-28');
  assert.equal(L.nextOccurrence({ d: '2012-02-29', y: true }, '2027-12-12'), '2028-02-29');
  assert.equal(L.nextOccurrence({ d: '2027-01-05', y: false }, '2026-12-12'), '2027-01-05');
});

test('Countdown: Prüfungen und Termine gemischt, Vergangenes fällt weg', () => {
  const s = L.migrate({
    exams: [{ id: 'e1', t: 'Mathe', d: '2026-12-20' }, { id: 'e0', t: 'Alt', d: '2026-11-01' }],
    events: [{ id: 'v1', t: 'Ferien', d: '2026-12-23' }, { id: 'v2', t: 'Geburtstag', d: '2011-12-14', y: true }, { t: '', d: '2026-12-30' }, { t: 'x', d: 'kaputt' }]
  }, '2026-12-12');
  assert.equal(s.events.length, 2);
  const c = L.countdown(s, '2026-12-12');
  assert.deepEqual(c.map(x => [x.t, x.n, x.kind]), [['Geburtstag', 2, 'event'], ['Mathe', 8, 'exam'], ['Ferien', 11, 'event']]);
});

test('Erfolge: neue Abzeichen mit Fortschritt, Kurse von außen', () => {
  const s = L.migrate({ cards: [{ q: 'a', a: 'b', box: 3 }], log: { '2026-12-12': { c: 60, m: 5 } } }, '2026-12-12');
  const a = Object.fromEntries(L.achievements(s, '2026-12-12', { pyth: { cert: { name: 'x' } } }).map(b => [b.key, b]));
  assert.equal(a.a2.ok, true);
  assert.deepEqual([a.a6.have, a.a6.need, a.a6.ok], [60, 500, false]);
  assert.equal(a.a11.ok, true);
  assert.equal(a.a12.ok, false);
  assert.deepEqual([a.a9.have, a.a9.need], [1, 25]);
});

test('Duell: Fragen, Link-Inhalt prüfen, Gewinner', () => {
  const cards = 'abcdefghijkl'.split('').map((x, i) => ({ id: 'c' + i, q: 'Frage ' + x, a: 'Antwort ' + x, box: 0 }));
  const qs = L.makeDuel(cards, () => 0.3);
  assert.equal(qs.length, 10);
  const duel = { id: 'abcd2345', deck: 'Test', q: qs };
  const packed = JSON.parse(JSON.stringify(L.duelPack(duel, 'Mia', 7, 42000)));
  const back = L.cleanDuel(packed);
  assert.equal(back.q.length, 10);
  assert.deepEqual([back.by, back.s, back.ms], ['Mia', 7, 42000]);
  // Unsinn wird abgelehnt oder begrenzt
  assert.equal(L.cleanDuel({ v: 1, id: 'x', q: [] }), null);
  assert.equal(L.cleanDuel({ ...packed, s: 999 }).s, 10);
  assert.equal(L.cleanDuel({ ...packed, q: packed.q.map(r => [r[0], 'nicht dabei', r[2], r[3], r[4], r[5]]) }), null);
  assert.equal(L.cleanDuelReply({ v: 1, id: 'abcd2345', by: '<b>', s: 3, ms: -5 }).ms, 0);
  assert.equal(L.duelWinner({ me: { s: 7, ms: 50 }, them: { s: 7, ms: 40 } }), 'them');
  assert.equal(L.duelWinner({ me: { s: 8, ms: 50 }, them: { s: 7, ms: 40 } }), 'me');
  assert.equal(L.duelWinner({ me: { s: 7, ms: 40 }, them: { s: 7, ms: 40 } }), 'draw');
  assert.equal(L.duelWinner({ me: { s: 7, ms: 40 }, them: null }), null);
  let list = L.upsertDuel([], { id: 'abcd2345', deck: 'T', n: 10, d: '2026-12-12', me: { by: '', s: 7, ms: 1 }, them: null });
  list = L.upsertDuel(list, { id: 'abcd2345', them: { by: 'Tom', s: 5, ms: 2 } });
  assert.equal(list.length, 1);
  assert.equal(L.duelWinner(list[0]), 'me');
  assert.equal(L.cleanDuels(list).length, 1);
});

test('Skizzen: Striche werden geprüft und als SVG gezeichnet', () => {
  const sk = L.cleanSketch([{ c: 1, w: 4, p: [10, 10, 20.4, 30, 9999, -5] }, { c: 99, w: 0, p: [1] }, 'x']);
  assert.deepEqual(sk, [{ c: 1, w: 4, p: [10, 10, 20, 30, 600, 0] }]);
  const svg = L.sketchSvg(sk);
  assert.match(svg, /<path d="M10 10L20 30L600 0"/);
  assert.equal(L.migrate({ notes: [{ t: 'a', sk: 'kaputt' }] }, '2026-12-12').notes[0].sk.length, 0);
});

test('Periodensystem: 118 Elemente, Plätze eindeutig, Schalen ergeben Z', () => {
  assert.equal(W.EL_SYM.length, 118);
  for (const lang of ['de', 'en', 'fr']) assert.equal(W.EL_NAME[lang].length, 118);
  assert.equal(W.EL_MASS.length, 118);
  const seen = new Set();
  for (let z = 1; z <= 118; z++) {
    const e = W.element(z);
    const key = e.row + '/' + e.col;
    assert.ok(!seen.has(key), 'doppelt: ' + z);
    seen.add(key);
    assert.equal(e.shells.reduce((a, b) => a + b, 0), z);
    assert.ok(e.mass > 0);
  }
  assert.deepEqual(W.elShells(11), [2, 8, 1]);
  assert.deepEqual(W.elShells(24), [2, 8, 13, 1]);   // Chrom: Ausnahme
  assert.deepEqual(W.elShells(46), [2, 8, 18, 18]);  // Palladium
  assert.deepEqual([W.element(26).group, W.element(26).period], [8, 4]);
  assert.equal(W.element(57).group, null);
  assert.equal(W.element(80).state, 'liquid');
  assert.equal(W.element(17, 'en').name, 'Chlorine');
  assert.equal(W.element(6, 'en').massText, '12.011');
  assert.equal(W.element(6, 'de').massText, '12,011');
  assert.deepEqual(W.elSuche('fe', 'de'), [26, 100]);
});

test('Formelsammlung: alle Texte in drei Sprachen, Suche', () => {
  const ids = new Set();
  for (const f of W.FORMELN) {
    assert.ok(!ids.has(f.id)); ids.add(f.id);
    assert.ok(['m', 'p', 'c'].includes(f.f));
    assert.equal(f.n.length, 3);
    for (const v of f.v) assert.equal(v.length, 4);
    if (Array.isArray(f.e)) assert.equal(f.e.length, 3);
  }
  assert.deepEqual(W.formelSuche('pythagoras', 'all', 'de').map(f => f.id), ['pyth']);
  assert.deepEqual(W.formelSuche('ohm', 'm', 'de'), []);
  assert.ok(W.formelSuche('volumique', 'p', 'fr').some(f => f.id === 'rho'));
  assert.equal(W.wissenNum('a, b = 2,5', 'en'), 'a, b = 2.5');
});

test('Feedback-Formular: nur Google-Forms-Adressen', () => {
  assert.equal(L.feedbackFormUrl('https://forms.gle/AbC123'), 'https://forms.gle/AbC123');
  assert.equal(L.feedbackFormUrl('https://docs.google.com/forms/d/e/1FAIpQ/viewform?usp=sf_link'), 'https://docs.google.com/forms/d/e/1FAIpQ/viewform?usp=sf_link');
  assert.equal(L.feedbackFormUrl('javascript:alert(1)'), '');
  assert.equal(L.feedbackFormUrl('https://evil.example/forms'), '');
  assert.equal(L.feedbackFormUrl('https://forms.gle/a"><script>'), '');
  assert.equal(L.feedbackFormUrl(''), '');
});

test('Feedback-Formular: eingetragene Adresse ist gültig', () => {
  assert.ok(L.feedbackFormUrl().startsWith('https://docs.google.com/forms/'));
});

test('Kurs-Feedback-Formular: eingetragene Adresse ist gültig und eigenes Formular', () => {
  assert.ok(L.feedbackFormUrl(L.KURS_FEEDBACK_FORM).startsWith('https://docs.google.com/forms/'));
  assert.notEqual(L.KURS_FEEDBACK_FORM, L.FEEDBACK_FORM);
});
