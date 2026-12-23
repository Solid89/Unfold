// Is a strategy really true of this puzzle? Used to build and to check the ladder of levels.
const E = require('../engine');
function facts(b, col = b.col) { const { id, nodes } = E.graph(b, col), n = nodes.length, live = nodes.map(v => v.c !== 30), nb = nodes.map((v, i) => nodes.map((_, j) => j).filter(j => v.adj >> j & 1 && live[j])); const far = nodes.map((_, s) => { if (!live[s]) return 99; const d = Array(n).fill(-1); d[s] = 0; const q = [s]; let m = 0; for (const x of q) for (const y of nb[x]) if (d[y] < 0) { d[y] = d[x] + 1; m = d[y]; q.push(y); } return m; }); let parts = 0; const seen = new Set(); nodes.forEach((_, s) => { if (!live[s] || seen.has(s)) return; parts++; const q = [s]; seen.add(s); for (const x of q) for (const y of nb[x]) if (!seen.has(y)) { seen.add(y); q.push(y); } }); return { id, nodes, nb, far, parts }; }
// every first fold that can still finish in the fewest moves
function firsts(b, par, f = facts(b)) { const out = []; let all = 0; f.nodes.forEach((v, i) => { if (v.c >= 30) return; const cs = new Set(f.nb[i].map(j => f.nodes[j].c).filter(c => c < 30)); for (const c of cs) { all++; const s = E.solve(b, E.play(b, b.col, v.t, b.paints[c]), { max: par - 1, budget: 6000 }); if (s.moves && s.moves.length === par - 1) out.push({ i, c, join: f.nb[i].filter(j => f.nodes[j].c === c).length }); } }); return { best: out, all }; }
// fewest folds if you may only ever tap one growing shape
function oneSpot(b, max) { const f = facts(b), N = f.nodes.length, full = (1 << N) - 1, adj = f.nodes.map(v => v.adj); for (let d = 0; d <= max; d++) for (let s = 0; s < N; s++) { const go = (set, left) => { if (set === full) return true; if (!left) return false; let ring = 0; for (let i = 0; i < N; i++) if (set >> i & 1) ring |= adj[i]; ring &= ~set; for (let c = 0; c < b.paints.length; c++) { let g = 0; for (let i = 0; i < N; i++) if (ring >> i & 1 && f.nodes[i].c === c) g |= 1 << i; for (let more = g; more;) { let x = 0; for (let i = 0; i < N; i++) if (more >> i & 1) x |= adj[i]; more = 0; for (let i = 0; i < N; i++) if (x >> i & 1 && !(g >> i & 1) && !(set >> i & 1) && f.nodes[i].c === c) { g |= 1 << i; more |= 1 << i; } } if (g && go(set | g, left - 1)) return true; } return false; }; if (go(1 << s, d)) return d; } return max + 1; }
const RULES = [
  (b, s) => s.length === b.paints.length - 1,
  (b, s) => { const f = firsts(b, s.length); return f.best.length > 0 && f.best.every(m => m.join >= 2); },
  (b, s) => { const g = facts(b), f = firsts(b, s.length, g), m = Math.min(...g.far); return f.best.length > 0 && g.far.filter(x => x === m).length <= 2 && f.best.every(x => g.far[x.i] === m); },
  (b, s) => oneSpot(b, s.length) === s.length,
  (b, s) => s.length === b.paints.length - 1 && b.paints.length >= 4,
  (b, s) => oneSpot(b, s.length) > s.length,
  (b, s) => b.col.includes('$') && facts(b).parts >= 2,
  (b, s) => b.col.includes('~') && E.touched(b, b.col, s[0].t).some(i => b.col[i] === '~'),
  (b, s) => { const n = {}; facts(b).nodes.forEach(v => n[v.c] = (n[v.c] || 0) + 1); const last = b.paints.indexOf(s[s.length - 1].c); return n[last] === Math.max(...Object.values(n)) && Object.values(n).filter(x => x === n[last]).length === 1; },
  () => true
];
module.exports = { RULES, facts, firsts, oneSpot };
