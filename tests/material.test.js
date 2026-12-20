// Prüft, ob die gedruckten Materialien (Plakat, Präsentation, Briefe, Bildschirmfotos) zum
// aktuellen Stand der App passen: Kursanzahl, Fächer, Sprachen, Beschriftungen der Knöpfe usw.
// Schlägt der Test fehl: npm run material
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

test('Materialien passen zum Stand der App', async () => {
  const { fingerabdruck } = await import('../material/fakten.mjs');
  const gespeichert = JSON.parse(fs.readFileSync(path.join(__dirname, '../material/stand.json'), 'utf8'));
  assert.deepStrictEqual(fingerabdruck(), gespeichert, 'Material veraltet: npm run material');
});
