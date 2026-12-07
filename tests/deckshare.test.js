/* Tests: Stapel teilen (Format, Prüfung, Import) und Druck-Reihenfolge */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');
const Q = require('../qr.js');

const tricky = [
  { q: 'Grüße, Äpfel, Öl, Übung, ß', a: 'Fräulein Müller' },
  { q: 'Élève, garçon, où, déjà', a: 'Noël à l’école' },
  { q: 'Emoji 😀👍🏽🇩🇪', a: '✅ ❤️ 🧪' },
  { q: 'Zitat "doppelt" und \'einfach\' und `back`', a: 'Zeile 1\nZeile 2\r\nZeile 3' },
  { q: '<img src=x onerror=alert(1)>', a: '&lt;b&gt; & </script>' }
];
const big = Array.from({ length: 300 }, (_, i) => ({ q: 'Frage ' + i + ' äöü 😀', a: 'Antwort ' + i }));

test('Teilen: Hin und zurück, mit und ohne Kompression', async () => {
  for (const cards of [tricky, big]) {
    for (const compress of [true, false]) {
      const payload = await L.encodeDeck({ lernwerk: 1, deck: 'Bio „Zelle“ 🧬', cards }, compress);
      assert.equal(payload.startsWith('z.'), compress);
      assert.match(payload, /^(z\.)?[A-Za-z0-9_-]+$/);
      const back = await L.decodeDeck(payload);
      assert.equal(back.deck, 'Bio „Zelle“ 🧬');
      assert.deepEqual(back.cards, cards.map(c => ({ q: c.q.trim(), a: c.a.trim() })));
    }
  }
});

test('Teilen: nur Stapelname, Frage und Antwort', () => {
  const d = L.deckShareData([{ id: 'x', deck: 'A', q: 'q', a: 'a', box: 3, due: '2026-01-01', img: 'data:..' },
    { id: 'y', deck: 'B', q: 'q2', a: 'a2' }, { id: 'z', deck: 'A', q: 'ohne', a: '' }], 'A');
  assert.deepEqual(d, { lernwerk: 1, deck: 'A', cards: [{ q: 'q', a: 'a' }] });
});

test('Prüfung: lehnt Ungültiges ab, ignoriert fremde Felder, kürzt', async () => {
  const ok = { q: 'q', a: 'a' };
  assert.equal(L.validateDeck(null), null);
  assert.equal(L.validateDeck([]), null);
  assert.equal(L.validateDeck({ deck: 'x', cards: [ok] }), null);                // lernwerk fehlt
  assert.equal(L.validateDeck({ lernwerk: 2, deck: 'x', cards: [ok] }), null);   // falsche Version
  assert.equal(L.validateDeck({ lernwerk: '1', deck: 'x', cards: [ok] }), null); // Text statt Zahl
  assert.equal(L.validateDeck({ lernwerk: 1, deck: 'x' }), null);                // keine Karten
  assert.equal(L.validateDeck({ lernwerk: 1, deck: 'x', cards: [] }), null);
  assert.equal(L.validateDeck({ lernwerk: 1, cards: [{ q: ' ', a: 'a' }, { q: 'q', a: '' }, { q: 1, a: 'a' }, { q: 'q', a: null }, 'x', null] }), null);
  const v = L.validateDeck({ lernwerk: 1, deck: 7, cards: [{ q: ' q ', a: ' a ', box: 5, due: 'x', id: 'evil', __proto__: { z: 1 } }] });
  assert.deepEqual(v, { deck: 'Import', cards: [{ q: 'q', a: 'a' }] });          // Fallback-Name, nur q/a
  assert.equal(L.validateDeck({ lernwerk: 1, deck: 'x'.repeat(80), cards: [ok] }).deck.length, 60);
  const many = L.validateDeck({ lernwerk: 1, deck: 'x', cards: Array.from({ length: 650 }, (_, i) => ({ q: 'q' + i, a: 'a' })) });
  assert.equal(many.cards.length, 500);
  assert.equal(many.cards[499].q, 'q499');
  const long = L.validateDeck({ lernwerk: 1, deck: 'x', cards: [{ q: 'x'.repeat(501), a: 'a' }, { q: 'x'.repeat(500), a: 'a' }] });
  assert.equal(long.cards.length, 1);                                             // über 500 Zeichen fällt weg
  // Größe und kaputte Eingaben
  assert.equal(await L.decodeDeck('A'.repeat(200001)), null);
  assert.equal(await L.decodeDeck('<script>'), null);
  assert.equal(await L.decodeDeck('z.AAAA'), null);                               // kein gültiges deflate
  assert.equal(await L.decodeDeck('bm9wZQ'), null);                               // "nope" ist kein JSON
  assert.equal(L.parseDeckFile('{'), null);
  assert.equal(L.parseDeckFile(' '.repeat(1048577)), null);
  assert.deepEqual(L.parseDeckFile(JSON.stringify({ lernwerk: 1, deck: 'D', cards: [ok] })), { deck: 'D', cards: [ok] });
});

test('Import: neue ids, Fach 0, heute fällig, Doppelte übersprungen, andere Stapel unberührt', () => {
  const before = [{ id: 'c1', deck: 'Bio', q: 'q1', a: 'a1', box: 4, due: '2026-12-30' }, { id: 'c2', deck: 'Mathe', q: 'q2', a: 'a2', box: 2, due: '2026-12-20' }];
  const r = L.importDeckCards(before, 'Bio', [{ q: 'q1', a: 'a1' }, { q: 'q2', a: 'a2' }, { q: 'q2', a: 'a2' }, { q: 'q3', a: 'a3' }], '2026-12-07');
  assert.equal(r.added, 2);                                   // q1 schon da, q2 doppelt im Import
  assert.deepEqual(r.cards.slice(0, 2), before);              // alte Karten unverändert
  const neu = r.cards.slice(2);
  assert.deepEqual(neu.map(c => [c.deck, c.q, c.box, c.due]), [['Bio', 'q2', 0, '2026-12-07'], ['Bio', 'q3', 0, '2026-12-07']]);
  assert.ok(neu.every(c => c.id && !['c1', 'c2'].includes(c.id)));
});

test('Links, Dateiname, Adresse', () => {
  const link = 'https://lernwerk-app.github.io/lernwerk/#stapel=z.abc';
  const u = L.shareUrls('Lern mit mir: Bio & Chemie (3 Karten) 📚', link);
  assert.equal(u.wa, 'https://wa.me/?text=' + encodeURIComponent('Lern mit mir: Bio & Chemie (3 Karten) 📚 ' + link));
  assert.ok(u.wa.includes(encodeURIComponent(link)) && !u.wa.includes(' ') && !u.wa.includes('#'));
  assert.equal(u.tg, 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent('Lern mit mir: Bio & Chemie (3 Karten) 📚'));
  assert.equal(L.deckSlug('Englisch – Unit 4!'), 'englisch-unit-4');
  assert.equal(L.deckSlug('Ääää'), 'stapel');
  assert.equal(L.deckSlug('x'.repeat(60)).length, 40);
  assert.equal(L.pageBase({ origin: 'null', pathname: '/a/index.html', href: 'file:///a/index.html#x' }), 'file:///a/index.html');
  assert.equal(L.pageBase({ origin: 'https://h.io', pathname: '/l/', href: 'https://h.io/l/#x' }), 'https://h.io/l/');
});

test('Druck: 8 Karten = 1 Blatt, 9 = 2, Rückseite gespiegelt', () => {
  const c = n => Array.from({ length: n }, (_, i) => i);
  assert.equal(L.printSheets(c(8)).length, 1);
  assert.equal(L.printSheets(c(9)).length, 2);
  assert.equal(L.printSheets(c(500)).length, 63);
  const s = L.printSheets(c(8))[0];
  assert.deepEqual(s.back, [1, 0, 3, 2, 5, 4, 7, 6]);
  const last = L.printSheets(c(9))[1];
  assert.deepEqual(last.front, [8, null, null, null, null, null, null, null]);
  assert.deepEqual(last.back, [null, 8, null, null, null, null, null, null]);
  assert.equal(L.printSize('x'.repeat(120)), '');
  assert.equal(L.printSize('x'.repeat(121)), 'm');
  assert.equal(L.printSize('x'.repeat(251)), 's');
});

test('QR bis Version 15: M wenn möglich, sonst L, sonst null', () => {
  assert.equal(Q.qrFitEcl('kurz', 15), 'M');
  assert.equal(Q.qrFitEcl('x'.repeat(500), 15), 'L');   // V15-L: 520 Bytes, V15-M: 412
  assert.equal(Q.qrFitEcl('x'.repeat(521), 15), null);
});
