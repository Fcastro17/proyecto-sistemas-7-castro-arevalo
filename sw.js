// Service Worker ligero para funcionamiento sin internet (estrategia Cache First).
// Cambia CACHE_NAME (ej. pap-chatbot-v2) cada vez que actualices archivos estáticos.

const CACHE_NAME = "pap-chatbot-v2";

const ARCHIVOS_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/app.js",
  "./js/ui.js",
  "./js/breathingGuide.js",
  "./js/chatController.js",
  "./js/riskDetector.js",
  "./js/papEngine.js",
  "./js/storageRepository.js",
  "./data/riesgo.json",
  "./data/respuestas-pap.json",
  "./data/contactos.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// Evento install: descarga y guarda en caché los archivos esenciales del MVP.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARCHIVOS_CACHE))
  );
  self.skipWaiting();
});

// Evento activate: elimina cachés de versiones anteriores y toma control de la pestaña.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((nombre) => nombre !== CACHE_NAME)
          .map((nombre) => caches.delete(nombre))
      )
    )
  );
  self.clients.claim();
});

// Evento fetch: estrategia Cache First solo para peticiones GET del mismo origen.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((respuestaCache) => {
      if (respuestaCache) {
        return respuestaCache;
      }

      return fetch(event.request).catch(() => {
        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return undefined;
      });
    })
  );
});
