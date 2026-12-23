// Builds what goes beyond the first 100 levels: levels 101 to 150, which mix the special papers, the weekend puzzles, and the four new
// season puzzles of each year. node make_extra.js   writes ../extra.js
// The rare recipes take longer: run it again to fill the gaps. What is found so far is kept in /tmp/extra.json (or $KEEP)
const E = require('../engine'), fs = require('fs'), path = require('path'), W = 10, H = 12, N = 240;
// papers: $ gold, ~ tracing, * ice, ! ember, & linked, ? glow.
const STEPS = [['$?', '~?', '?&'], ['*~', '*$', '*?'], ['&*', '&~', '&$'], ['!$', '!?', '!&'], ['*!', '&*?', '~*$', '!&?', '*&~', '*!', '&*?', '*~', '*?', '*&~']], STEP_MOVES = [[4, 5, 5, 5, 5, 6, 6, 6, 6, 6], [4, 5, 5, 5, 6, 6, 6, 6, 6, 6], [5, 5, 5, 6, 6, 6, 6, 6, 6, 7], [5, 5, 5, 6, 6, 6, 6, 6, 6, 6], [6, 6, 6, 6, 6, 7, 7, 6, 7, 7]];
const WEEKENDS = 110, THEMES = ['$', '?', '*', '~', '&', '!', '**'], MIX = ['$?', '*&', '~?', '!$', '*~'], PAL = ['TYCWNP', 'NSWPCY', 'GLYRWK', 'VPOWNY', 'BYSWCT', 'TCWVYO', 'NYPRWS', 'GWPCYB', 'TSWOYN', 'VLYWCN'];
const SEASON = [['lights', 2026, 'NSWVPT', ['?', '*', '*?', '?&']], ['lights', 2027, 'NSWVPT', ['*', '?', '~', '*&']], ['lights', 2028, 'NSWVPT', ['?', '*', '&', '*?']], ['blossom', 2027, 'PWSCLV', ['~', '&', '~?', '&~']], ['blossom', 2028, 'PWSCLV', ['&', '~', '&', '~?']], ['midsummer', 2027, 'YOSWCT', ['!', '&', '!', '!?']], ['midsummer', 2028, 'YOSWCT', ['&', '!', '!&', '!']], ['harvest', 2027, 'OVNPBW', ['$', '?', '$?', '$&']], ['harvest', 2028, 'OVNPBW', ['?', '$', '$&', '$?']]];
const jobs = []; STEP_MOVES.forEach((ms, k) => ms.forEach((m, i) => jobs.push({ id: `s${k}-${i}`, moves: m, papers: STEPS[k][i % STEPS[k].length], pal: null, max: k > 2 ? 30 : 27 })));
for (let w = 0; w < WEEKENDS; w++) for (let i = 0; i < 3; i++) { const t = THEMES[w % 7]; jobs.push({ id: `w${w}-${i}`, moves: t === '&' && w > 84 ? Math.min(5, 4 + i) : 4 + i, papers: t === '**' ? MIX[(w / 7 + i | 0) % 5] : t, pal: null, max: i > 1 ? 27 : 24 }); }
SEASON.forEach(([id, y, pal, ps], s) => ps.forEach((p, i) => jobs.push({ id: `e${s}-${i}`, moves: [4, 5, 5, 6][i], papers: p, pal, max: 24 })));

// one recipe of papers at a time: every good sheet is kept for whichever number of moves still needs one
function search(jobs, seed, stop) {
  let s = 77003 + seed * 7919; const job = jobs[0], left = {}, found = [], tops = Math.max(...jobs.map(j => j.moves)), low = Math.min(...jobs.map(j => j.moves)); jobs.forEach(j => (left[j.moves] = left[j.moves] || []).push(j.id)); const r = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = n => r() * n | 0;
  while (Date.now() < stop && Object.values(left).some(a => a.length)) {
    let pal = [...(job.pal || PAL[ri(PAL.length)])].sort(() => r() - .5); if (job.papers.includes('$')) pal = pal.filter(c => c !== 'Y'); if (job.papers.includes('~')) pal = pal.filter(c => c !== 'W');
    const cs = pal.slice(0, tops > 5 ? 4 + ri(2) : 4), c = () => cs[ri(cs.length)], out = [cs[0] + cs[1] + ':' + 'fkdqvh'[ri(6)]];
    const put = q => { const t = ri(6), x = ri(5), y = ri(6), w = 1 + ri(3); if (t === 0) out.push(`${q} k 5,6 ${1 + ri(4)}`); else if (t === 1) out.push(`${q} K ${x},${y} ${w}`, `${q} K ${x},${H - y} ${w}`); else if (t === 2) for (const yy of [y, H - y]) { const e = yy + (yy < 6 ? w : -w); out.push(`${q} P ${x},${yy} ${x + w},${e} ${x},${e}`); } else if (t === 3) out.push(`${q} R ${x},${y} ${w},${w}`, `${q} R ${x},${H - y - w} ${w},${w}`); else if (t === 4) { const m = 1 + ri(3), o = ri(3); out.push(`${q} p 5,${o} ${5 + m},${o + m} ${5 - m},${o + m}`, `${q} p 5,${H - o} ${5 + m},${H - o - m} ${5 - m},${H - o - m}`); } else out.push(`${q} K ${1 + ri(4)},6 ${w}`); };
    for (let i = 0; i < 2 + ri(5); i++) put(c());
    for (const p of job.papers) if (p === '$' || p === '~') put(p); else if (p === '*') { put(c() + '*'); if (r() < .5) put(c() + '*'); } else if (p === '!') out.push(`${c()}! ${['k 5,6 1', 'K 2,6 1', 'k 5,6 2', 'k 5,2 1'][ri(4)]}`); if (r() < .5) put(c());
    let src = out.join(';'), b = E.build(src); if (b.paints.length < Math.min(4, cs.length)) continue;
    const pieces = () => { const seen = new Set(), l = []; for (let i = 0; i < N; i++) if (!seen.has(i)) { const q = new Set([i]); for (const x of q) for (const [j] of b.adj[x]) if (b.col[j] === b.col[i]) q.add(j); q.forEach(x => seen.add(x)); l.push([...q]); } return l; }, at = t => { const q = b.tri[t]; return [0, 1].map(k => +((q[0][k] + q[1][k] + q[2][k]) / 3).toFixed(2)).join(); };
    const ps = pieces(); if (ps.length > job.max || ps.length < 7 || ps.some(p => p.length < 2) || ps.filter(p => p.length < 4).length > 4) continue;
    const has = m => b.col.some(x => x === m || x[1] === m); if ([...'$~*!'].some(m => job.papers.includes(m) && !has(m))) continue;
    const plain = p => b.col[p[0]].length === 1 && !E.special(b.col[p[0]]);
    if (job.papers.includes('&')) { const g = ps.filter(p => plain(p) && p.length < 40), by = {}; g.forEach(p => (by[b.col[p[0]] + p.length] = by[b.col[p[0]] + p.length] || []).push(p)); const sets = Object.values(by).filter(x => x.length > 1); if (!sets.length) continue; const pick = sets[ri(sets.length)].slice(0, 2 + 2 * ri(2)); src += '; & ' + pick.map(p => at(p[0])).join(' '); }
    if (job.papers.includes('?')) { const g = ps.filter(p => plain(p) && p.length < 34).sort(() => r() - .5).slice(0, 2 + ri(3)); if (g.length < 2) continue; src += '; ? ' + g.map(p => at(p[0])).join(' '); }
    b = E.build(src); if (b.link) { const m = [...b.link.keys()]; if (m.some(i => b.col[i].length > 1)) continue; } if (b.veil.size > 90) continue;
    const v = E.solve(b, b.col, { budget: 5000, max: tops }), par = v.moves && v.moves.length; if (!par || !left[par] || !left[par].length) continue;
    // ice, ember and linked paper have to matter: without them, the sheet takes a different number of moves
    if ([...'*!&'].some(m => { if (!job.papers.includes(m)) return false; const q = m === '&' ? E.build(src.split(';').filter(s => s.trim()[0] !== '&').join(';')) : { ...b, col: b.col.map(x => x[1] === m ? x[0] : x) }, z = E.solve(q, q.col, { budget: 4000, max: par + 2 }); return z.moves && z.moves.length === par; })) continue;
    let q = b.col; v.moves.forEach(m => q = E.play(b, q, m.t, m.c)); if (!E.done(q)) throw Error('unsolved ' + src);
    const col = b.col.join(''); if (found.some(f => f[1].col === col)) continue; found.push([left[par].shift(), { src, par, col }]);
  }
  return { found, missing: Object.values(left).flat() };
}
const KEEP = process.env.KEEP || '/tmp/extra.json', kept = fs.existsSync(KEEP) ? JSON.parse(fs.readFileSync(KEEP)) : {}, groups = {}; jobs.forEach(j => (groups[j.papers + (j.pal || '') + (j.max > 24 ? j.max : '')] = groups[j.papers + (j.pal || '') + (j.max > 24 ? j.max : '')] || []).push(j)); const all = Object.values(groups);
if (process.argv[2] !== undefined) console.log(JSON.stringify(search(all[+process.argv[2]].filter(j => !kept[j.id]), +process.argv[2] + 100 * process.argv[3], Date.now() + process.argv[4] * 1000)));
else {
  const { execFile } = require('child_process'); got = { ...kept }, seed = Object.keys(kept).length ? Date.now() % 1e6 : 0, need = g => g.filter(j => !kept[j.id]).length, sec = +process.env.SEC || 14, todo = all.map((g, i) => i).filter(i => need(all[i])).sort((a, b) => all[b].length - all[a].length);
  const run = i => new Promise((ok, no) => execFile(process.execPath, [__filename, i, seed, sec], { maxBuffer: 1e8 }, (e, o) => { if (e) return no(e); const r = JSON.parse(o); r.found.forEach(([id, v]) => got[id] = v); if (r.missing.length) console.log('short of', all[i][0].papers, r.missing.join(' '), 'found', r.found.length); ok(); })), worker = async () => { while (todo.length) await run(todo.shift()); };
  Promise.all([1, 2, 3, 4].map(worker)).then(() => {
    fs.writeFileSync(KEEP, JSON.stringify(got)); console.log(jobs.length, 'puzzles in', all.length, 'recipes'); if (jobs.some(j => !got[j.id])) return console.log('nothing written'); if (new Set(jobs.map(j => got[j.id].col)).size < jobs.length) console.log('two are the same');
    const p = id => [got[id].src, got[id].par], demos = require('./demos'), steps = STEPS.map((_, k) => ({ demo: demos[k], levels: Array.from({ length: 10 }, (_, i) => p(`s${k}-${i}`)).sort((a, b) => a[1] - b[1]) }));
    fs.writeFileSync(path.join(__dirname, '../extra.js'), `// Levels 101 to 150, the weekend puzzles from 5 December 2026, and four new puzzles for every season. Made by tools/make_extra.js\n(typeof module !== 'undefined' ? require('./ladder') : LADDER).push(\n${steps.map(s => JSON.stringify(s)).join(',\n')});\nconst WEEKENDS = [\n${Array.from({ length: WEEKENDS }, (_, w) => JSON.stringify([0, 1, 2].map(i => p(`w${w}-${i}`)))).join(',\n')}];\nconst SEASONS = {\n${SEASON.map(([id, y], s) => `'${id}-${y}': ${JSON.stringify([0, 1, 2, 3].map(i => p(`e${s}-${i}`)))}`).join(',\n')}};\nif (typeof module !== 'undefined') module.exports = { WEEKENDS, SEASONS };\n`);
  }).catch(e => { console.log(e.message.slice(0, 700)); process.exit(1); });
}
