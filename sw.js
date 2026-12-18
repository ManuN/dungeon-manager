/* Dungeon Manager: Offline-Speicher.
   Holt die App bei Netz immer frisch (neueste Version) und legt sie ab.
   Ohne Netz startet die zuletzt abgelegte Version. Deine Daten liegen nicht hier. */
const CACHE = 'dungeon-manager-app';
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const antw = await fetch(req, { cache: 'no-cache' });
      if (antw.ok) c.put(req.mode === 'navigate' ? './' : req, antw.clone());
      return antw;
    } catch {
      return (await c.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true })) || (await c.match('./')) || Response.error();
    }
  })());
});
