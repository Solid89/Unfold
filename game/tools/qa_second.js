// A second, cheaper proof that a stored par is the true fewest, for the puzzles the plain breadth-first search of qa_launch.js cannot finish in memory
// (levels 39, 40, 44, 46, 47, 48, 49 and 50: five or more colours). node tools/qa_second.js [level ...]
// Method (different from both the exact solver and the breadth-first search): a depth-limited depth-first search over every tap, to par - 1 taps,
// remembering only the sheets seen at each of the first few depths (so nothing grows past a few hundred thousand sheets, where the breadth-first one
// kept every sheet of every depth). If no sequence of par - 1 taps finishes the sheet, and the solver's par taps do, par is the fewest.
// The sheet's own `play` and `done` rules are used for the moves; the search itself shares no code with the solver.
const E = require('../engine'); require('../more'); const L = require('../ladder'), A = L.flatMap(s => s.levels);
const want = process.argv.slice(2).map(Number).filter(Boolean), levels = want.length ? want : [39, 40, 44, 46, 47, 48, 49, 50]; let bad = 0;
const taps = (b, col) => E.graph(b, col).nodes.filter(n => n.c !== 30 && !E.special(col[n.t])).flatMap(n => b.paints.filter(c => c !== col[n.t][0]).map(c => [n.t, c]));
for (const n of levels) {
  const [src, par] = A[n - 1], b = E.build(src), t0 = Date.now(), seen = Array.from({ length: par }, () => new Set()); let visited = 0, hit = null;
  // a sheet reached with `left` taps still allowed: finished one tap from now, or explored on. Nothing shorter than par - 1 taps may finish it.
  const dfs = (col, left) => {
    for (const [t, p] of taps(b, col)) {
      const q = E.play(b, col, t, p); visited++;
      if (E.done(q)) { hit = hit || { left }; return true; }
      if (left > 1) { const k = q.join('|'), s = seen[left - 1]; if (s.has(k)) continue; s.add(k); if (dfs(q, left - 1)) return true; }
    }
    return false;
  };
  const shorter = dfs(b.col, par - 1);
  // the same search, allowed par taps, must find a finish: a search that could never find one would prove nothing
  const again = Array.from({ length: par + 1 }, () => new Set()); const find = (col, left) => { for (const [t, p] of taps(b, col)) { const q = E.play(b, col, t, p); if (E.done(q)) return true; if (left > 1) { const k = q.join('|'), s = again[left - 1]; if (s.has(k)) continue; s.add(k); if (find(q, left - 1)) return true; } } return false; };
  const finds = find(b.col, par);
  const mine = E.solve(b, b.col, { budget: 2e6 }), ok = !shorter && finds && mine.moves && mine.moves.length === par;
  console.log(`level ${n}: par ${par}, ${visited} taps tried to ${par - 1} deep, ${shorter ? 'A SHORTER FINISH EXISTS' : 'no shorter finish'}, ${finds ? 'one of par found' : 'NONE OF PAR FOUND'}, solver finishes in ${mine.moves ? mine.moves.length : 'none'} ${((Date.now() - t0) / 1000).toFixed(0)} s ${ok ? 'PROVEN' : 'FAIL'}`); if (!ok) bad++;
}
process.exit(bad ? 1 : 0);
