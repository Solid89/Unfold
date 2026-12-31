// Replace puzzles that are too easy for their place with harder ones of the same lesson, by changing the sheet itself.
//   node tools/swap_hard.js 61 62 67 ...      (level numbers)   -> prints one JSON line per level: {n, old, par, src}
// Each replacement keeps the papers of the old sheet, passes the lesson's own rule (RULES for levels 1 to 100, RULES2 for 151 to 300),
// takes at least one move more than before, needs more search than before, and looks unlike every other level.
const E = require('../engine'); require('../more'); const L = require('../ladder'), { RULES, RULES2 } = require('./rules'), A = L.flatMap(s => s.levels), N = 240, W = 10, H = 12;
const kinds = b => [...new Set([...b.col.map(c => c.length > 1 ? c[1] : E.special(c) ? c : ''), b.link && b.link.size ? '&' : '', b.veil.size ? '?' : ''].filter(Boolean))].sort().join('');
const diff = (a, b) => { let z = 0; for (let j = 0; j < N; j++) if (a[j] !== b[j]) z++; return z; };
let sd = 4242; const r = () => { sd = sd + 0x6d2b79f5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => r() * n | 0;
const cols = A.map(l => E.build(l[0]).col), stop = Date.now() + (+process.env.SEC || 12) * 1000;
for (const n of process.argv.slice(2).map(Number)) {
  const [src0, par0] = A[n - 1], step = (n - 1) / 10 | 0, b0 = E.build(src0), k0 = kinds(b0), nodes0 = E.solve(b0, b0.col, { budget: 2e6 }).count, end = Date.now() + (+process.env.SEC || 12) * 1000;
  const rule = step < 10 ? RULES[step] : step >= 15 ? RULES2[step - 15] : null, base = src0.split(';').map(x => x.trim()).filter(x => x && !/^[?&]/.test(x)), tail = src0.split(';').map(x => x.trim()).filter(x => /^[?&]/.test(x));
  const cs = [...new Set(base.slice(1).map(x => x[0]).filter(x => !E.special(x) && x !== '$' && x !== '~'))];
  const put = () => { const q = cs[ri(cs.length)], t = ri(5), x = ri(5), y = ri(6), w = 1 + ri(3); return t === 0 ? [`${q} k 5,6 ${1 + ri(4)}`] : t === 1 ? [`${q} K ${x},${y} ${w}`, `${q} K ${x},${H - y} ${w}`] : t === 2 ? [y, H - y].map(yy => { const e = yy + (yy < 6 ? w : -w); return `${q} P ${x},${yy} ${x + w},${e} ${x},${e}`; }) : t === 3 ? [`${q} R ${x},${y} ${w},${w}`, `${q} R ${W - x - w},${H - y - w} ${w},${w}`] : [`${q} r ${x},${y} ${1 + ri(8)},${w}`]; };
  let best = null, tried = 0;
  while (Date.now() < end && !best) {
    tried++; let lines = base.slice(); for (let i = 1 + ri(2); i > 0; i--) lines.push(...put()); if (r() < .3 && lines.length > 4) lines.splice(1 + ri(lines.length - 1), 1);
    const src = [...lines, ...tail].join(';'); let b; try { b = E.build(src); } catch { continue; }
    if (kinds(b) !== k0 || b.paints.length < 3 || b.paints.length > 6 || b.veil.size > 110) continue;
    if (b.link && [...b.link.keys()].some(i => b.col[i].length > 1)) continue;
    const g = E.graph(b, b.col).nodes; if (g.length > 30 || g.some(v => v.size < 2) || g.filter(v => v.size < 4).length > 5) continue;
    const v = E.solve(b, b.col, { budget: 30000, max: par0 + 2 }); if (!v.moves || v.moves.length < par0 + 1 || v.count < Math.max(nodes0 * 1.5, +process.env.MIN || 0)) continue;
    if (rule && !rule(b, v.moves)) continue;
    const c = b.col; if (cols.some(o => diff(o, c) < 20)) continue;
    let q = b.col; v.moves.forEach(m => q = E.play(b, q, m.t, m.c)); if (!E.done(q)) continue;
    best = { n, old: par0, par: v.moves.length, nodes: v.count, src, tried };
  }
  console.log(JSON.stringify(best || { n, failed: true, tried }));
}
