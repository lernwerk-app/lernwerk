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
  assert.deepEqual(K.certCheck('Max Muster', code), { ok: true, nr: 1, iso: '2026-12-12', pct: 90, aufsicht: false });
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
  assert.equal(s.v, 13);
  assert.deepEqual(s.kurse.prozent, { l: [0, 1], best: 100, cert: { name: 'Max', date: '2026-12-12', pct: 90, code: 'LW-AAAAA-BBBBB' } });
  assert.deepEqual(s.kurse.photosynthese, { l: [], best: 0, cert: null });
  assert.equal(Object.keys(s.kurse).length, 2);
  assert.deepEqual(L.migrate(null, '2026-12-12').kurse, {});
});

test('Zertifikat: unter Aufsicht ist in der Prüfnummer vermerkt und nicht umzuschreiben', () => {
  const self = K.certCode('Max Muster', 5, '2026-12-19', 90), auf = K.certCode('Max Muster', 5, '2026-12-19', 90, true);
  assert.notEqual(self, auf);
  assert.match(auf, /^LW-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);
  assert.deepEqual(K.certCheck('Max Muster', auf), { ok: true, nr: 5, iso: '2026-12-19', pct: 90, aufsicht: true });
  assert.equal(K.certCheck('Max Muster', self).aufsicht, false);
  assert.equal(K.certCheck('Moritz Muster', auf).ok, false);
  // alte Nummer (vor der Änderung erzeugt) bleibt gültig: bekannter Wert aus der Live-Seite
  assert.deepEqual(K.certCheck('Max Muster', 'LW-02R68-5VQS7'), { ok: true, nr: 5, iso: '2026-12-19', pct: 100, aufsicht: false });
});

test('Aufsichtscode: wechselt alle 10 Minuten, gilt pro Kurs, vorheriger Code noch kurz gültig', () => {
  const t0 = Date.UTC(2026, 11, 19, 10, 3);
  const c = K.aufsichtCode(5, K.aufSlot(t0));
  assert.match(c, /^[0-9A-HJKMNP-TV-Z]{6}$/);
  assert.equal(K.aufsichtOk(5, c, t0), true);
  assert.equal(K.aufsichtOk(5, c.toLowerCase(), t0), true);
  assert.equal(K.aufsichtOk(5, c, t0 + 10 * 60000), true);   // nächster Abschnitt: alter Code noch gültig
  assert.equal(K.aufsichtOk(5, c, t0 + 20 * 60000), false);  // danach nicht mehr
  assert.equal(K.aufsichtOk(6, c, t0), false);               // anderer Kurs
  assert.equal(K.aufsichtOk(5, '', t0), false);
  assert.notEqual(K.aufsichtCode(5, 100), K.aufsichtCode(5, 101));
  // Abgabecode ist ein anderer Code: der Startcode an der Tafel reicht nicht zum Gegenzeichnen
  const ab = K.aufsichtCode(5, K.aufSlot(t0), 'abgabe');
  assert.notEqual(ab, c);
  assert.equal(K.aufsichtOk(5, ab, t0, 'abgabe'), true);
  assert.equal(K.aufsichtOk(5, c, t0, 'abgabe'), false);
  assert.equal(K.aufsichtOk(5, ab, t0), false);
});

test('Prüfung: Fragen, Aussagen und Auswertung', () => {
  for (const k of K.KURSE) {
    const s = K.kursExamQs(k, 'self'), a = K.kursExamQs(k, 'auf');
    assert.equal(s.length, Math.min(K.EXAM.self.n, k.lessons.reduce((n, l) => n + l.quiz.length, 0) + k.final.length), k.id);
    assert.ok(s.every(q => q.kind === 'mc' || q.kind === 'in'));
    assert.ok(a.some(q => q.kind === 'tf'), k.id);
    assert.equal(a.length, Math.min(K.EXAM.auf.n, k.lessons.reduce((n, l) => n + l.quiz.length, 0) + k.final.length), k.id);
    for (const q of a) if (q.kind === 'tf') assert.ok(q.claim >= 0 && q.claim < q.o.length);
  }
  const mc = { kind: 'mc', ord: [2, 0, 1, 3], li: 0 }, tfW = { kind: 'tf', claim: 0, li: 1 }, tfF = { kind: 'tf', claim: 2, li: 2 };
  assert.equal(K.examRight(mc, 1), true);
  assert.equal(K.examRight(mc, 0), false);
  assert.equal(K.examRight(mc, null), false);
  assert.equal(K.examRight(tfW, 0), true);
  assert.equal(K.examRight(tfF, 1), true);
  assert.equal(K.examRight(tfF, 0), false);
  assert.deepEqual(K.examRepeat([mc, tfW, tfF, { ...mc, li: -1 }], [0, 0, 0, 0]), [0, 2]);
  assert.match(K.examNr(5, '2026-12-19', () => 0), /^LW-2026-05-1000$/);
  assert.equal(K.examTries({ zelle: { d: '2026-12-19', self: 1 } }, 'zelle', 'self', '2026-12-19'), 1);
  assert.equal(K.examTries({ zelle: { d: '2026-12-18', self: 1 } }, 'zelle', 'self', '2026-12-19'), 0);
  assert.equal(K.examTries(null, 'zelle', 'auf', '2026-12-19'), 0);
});

test('Speicher: Zertifikat unter Aufsicht behält nur geprüfte Zusatzangaben', () => {
  const s = L.migrate({ kurse: { zelle: { l: [0], best: 90, cert: { name: 'Max', date: '2026-12-19', pct: 90, code: 'LW-AAAAA-BBBBB', auf: true,
    klasse: '9a', aufsicht: 'Frau Schwarz', nr: 'LW-2026-05-1234', von: '10:00:00', bis: '10:06:00', log: ['a', 5, 'x'.repeat(300)], evil: '<script>' } } } });
  const c = s.kurse.zelle.cert;
  assert.equal(c.auf, true); assert.equal(c.aufsicht, 'Frau Schwarz'); assert.deepEqual(c.log.map(x => x.length), [1, 140]);
  assert.equal(c.evil, undefined);
  const plain = L.migrate({ kurse: { zelle: { l: [], best: 0, cert: { name: 'Max', date: '2026-12-19', pct: 90, code: 'x', aufsicht: 'y' } } } });
  assert.equal(plain.kurse.zelle.cert.aufsicht, undefined);
});

test('Eingabe-Aufgaben: Vergleich und Einbau in die Prüfung', () => {
  const q = { a: ['0,375', '.375'], kind: 'in' };
  for (const x of ['0,375', '0.375', ' 0,375 ', '.375']) assert.equal(K.eingabeOk(q, x), true, x);
  for (const x of ['0,38', '', '375', 'abc']) assert.equal(K.eingabeOk(q, x), false, x);
  const t = { a: ['1000'], kind: 'in' };
  for (const x of ['1000', '1.000', '1 000', '1000 kJ', '1000kJ']) assert.equal(K.eingabeOk(t, x), true, x);
  assert.equal(K.examRight(t, '1000'), true);
  assert.equal(K.examRight(t, null), false);
  const k = K.kursById('brueche');
  for (const art of ['self', 'auf']) {
    const qs = K.kursExamQs(k, art, () => 0.3);
    assert.equal(qs.length, K.EXAM[art].n);
    assert.equal(qs.filter(x => x.kind === 'in').length, 2);
    assert.ok(qs.filter(x => x.kind === 'in').every(x => Array.isArray(x.a) && x.li === -1));
  }
  // Kurse ohne Eingabe-Aufgaben bleiben wie bisher
  assert.equal(K.kursExamQs(K.kursById('zelle'), 'self').filter(x => x.kind === 'in').length, 0);
});

test('Alle Kurse: Nummern eindeutig, Fragen vollständig', () => {
  const nrs = K.KURSE.map(k => k.nr);
  assert.equal(new Set(nrs).size, nrs.length);
  assert.ok(nrs.every(n => n > 0 && n < 64));
  for (const k of K.KURSE) {
    for (const q of [...k.lessons.flatMap(l => l.quiz), ...k.final]) {
      assert.equal(q.o.length, 4, k.id);
      for (const x of [q.q, q.w, ...q.o]) for (const g of ['de', 'en', 'fr']) assert.ok(x[g], k.id + ' ' + g);
    }
    for (const q of k.rechnen || []) { assert.ok(q.a.length > 0); for (const g of ['de', 'en', 'fr']) assert.ok(q.q[g] && q.w[g], k.id); }
  }
});

test('Prüfungsergebnis per QR: packen, prüfen, Änderungen fallen auf', () => {
  const K = require('../kurse.js');
  const k = K.KURSE.find(x => x.id === 'brueche');
  const o = K.examPack({ name: 'Mia Beispiel', klasse: '9a', nr: k.nr, iso: '2026-12-18', pct: 90, auf: true, enr: 'LW-2026-17-1234', score: 9, total: 10, rep: [1] });
  const r = K.examUnpack(JSON.parse(JSON.stringify(o)));
  assert.equal(r.kurs, 'brueche'); assert.equal(r.pct, 90); assert.equal(r.iso, '2026-12-18');
  assert.equal(r.auf, true); assert.equal(r.klasse, '9a'); assert.equal(r.enr, 'LW-2026-17-1234'); assert.deepEqual(r.l, [1]); assert.equal(r.s, 9);
  // Name geändert → Prüfcode passt nicht mehr
  assert.equal(K.examUnpack({ ...o, n: 'Max Beispiel' }), null);
  // Punkte passen nicht zum Prozentwert → werden nicht übernommen
  assert.equal(K.examUnpack({ ...o, s: 10 }).s, null);
  // Unsinn wird abgelehnt oder bereinigt
  assert.equal(K.examUnpack(null), null); assert.equal(K.examUnpack({ v: 2 }), null);
  assert.deepEqual(K.examUnpack({ ...o, l: [99, -1, 'x', 2] }).l, [2]);
  const self = K.examUnpack(K.examPack({ name: 'Ali', klasse: '', nr: k.nr, iso: '2026-12-18', pct: 40, auf: false, enr: 'LW-x', score: 4, total: 10 }));
  assert.equal(self.auf, false); assert.equal(self.enr, ''); assert.equal(self.pct, 40);
  assert.equal(K.examKey(r), K.examKey(K.examUnpack(o)));
});
