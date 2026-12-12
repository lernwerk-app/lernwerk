/* Tests für die Kurse (kurse.js) */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const K = require('../kurse.js');
const L = require('../logic.js');

// Gleichbleibender „Zufall“ für die Tests
function seeded(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

test('Kurse: jeder Text gibt es in DE, EN und FR, jede Frage hat 4 verschiedene Antworten', () => {
  const ids = new Set(), nrs = new Set();
  const full = (o, where) => ['de', 'en', 'fr'].forEach(l => assert.ok(typeof o[l] === 'string' && o[l].trim(), `${where} (${l})`));
  for (const k of K.KURSE) {
    assert.ok(!ids.has(k.id) && !nrs.has(k.nr), 'id und nr eindeutig'); ids.add(k.id); nrs.add(k.nr);
    assert.ok(k.nr > 0 && k.nr < 64);
    full(k.title, k.id); full(k.desc, k.id); full(k.fach, k.id);
    const qs = [...k.lessons.flatMap(l => l.quiz), ...k.final];
    assert.ok(qs.length >= K.KURS_FINAL_N, 'genug Fragen für den Abschlusstest');
    k.lessons.forEach((l, i) => { full(l.title, `${k.id} L${i}`); l.text.forEach(x => full(x, `${k.id} L${i} text`)); l.points.forEach(x => full(x, `${k.id} L${i} punkt`)); });
    qs.forEach((q, i) => {
      full(q.q, `${k.id} F${i}`); full(q.w, `${k.id} F${i} why`);
      assert.equal(q.o.length, 4);
      q.o.forEach(o => full(o, `${k.id} F${i} opt`));
      for (const l of ['de', 'en', 'fr']) assert.equal(new Set(q.o.map(o => o[l])).size, 4, `${k.id} F${i} ${l}: Antworten doppelt`);
    });
  }
});

test('Kurse: Fortschritt, Bestehen, Prozent', () => {
  const k = K.KURSE[0];
  assert.deepEqual(K.kursProgress(k, null), { done: 0, total: 4, pct: 0, finalOpen: false, passed: false });
  assert.deepEqual(K.kursProgress(k, { l: [0, 2, 99], best: 0, cert: null }), { done: 2, total: 4, pct: 50, finalOpen: false, passed: false });
  assert.equal(K.kursProgress(k, { l: [0, 1, 2, 3], best: 0, cert: null }).finalOpen, true);
  assert.equal(K.kursPct(8, 10), 80);
  assert.equal(K.kursPassed(80), true);
  assert.equal(K.kursPassed(79), false);
  assert.equal(K.kursPct(0, 0), 0);
});

test('Kurse: Abschlusstest hat 10 verschiedene Fragen, Antworten gemischt', () => {
  const k = K.KURSE[1];
  const qs = K.kursFinalQs(k, 10, seeded(7));
  assert.equal(qs.length, 10);
  assert.equal(new Set(qs.map(q => q.q.de)).size, 10);
  qs.forEach(q => assert.deepEqual([...q.ord].sort(), [0, 1, 2, 3]));
  assert.equal(K.kt(k.title, 'xx'), 'Photosynthese'); // unbekannte Sprache → Deutsch
});

test('Kurse: Karteikarten aus einem Kurs', () => {
  const cards = K.kursCards(K.KURSE[0], 'en');
  assert.equal(cards.length, 16);
  assert.equal(cards[0].deck, 'Percentages');
  assert.match(cards[0].a, /^0\.01 – /);
});

test('Zertifikat: Prüfnummer passt nur zu Name, Kurs, Datum und Ergebnis', () => {
  const code = K.certCode('Max Muster', 1, '2026-12-12', 90);
  assert.match(code, /^LW-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);
  assert.deepEqual(K.certCheck('Max Muster', code), { ok: true, nr: 1, iso: '2026-12-12', pct: 90 });
  // Groß-/Kleinschreibung und Leerzeichen im Namen egal, Nummer klein geschrieben oder ohne Striche auch
  assert.equal(K.certCheck('  max   MUSTER ', code.toLowerCase().replace(/-/g, '')).ok, true);
  assert.equal(K.certCheck('Moritz Muster', code).ok, false);
  assert.equal(K.certCheck('', code).ok, false);
  assert.equal(K.certCheck('Max Muster', 'LW-12345').ok, false);
  // Eine geänderte Stelle fällt (fast immer) auf
  const last = code.slice(-1), other = last === '0' ? '1' : '0';
  assert.equal(K.certCheck('Max Muster', code.slice(0, -1) + other).ok, false);
  assert.equal(K.certCode('Max', 1, '2025-12-31', 90), ''); // vor 2026 nicht möglich
  assert.equal(K.certCode('Max', 1, '2026-12-12', 101), '');
});

test('Speicher: Kurs-Fortschritt wird beim Laden geprüft', () => {
  const s = L.migrate({ kurse: {
    prozent: { l: [0, 1, 1, -3, 'x', 2.5, 60], best: 140, cert: { name: 'Max', date: '2026-12-12', pct: 90, code: 'LW-AAAAA-BBBBB' } },
    'böse<script>': { l: [0] },
    photosynthese: { l: 'kaputt', cert: { name: 5, date: 'gestern' } }
  } }, '2026-12-12');
  assert.equal(s.v, 11);
  assert.deepEqual(s.kurse.prozent, { l: [0, 1], best: 100, cert: { name: 'Max', date: '2026-12-12', pct: 90, code: 'LW-AAAAA-BBBBB' } });
  assert.deepEqual(s.kurse.photosynthese, { l: [], best: 0, cert: null });
  assert.equal(Object.keys(s.kurse).length, 2);
  assert.deepEqual(L.migrate(null, '2026-12-12').kurse, {});
});
