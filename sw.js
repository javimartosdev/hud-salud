// Service worker de HUD Salud: caché básica para que la app abra sin conexión.
// - App (HTML, CSS, JS, iconos): primero caché, y se actualiza en segundo plano.
// - data/salud.json: primero red (para ver lo último), caché si no hay conexión.
// - Fuentes de Google: caché en cuanto se usan.
const VERSION = 'hud-salud-v1';
const APP = [
  './', 'index.html', 'manifest.webmanifest', 'css/estilos.css',
  'js/app.js', 'js/almacen.js', 'js/cifrado.js', 'js/datos-rutina.js', 'js/figuras.js',
  'js/graficos.js', 'js/recomendador.js', 'js/salud.js',
  'iconos/icono.svg', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-180.png',
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(VERSION).then((c) => c.addAll(APP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin && url.pathname.endsWith('/data/salud.json')) {
    ev.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(req, copia)); }
        return r;
      }).catch(() => caches.match(req)),
    );
    return;
  }

  if (url.origin === location.origin || url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    ev.respondWith(
      caches.match(req).then((enCache) => {
        const red = fetch(req).then((r) => {
          if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(req, copia)); }
          return r;
        }).catch(() => enCache);
        return enCache || red;
      }),
    );
  }
});
