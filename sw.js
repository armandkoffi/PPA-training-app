// Service worker : met l'application en cache pour un usage hors ligne.
const PREFIXE = 'ppa-v';
const CACHE = PREFIXE + '1.0-3280665b0b';
const FILES = ["./","index.html","contenu.bin","manifest.webmanifest","fonts/sg-400.woff2","fonts/sg-600.woff2","fonts/sg-700.woff2","fonts/sg-800.woff2","icons/apple-touch-icon.png","icons/favicon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"];
// 'reload' : ne jamais installer un fichier périmé du cache du navigateur
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Copie locale d'abord : ouverture immédiate, avec ou sans réseau. Une nouvelle version arrive avec un nouveau nom de CACHE.
// Seuls les caches de cette application sont nettoyés : plusieurs cours partagent la même adresse github.io.
// Sur le PC, réseau d'abord pour toujours voir les derniers fichiers.
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname);
const cached = req => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.startsWith('/api/')) return;
  const page = e.request.mode === 'navigate';
  const local = () => cached(e.request).then(r => r || (page ? cached('index.html') : undefined));
  e.respondWith(LOCAL ? fetch(e.request).catch(() => local().then(r => r || Response.error())) : local().then(r => r || fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return n; })));
});
