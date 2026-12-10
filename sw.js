// Offline cache: serve from cache, refresh in the background.
const CACHE = 'guitar-theory-v10';
const FILES = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/theory.js',
  './js/svg.js',
  './js/audio.js',
  './js/store.js',
  './js/quiz.js',
  './js/i18n.js',
  './js/notenames.js',
  './js/topics/fretboard.js',
  './js/topics/intervals.js',
  './js/topics/scale.js',
  './js/topics/chords.js',
  './js/topics/keys.js',
  './js/topics/minor.js',
  './js/topics/transpose.js',
  './js/topics/rhythm.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-180.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      const fresh = fetch(e.request)
        .then(res => {
          if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
