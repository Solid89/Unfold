// Writes ../sw.js, which keeps a whole copy of the game on the phone so that it opens without internet. Run it last, after any change to the game:
//   node make_sw.js            node make_sw.js --check   only tells whether sw.js is up to date
const fs = require('fs'), path = require('path'), G = path.join(__dirname, '..'), hash = require('crypto').createHash('sha256');
const list = d => fs.readdirSync(path.join(G, d)).sort().map(f => (d ? d + '/' : '') + f), html = fs.readFileSync(G + '/index.html', 'utf8');
const files = ['index.html', 'style.css', 'skin.css', 'manifest.webmanifest', ...[...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), ...list('tex'), ...list('fonts').filter(f => f.endsWith('.woff2')), ...list('icons'), ...list('art').filter(f => /\.(webp|jpg)$/.test(f)), ...list('sound').filter(f => f.endsWith('.m4a'))];
files.forEach(f => hash.update(f).update(fs.readFileSync(path.join(G, f))));
const text = `// Made by tools/make_sw.js. Keeps the whole game on the phone. Progress is not kept here, so a new version never touches it
const NAME = 'unfold-${hash.digest('hex').slice(0, 12)}', FILES = ${JSON.stringify(files)};
// a new version is fetched whole before it replaces the old one: if anything fails, the old one stays
addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('unfold-') && k !== NAME).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  const page = e.request.mode === 'navigate' && /\\/(index\\.html)?$/.test(u.pathname); e.respondWith(caches.open(NAME).then(c => c.match(page ? 'index.html' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`;
const old = fs.existsSync(G + '/sw.js') ? fs.readFileSync(G + '/sw.js', 'utf8') : ''; if (process.argv.includes('--check')) { console.log(old === text ? `sw.js is up to date, ${files.length} files` : 'sw.js is OUT OF DATE: run node tools/make_sw.js'); process.exitCode = old === text ? 0 : 1; } else { fs.writeFileSync(G + '/sw.js', text); console.log(files.length, 'files,', Math.round(files.reduce((a, f) => a + fs.statSync(path.join(G, f)).size, 0) / 1024), 'KB'); }
