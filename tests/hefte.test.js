/* Tests für die reinen Funktionen der Hefte (hefte.js) */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hefte.js');
const L = require('../logic.js');

const stroke = { t: 'stroke', pg: 0, color: '#000', w: 4, hl: false, pts: [[100, 100, 0.5], [200, 100, 0.5]] };
const text = { t: 'text', pg: 0, x: 300, y: 300, text: 'Hallo', color: '#000', size: 30, w: 80, h: 37.5 };
const emoji = { t: 'emoji', pg: 1, x: 50, y: 50, ch: '⭐', size: 50 };
const img = { t: 'img', pg: 0, x: 500, y: 500, w: 200, h: 100, blob: 'k:1' };

test('Hefte: Rahmen um Elemente', () => {
  assert.deepEqual(H.itemBox(stroke), { x: 98, y: 98, w: 104, h: 4 });
  assert.deepEqual(H.itemBox(emoji), { x: 50, y: 50, w: 60, h: 60 });
  assert.deepEqual(H.itemBox(img), { x: 500, y: 500, w: 200, h: 100 });
});

test('Hefte: Treffer auf Strich, Text, Seite', () => {
  assert.equal(H.hitItem(stroke, 150, 101), true);   // auf der Linie (Dicke 4 → ±2)
  assert.equal(H.hitItem(stroke, 150, 103), false);  // knapp daneben
  assert.equal(H.hitItem(stroke, 150, 120), false);
  assert.equal(H.hitItem(stroke, 150, 110, 10), true);
  assert.equal(H.hitItem(text, 320, 310), true);
  const items = [stroke, text, emoji, img];
  assert.equal(H.topItemAt(items, 0, 320, 310), 1);
  assert.equal(H.topItemAt(items, 1, 320, 310), -1); // andere Seite
  assert.equal(H.topItemAt(items, 1, 60, 60), 2);
});

test('Hefte: Radierer lässt Fotos und andere Seiten stehen', () => {
  const items = [stroke, text, emoji, img];
  assert.equal(H.eraseAt(items, 0, 150, 100, 10).length, 3);       // Strich weg
  assert.equal(H.eraseAt(items, 0, 550, 550, 10).length, 4);       // Foto bleibt
  assert.equal(H.eraseAt(items, 0, 60, 60, 10).length, 4);         // Emoji ist auf Seite 1
});

test('Hefte: verschieben, skalieren, Seite löschen, benutzte Fotos', () => {
  assert.deepEqual(H.moveItem(stroke, 10, 5).pts, [[110, 105, 0.5], [210, 105, 0.5]]);
  assert.deepEqual(H.moveItem(emoji, -10, 0), { ...emoji, x: 40 });
  const big = H.scaleItem(img, 2);
  assert.deepEqual([big.x, big.y, big.w, big.h], [400, 450, 400, 200]); // Mitte bleibt (600 | 550)
  assert.equal(H.scaleItem(text, 2).size, 60);
  assert.equal(H.dropPage([stroke, emoji], 1).length, 1);
  assert.deepEqual([...H.usedBlobs([stroke, img])], ['k:1']);
});

test('Migration v7: Hefte und Konspekte', () => {
  const s = L.migrate({}, '2026-12-06');
  assert.deepEqual(s.hefte, []);
  assert.deepEqual(s.konspekte, []);
  assert.equal(s.inkFinger, true);
  const s2 = L.migrate({
    hefte: [{ id: 'h1', name: 'Mathe', color: 'lila' }, { name: 'ohne id' }],
    konspekte: [{ id: 'k1', heft: 'h1', title: 'Brüche', paper: 'egal', pages: 0 }, { id: 'k2', heft: 'gibtsnicht' }],
    inkFinger: false
  }, '2026-12-06');
  assert.equal(s2.hefte.length, 2);
  assert.equal(s2.hefte[0].color, 'blue');
  assert.deepEqual(s2.konspekte.map(k => k.id), ['k1']); // Konspekt ohne Heft fällt weg
  assert.equal(s2.konspekte[0].paper, 'grid');
  assert.equal(s2.konspekte[0].pages, 1);
  assert.equal(s2.inkFinger, false);
});
