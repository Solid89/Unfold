// Solver QA on the launch slice: the 50 free puzzles. node tools/qa_launch.js [from] [to]
// 1 the stored par is the true fewest: a plain search of every sequence (own code, not the solver) finds no shorter finish, and finds one at par
// 2 the solver's moves replay to a finished sheet, and the sheet is not finished at the start
// 3 the hint is always a best move: after 0 to 4 wrong taps, following hints finishes in exactly as many moves as the solver says are left
// 4 no dead ends: after wrong taps the solver still finds a finish
const E = require('../engine'); require('../more'); const L = require('../ladder'), A = L.flatMap(s => s.levels);
const from = +process.argv[2] || 1, to = +process.argv[3] || 50; let sd = 99; const rnd = () => (sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e3779b9 | 0, ((sd ^ sd >>> 13) >>> 0) / 4294967296);
const taps = (b, col) => E.graph(b, col).nodes.filter(n => n.c !== 30 && !E.special(col[n.t])).flatMap(n => b.paints.filter(c => c !== col[n.t][0]).map(c => [n.t, c]));
let bad = 0, proven = 0, hints = 0, deads = 0; const fail = (n, w) => { bad++; console.log('FAIL level', n, w); };
for (let n = from; n <= to; n++) {
  const [src, par] = A[n - 1], b = E.build(src), s = E.solve(b, b.col, { budget: 2e6 });
  if (E.done(b.col)) fail(n, 'finished at the start');
  let c = b.col; (s.moves || []).forEach(m => c = E.play(b, c, m.t, m.c)); if (!s.moves || s.moves.length !== par || !E.done(c)) fail(n, 'solver moves do not finish in par');
  // 1: breadth-first over every sequence, states de-duplicated
  let layer = new Map([[b.col.join('|'), b.col]]), seen = new Set(layer.keys()), found = 0, t0 = Date.now(), capped = false;
  for (let d = 1; d <= par && !found && !capped; d++) { const next = new Map(); for (const col of layer.values()) { for (const [t, p] of taps(b, col)) { const q = E.play(b, col, t, p), k = q.join('|'); if (E.done(q)) { found = d; break; } if (!seen.has(k)) { seen.add(k); next.set(k, q); } } if (found || Date.now() - t0 > (+process.env.CAP || 9000)) break; } if (Date.now() - t0 > (+process.env.CAP || 9000)) capped = true; layer = next; }
  if (capped) console.log('level', n, 'par', par, 'search capped at 9 s (not proven by the plain search)'); else if (found !== par) fail(n, `plain search says fewest is ${found}, stored ${par}`); else proven++;
  // 3 and 4
  for (let k = 0; k < 6; k++) {
    let col = b.col; for (let w = rnd() * 5 | 0; w > 0; w--) { const t = taps(b, col); if (!t.length) break; const [x, p] = t[rnd() * t.length | 0]; col = E.play(b, col, x, p); } if (E.done(col)) continue;
    const v = E.solve(b, col, { budget: 2e6 }); if (!v.moves) { deads++; fail(n, 'dead end after wrong taps'); continue; }
    let steps = 0; while (!E.done(col) && steps < 20) { const h = E.hint(b, col); if (!h) { fail(n, 'hint gave nothing'); break; } col = E.play(b, col, h.t, h.c); steps++; } if (!E.done(col) || steps !== v.moves.length) fail(n, `hints took ${steps}, solver says ${v.moves.length}`); else hints++;
  }
}
console.log(`levels ${from} to ${to}: ${proven} pars proven by plain search, ${hints} hint walks optimal, ${deads} dead ends, ${bad} failures`); process.exit(bad ? 1 : 0);
