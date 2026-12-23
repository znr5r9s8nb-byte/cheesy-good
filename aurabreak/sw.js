/* Lets the game run without a signal once it has been opened online.
   Always prefers the network, so updates arrive straight away. */
const CACHE = 'aurabreak-21';
const FILES = ['./', 'style.css', 'icon.png', 'manifest.json', 'js/core.js', 'js/actors.js', 'js/levels.js', 'js/audio.js', 'js/sound.js', 'js/town.js', 'js/lboro.js', 'js/move.js', 'js/open.js','js/sleaford.js','js/boro.js', 'js/tour.js', 'js/places.js', 'js/game.js', 'js/progress.js', 'js/map.js', 'js/story.js', 'js/ui.js', 'js/main.js', 'js/rail.js', 'js/taxi.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('aurabreak-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
