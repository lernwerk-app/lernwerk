/* Tests: Spiel (Maskottchen, XP, Boss, Zeitrunde) und Migration auf Version 8 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');

test('Alte Daten ohne Spiel-Felder bekommen Standardwerte', () => {
  const s = L.migrate({ cards: [{ q: 'a', a: 'b' }], tasks: [{ id: 't', t: 'x', done: true }, { id: 'u', t: 'y' }] }, '2026-12-07');
  assert.equal(s.v, 10);
  assert.deepEqual(s.pet, { name: 'Lernie', kind: 0, xp: 0, on: true });
  assert.equal(s.snd, false);
  assert.deepEqual(s.rec, {});
  assert.deepEqual(s.fx, { amb: 'off', vol: 0.4 });
  assert.deepEqual(s.xpLog, {});
  assert.deepEqual(s.fun, { goal: '', ms: '' });
  assert.deepEqual(s.tasks.map(t => t.xp), [true, false]); // erledigte alte Aufgaben geben keine XP mehr
});

test('Spiel-Felder werden gereinigt und überleben eine Sicherung', () => {
  const s = L.migrate({ pet: { name: '  <b>Sehr langer Name 1234567</b> ', kind: 9, xp: -5, on: false }, snd: 'ja',
    rec: { Bio: 12, '*': '7', bad: 'x', neg: -1 }, fx: { amb: 'laut', vol: 3 }, xpLog: { '2026-12-07': 5 } }, '2026-12-07');
  assert.deepEqual(s.pet, { name: '<b>Sehr langer N', kind: 0, xp: 0, on: false });
  assert.equal(s.pet.name.length, 16);
  assert.equal(s.snd, false);
  assert.deepEqual(s.rec, { Bio: 12, '*': 7 });
  assert.deepEqual(s.fx, { amb: 'off', vol: 1 });
  const back = L.migrate(JSON.parse(JSON.stringify({ ...s, pet: { ...s.pet, xp: 77, kind: 2 }, snd: true, fx: { amb: 'rain', vol: 0.2 } })), '2026-12-07');
  assert.deepEqual([back.pet.xp, back.pet.kind, back.snd, back.fx.amb, back.fx.vol, back.rec.Bio], [77, 2, true, 'rain', 0.2, 12]);
  assert.equal(L.cleanPetName('   '), 'Lernie');
});

test('Level: 20, 60, 120, 200 XP', () => {
  assert.deepEqual([0, 19, 20, 59, 60, 119, 120, 199, 200].map(x => L.petLevel(x).level), [1, 1, 2, 2, 3, 3, 4, 4, 5]);
  assert.deepEqual(L.petLevel(30), { level: 2, from: 20, to: 60, into: 10, need: 30, pct: 25 });
  assert.equal(L.petLevel(L.levelXp(9)).level, 10);
  assert.deepEqual([1, 2, 3, 5, 6, 9, 10, 15].map(L.petStage), ['Baby', 'Baby', 'Teen', 'Teen', 'Pro', 'Pro', 'Legend', 'Legend']);
});

test('Stimmung: heute, gestern, vor 3 Tagen, vor 10 Tagen, nie', () => {
  const t = '2026-12-07';
  const log = d => ({ [L.addDays(t, -d)]: { c: 1, m: 0 } });
  assert.equal(L.petMood(log(0), t), 'happy');
  assert.equal(L.petMood(log(1), t), 'ok');
  assert.equal(L.petMood(log(2), t), 'sleepy');
  assert.equal(L.petMood(log(3), t), 'sleepy');
  assert.equal(L.petMood(log(10), t), 'waiting');
  assert.equal(L.petMood({}, t), 'ok');
  assert.equal(L.petMood({ [t]: { c: 0, m: 0 }, '2026-12-06': { c: 0, m: 5 } }, t), 'ok'); // c=0 und m=0 zählt nicht
});

test('Boss: schwache Karten, höchstens 20, schwächste zuerst, fester Look', () => {
  const cards = Array.from({ length: 30 }, (_, i) => ({ id: 'c' + i, deck: i < 25 ? 'Bio' : 'Mathe', q: 'q', a: i === 0 ? '' : 'a', box: i % 4 }));
  const weak = L.weakCards(cards, 'Bio');
  assert.ok(weak.every(c => c.box <= 2 && c.deck === 'Bio' && c.a));
  assert.equal(L.weakCards(cards, '').length, cards.filter(c => c.box <= 2 && c.a).length);
  const pick = L.bossPick(cards, '');
  assert.equal(pick.length, 20);
  assert.deepEqual(pick.map(c => c.box), [...pick.map(c => c.box)].sort());
  assert.equal(L.bossPick(cards.slice(0, 3), '').length, 2); // c0 ohne Antwort zählt nicht
  assert.deepEqual(L.bossLook('Englisch'), L.bossLook('Englisch'));
  assert.notDeepEqual(L.bossLook('Englisch'), L.bossLook('Mathe'));
  assert.equal(L.bossHit(0), 0);
  assert.equal(L.bossHeal(5, 5), 5);
  assert.equal(L.bossHeal(3, 5), 4);
});

test('Zeitrunde: Restzeit aus Zeitstempeln, Karten ohne Wiederholung', () => {
  assert.equal(L.sprintLeft(60000, 0), 60);
  assert.equal(L.sprintLeft(60000, 59001), 1);
  assert.equal(L.sprintLeft(60000, 60000), 0);
  assert.equal(L.sprintLeft(60000, 999999), 0); // Tab war lange gebremst
  const sp = { pool: ['a', 'b', 'c', 'd', 'e'], order: [], last: null };
  const first = Array.from({ length: 5 }, () => L.sprintNext(sp));
  assert.deepEqual([...first].sort(), sp.pool);
  let prev = sp.last;
  for (let i = 0; i < 200; i++) { const n = L.sprintNext(sp); assert.notEqual(n, prev); prev = n; }
  assert.equal(L.recordKey(''), '*');
});
