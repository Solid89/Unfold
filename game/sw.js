// Made by tools/make_sw.js. Keeps the whole game on the phone. Progress is not kept here, so a new version never touches it
const NAME = 'unfold-d5757a59fd1d', FILES = ["index.html","style.css","manifest.webmanifest","engine.js","levels.js","pars.js","ladder.js","extra.js","more.js","lessons.js","days.js","figures.js","sayings.js","stars.js","letters.js","names.js","warn.js","papers.js","kusudama.js","native.js","audio.js","fold.js","shapes.js","napkin.js","board.js","mural.js","maker.js","app.js","tex/back.jpg","tex/cloth.jpg","tex/cloth.webp","tex/cotton.jpg","tex/cotton.webp","tex/laid.jpg","tex/laid.webp","tex/linen.jpg","tex/linen.webp","tex/washi.jpg","tex/washi.webp","fonts/zen-maru-500.woff2","fonts/zen-maru-700.woff2","fonts/zen-maru-900.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png"];
// a new version is fetched whole before it replaces the old one: if anything fails, the old one stays
addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('unfold-') && k !== NAME).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  const page = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname); e.respondWith(caches.open(NAME).then(c => c.match(page ? 'index.html' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
