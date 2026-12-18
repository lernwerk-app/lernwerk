/* Tests: Labor-Rechnungen (Seite /labor/) */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../labor.js');
const near = (a, b, d = 0.01) => assert.ok(Math.abs(a - b) < d, `${a} ≈ ${b}`);

test('pH: Säure allein, Äquivalenzpunkt, Überschuss Lauge', () => {
  near(L.phMix(20, 0.1, 0, 0.1), 1);        // 0,1 mol/L Salzsäure → pH 1
  assert.equal(L.phMix(20, 0.1, 20, 0.1), 7);
  near(L.phMix(20, 0.1, 10, 0.1), -Math.log10(0.001 / 0.03));
  near(L.phMix(20, 0.1, 40, 0.1), 14 + Math.log10(0.002 / 0.06));
  assert.equal(L.phEquiv(20, 0.1, 0.2), 10);
  assert.ok(L.phMix(20, 0.1, 19.9, 0.1) < 7 && L.phMix(20, 0.1, 20.1, 0.1) > 7);
});

test('Indikatorfarbe: gültige Farbe, rot bei sauer, grün bei neutral', () => {
  for (const p of [-1, 0, 3.3, 7, 9.5, 14, 20]) assert.match(L.indicatorColor(p), /^#[0-9a-f]{6}$/);
  assert.equal(L.indicatorColor(0), '#d62828');
  assert.equal(L.indicatorColor(7), '#50aa50');
  assert.equal(L.phWord(2), 'sauer'); assert.equal(L.phWord(7), 'neutral'); assert.equal(L.phWord(12), 'basisch');
});

test('Wurf: 45° ist am weitesten, Weite = v²/g bei h0 = 0', () => {
  const w = L.wurf(10, 45, 0, 9.81);
  near(w.weite, 100 / 9.81);
  near(w.hoehe, 100 / (4 * 9.81));
  assert.ok(L.wurf(10, 30, 0, 9.81).weite < w.weite && L.wurf(10, 60, 0, 9.81).weite < w.weite);
  near(L.wurf(10, 30, 0, 9.81).weite, L.wurf(10, 60, 0, 9.81).weite);
  assert.ok(L.wurf(10, 45, 0, L.LAB_G.mond).weite > 6 * w.weite);
  assert.equal(L.wurf(10, 45, 2, 9.81).pts.length, 41);
  near(L.wurf(10, 45, 2, 9.81).pts.at(-1)[1], 0);
});

test('Pendel: T = 2π√(L/g), vierfache Länge → doppelte Dauer', () => {
  near(L.pendel(1, 9.81).T, 2.006);
  near(L.pendel(4, 9.81).T, 2 * L.pendel(1, 9.81).T);
  near(L.pendel(1, 9.81).f, 1 / 2.006, 0.001);
});

test('Mendel: Aa × Aa ergibt 1 : 2 : 1 und 3 : 1', () => {
  const r = L.punnett('Aa', 'Aa');
  assert.deepEqual(r.geno, { AA: 1, Aa: 2, aa: 1 });
  assert.equal(r.dom, 3); assert.equal(r.rez, 1);
  assert.deepEqual(L.punnett('AA', 'aa').geno, { AA: 0, Aa: 4, aa: 0 });
  assert.deepEqual(L.punnett('Aa', 'aa').geno, { AA: 0, Aa: 2, aa: 2 });
  assert.ok(L.punnett('aA', 'Aa').felder.every(f => ['AA', 'Aa', 'aa'].includes(f)));
});
