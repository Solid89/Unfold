// Builds the first 100 levels: ten steps of ten, easy to hard, plus a small demonstration for each step. node make_ladder.js   writes ../ladder.js
const E = require('../engine'), { RULES, facts, firsts } = require('./rules'), fs = require('fs'), path = require('path'), W = 10, H = 12;
const PAL = ['TYCWNP', 'NSWPCY', 'GLYRWK', 'VPOWNY', 'BYSWCT', 'COTWVY', 'NYPRWS', 'GWPCYB', 'TSWOYN', 'VLYWCN'];
//            fewest moves, colors, areas, special papers
const PLAN = [[[1, 1, 2, 2, 2, 2, 3, 3, 3, 3], 4, [2, 12], ''], [[2, 3, 3, 3, 3, 3, 3, 4, 4, 4], 4, [5, 16], ''], [[3, 3, 3, 4, 4, 4, 4, 4, 4, 4], 4, [8, 20], ''], [[4, 4, 4, 4, 4, 4, 5, 5, 5, 5], 5, [11, 22], ''], [[4, 4, 4, 4, 5, 5, 5, 5, 5, 5], 6, [11, 24], ''],
  [[4, 4, 4, 5, 5, 5, 5, 5, 5, 5], 5, [11, 24], ''], [[4, 4, 4, 5, 5, 5, 5, 5, 5, 5], 5, [11, 27], '~'], [[4, 4, 5, 5, 5, 5, 5, 6, 6, 6], 5, [10, 26], '$'], [[5, 5, 5, 5, 6, 6, 6, 6, 6, 6], 5, [14, 28], ''], [[5, 6, 6, 6, 6, 6, 7, 7, 7, 7], 6, [15, 30], '*']];
// steps 2 to 4 have a tip of their own (TIPS in rules.js), so their small sheets are chosen by hand
const DEMOS = [, 'VW:k;P k 5,6 3;N R 0,4 3,3;N R 0,5 3,3', 'CY:q;N k 5,6 3;L K 4,1 2;L K 4,11 2;Y k 5,6 2', 'TY:h;T R 4,1 2,2;T R 4,9 2,2;W P 4,0 7,3 4,3;W P 4,12 7,9 4,9'];
function choose(k, pool) {
  // pick levels that do not look alike, then sort them by how hard they really are
  const want = {}; PLAN[k][0].forEach(p => want[p] = (want[p] || 0) + 1); const got = []; for (const p in want) { const a = (pool[p] || []).slice(); a.sort((x, y) => y.n - x.n); for (let i = 0; i < want[p]; i++) { let best = null, bs = -1; for (const c of a) { if (c.used) continue; const d = Math.min(240, ...got.map(q => { let z = 0; for (let j = 0; j < 240; j++) if (q.col[j] !== c.col[j]) z++; return z; })); if (d > bs) { bs = d; best = c; } } if (!best || bs < 30) break; best.used = 1; got.push(best); } }
  for (const c of got) { const b = E.build(c.src), f = firsts(b, c.par); c.hard = c.par + c.n * .05 + (1 - f.best.length / Math.max(1, f.all)) * 1.2; } got.sort((x, y) => x.hard - y.hard);
  return got.map(c => [c.src, c.par, +c.hard.toFixed(2)]);
}
if (process.argv[2] !== undefined) {
  const k = +process.argv[2], t0 = Date.now(), [pars, cmax, [lo, hi], extra] = PLAN[k]; let s = 991 + k * 7717 + (+process.argv[3] || 0) * 104729; const stop = t0 + process.argv[4] * 1000; const r = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => r() * n | 0;
  const demoPar = [2, 2, 3, 3, 3, 4, 3, 3, 4, 4][k], want = {}; pars.forEach(p => want[p] = (want[p] || 0) + 1); const pool = {}, all = []; let demo = null, bestDemo = 99;
  const grow = small => {
    const pal = [...PAL[ri(PAL.length)]].sort(() => r() - .5), kc = small ? 2 + ri(3) : k === 4 || k > 7 ? cmax - ri(2) : 2 + ri(cmax - 1), cs = pal.slice(0, Math.max(k === 4 ? 4 : 2, kc)), c = () => cs[ri(cs.length)], out = [cs[0] + cs[1] + ':' + 'xxfkdqvhfk'[ri(10)]], cnt = small ? 1 + ri(3) : k < 3 ? 1 + ri(3 + k) : 3 + ri(5);
    const put = q => { const t = ri(7), x = ri(5), y = ri(6), w = 1 + ri(3); if (t === 0) out.push(`${q} k 5,6 ${1 + ri(5)}`); else if (t === 1) out.push(`${q} K ${x},${y} ${w}`, `${q} K ${x},${H - y} ${w}`); else if (t === 2) for (const yy of [y, H - y]) { const e = yy + (yy < 6 ? w : -w); out.push(`${q} P ${x},${yy} ${x + w},${e} ${x},${e}`); } else if (t === 3) out.push(`${q} R ${x},${y} ${w},${w}`, `${q} R ${x},${H - y - w} ${w},${w}`); else if (t === 4) { const m = 1 + ri(3); out.push(`${q} r ${5 - m},${6 - m - ri(3)} ${2 * m},${2 * m}`); } else if (t === 5) { const m = 1 + ri(4), o = ri(3); out.push(`${q} p 5,${o} ${5 + m},${o + m} ${5 - m},${o + m}`, `${q} p 5,${H - o} ${5 + m},${H - o - m} ${5 - m},${H - o - m}`); } else out.push(`${q} r ${x},0 1,12`, `${q} r ${W - 1 - x},0 1,12`); };
    // two nests of rings, each with its own order of colors, are what makes working in two places pay
    if (!small && k > 4 && k !== 7 && r() < (k === 5 ? .8 : .35)) { const spots = [[[5, 3], [5, 9]], [[2.5, 3], [7.5, 9]], [[3, 6], [8, 6]], [[2, 2], [8, 10]]][ri(4)]; for (const [x, y] of spots) for (let q = 3 + ri(2); q > 0; q -= 1 + ri(2)) out.push(`${c()} k ${x},${y} ${q}`); for (let i = ri(3); i > 0; i--) put(c()); }
    else for (let i = 0; i < cnt; i++) put(c()); const ex = extra === '*' ? ['', '$', '~', '$~'][ri(4)] : extra; for (const q of ex) { put(q); if (r() < .4) put(q); } if (cs.length > 2) put(cs[cs.length - 1]); return [out.join(';'), ex];
  };
  while (Date.now() < stop) {
    const small = r() < (demo ? .08 : .4), [src, ex] = grow(small), b = E.build(src); if ([...ex].some(q => !b.col.includes(q)) || b.paints.length < 2) continue;
    const g = E.graph(b, b.col).nodes; if (g.length > hi || g.length < 2 || g.some(v => v.size < (k < 2 ? 4 : 2)) || g.filter(v => v.size < 4).length > 5) continue;
    const v = E.solve(b, b.col, { budget: k > 7 ? 6000 : 3000, max: 7 }); if (!v.moves || !v.moves.length) continue; const par = v.moves.length, fits = par in want && g.length >= lo && (pool[par] || []).length < want[par] * 14, demoFits = par <= demoPar && par > 1 && g.length < 16 && (!demo || g.length < bestDemo || demo.par > par);
    if (!fits && !demoFits) continue; if (!RULES[k](b, v.moves)) continue; if (demoFits && (k || (b.paints.length === 3 && par === 2))) { demo = { src, par }; bestDemo = g.length; }
    if (fits) (pool[par] = pool[par] || []).push({ src, par, n: g.length, cols: b.paints.length, col: b.col.join('') });
  }
  console.log(JSON.stringify({ demo, bestDemo, pool }));
} else {
  // step, seed, seconds: the later rules are rarer, so they get longer
  const { execFile } = require('child_process'), todo = [[4, 0, 22], [5, 0, 28], [5, 1, 28], [6, 0, 28], [8, 0, 28], [8, 1, 28], [9, 0, 28], [9, 1, 28], [7, 0, 12], [2, 0, 6], [3, 0, 7], [1, 0, 5], [0, 0, 4]], got = PLAN.map(() => ({ pool: {}, demo: null, bestDemo: 99 }));
  const run = ([k, seed, sec]) => new Promise((ok, no) => execFile(process.execPath, [__filename, k, seed, sec], { maxBuffer: 1e8 }, (e, o) => { if (e) return no(e); const a = got[k], b = JSON.parse(o); if (b.demo && (!a.demo || b.bestDemo < a.bestDemo)) { a.demo = b.demo; a.bestDemo = b.bestDemo; } for (const p in b.pool) a.pool[p] = [...(a.pool[p] || []), ...b.pool[p]]; ok(); })), worker = async () => { while (todo.length) await run(todo.shift()); };
  Promise.all([1, 2, 3, 4].map(worker)).then(() => {
    const out = got.map((g, k) => ({ demo: g.demo, levels: choose(k, g.pool) })); out.forEach((s, k) => console.log(k + 1, s.levels.length, 'levels, moves', s.levels.map(l => l[1]).join(''), 'hard', s.levels[0]?.[2], '-', s.levels.at(-1)?.[2], 'demo', s.demo?.par, 'found', JSON.stringify(Object.fromEntries(Object.entries(got[k].pool).map(([p, a]) => [p, a.length])))));
    if (out.some(s => s.levels.length < 10 || !s.demo)) return console.log('not enough levels, nothing written');
    fs.writeFileSync(path.join(__dirname, '../ladder.js'), `// The first 100 levels, ten for each lesson, and a small demonstration of each: picture and fewest moves. Made by tools/make_ladder.js\nconst LADDER = ${JSON.stringify(out.map((s, k) => ({ demo: DEMOS[k] || s.demo.src, levels: s.levels.map(l => [l[0], l[1]]) }))).replace(/\{"demo/g, '\n{"demo')};\nif (typeof module !== 'undefined') module.exports = LADDER;\n`);
  }).catch(e => { console.log(e.message.slice(0, 600)); process.exit(1); });
}
