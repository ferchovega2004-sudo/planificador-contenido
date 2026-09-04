// Service Worker de Auto-Destrucción y Limpieza de Caché
// Desregistra cualquier Service Worker antiguo y vacía CacheStorage
// para solucionar definitivamente la pantalla blanca en móviles y PC.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            console.log('[SW Purge] Eliminando caché obsoleta:', cacheName);
            return caches.delete(cacheName);
          })
        );
      })
      .then(() => {
        console.log('[SW Purge] Desregistrando Service Worker defectuoso...');
        return self.registration.unregister();
      })
      .then(() => {
        return self.clients.matchAll({ type: 'window' });
      })
      .then((clients) => {
        clients.forEach((client) => {
          if (client.url && 'navigate' in client) {
            client.navigate(client.url);
          }
        });
      })
  );
});

// En caso de que se intente alguna petición antes de desregistrarse, pasar siempre a la red
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
