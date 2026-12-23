// Finds folds that look nothing like each other: tries thousands, keeps the good-looking ones, then picks the most different, one by one.
// Shapes already in ../shapes.js keep their places, unless they are in the NO list; new ones go on the end.
const F = require('../fold'), fs = require('fs'), path = require('path'), WANT = 614, G = 18, r = (() => { let s = 8; return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
// folds that came out looking like something they shouldn't. Four turning arms that aren't their own mirror image, and bands over a point, are never picked again
const NO = new Set(["s r4,0,2.5 o2.05,45", "s r4,0,2.95 o1.6,45", "s r4,0,2.5 o1.9,45", "s r4,0,2.65 o1.6,45", "s r4,0,2.95 o1.75,45", "s r4,0,2.95 o1.75,45", "s r4,0,2.5 o1.6,45", "s r4,0,2.5 o2.05,45", "s r4,0,2.65 o1.6,45", "s r4,45,3.54 o2.85,34 t3.54", "s r4,45,3.54 o2.7,34 t3.9", "s r4,45,3.54 o1.8,34", "s r4,10,4.3 r4,45,3.5", "s r4,30,3.85", "s r4,45,3.7 o3.25,20 r4,20,4.15", "s r4,10,4.45 r4,45,4.1", "s r4,45,3.7 o3.25,-20 r4,70,3.7", "s r4,10,4.3 r4,65,3.2", "s r4,30,4.15", "s r4,30,3.7 r4,25,3.65", "s r4,20,3.7 r4,65,2.9", "s r4,30,4.45", "s r4,80,4.45 r4,25,3.65", "s r4,45,3.54 o1.2,34", "f270,3.9 m35,4", "m-70,3.95 m45,3.75 f270,1.95", "s f90,1.5 m60,1.85 m45,2.45", "f270,3.6 m35,3.4", "f270,3.45 m45,3.85", "f90,3.75 m60,3.25 m45,2.8 f90,2.65", "s r3,270,4.55 r3,270,3.45", "s f90,2 m30,2.9 m45,1.55", "s r5,270,4.7 r3,270,3.75", "f270,4.35 m35,3.4 f90,2.35", "f270,4.2 m45,2.8", "s r5,270,4.4 r3,270,4.2", "s f90,1.5 m60,2.75 m45,1.4", "f270,3.3 m60,4", "f270,4.35 m60,3.7 f90,2.95"]);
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
for (let i = 0; i < 60000 && good.length < 5200 && Date.now() - t0 < 40000; i++) {
  const text = kinds[i % kinds.length](); if (seen.has(text)) continue; seen.add(text); let p; try { p = F.plan(text); } catch { continue; }
  const ops = p.stages.flat(); if (ops.some(o => o.none) || ops.length > 18 || p.layers.length > 90) continue; const [x0, y0, x1, y1] = p.box, w = x1 - x0, h = y1 - y0; if (w > 10.9 || h > 12.2 || Math.min(w, h) < 4.6 || Math.max(w, h) / Math.min(w, h) > 1.75) continue;
  const a = new Uint8Array(G * G), step = 11 / G, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, n = [0, 0, 0]; for (let j = 0; j < G * G; j++) n[a[j] = F.face(p.layers, [cx + (j % G + .5) * step - 5.5 + .013, cy + ((j / G | 0) + .5) * step - 5.5 + .017])]++;
  { const off = f => { let d = 0, w = 0; for (let j = 0; j < G * G; j++) { const q = a[f(j % G, j / G | 0)]; if (a[j] || q) { w++; if (a[j] !== q) d++; } } return d / w; }; if (/f(90|270)/.test(text) || off((x, y) => x * G + G - 1 - y) < .55 && /r4/.test(text) && Math.min(off((x, y) => y * G + G - 1 - x), off((x, y) => x * G + y)) > .06) continue; }
  const paper = n[1] + n[2], f = n[2] / paper; if (paper * step * step < 22 || f < .14 || f > .86) continue;
  let edge = 0, lone = 0; for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) { const v = a[y * G + x], q = [a[y * G + x - 1], a[y * G + x + 1], a[(y - 1) * G + x], a[(y + 1) * G + x]], d = q.filter(z => z !== v).length; edge += d; if (d > 3) lone++; } if (lone > 6 || edge / Math.sqrt(paper) < 6.5) continue;
  good.push({ text, sig: sym.map(m => Uint8Array.from(m, j => a[j])), look: Math.min(edge / Math.sqrt(paper), 13) });
}
const out = require('../shapes').slice(), near = new Float32Array(good.length).fill(1e9); let least = 1e9;
const face = text => { const p = F.plan(text), [x0, y0, x1, y1] = p.box; return Array.from({ length: G * G }, (_, j) => F.face(p.layers, [(x0 + x1) / 2 + (j % G + .5) * 11 / G - 5.487, (y0 + y1) / 2 + ((j / G | 0) + .5) * 11 / G - 5.483])); };
const far = c => good.forEach((g, i) => { if (near[i] < 0) return; let m = near[i]; for (const s of g.sig) { let d = 0; for (let j = 0; j < c.length && d < m; j++) if (s[j] !== c[j]) d++; if (d < m) m = d; } near[i] = m; });
out.forEach(t => far(face(t))); const holes = out.flatMap((t, i) => NO.has(t) ? [i] : []); while (holes.length || out.length < WANT) { let best = 0; near.forEach((v, i) => { if (v > near[best]) best = i; }); if (near[best] < 20) break; least = Math.min(least, near[best]); if (holes.length) out[holes.shift()] = good[best].text; else out.push(good[best].text); near[best] = -1; far(good[best].sig[0]); }
fs.writeFileSync(path.join(__dirname, '../shapes.js'), `// ${out.length} folded shapes, no two alike. The first 54 belong to the bonus puzzles, 400 to the days, 100 to the levels, and the last 60 to the worlds added later. Made by tools/make_shapes.js\nconst SHAPES = \`${out.join('\n')}\`.split('\\n');\nif (typeof module !== 'undefined') module.exports = SHAPES;\n`);
console.log(`${good.length} good folds, kept ${out.length}; the closest new one differs in ${(least / (G * G) * 100).toFixed(1)}% of the picture; ${Date.now() - t0} ms`);
