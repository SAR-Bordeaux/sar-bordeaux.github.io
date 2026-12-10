/* Mode hors ligne — portail (SAR Bordeaux).
   Réseau d'abord (contenu toujours à jour quand le réseau répond), cache en secours.
   Ne touche qu'aux caches de cette appli (préfixe portail-). */
const APP = 'portail';
const CACHE = APP + '-d553bcb-off1';
const SCOPE = new URL(self.registration.scope).pathname;
const PRECACHE = ["", "apple-touch-icon.png", "apps.json", "favicon-32.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest"];
const OWN_ONLY = true;          // portail : ne gérer que ses propres fichiers
const LAZY = /\.(wasm|traineddata|gz)(\.js)?$|\/ocr\//;   // gros fichiers : mis en cache à l'usage
const TIMEOUT_MS = 4000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PRECACHE.map(f =>
    fetch(new Request(SCOPE + f, {cache: 'reload'})).then(r => r.ok && c.put(SCOPE + f, r)).catch(() => {})
  ))).then(() => OWN_ONLY && cacheTileIcons()).then(() => self.skipWaiting()));
});
// Portail : met aussi en cache les icônes des tuiles (lues dans apps.json).
async function cacheTileIcons() {
  try {
    const j = await (await fetch(SCOPE + 'apps.json', {cache: 'reload'})).json();
    const c = await caches.open(CACHE);
    await Promise.all((j.apps || []).filter(a => a.icone).map(a =>
      fetch(new Request(new URL(a.icone, self.location).href, {mode: /^https?:/.test(a.icone) ? 'no-cors' : 'same-origin'}))
        .then(r => (r.ok || r.type === 'opaque') && c.put(new URL(a.icone, self.location).href, r)).catch(() => {})));
  } catch (e) {}
}
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(APP + '-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
function ownPath(p) {
  if (!p.startsWith(SCOPE)) return false;
  if (!OWN_ONLY) return true;
  const rest = p.slice(SCOPE.length);
  return rest === '' || PRECACHE.includes(rest);   // le portail ne répond jamais pour /infectio-rea/... etc.
}
function key(req) { const u = new URL(req.url); u.search = ''; u.hash = ''; return u.href; }
async function networkFirst(req) {
  const c = await caches.open(CACHE);
  try {
    const net = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej('timeout'), TIMEOUT_MS))]);
    if (net && net.ok) c.put(key(req), net.clone());
    return net;
  } catch (err) {
    const hit = await c.match(key(req)) || (req.mode === 'navigate' && await c.match(SCOPE)) || (req.mode === 'navigate' && await c.match(SCOPE + 'index.html'));
    if (hit) return hit;
    throw err;
  }
}
async function cacheFirst(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(key(req));
  if (hit) return hit;
  const net = await fetch(req);
  if (net && (net.ok || net.type === 'opaque')) c.put(key(req), net.clone());
  return net;
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (!ownPath(u.pathname) && !(OWN_ONLY && req.destination === 'image')) return; // pas à nous : réseau normal (sauf icônes des tuiles)
    if (u.pathname.endsWith('/version.json')) return; // contrôle de mise à jour : toujours réseau
    e.respondWith(LAZY.test(u.pathname) ? cacheFirst(req) : networkFirst(req));
  } else if (!OWN_ONLY && /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(cacheFirst(req));                   // polices Google
  }
});
