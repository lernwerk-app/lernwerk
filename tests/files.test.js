/* Prüft die Dateien der App: Service Worker nicht leer, alle Offline-Dateien vorhanden,
   Versionsnummer in sw.js und index.html gleich. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('Service Worker: Cache-Name und Ereignisse vorhanden', () => {
  assert.match(sw, /const CACHE = 'lernwerk-v\d+'/);
  for (const ev of ['install', 'activate', 'fetch']) assert.ok(sw.includes(`addEventListener('${ev}'`), ev);
});

test('Service Worker: alle Offline-Dateien existieren', () => {
  const list = sw.match(/const FILES = \[([\s\S]*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  for (const f of list.filter(f => f !== './')) assert.ok(fs.existsSync(path.join(root, f)), f);
});

test('Version in sw.js und index.html stimmt überein', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const v1 = sw.match(/lernwerk-v(\d+)/)[1];
  const v2 = html.match(/const APP_VERSION = '(\d+)'/)[1];
  assert.equal(v1, v2);
});
