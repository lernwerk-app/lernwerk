// Prüft lang.js: alle weiteren Sprachen haben dieselben Schlüssel und dieselben Platzhalter wie Ukrainisch
const test = require('node:test');
const assert = require('node:assert');
const { LANG_EXTRA, UI_LANGS } = require('../lang.js');
const { LANG_IDS } = require('../logic.js');

test('Sprachliste passt zu logic.js', () => {
  assert.deepEqual(UI_LANGS.map(l => l.id), LANG_IDS);
  assert.ok(UI_LANGS.find(l => l.id === 'ar').rtl);
});
test('gleiche Schlüssel und Platzhalter in allen Sprachen', () => {
  const ref = LANG_EXTRA.uk, ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const l of ['ru', 'tr', 'ar']) {
    assert.deepEqual(Object.keys(LANG_EXTRA[l]).sort(), Object.keys(ref).sort(), l);
    for (const k in ref) if (k !== 'clozeHint') assert.equal(ph(LANG_EXTRA[l][k]), ph(ref[k]), l + ' ' + k);
  }
});
test('keine HTML-Zeichen in Übersetzungen', () => {
  for (const l in LANG_EXTRA) for (const k in LANG_EXTRA[l]) assert.ok(!/[<>]/.test(LANG_EXTRA[l][k]), l + ' ' + k);
});
