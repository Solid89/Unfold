// How hard is each of the 300 main puzzles, really? Index is not hardness, so this measures it.
//   node tools/check_difficulty.js [from] [to] [trials]   -> JSON lines on stdout (one per puzzle)
// For every puzzle it reports: par (fewest moves, re-solved here and checked against the stored par), paints, areas,
// solver effort (nodes the exact solver searched: a rough measure of how hard it is to *find* the answer), and the
// chance that a player who taps a random area with a random paint finishes within par and within par+1
// (par+1 is still two stars, so this is how easily a puzzle is stumbled through).
const E = require('../engine'); require('../more'); const L = require('../ladder'), LAD = L.flatMap(s => s.levels);
const from = +process.argv[2] || 0, to = +process.argv[3] || 300, trials = +process.argv[4] || 600;
let sd = 12345; const rnd = () => (sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e3779b9 | 0, ((sd ^ sd >>> 13) >>> 0) / 4294967296);
for (let i = from; i < to; i++) {
  const [src, par] = LAD[i], b = E.build(src), t0 = Date.now(), s = E.solve(b, b.col, { budget: 2e6 }), ms = Date.now() - t0, g = E.graph(b, b.col);
  let within = 0, within1 = 0;
  for (let k = 0; k < trials; k++) {
    let col = b.col.slice(), ok = false;
    for (let m = 1; m <= par + 1 && !ok; m++) {
      const nodes = E.graph(b, col).nodes.filter(n => !E.special(col[n.t]) && n.c !== 30);
      if (!nodes.length) break;
      const n = nodes[rnd() * nodes.length | 0], cs = b.paints.filter(c => c !== col[n.t][0]); if (!cs.length) break;
      col = E.play(b, col, n.t, cs[rnd() * cs.length | 0]); if (E.done(col)) { ok = true; if (m <= par) within++; within1++; }
    }
  }
  console.log(JSON.stringify({ n: i + 1, par, solved: s.moves ? s.moves.length : null, exact: s.exact !== false, nodes: s.count, ms, paints: b.paints.length, areas: g.nodes.length, p0: +(within / trials).toFixed(4), p1: +(within1 / trials).toFixed(4) }));
}
