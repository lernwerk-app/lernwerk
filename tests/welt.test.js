/* Tests: Lernies Welt (Münzen, Shop, Zimmer) und Migration */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');
const D = '2026-12-18';

test('Alte Daten bekommen eine leere Welt', () => {
  const s = L.migrate({ cards: [] }, D);
  assert.equal(s.v, 13);
  assert.deepEqual(s.world, { spent: 0, own: [], hat: '', eyes: '', wall: '', floor: '', place: [] });
});

test('cleanWorld wirft Unbekanntes und Nicht-Gekauftes weg', () => {
  const w = L.cleanWorld({ spent: -5, own: ['cap', 'cap', 'xyz', '<b>', 7, 'plant', 'mint'], hat: 'tophat', eyes: 'cap',
    wall: 'mint', floor: 'grass', place: ['plant', 'desk', 'plant'] });
  assert.deepEqual(w.own, ['cap', 'plant', 'mint']);
  assert.equal(w.spent, 0);
  assert.equal(w.hat, '');       // nicht gekauft
  assert.equal(w.eyes, '');      // falsche Art
  assert.equal(w.wall, 'mint');
  assert.equal(w.floor, '');
  assert.deepEqual(w.place, ['plant']);
  assert.deepEqual(L.cleanWorld(null).own, []);
  assert.deepEqual(L.cleanWorld('x').place, []);
});

test('Münzen: halbe XP + 10 pro Abzeichen − Ausgaben, nie negativ', () => {
  const s = L.migrate({ cards: [] }, D);
  s.pet.xp = 41;
  const badges = L.achievements(s, D).filter(a => a.ok).length;
  assert.equal(L.worldCoins(s, D), 20 + 10 * badges);
  s.world.spent = 9999;
  assert.equal(L.worldCoins(s, D), 0);
});

test('Kaufen: nur mit genug Münzen, nur einmal, und gleich benutzt', () => {
  let w = L.cleanWorld({});
  assert.equal(L.worldBuy(w, 'cap', 19), null);
  assert.equal(L.worldBuy(w, 'gibtsnicht', 999), null);
  w = L.worldBuy(w, 'cap', 20);
  assert.deepEqual(w.own, ['cap']);
  assert.equal(w.spent, 20);
  assert.equal(w.hat, 'cap');
  assert.equal(L.worldBuy(w, 'cap', 999), null);
  w = L.worldBuy(w, 'desk', 100);
  assert.deepEqual(w.place, ['desk']);
  w = L.worldBuy(w, 'c4', 100);
  assert.equal(w.spent, 20 + 45 + 40);
  assert.ok(w.own.includes('c4'));
});

test('Benutzen: anziehen/ablegen, aufstellen/wegräumen, Fremdes ignorieren', () => {
  let w = L.worldBuy(L.cleanWorld({}), 'beanie', 99);
  w = L.worldUse(w, 'beanie');
  assert.equal(w.hat, '');
  w = L.worldUse(w, 'beanie');
  assert.equal(w.hat, 'beanie');
  w = L.worldBuy(w, 'lamp', 99);
  w = L.worldUse(w, 'lamp');
  assert.deepEqual(w.place, []);
  w = L.worldUse(w, 'lamp', true);
  w = L.worldUse(w, 'lamp', true);
  assert.deepEqual(w.place, ['lamp']);
  assert.equal(L.worldUse(w, 'tophat'), w); // nicht gekauft
});

test('Gekaufte Farben 4–7 bleiben nach der Migration erhalten', () => {
  const s = L.migrate({ cards: [], pet: { on: true, name: 'Lernie', kind: 6, xp: 10 }, world: { own: ['c6'], spent: 40 } }, D);
  assert.equal(s.pet.kind, 6);
  const bad = L.migrate({ cards: [], pet: { kind: 99 } }, D);
  assert.ok(bad.pet.kind >= 0 && bad.pet.kind <= 7);
});
