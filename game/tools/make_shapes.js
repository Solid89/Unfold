// Finds folds that look nothing like each other: tries thousands, keeps the good-looking ones, then picks the most different, one by one.
// node make_shapes.js            writes ../shapes.js
const F = require('../fold'), fs = require('fs'), path = require('path'), WANT = 454, G = 18, r = (() => { let s = 7; return () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 | 0, (s ^ s >>> 14) >>> 0) / 4294967296); })();
const pick = a => a[r() * a.length | 0], num = (a, b, k = .15) => +(a + Math.round(r() * (b - a) / k) * k).toFixed(2), E45 = 3.54;
const kinds = [
  () => `s r4,45,${E45} o${num(1.2, 2.9)},${pick([0, 0, 0, 14, 24, -24, 34])}${pick(['', ` t${E45}`, ' t4.3', ' t3.9'])}`,
  () => `s r4,45,${num(3.7, 5.2)}${pick(['', ` o${num(2.2, 3.4)},${pick([0, 20, -20])}`])}${pick(['', ` r4,0,${num(3, 4.4)}`, ` r4,${pick([20, 70])},${num(3.4, 4.6)}`])}`,
  () => `s r${pick([3, 5, 6, 8])},${pick([90, 90, 270])},${num(2.6, 4.8)}${pick(['', ` r${pick([3, 4, 5, 6, 8])},${pick([90, 270])},${num(2.4, 4.2)}`])}`,
  () => `s r4,${pick([10, 20, 30, 60, 70, 80])},${num(2.8, 4.6)}${pick(['', ` r4,${pick([45, 0, 25, 65])},${num(2.6, 4.2)}`])}`,
  () => `s r4,0,${num(2.5, 3.8)} o${num(1.6, 3)},${pick([0, 0, 20, -20, 45])}`,
  () => `m${pick([-45, -30, -60, -20, -70])},${num(2, 4.6)} m${pick([45, 30, 60, 20, 70, 0, 10, -10])},${num(1.8, 4.6)}${pick(['', ` m${pick([0, 45, -45, 25, -25])},${num(1.8, 4)}`, ` f${pick([90, 270])},${num(1.5, 4)}`])}`,
  () => `f${pick([90, 270])},${num(1.5, 4.5)} m${pick([-45, 45, -35, 35, -60, 60, 0])},${num(1.6, 4)}${pick(['', ` m${pick([45, -45, 30, -30, 0, 60, -60])},${num(1.6, 4)}`])}${pick(['', ` f${pick([90, 270])},${num(1, 3.6)}`])}`,
  () => `m0,${num(2.4, 4.2)} m${pick([-45, 45, -60, 60])},${num(2, 4.2)} m${pick([45, -45, 30, -30])},${num(2, 4)}${pick(['', ` f${pick([90, 270])},${num(1.5, 3.8)}`])}`,
  () => `s f${pick([90, 270])},${num(0, 2, .5)} m${pick([45, -45, 30, -30, 60, -60])},${num(1.4, 3.2)} m${pick([0, 45, -45, 20, -20])},${num(1.4, 3)}`
];
const good = [], seen = new Set(), t0 = Date.now(), sym = [];
for (let k = 0; k < 8; k++) sym.push(Int16Array.from({ length: G * G }, (_, i) => { let x = i % G, y = i / G | 0; if (k & 4) x = G - 1 - x; for (let q = 0; q < (k & 3); q++) [x, y] = [G - 1 - y, x]; return y * G + x; }));
for (let i = 0; i < 60000 && good.length < 5200 && Date.now() - t0 < 25000; i++) {
  const text = kinds[i % kinds.length](); if (seen.has(text)) continue; seen.add(text); let p; try { p = F.plan(text); } catch { continue; }
  const ops = p.stages.flat(); if (ops.some(o => o.none) || ops.length > 18 || p.layers.length > 90) continue; const [x0, y0, x1, y1] = p.box, w = x1 - x0, h = y1 - y0; if (w > 10.9 || h > 12.2 || Math.min(w, h) < 4.6 || Math.max(w, h) / Math.min(w, h) > 1.75) continue;
  const a = new Uint8Array(G * G), step = 11 / G, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, n = [0, 0, 0]; for (let j = 0; j < G * G; j++) n[a[j] = F.face(p.layers, [cx + (j % G + .5) * step - 5.5 + .013, cy + ((j / G | 0) + .5) * step - 5.5 + .017])]++;
  const paper = n[1] + n[2], f = n[2] / paper; if (paper * step * step < 22 || f < .14 || f > .86) continue;
  let edge = 0, lone = 0; for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) { const v = a[y * G + x], q = [a[y * G + x - 1], a[y * G + x + 1], a[(y - 1) * G + x], a[(y + 1) * G + x]], d = q.filter(z => z !== v).length; edge += d; if (d > 3) lone++; } if (lone > 6 || edge / Math.sqrt(paper) < 6.5) continue;
  good.push({ text, sig: sym.map(m => Uint8Array.from(m, j => a[j])), look: Math.min(edge / Math.sqrt(paper), 13) });
}
const near = new Float32Array(good.length).fill(1e9), out = []; let cur = good.reduce((b, g, i) => g.look > good[b].look ? i : b, 0), least = 1e9;
while (out.length < WANT) { out.push(good[cur].text); if (out.length > 1) least = Math.min(least, near[cur]); const c = good[cur].sig[0]; near[cur] = -1; let best = -1, bs = -1; for (let i = 0; i < good.length; i++) { if (near[i] < 0) continue; let m = 1e9; for (const s of good[i].sig) { let d = 0; for (let j = 0; j < c.length; j++) if (s[j] !== c[j]) d++; if (d < m) m = d; } if (m < near[i]) near[i] = m; const v = near[i] * (out.length < 60 ? good[i].look : 1); if (v > bs) { bs = v; best = i; } } if (best < 0 || near[best] < 10) break; cur = best; }
fs.writeFileSync(path.join(__dirname, '../shapes.js'), `// ${out.length} folded shapes, no two alike. The first ${Math.min(54, out.length)} belong to the levels, the rest to the days. Made by tools/make_shapes.js\nconst SHAPES = \`${out.join('\n')}\`.split('\\n');\nif (typeof module !== 'undefined') module.exports = SHAPES;\n`);
console.log(`${good.length} good folds, kept ${out.length}; the closest two differ in ${(least / (G * G) * 100).toFixed(1)}% of the picture; ${Date.now() - t0} ms`);
