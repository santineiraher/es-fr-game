/**
 * Service worker para PWA offline.
 *
 * Estrategia: cache-first para los assets estáticos. La aplicación es 100%
 * estática (HTML + JS + manifest + iconos), por lo que precachear todo en
 * `install` y servir desde caché basta. En `activate` se borran caches viejas.
 *
 * Cómo forzar una actualización tras cambiar archivos: incrementar CACHE_NAME
 * (por ejemplo `verbos-es-fr-v2`). Los clientes lo recogerán al recargar.
 */
const CACHE_NAME = "verbos-es-fr-v1";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./js/conjugate.js",
  "./js/verbs-data.js",
  "./js/srs.js",
  "./js/flashcards.js",
  "./js/game.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        PRECACHE_URLS.map((url) =>
          cache.add(url).catch((err) => {
            // No abortar la instalación si falta un asset opcional (ej. iconos).
            console.warn("[SW] precache failed for", url, err);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) {
        // Revalidación silenciosa: si la red devuelve algo, actualizamos el caché para la próxima carga.
        fetch(req)
          .then((resp) => {
            if (resp && resp.ok) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
            }
          })
          .catch(() => {});
        return cached;
      }
      return fetch(req)
        .then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
