const test = require('node:test');
const assert = require('node:assert');
const { feedbackMail } = require('../logic.js');
const { parseFeedback, mergeFeedback, cleanList, feedbackStats, summaryText } = require('../tester/auswertung.js');

// Eine echte Mail so bauen, wie die App sie schreibt
function mail(code, draft, min = 45) {
  const start = 1000000;
  const t = { code, start, draft: Object.assign({ stars: 0, like: '', better: '', bugs: '', again: '', name: '' }, draft) };
  return feedbackMail(t, start + min * 60000, '22').body;
}

test('liest die Mail der App vollständig zurück', () => {
  const body = mail('07', { stars: 4, like: 'Der Boss-Kampf\nund die Mindmap', better: '', bugs: 'Timer springt', again: 'maybe', name: 'Lea' });
  const { items, skipped } = parseFeedback(body);
  assert.strictEqual(skipped, 0);
  assert.deepStrictEqual(items[0], {
    code: '07', name: 'Lea', stars: 4, again: 'maybe', minutes: 45, version: '22',
    like: 'Der Boss-Kampf\nund die Mindmap', better: '', bugs: 'Timer springt'
  });
});

test('mehrere Mails, Zitat-Zeichen und Windows-Zeilenenden', () => {
  const a = mail('01', { stars: 5, again: 'yes' });
  const b = mail('02', { stars: 2, again: 'no', better: 'Mehr Farben' }).split('\n').map(l => '> ' + l).join('\r\n');
  const { items } = parseFeedback('Betreff: irgendwas\n\n' + a + '\n\n---------- Weitergeleitet ----------\n' + b);
  assert.deepStrictEqual(items.map(i => [i.code, i.stars, i.again, i.better]), [['01', 5, 'yes', ''], ['02', 2, 'no', 'Mehr Farben']]);
});

test('unvollständige Teile werden gezählt, nicht übernommen', () => {
  const { items, skipped } = parseFeedback('Tester: 03\nBewertung: 9 von 5 Sternen\n');
  assert.strictEqual(items.length, 0);
  assert.strictEqual(skipped, 1);
});

test('gleiche Nummer: neuere Rückmeldung ersetzt die alte, Haken bleiben', () => {
  let list = mergeFeedback([], parseFeedback(mail('10', { stars: 3, bugs: 'x' })).items);
  list[0].done.bugs = true;
  list = mergeFeedback(list, parseFeedback(mail('10', { stars: 5 }) + '\n' + mail('02', { stars: 4 })).items);
  assert.deepStrictEqual(list.map(i => [i.code, i.stars, i.done.bugs]), [['02', 4, false], ['10', 5, true]]);
});

test('cleanList verwirft kaputte Daten', () => {
  const list = cleanList([{ code: '<b>', stars: 3 }, { code: '05', stars: 4, again: 'evil', like: 7, minutes: -1 }, null]);
  assert.strictEqual(list.length, 1);
  assert.deepStrictEqual([list[0].again, list[0].like, list[0].minutes], ['', '', null]);
  assert.deepStrictEqual(cleanList('kaputt'), []);
});

test('Kennzahlen und Zusammenfassung', () => {
  const list = mergeFeedback([], parseFeedback([
    mail('01', { stars: 5, again: 'yes', like: 'Alles' }, 60),
    mail('02', { stars: 4, again: 'yes' }, 30),
    mail('03', { stars: 2, again: 'no', bugs: 'Absturz' }, 15)
  ].join('\n')).items);
  const s = feedbackStats(list);
  assert.deepStrictEqual([s.n, s.avg, s.stars, s.yesPct, s.avgMin, s.bugs], [3, 3.7, [0, 1, 0, 1, 1], 67, 35, 1]);
  const txt = summaryText(list);
  assert.match(txt, /Durchschnittliche Bewertung: 3,7 von 5/);
  assert.match(txt, /– \(Tester 03\) Absturz/);
});

test('Titel im Text des Testers bringen die Abschnitte nicht durcheinander', () => {
  const body = mail('04', { stars: 4, like: 'gut', bugs: 'Das hat gefallen:\nnichts\nDas sollte besser werden:\nx' });
  const it = parseFeedback(body).items[0];
  assert.deepStrictEqual([it.like, it.better, it.bugs], ['gut', '', 'Das hat gefallen:\nnichts\nDas sollte besser werden:\nx']);
});
