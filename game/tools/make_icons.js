// Draws the home screen icons from the game's own Magic ring. Needs Playwright. node make_icons.js
const http = require('http'), fs = require('fs'), path = require('path'), G = path.join(__dirname, '..'), { chromium } = require('playwright'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(G, path.normalize(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url)] || 'text/html' }); r.end(d); })).listen(0), b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://localhost:${s.address().port}/`);
  for (const [name, size, part] of [['icon-192', 192, .86], ['icon-512', 512, .86], ['icon-maskable-512', 512, .66], ['apple-touch-icon', 180, .84]]) {
    const url = await p.evaluate(async ([size, part]) => {
      const tex = {}; for (const n of ['cotton', 'back', 'washi']) { const i = new Image(); i.src = `tex/${n}.jpg`; await i.decode(); tex[n] = i; } const N = 1024, big = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = big.getContext('2d'), m = Object.assign(document.createElement('canvas'), { width: N, height: N });
      g.fillStyle = '#8ccbe0'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'multiply'; g.drawImage(tex.washi, 0, 0, N, N); g.globalCompositeOperation = 'source-over'; KUSU.draw(m, 'k-shapes', tex, { t: 0 }); g.shadowColor = '#2a130a88'; g.shadowBlur = 30; g.shadowOffsetY = 16; g.translate(N / 2, N / 2); g.scale(part, part); g.drawImage(m, -N / 2, -N / 2);
      const o = Object.assign(document.createElement('canvas'), { width: size, height: size }), h = o.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(big, 0, 0, size, size); return o.toDataURL('image/png');
    }, [size, part]); fs.writeFileSync(`${G}/icons/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
  } await b.close(); s.close();
})();
