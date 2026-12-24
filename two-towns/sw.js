/* Lets the game run without a signal once it has been opened online.
   Always prefers the network, so updates arrive straight away. */
const CACHE = 'twotowns-2';
const FILES = ['./', 'style.css', 'icon.png', 'manifest.json', 'js/core.js', 'js/actors.js', 'js/levels.js', 'js/audio.js', 'js/sound.js', 'js/game.js', 'js/move.js', 'js/town.js', 'js/lboro.js', 'js/open.js', 'js/sleaford.js', 'js/boro.js', 'js/places.js', 'js/base.js', 'js/line.js', 'js/missions.js', 'js/world.js', 'js/draw.js', 'js/ui.js', 'js/main.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('twotowns-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
