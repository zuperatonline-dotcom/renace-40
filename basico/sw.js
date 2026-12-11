/* Renace 40+ — funciona sin conexión tras la primera carga.
   Estrategia: primero la red (para recibir siempre lo último) y,
   si no hay conexión, lo guardado. Sube VERSION si cambias archivos. */
const VERSION = "r40-v1";
const BASE = [
  "./", "index.html", "manifest.webmanifest",
  "assets/css/estilos.css?v=1",
  "assets/js/config.js?v=1", "assets/js/datos.js?v=1", "assets/js/app.js?v=1",
  "assets/img/icono.svg", "assets/img/icono-192.png", "assets/img/icono-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const propio = url.origin === self.location.origin;
  const fuentes = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!propio && !fuentes) return;            // YouTube y lo demás: directo a la red
  e.respondWith(
    fetch(req).then(res => {
      if (res && (res.ok || res.type === "opaque")) {
        const copia = res.clone();
        caches.open(VERSION).then(c => c.put(req, copia));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: propio }).then(r => r || (req.mode === "navigate" ? caches.match("index.html") : undefined)))
  );
});
