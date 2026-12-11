// Service worker de WhereNow?: la app abre sin conexión.
// Archivos propios: red primero (para ver cambios), caché si no hay red.
// Librerías y fuentes de CDN: caché primero. Teselas del mapa: las gestiona el navegador.
const V = "mi-mundo-v10";
const SHELL = ["./", "index.html", "countries-50m.json", "cities.json", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.origin === location.origin) {
    // cache: "no-cache" → siempre pregunta al servidor si hay versión nueva (evita quedarse con una app vieja)
    e.respondWith(fetch(e.request, {cache: "no-cache"}).then((r) => { const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
  } else if (/unpkg\.com|jsdelivr\.net|fonts\.(googleapis|gstatic)\.com|tiles\.openfreemap\.org\/fonts/.test(u.href)) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); return r; })));
  }
});
