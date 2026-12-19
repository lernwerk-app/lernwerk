/* LernWerk – Service Worker
   Sorgt dafür, dass die App auch OHNE Internet funktioniert.

   Strategie "zuerst Netz, dann Cache":
   - Mit Internet wird immer die neueste Datei geladen (und im Cache gespeichert).
   - Ohne Internet kommt die zuletzt gespeicherte Datei aus dem Cache.
   So sehen alle sofort die neue Version, sobald sie online sind.
   - Bei sehr langsamem Netz (z. B. schwaches Handynetz) wird höchstens 3 Sekunden gewartet,
     dann kommt die gespeicherte Datei. Die neue Datei wird im Hintergrund trotzdem gespeichert.

   Bei jeder neuen Version die Nummer in CACHE erhöhen (dann werden alte Caches gelöscht). */
const CACHE = 'lernwerk-v42';
const FILES = [
  './',
  'index.html',
  'app.html',
  'datenschutz.html',
  'impressum.html',
  'logic.js',
  'samples.js',
  'hefte.js',
  'kurse.js',
  'kurse/',
  'kurse/index.html',
  'seiten/seite.css',
  'seiten/seite.js',
  'labor.js',
  'formeln/',
  'formeln/index.html',
  'labor/',
  'labor/index.html',
  'tipps/',
  'tipps/index.html',
  'lehrer/',
  'lehrer/index.html',
  'lehrercode.js',
  'qr.js',
  'wissen.js',
  'ueben.js',
  'vokabeln.js',
  'lang.js',
  'manifest.webmanifest',
  'fonts/syne-700.woff2',
  'fonts/inter-regular.woff2',
  'fonts/inter-medium.woff2',
  'fonts/inter-semibold.woff2',
  'fonts/inter-bold.woff2',
  'start/heute.jpg',
  'start/karten.jpg',
  'start/kurse.jpg',
  'start/start.css',
  'start/start.js',
  'start/text.js',
  'lehrkraefte.html',
  'projekt.html',
  'start/lk-1.jpg',
  'start/lk-2.jpg',
  'start/lk-3.jpg',
  'start/lk-4.jpg',
  'start/plakat-klasse.jpg',
  'start/lk-5.jpg',
  'start/lk-6.jpg',
  'start/elternbrief.jpg',
  'start/datenschutz-merkblatt.jpg',
  'fonts/inter-regular-kyr.woff2',
  'fonts/inter-regular-tr.woff2',
  'fonts/inter-medium-kyr.woff2',
  'fonts/inter-medium-tr.woff2',
  'fonts/inter-semibold-kyr.woff2',
  'fonts/inter-semibold-tr.woff2',
  'fonts/inter-bold-kyr.woff2',
  'fonts/inter-bold-tr.woff2',
  'fonts/syne-700-tr.woff2',
  'fonts/atkinson-400.woff2',
  'fonts/atkinson-700.woff2',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

// 1. Installieren: alle Dateien in den Cache laden.
//    cache: 'reload' = am Browser-Cache vorbei direkt vom Server holen,
//    sonst könnte eine alte Kopie im neuen Cache landen.
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
  );
  self.skipWaiting(); // neue Version sofort aktivieren
});

// 2. Aktivieren: alte Caches (frühere Versionen) löschen
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim(); // offene Seiten sofort übernehmen
});

// 3. Anfragen: zuerst aus dem Netz (frisch), bei Fehler (offline) aus dem Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Hintergrundgeräusche (große Audiodateien) nicht speichern: sie werden gestreamt;
  // offline erzeugt die App die Geräusche selbst.
  const pfad = new URL(e.request.url).pathname;
  // Töne und Kurs-Videos nicht zwischenspeichern (groß, Videos laden in Teilen)
  if (pfad.includes('/sounds/') || pfad.includes('/kurse/videos/')) return;
  const netz = fetch(e.request, { cache: 'no-cache' }) // no-cache: beim Server nachfragen, ob es Neues gibt
    .then(response => {
      if (response.ok) {
        const copy = response.clone(); // Kopie für den Cache (eine Antwort kann nur einmal gelesen werden)
        return caches.open(CACHE).then(c => c.put(e.request, copy)).then(() => response, () => response);
      }
      return response;
    });
  e.waitUntil(netz.catch(() => {})); // Speichern im Hintergrund zu Ende bringen
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(alt => {
      if (!alt) return netz; // noch nichts gespeichert → auf das Netz warten
      // Gespeicherte Version vorhanden: höchstens 3 s aufs Netz warten, offline sofort die gespeicherte
      const warten = new Promise(ok => setTimeout(() => ok(alt), 3000));
      return Promise.race([netz.catch(() => alt), warten]);
    })
  );
});
