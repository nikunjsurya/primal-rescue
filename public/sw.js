const CACHE_NAME = 'primal-rescue-v2';
const APP_SCOPE = self.registration.scope;
const INDEX_URL = new URL('index.html', APP_SCOPE).toString();
const APP_SHELL = [
  '.',
  'index.html',
  'manifest.webmanifest',
  'favicon.svg',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'reset-visual.svg',
  'reset-visual.png',
  'visual-pillars.svg',
  'visual-progress.svg',
  'visual-insights.svg',
  'visual-settings.svg',
].map(path => new URL(path, APP_SCOPE).toString());

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.map(key => (key === CACHE_NAME ? undefined : caches.delete(key)))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(INDEX_URL, copy));
          return response;
        })
        .catch(async () => {
          return (await caches.match(INDEX_URL)) ?? caches.match(new URL('.', APP_SCOPE).toString());
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      const fetched = fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached ?? fetched;
    }),
  );
});
