// Tests für die Testphase mit Feedback (Tester-Links, Restzeit, E-Mail-Text)
const test = require('node:test');
const assert = require('node:assert');
const L = require('../logic.js');

test('Tester-Nummer nur aus gültigen Links', () => {
  assert.strictEqual(L.parseTestHash('#test=07'), '07');
  assert.strictEqual(L.parseTestHash('#test=T10'), 'T10');
  assert.strictEqual(L.parseTestHash('#test='), null);
  assert.strictEqual(L.parseTestHash('#test=<img>'), null);
  assert.strictEqual(L.parseTestHash('#test=1234567890123'), null); // zu lang
  assert.strictEqual(L.parseTestHash('#stapel=abc'), null);
  assert.strictEqual(L.parseTestHash(undefined), null);
});

test('Gespeicherter Teststand wird geprüft', () => {
  assert.strictEqual(L.cleanTest(null), null);
  assert.strictEqual(L.cleanTest({ code: '<b>' }), null);
  const t = L.cleanTest({ code: '03', start: 1000, draft: { stars: 9, like: 'x'.repeat(900), again: 'egal', name: 5 } });
  assert.strictEqual(t.code, '03');
  assert.strictEqual(t.start, 1000);
  assert.strictEqual(t.draft.stars, 0);
  assert.strictEqual(t.draft.like.length, L.FB_MAX);
  assert.strictEqual(t.draft.again, '');
  assert.strictEqual(t.draft.name, '');
  assert.strictEqual(t.sent, false);
});

test('Restzeit und Nutzungsdauer', () => {
  const start = 0;
  assert.strictEqual(L.testLeft(start, 0), 60);
  assert.strictEqual(L.testLeft(start, 59.5 * 60000), 1);
  assert.strictEqual(L.testLeft(start, 60 * 60000), 0);
  assert.strictEqual(L.testLeft(start, 99 * 60000), 0);
  assert.strictEqual(L.testUsed(start, 42 * 60000), 42);
});

test('E-Mail enthält Bewertung, aber keine Lerndaten', () => {
  const t = L.cleanTest({ code: '05', start: 0, draft: { stars: 4, like: 'Boss-Kampf', better: '', bugs: 'Knopf zu klein', again: 'yes', name: 'Ali' } });
  const m = L.feedbackMail(t, 30 * 60000, '22');
  assert.strictEqual(m.to, L.FEEDBACK_MAIL);
  assert.match(m.subject, /Tester 05/);
  assert.match(m.subject, /★★★★☆/);
  assert.match(m.body, /Tester: 05 \(Ali\)/);
  assert.match(m.body, /4 von 5/);
  assert.match(m.body, /Weiter benutzen: Ja/);
  assert.match(m.body, /30 Minuten/);
  assert.match(m.body, /Das sollte besser werden:\n–/);
  const link = L.mailtoLink(m);
  assert.ok(link.startsWith('mailto:' + L.FEEDBACK_MAIL + '?subject='));
  assert.ok(!/[\n ]/.test(link)); // alles kodiert
  assert.ok(link.length < 6000);
});
