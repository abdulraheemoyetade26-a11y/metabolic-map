// Keeps a copy of the website, so that it works without a connection after the first visit. It works on GitHub Pages only.
// With a connection, the newest files are always used. Raise the number when you add or remove a file.
const NAME = 'metabolic-map-2';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'assets/icon-192.png', 'assets/atkinson-latin-400.woff2', 'assets/atkinson-latin-700.woff2', 'assets/atkinson-latin-ext-400.woff2', 'assets/atkinson-latin-ext-700.woff2',
  'data/core.js', 'data/pathways/01-carbohydrates.js', 'data/pathways/02-mitochondrion.js', 'data/pathways/03-lipids.js', 'data/pathways/04-amino-acids.js', 'data/pathways/05-nucleotides.js', 'data/pathways/06-special-products.js', 'data/pathways/07-micronutrients.js',
  'data/molecules.js', 'data/cofactors.js', 'data/body.js', 'data/blocks.js', 'data/routes.js', 'data/sources.js', 'data/look.js', 'data/layout.js', 'data/structures/flat.json', 'data/structures/solid.json', 'data/3d/atp-synthase.json',
  'src/geometry.js', 'src/map.js', 'src/search.js', 'src/trace.js', 'src/viewer3d.js', 'src/ui.js', 'vendor/three.min.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('metabolic-map-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(async c => {
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch (err) { return (await c.match(e.request, { ignoreSearch: true })) || Response.error(); }
  }));
});
