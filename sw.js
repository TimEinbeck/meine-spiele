// Legt die ganze App auf dem Gerät ab. Bei jeder Änderung VERSION erhöhen.
const VERSION = 'spiele-v19';
// Die Stimme liegt extra, damit sie nicht bei jeder Änderung neu geladen wird. Nur bei neuen Aufnahmen erhöhen.
const VOICE = 'stimme-v1', VFILES = ['stimme/stimme.json', 'stimme/stimme.bin'];
const FILES = ['./', 'index.html', 'style.css', 'js/voice.js', 'js/engine.js', 'js/art.js', 'js/scenes.js', 'js/app.js', 'js/cards.js', 'js/db.js', 'js/paint.js', 'js/puzzle.js', 'js/wimmel-bilder.js', 'js/wimmel.js', 'js/wimmel-dinge.js', 'js/wimmel-mehr.js', 'js/wimmel-fotos.js', 'fotos/kita.jpg', 'fotos/eisenbahn.jpg', 'fotos/startbahn.jpg', 'fotos/safari.jpg', 'fotos/aquarium.jpg', 'fotos/lampions.jpg', 'fotos/strasse.jpg', 'fotos/donuts.jpg', 'fotos/hafen.jpg', 'fotos/obststand.jpg', 'wimmel.css', 'memory.css', 'js/memory-engine.js', 'js/memory.js', 'trip.css', 'js/trip-map.js', 'js/trip-core.js', 'js/trip.js', 'quest.css', 'js/quest-bilder.js', 'js/quest.js', 'manifest.json', 'icon-180.png', 'icon-512.png'];
const voice = async () => { const c = await caches.open(VOICE); if (!await c.match(VFILES[1])) await c.addAll(VFILES.map(f => new Request(f, { cache: 'reload' }))); };
self.addEventListener('install', e => e.waitUntil(
  voice().then(() => caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => /^(spiele|stimme)-/.test(k) && k !== VERSION && k !== VOICE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) || (await (await caches.open(VOICE)).match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
