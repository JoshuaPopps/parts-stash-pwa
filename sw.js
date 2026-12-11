/* Parts Stash service worker — app-shell cache so the inventory
 * works offline in the garage. Version the cache name on release. */
var CACHE_PREFIX = 'parts-stash-';
var CACHE = CACHE_PREFIX + 'v3';
var ASSETS = [
  './', './index.html', './styles.css', './app.js',
  './sw-update.js', './bike-profile.js',
  './manifest.webmanifest',
  './assets/hero-parts-stash.svg',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); })
  );
});

/* Update button (sw-update.js): the waiting worker takes over only
 * when the user taps — no skipWaiting on install, or the button
 * would never get a waiting worker to show for. */
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      /* Cache Storage is per-origin and every Pocket Garage app
       * shares this origin: delete only THIS app's old caches
       * (same prefix, not the current version), never a sibling's. */
      return Promise.all(keys.filter(function (k) { return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      return cached || fetch(event.request);
    })
  );
});
