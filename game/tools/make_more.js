// Builds levels 151 to 300: fifteen steps of ten. Each step is about one idea, and only sheets where that idea is true get in (RULES2 in rules.js).
// node make_more.js   searches for about a minute and writes ../more.js once there is enough. What is found is kept in $KEEP, so run it again to fill the gaps: STEPS=3,7 SEC=50 node make_more.js
const E = require('../engine'), { RULES2, firsts } = require('./rules'), fs = require('fs'), path = require('path'), W = 10, H = 12, N = 240, SMALL = process.env.SMALL, BUSY = +process.env.BUSY || 0;   // BUSY=19: only sheets with that many pieces, which is where the long puzzles are
const PAL = ['TYCWNP', 'NSWPCY', 'GLYRWK', 'VPOWNY', 'BYSWCT', 'TCWVYO', 'NYPRWS', 'GWPCYB', 'TSWOYN', 'VLYWCN'];
// recipes of papers, and the fewest moves of the ten levels
const PLAN = [
  [['$'], '5556666677'], [['~'], '5555566666'], [['*', '*', '*$', '*~'], '5556666677'], [['!!'], '5556666667'], [['$&'], '5556666677'],
  [[''], '5566666677'], [['?', '?', '?$', '?~'], '5556666677'], [[''], '5566666777'], [['&&'], '5555666666'], [[''], '6666677777'],
  [[''], '6666666777'], [['*$~', '*?&', '!$?', '$~?', '*!$', '~&?', '*!~', '!&?'], '5666666777'], [[''], '7777777777'], [['*!$~', '*$~?', '!$&?', '*~&?', '*!$?', '!~&?', '*$&?'], '6666677777'], [['', '', '*', '$', '~', '*$', '&'], '7777777778']];
const DEMO = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 4, 5, 4, 5];   // the fewest moves a tip's own sheet may have
const count = s => { const o = {}; for (const p of s) o[p] = (o[p] || 0) + 1; return o; };
const KEEP = process.env.KEEP || '/tmp/more.json';
function search(k, seed, stop) {
  let s = 5501 + k * 7717 + seed * 104729; const r = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => r() * n | 0;
  const [recipes, plan] = PLAN[k], want = count(plan), pars = Object.keys(want).map(Number), top = Math.max(...pars), low = Math.min(...pars), pool = {}, demos = [], tried = { n: 0, solved: 0 };
  // busy searches change one or two shapes of the longest sheets found so far, which finds longer ones much sooner than starting over
  const parents = BUSY && fs.existsSync(KEEP) ? JSON.parse(fs.readFileSync(KEEP)).flatMap((g, j) => j === k || !PLAN[k][0].join('') && !PLAN[j][0].join('') ? Object.values(g.pool).flat() : []).sort((a, b) => b.par - a.par).slice(0, 60) : [];
  while (Date.now() < stop) {
    tried.n++; const small = SMALL ? 1 : !BUSY && r() < .12, from = parents.length && r() < .8 ? parents[Math.min(ri(parents.length), ri(parents.length))] : null, papers = from ? from.papers : recipes[ri(recipes.length)], has = p => papers.includes(p);
    let pal = [...PAL[ri(PAL.length)]].sort(() => r() - .5); if (has('$')) pal = pal.filter(c => c !== 'Y'); if (has('~')) pal = pal.filter(c => c !== 'W');
    const cs = pal.slice(0, k === 10 ? 6 : small ? 3 + ri(2) : top > 7 ? 4 + ri(3) : 4 + ri(2)), c = () => cs[ri(cs.length)], out = [cs[0] + cs[1] + ':' + 'fkdqvhsz'[ri(8)]];
    if (from) { const base = from.src.split(';').map(x => x.trim()).filter(x => !/^[?&]/.test(x)), kin = x => x.split(' ').slice(0, 2).join(' '); out.splice(0, 1, ...base); cs.splice(0, 9, ...new Set(base.flatMap((x, i) => i ? x[0] : [...x.split(':')[0]]).filter(x => !E.special(x)))); for (let i = ri(3); i > 0 && out.length > 3; i--) { const j = 1 + ri(out.length - 1), pair = out[j + 1] && kin(out[j + 1]) === kin(out[j]) ? 2 : 1; if (!/[$~*!]/.test(out[j].slice(0, 2))) out.splice(j, pair); } }
    // three ways to lay a sheet out: mirrored both ways, turned half around like a playing card, or in bands
    const way = small ? 0 : ri(5), put = q => {
      const t = ri(6), x = ri(5), y = ri(6), w = 1 + ri(3);
      if (way === 3 || way === 4 && r() < .5) {                 // half a turn
        const X = ri(9), Y = ri(6), m = 1 + ri(4), v = ri(4); if (v === 0) out.push(`${q} r ${X},${Y} ${m},${w + 1}`, `${q} r ${W - X - m},${H - Y - w - 1} ${m},${w + 1}`); else if (v === 1) out.push(`${q} k ${X},${Y} ${w}`, `${q} k ${W - X},${H - Y} ${w}`); else if (v === 2) out.push(`${q} p ${X},${Y} ${X + m},${Y + m} ${X},${Y + m}`, `${q} p ${W - X},${H - Y} ${W - X - m},${H - Y - m} ${W - X},${H - Y - m}`); else out.push(`${q} p 0,${Y} ${m + 1},${Y + m + 1} 0,${Y + 2 * m + 2}`, `${q} p ${W},${H - Y} ${W - m - 1},${H - Y - m - 1} ${W},${H - Y - 2 * m - 2}`); return;
      }
      if (way === 4) { const Y = ri(10), h = 1 + ri(2); if (r() < .5) out.push(`${q} r 0,${Y} 10,${h}`); else out.push(`${q} p 5,${Y - 1} 10,${Y + 4} 10,${Y + 4 + h} 5,${Y - 1 + h} 0,${Y + 4 + h} 0,${Y + 4}`); return; }
      if (t === 0) out.push(`${q} k 5,6 ${1 + ri(4)}`); else if (t === 1) out.push(`${q} K ${x},${y} ${w}`, `${q} K ${x},${H - y} ${w}`); else if (t === 2) for (const yy of [y, H - y]) { const e = yy + (yy < 6 ? w : -w); out.push(`${q} P ${x},${yy} ${x + w},${e} ${x},${e}`); } else if (t === 3) out.push(`${q} R ${x},${y} ${w},${w}`, `${q} R ${x},${H - y - w} ${w},${w}`); else if (t === 4) { const m = 1 + ri(3), o = ri(3); out.push(`${q} p 5,${o} ${5 + m},${o + m} ${5 - m},${o + m}`, `${q} p 5,${H - o} ${5 + m},${H - o - m} ${5 - m},${H - o - m}`); } else out.push(`${q} K ${1 + ri(4)},6 ${w}`);
    };
    for (let i = small ? 1 + ri(3) : from ? 1 + ri(2) : BUSY ? 5 + ri(5) : top > 7 ? 4 + ri(5) : 2 + ri(5); i > 0; i--) put(c());
    if (from); else if (k === 0 || k === 4 || has('$') && r() < .4) { const g = [['r 0,4 10,1', 'r 0,7 10,1'], ['r 3,0 1,12', 'r 6,0 1,12'], ['r 0,6 10,1', 'r 4,0 1,6'], ['r 0,5 10,2', 'r 4,0 2,12'], ['p 0,3 10,3 10,4 0,4', 'p 0,8 10,8 10,9 0,9'], ['r 4,0 1,12', 'r 0,5 4,1'], ['r 0,5 10,1'], ['p 0,0 1,0 10,9 10,11 0,1'], ['r 2,3 6,1', 'r 2,8 6,1', 'r 2,3 1,6', 'r 7,3 1,6']]; g[ri(g.length)].forEach(t => out.push('$ ' + t)); } else if (has('$')) put('$');
    if (!from && has('~')) { put('~'); if (k === 1 || r() < .3) put('~'); }
    if (!from && has('*')) { put(c() + '*'); if (r() < .5) put(c() + '*'); }
    if (!from && has('!')) { const spots = [['k 5,3 1', 'k 5,9 1'], ['k 5,6 1', 'K 2,6 1'], ['K 2,2 1', 'K 2,10 1'], ['r 1,1 2,2', 'r 7,9 2,2'], ['k 5,6 2', 'K 1,2 1']][ri(5)], a = c(); out.push(`${a}! ${spots[0]}`); if (papers === '!!') out.push(`${cs.filter(x => x !== a)[ri(cs.length - 1)]}! ${spots[1]}`); }
    if (r() < .4) put(c());
    let src = out.join(';'), b = E.build(src); if (b.paints.length < Math.min(small ? 3 : 4, cs.length) || b.paints.length > 6) continue;
    if ([...'$~*!'].some(m => has(m) !== b.col.some(x => x === m || x[1] === m))) continue;
    const pieces = () => { const seen = new Set(), l = []; for (let i = 0; i < N; i++) if (!seen.has(i)) { const q = new Set([i]); for (const x of q) for (const [j] of b.adj[x]) if (b.col[j] === b.col[i]) q.add(j); q.forEach(x => seen.add(x)); l.push([...q]); } return l; }, at = t => { const q = b.tri[t]; return [0, 1].map(k => +((q[0][k] + q[1][k] + q[2][k]) / 3).toFixed(2)).join(); };
    const ps = pieces(); if (ps.length > (small ? 15 : 30) || ps.length < (small ? 4 : BUSY || 9) || ps.some(p => p.length < 2) || ps.filter(p => p.length < 4).length > 5) continue;
    const plain = p => b.col[p[0]].length === 1 && !E.special(b.col[p[0]]);
    if (has('&')) { const by = {}; ps.filter(p => plain(p) && p.length < 40).forEach(p => (by[b.col[p[0]] + p.length] = by[b.col[p[0]] + p.length] || []).push(p)); const g = Object.values(by).filter(x => x.length > 1).sort(() => r() - .5), n = papers === '&&' ? 2 : 1; if (g.length < n) continue; for (const x of g.slice(0, n)) src += '; & ' + x.sort(() => r() - .5).slice(0, 2).map(p => at(p[0])).join(' '); }
    if (has('?')) { const g = ps.filter(p => plain(p) && p.length < 34).sort(() => r() - .5).slice(0, small ? 2 : k === 6 ? 4 + ri(3) : 2 + ri(3)); if (g.length < 2) continue; src += '; ? ' + g.map(p => at(p[0])).join(' '); }
    b = E.build(src); if (b.link && [...b.link.keys()].some(i => b.col[i].length > 1) || b.veil.size > 110) continue;
    const nodes = E.graph(b, b.col).nodes.length; if (nodes > 30) continue;
    const v = E.solve(b, b.col, { budget: BUSY ? 30000 : top > 7 ? 9000 : 6000, max: small ? DEMO[k] : top }), par = v.moves && v.moves.length; if (!par) continue; tried.solved++;
    const fits = !small && want[par] && (pool[par] || []).length < want[par] * 12, demo = small && par === DEMO[k] && demos.length < 40; if (!fits && !demo) continue;
    if (!RULES2[k](b, v.moves, demo)) continue;
    // ice, ember and stitches have to matter: without them, the sheet takes a different number of moves
    if (!demo && k !== 2 && k !== 11 && k !== 13 && [...'*!&'].some(m => { if (!has(m)) return false; const q = m === '&' ? E.build(src.split(';').filter(s => s.trim()[0] !== '&').join(';')) : { ...b, col: b.col.map(x => x[1] === m ? x[0] : x) }, z = E.solve(q, q.col, { budget: 5000, max: par + 2 }); return z.moves && z.moves.length === par; })) continue;
    let q = b.col; v.moves.forEach(m => q = E.play(b, q, m.t, m.c)); if (!E.done(q)) throw Error('unsolved ' + src);
    const e = { src, par, n: ps.length, way: from ? from.way : way, papers, col: b.col.join('') }; if (demo) { demos.push(e); continue; }
    const f = b.col.some(x => x.length > 1) ? null : firsts(b, par); e.hard = +(par + ps.length * .04 + (f && f.all ? (1 - f.best.length / f.all) * 1.2 : .9)).toFixed(2); (pool[par] = pool[par] || []).push(e);
  }
  return { pool, demos, tried };
}
if (process.argv[2] !== undefined) console.log(JSON.stringify(search(+process.argv[2], +process.argv[3], Date.now() + process.argv[4] * 1000)));
else {
  const { execFile } = require('child_process'), kept = fs.existsSync(KEEP) ? JSON.parse(fs.readFileSync(KEEP)) : PLAN.map(() => ({ pool: {}, demos: [] })), steps = (process.env.STEPS || PLAN.map((_, k) => k).join()).split(',').filter(Boolean).map(Number), sec = +process.env.SEC || 14, seed = Date.now() % 1e5, todo = steps.map((k, i) => [k, seed + i]);
  const run = ([k, seed]) => new Promise((ok, no) => execFile(process.execPath, [__filename, k, seed, sec], { maxBuffer: 1e9 }, (e, o) => { if (e) return no(e); const a = kept[k], x = JSON.parse(o); a.demos.push(...x.demos); for (const p in x.pool) a.pool[p] = [...(a.pool[p] || []), ...x.pool[p]]; console.log(String(k + 16).padStart(2), 'has', JSON.stringify(Object.fromEntries(Object.entries(a.pool).map(([p, l]) => [p, l.length]))), 'wants', PLAN[k][1], 'demos', a.demos.length, JSON.stringify(x.tried)); ok(); })), worker = async () => { while (todo.length) await run(todo.shift()); };
  Promise.all([1, 2, 3, 4].map(worker)).then(() => {
    fs.writeFileSync(KEEP, JSON.stringify(kept)); const taken = [...require('../ladder'), ...(require('../extra'), [])].flatMap(s => s.levels.map(l => E.build(l[0]).col)), diff = (a, b) => { let z = 0; for (let j = 0; j < N; j++) if (a[j] !== b[j]) z++; return z; }; let short = 0;
    // from everything found, take the sheets that look least like any other level
    const out = kept.map((g, k) => { const got = [], want = count(PLAN[k][1]); for (const p in want) { const a = (g.pool[p] || []).map(e => ({ ...e, c: E.build(e.src).col, d: 240 })); a.forEach(e => taken.forEach(t => e.d = Math.min(e.d, diff(e.c, t)))); for (let i = 0; i < want[p]; i++) { const used = got.map(x => x.papers), score = e => e.d - 25 * used.filter(u => u === e.papers).length / PLAN[k][0].filter(x => x === e.papers).length, best = a.filter(e => !e.used).sort((x, y) => score(y) - score(x))[0]; if (!best || best.d < 40) { short++; console.log('step', k + 16, 'is short of', p, 'moves'); break; } best.used = 1; got.push(best); taken.push(best.c); a.forEach(e => e.d = Math.min(e.d, diff(e.c, best.c))); } }
      got.sort((x, y) => x.hard - y.hard); const demo = g.demos.sort((x, y) => x.n - y.n)[0]; if (!demo) { short++; console.log('step', k + 16, 'has no demonstration'); } return { demo: demo && demo.src, levels: got.map(e => [e.src, e.par]), least: Math.min(...got.map(e => e.d)) }; });
    if (short) return console.log('nothing written');
    const pick = fs.existsSync(path.join(__dirname, 'more_demos.js')) ? require('./more_demos') : [];
    fs.writeFileSync(path.join(__dirname, '../more.js'), `// Levels 151 to 300, ten for each lesson, and a small demonstration of each: picture and fewest moves. Made by tools/make_more.js\n(typeof module !== 'undefined' ? (require('./extra'), require('./ladder')) : LADDER).push(\n${out.map((s, k) => JSON.stringify({ demo: pick[k] || s.demo, levels: s.levels })).join(',\n')});\n`); console.log('written');
  }).catch(e => { console.log(e.message.slice(0, 700)); process.exit(1); });
}
