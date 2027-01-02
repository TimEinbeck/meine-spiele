// Legt die ganze App auf dem Gerät ab. Bei jeder Änderung VERSION erhöhen.
const VERSION = 'spiele-v17';
const FILES = ['./', 'index.html', 'style.css', 'js/engine.js', 'js/art.js', 'js/scenes.js', 'js/app.js', 'js/cards.js', 'js/db.js', 'js/paint.js', 'js/puzzle.js', 'js/wimmel-bilder.js', 'js/wimmel.js', 'wimmel.css', 'memory.css', 'js/memory-engine.js', 'js/memory.js', 'trip.css', 'js/trip-map.js', 'js/trip-core.js', 'js/trip.js', 'quest.css', 'js/quest-bilder.js', 'js/quest.js', 'manifest.json', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('spiele-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
