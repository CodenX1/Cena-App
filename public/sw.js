// Service worker mínimo: guarda la app para que abra rápido y se pueda instalar.
const C = "quepedimos-v2";
const FILES = ["./", "index.html", "firebase-app.js", "menu.json", "manifest.webmanifest", "icon-192.png", "icon-512.png", "splash-bg.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});
// Red primero (para ver siempre lo último), caché si no hay conexión.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request)));
});
