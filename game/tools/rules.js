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
  (b, s) => b.col.includes('~') && E.touched(b, b.col, s[0].t).some(i => b.col[i] === '~'),
  (b, s) => b.col.includes('$') && facts(b).parts >= 2,
  (b, s) => { const n = {}; facts(b).nodes.forEach(v => n[v.c] = (n[v.c] || 0) + 1); const last = b.paints.indexOf(s[s.length - 1].c); return n[last] === Math.max(...Object.values(n)) && Object.values(n).filter(x => x === n[last]).length === 1; },
  () => true
];
module.exports = { RULES, facts, firsts, oneSpot };

// ---- levels 151 to 300: what has to be true of a sheet (b), its best solution (s) and the sheet it ends on. demo: the small sheet of a tip may be shorter
const kindsOf = b => new Set([...b.col.map(c => c.length > 1 ? c[1] : E.special(c) ? c : ''), b.link && b.link.size ? '&' : '', b.veil.size ? '?' : ''].filter(Boolean));
const endOf = (b, s) => s.reduce((c, m) => E.play(b, c, m.t, m.c), b.col);
// pieces as they lie on the sheet. same(i, j): do two neighbours belong together? Stitches don't count
function lying(b, take, same) { const at = Array(240).fill(-1), list = []; for (let i = 0; i < 240; i++) if (at[i] < 0 && take(i)) { const q = new Set([i]); for (const x of q) for (const [j] of b.adj[x]) if (take(j) && same(x, j)) q.add(j); q.forEach(x => at[x] = list.length); list.push([...q]); } return { at, list }; }
const rooms = b => lying(b, i => b.col[i] !== '$', () => true), glows = b => lying(b, i => b.veil.has(i), (i, j) => b.col[i] === b.col[j]), sets = b => [...new Set(b.link ? b.link.values() : [])];
const joinMost = b => { const f = facts(b); let m = 0; f.nodes.forEach((v, i) => { if (v.c >= 30) return; const n = {}; f.nb[i].forEach(j => { const c = f.nodes[j].c; if (c < 30) m = Math.max(m, n[c] = (n[c] || 0) + 1); }); }); return m; };
const few = (b, s, share) => { const f = firsts(b, s.length); return f.best.length > 0 && f.best.length <= Math.max(1, f.all * share); };
const RULES2 = [
  // gold makes at least three rooms, and most of them have the last color from the start
  (b, s) => { const r = rooms(b).list, last = s[s.length - 1].c; return r.length > 2 && r.every(q => q.length > 5) && r.filter(q => q.some(i => b.col[i][0] === last)).length * 2 >= r.length; },
  // two or more bridges of tracing paper
  b => { const r = lying(b, i => b.col[i] === '~', () => true).list; return r.length > 1 && r.every(q => q.length > 1); },
  // some ice is still whole at the end
  (b, s) => endOf(b, s).some(c => c[1] === '*'),
  // embers of two colors: one is folded over, one still burns at the end
  (b, s) => { const a = b.col.map((c, i) => c[1] === '!' ? i : -1).filter(i => i >= 0), e = endOf(b, s); return new Set(a.map(i => b.col[i])).size > 1 && a.some(i => e[i][1] === '!') && a.some(i => e[i][1] !== '!'); },
  // stitches reach from one gold room into another, and are used
  (b, s) => { const r = rooms(b); return r.list.length > 1 && sets(b).some(g => new Set(g.map(i => r.at[i])).size > 1) && (() => { let c = b.col; return s.some(m => { const t = E.touched(b, c, m.t); c = E.play(b, c, m.t, m.c); return t.some(i => b.link.has(i)); }); })(); },
  // the fold that joins the most pieces is never a best first fold
  (b, s) => { const f = firsts(b, s.length); return f.best.length > 0 && Math.max(...f.best.map(x => x.join)) < joinMost(b); },
  // at least four glowing pieces, and one plain piece that touches two of them
  (b, s, demo) => { const g = glows(b); return g.list.length >= (demo ? 2 : 4) && lying(b, i => !b.veil.has(i) && !E.special(b.col[i]), (i, j) => b.col[i] === b.col[j]).list.some(q => new Set(q.flatMap(i => b.adj[i].map(a => g.at[a[0]])).filter(x => x >= 0)).size > 1); },
  // no best first fold is in the middle
  (b, s) => { const g = facts(b), f = firsts(b, s.length, g), m = Math.min(...g.far); return f.best.length > 0 && f.best.every(x => g.far[x.i] > m); },
  // two sets of stitches
  b => sets(b).length > 1,
  // hardly any first fold works
  (b, s, demo) => few(b, s, demo ? .12 : .05),
  // six colors
  b => b.paints.length === 6,
  // three kinds of paper
  b => kindsOf(b).size === 3,
  // long
  (b, s, demo) => s.length > (demo ? 4 : 6),
  // four kinds of paper
  (b, s, demo) => kindsOf(b).size >= (demo ? 3 : 4),
  // long, and hard to start
  (b, s, demo) => s.length > (demo ? 4 : 6) && few(b, s, demo ? .2 : .12)
];
module.exports.RULES2 = RULES2;

// the tips of levels 11 to 40, whose sheets were first picked by the simpler RULES above
const orders = a => a.length < 2 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
module.exports.TIPS = { 1: (b, s) => { let c = b.col; return s.some(m => { const { id, nodes } = E.graph(b, c), me = nodes[id[m.t]], k = b.paints.indexOf(m.c); c = E.play(b, c, m.t, m.c); return nodes.filter((v, i) => me.adj >> i & 1 && v.c === k).length > 1 && nodes.filter(v => v.c === me.c).length === 1; }); },   // one fold joins pieces and uses up a color
  2: (b, s) => { let good = 0, bad = 0; facts(b).nodes.forEach(v => orders(s.map(m => m.c)).forEach(p => { let c = b.col; for (const x of p) if (c[v.t][0] !== x) c = E.play(b, c, v.t, x); E.done(c) ? good++ : bad++; })); return good > 0 && bad > good; },   // the same colors in another order mostly fail
  3: (b, s) => s.length >= b.paints.length && firsts(b, s.length).best.some(m => { const v = facts(b).nodes; return v.filter(x => x.c === v[m.i].c).length > 1; }) };   // more moves than colors minus one, and the first may leave its color behind
