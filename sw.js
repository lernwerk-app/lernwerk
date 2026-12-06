/* LernWerk – Service Worker
   Speichert alle Dateien der App im Browser-Cache, damit sie offline läuft.
   WICHTIG: Bei jeder neuen Version die Nummer in CACHE erhöhen,
   sonst sehen Nutzer weiter die alte Version. */
const CACHE = 'lernwerk-v2';
const FILES = [
  './',
  'index.html',
  'logic.js',
  'samples.js',
  'manifest.webmanifest',
  'fonts/syne-700.woff2',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

// 1. Installieren: alle Dateien in den Cache laden
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting(); // neue Version sofort aktivieren
});

// 2. Aktivieren: alte Caches (frühere Versionen) löschen
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

// 3. Anfragen: zuerst im Cache schauen, sonst aus dem Netz laden
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
