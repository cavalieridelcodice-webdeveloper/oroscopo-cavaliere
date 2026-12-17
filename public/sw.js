const CACHE_NAME = 'oroscopo-cavaliere-v2';
const STATIC_ASSETS = [
  '/site.webmanifest',
  '/favicon-32x32.png',
  '/favicon-16x16.png',
  '/android-chrome-192x192.png',
  '/android-chrome-512x512.png',
  '/apple-touch-icon.png'
];

// Installazione: salva solo gli asset statici stabili e attiva subito il nuovo SW
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Attivazione: elimina tutte le vecchie cache (es. v1), prende il controllo
// e ricarica eventuali schede bloccate sulla vecchia versione.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        const oldKeys = keys.filter((key) => key !== CACHE_NAME);
        return Promise.all(oldKeys.map((key) => caches.delete(key)))
          .then(() => oldKeys.length > 0);
      })
      .then(async (hadOldCache) => {
        await self.clients.claim();
        if (hadOldCache) {
          const clients = await self.clients.matchAll({ type: 'window' });
          await Promise.all(clients.map((client) => client.navigate(client.url)));
        }
      })
  );
});

// Fetch: mai cache sulle API; Network-First per l'HTML così i nuovi deploy non vanno mai in schermata bianca
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (event.request.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});