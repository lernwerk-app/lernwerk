/* Tests: Gerät wechseln (Daten für QR-Codes) und QR-Erzeuger */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');
const Q = require('../qr.js');

const local = L.migrate({
  name: 'Mila', cards: [{ id: 'c1', q: 'Hund', a: 'dog', img: 'data:image/jpeg;base64,AAA' }, { id: 'c2', q: 'Katze', a: 'cat' }],
  hefte: [{ id: 'h1', name: 'Bio' }], konspekte: [{ id: 'k1', heft: 'h1', title: 'Zelle' }]
}, '2026-12-07');

test('Übertragung: ohne Bilder und Hefte, Zusammenfassung', () => {
  const d = L.transferData(local);
  assert.equal(d.cards[0].img, '');
  assert.equal(d.hefte, undefined);
  assert.equal(d.konspekte, undefined);
  assert.equal(d.name, 'Mila');
  const s = L.transferSummary(local);
  assert.equal(s.cards, 2);
  assert.equal(s.images, 1);
  assert.equal(s.konspekte, 1);
});

test('Übertragung: Hefte des Zielgeräts und vorhandene Kartenbilder bleiben', () => {
  const target = L.migrate({ cards: [{ id: 'c1', q: 'Hund', a: 'dog', img: 'data:image/jpeg;base64,BBB' }],
    hefte: [{ id: 'h9', name: 'Mathe' }], konspekte: [{ id: 'k9', heft: 'h9' }] }, '2026-12-07');
  const result = L.applyTransfer(target, L.transferData(local), '2026-12-07');
  assert.deepEqual(result.cards.map(c => c.q), ['Hund', 'Katze']);
  assert.equal(result.cards[0].img, 'data:image/jpeg;base64,BBB'); // Bild vom Zielgerät bleibt
  assert.equal(result.hefte[0].name, 'Mathe');
  assert.equal(result.konspekte[0].id, 'k9');
  assert.equal(result.name, 'Mila');
});

test('Übertragung: kodieren, teilen, Link lesen, wieder zusammensetzen', async () => {
  const text = await L.encodeTransfer(L.transferData(local));
  assert.match(text, /^[zj][A-Za-z0-9_-]+$/);
  const parts = L.splitChunks(text + 'x'.repeat(2000), 900);
  assert.equal(parts.length, Math.ceil((text.length + 2000) / 900));
  assert.deepEqual(L.parseTransferHash('#lw=ab12.2.3.' + parts[1]), { id: 'ab12', i: 2, n: 3, data: parts[1] });
  assert.equal(L.parseTransferHash('#lw=ab12.4.3.xx'), null);       // Nummer > Anzahl
  assert.equal(L.parseTransferHash('#lw=ab12.1.3.<script>'), null); // fremde Zeichen
  assert.equal(L.parseTransferHash('#abc'), null);
  const back = await L.decodeTransfer(text);
  assert.equal(back.cards[1].q, 'Katze');
});

test('QR: Größe passend zur Datenmenge, Reed-Solomon, Ortungsquadrate', () => {
  assert.equal(Q.qrMatrix('A').length, 21);                 // Version 1
  assert.equal(Q.qrVersionFor(17, 'L'), 1);
  assert.equal(Q.qrVersionFor(18, 'L'), 2);
  assert.equal(Q.qrVersionFor(2953, 'L'), 40);
  assert.equal(Q.qrVersionFor(2954, 'L'), -1);
  assert.equal(Q.gfMul(2, 0x80), 0x1D); // x^8 = x^4 + x^3 + x^2 + 1 im QR-Feld
  // Bekanntes Beispiel „HELLO WORLD“ (Version 1-M): 16 Daten-Bytes → 10 Korrektur-Bytes
  const data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
  assert.deepEqual(Q.rsRemainder(data, Q.rsDivisor(10)), [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  // Ortungsquadrat oben links: Rand schwarz, Ring weiß, Kern schwarz
  const m = Q.qrMatrix('LernWerk');
  assert.deepEqual(m[0].slice(0, 7), [true, true, true, true, true, true, true]);
  assert.deepEqual(m[1].slice(0, 7), [true, false, false, false, false, false, true]);
  assert.deepEqual(m[3].slice(0, 7), [true, false, true, true, true, false, true]);
});
