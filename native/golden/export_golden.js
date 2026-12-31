// Writes the golden files that a native port (Swift, later Kotlin) must reproduce exactly.
//   node native/golden/export_golden.js [outdir]
// The web game in ../../game is the specification. Nothing here changes it; this only reads it.
//   levels.json  the 300 main puzzles: source text, stored par, the packed board, the starting colours, the area graph,
//                the solver's moves, a hash of the colours after each move, and the walk of hints a player would get
//   daily.json   every daily puzzle from 1 December 2026 on: date, seed, which try worked, par, source text, packed board
//   meta.json    counts and the engine's size constants
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const G = path.join(__dirname, '..', '..', 'game'), E = require(G + '/engine'); require(G + '/more');
const LAD = require(G + '/ladder').flatMap(s => s.levels), DAYS = require(G + '/days'), { DAILY_PALETTES, WEEK } = require(G + '/levels');
const out = process.argv[2] || __dirname, sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12), key = col => sha(col.join(','));
const levels = LAD.map(([src, par], i) => {
  const b = E.build(src), s = E.solve(b, b.col, { budget: 2e6 }), g = E.graph(b, b.col);
  if (!s.moves || s.moves.length !== par) throw Error(`level ${i + 1}: solver ${s.moves && s.moves.length} but stored par ${par}`);
  let col = b.col; const states = [];
  for (const m of s.moves) { col = E.play(b, col, m.t, m.c); states.push(key(col)); }
  if (!E.done(col)) throw Error(`level ${i + 1}: the solver's moves do not finish the sheet`);
  col = b.col; const walk = [];
  for (let k = 0; k < par + 6 && !E.done(col); k++) { const h = E.hint(b, col); if (!h) break; walk.push({ t: h.t, c: h.c, left: h.left ?? null }); col = E.play(b, col, h.t, h.c); }
  if (!E.done(col)) throw Error(`level ${i + 1}: the hint walk does not finish`);
  return { n: i + 1, src, par, pack: E.pack(b), paints: b.paints, start: b.col, graph: g.nodes.map(v => ({ t: v.t, c: v.c, adj: v.adj })), solution: s.moves, states, hintWalk: walk, hintWalkKey: key(col) };
});
const DAY0 = Date.UTC(2026, 11, 1) / 864e5, days = [];
for (let i = 0; i < DAYS.length; i++) {
  const n = DAY0 + i, w = new Date(n * 864e5).getUTCDay(), [t, p] = DAYS[i].split('.'), d = E.daily(n, DAILY_PALETTES, WEEK[w], { tries: parseInt(t, 36), par: +p });
  days.push({ date: new Date(n * 864e5).toISOString().slice(0, 10), seed: n, weekday: w, tries: parseInt(t, 36), par: +p, src: d.src, pack: E.pack(d.board) });
}
const w = (f, o) => fs.writeFileSync(path.join(out, f), JSON.stringify(o));
w('levels.json', levels); w('daily.json', days); w('meta.json', { engine: { W: E.W, H: E.H, N: E.N }, levels: levels.length, days: days.length, firstDay: days[0].date, lastDay: days[days.length - 1].date, dailyPalettes: DAILY_PALETTES, week: WEEK });
console.log(levels.length, 'levels,', days.length, 'days written to', out);
