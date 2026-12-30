// Platine : mise en cache pour ouvrir la page hors ligne.
// Réseau d'abord (pour recevoir les nouvelles versions), cache en secours.
const CACHE = 'platine-v1';
const CORE = ['./', 'index.html', 'telecommande.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const mine = u.origin === location.origin, lib = u.hostname === 'cdn.jsdelivr.net';
  if (!mine && !lib) return;   // Spotify, Supabase en direct, Deezer : jamais mis en cache
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: mine}).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
