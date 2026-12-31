// Writes board.json: what the web board (game/board.js) works out for the drawing, so the Swift version can be checked against it:
// paper stock, tile rise (the shading), tile faces and seams, taps to triangles, the flap walk and hinges, and the bending flap's strips.
//   node native/golden/export_board.js
// The functions are taken out of game/board.js itself and run with a stand-in for the canvas, so a change there shows up here.
const fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'game'), E = require(G + '/engine'); require(G + '/more');
const LADDER = require(G + '/ladder'), { COLORS } = require(G + '/levels');
const src = fs.readFileSync(G + '/board.js', 'utf8');
const { Board, stockOf } = new Function('Engine', 'COLORS', src + '\nreturn { Board, stockOf };')(E, COLORS);
const r6 = v => Math.round(v * 1e6) / 1e6;
const levels = [0, 7, 14, 29, 44, 59, 74, 89, 104, 119, 134, 149, 164, 179, 194, 209, 224, 239, 254, 269, 284, 299].map(n => ({ n, src: LADDER[n / 10 | 0].levels[n % 10][0] }));
const demos = JSON.parse(fs.readFileSync(path.join(__dirname, 'demos.json'), 'utf8'));
const U = 40, M = 22, CW = 10 * U + 2 * M, CH = 12 * U + 2 * M;
const fake = b => { const o = Object.create(Board.prototype); Object.assign(o, { b, col: b.col.slice(), veil: new Set(b.veil || []), gone: new Set(), u: U, m: M, dpr: 1, cv: { width: CW, height: CH, getBoundingClientRect: () => ({ left: 0, top: 0 }) } }); return o; };
const out = { order: Object.keys(COLORS), stock: Object.fromEntries([...Object.keys(COLORS), '$', '~'].map(c => [c, stockOf(c)])), cell: U, margin: M, canvas: [CW, CH], rise: [], hit: [], faces: [], walk: [], hinge: [], flap: [] };
for (const { n, src: s } of levels) {
  const b = E.build(s), bd = fake(b);
  out.rise.push({ n, v: Array.from({ length: E.N }, (_, i) => r6(bd.rise(i))) });
  for (let y0 = -0.4; y0 < 12.5; y0 += 0.61) for (let x0 = -0.4; x0 < 10.5; x0 += 0.53) { const x = r6(x0), y = r6(y0); out.hit.push([n, x, y, bd.hit({ clientX: M + x * U, clientY: M + y * U })]); }
  for (const t of [0, 57, 118, 203]) {
    const region = [...new Set([t, ...E.touched(b, b.col, t)])];
    const w = bd.walk(t, new Set(region));
    out.walk.push({ n, t, region, nodes: w.map(q => [q.i, q.d, q.par]) });
    out.hinge.push({ n, t, nodes: w.slice(0, 6).map(q => ({ i: q.i, pts: bd.hinge(q).map(p => p.map(r6)) })) });
  }
}
for (const d of demos) {
  const b = E.build(d.src), bd = fake(b); b.veil = b.veil || new Set(); bd.veil = new Set(b.veil);
  const faces = Array.from({ length: E.N }, (_, i) => bd.face(i)), cuts = [];
  for (let i = 0; i < E.N; i++) for (const [j] of b.adj[i]) if (i < j) cuts.push(bd.veil.has(i) || bd.veil.has(j) ? (bd.veil.has(i) !== bd.veil.has(j) ? 1 : 0) : (bd.col[i] !== bd.col[j] ? 1 : 0));
  out.faces.push({ id: d.id, src: d.src, faces, cuts: cuts.join('') });
}
{ const b = E.build(levels[3].src), bd = fake(b);
  for (const t of [3, 120, 301 % E.N]) { const [A, B, C] = bd.hinge({ i: t });
    for (const th of [0, .7, 1.5, 2.4, 3.1]) for (const curl of [-.9, 0, .95]) {
      const f = { pts: [A, B, C] }, strips = bd.flapShape(f, th, curl);
      out.flap.push({ A: A.map(r6), B: B.map(r6), C: C.map(r6), th, curl, strips: strips.map(s => ({ q: s.q.map(p => p.map(r6)), front: s.front, li: r6(s.li) })) });
    } } }
fs.writeFileSync(path.join(__dirname, 'board.json'), JSON.stringify(out));
console.log(out.rise.length, 'boards;', out.hit.length, 'taps;', out.walk.length, 'walks;', out.faces.length, 'face sets;', out.flap.length, 'flap shapes');
