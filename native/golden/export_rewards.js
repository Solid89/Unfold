// Writes the rest of the game's data for the native port, and what the web game's own rules say about it:
//   node native/golden/export_rewards.js
//   native/UnfoldCore/Sources/UnfoldCore/Resources/rewards.json   cloths, patterned papers, the order treats are handed out in, the origami models
//                                                                 (names, units), the paper-cut murals' names
//   native/golden/rewards_golden.json                             models, prizes, treats, owned papers and cloths, old-save migrations
//                                                                 and backup cleaning, as game/app.js works them out on given saves
// The web game in ../../game is the specification; this only reads it.
process.env.TZ = 'UTC';
const fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'game'), E = require(G + '/engine'); require(G + '/more');
const LADDER = require(G + '/ladder'), LESSONS = require(G + '/lessons'), DAYS = require(G + '/days'), PARS = require(G + '/pars');
const { WORLDS, EVENTS, FESTS, LATER, THEMES, SEASON_NAMES, DAILY_PALETTES, WEEK, COLORS } = require(G + '/levels'), { WEEKENDS, SEASONS } = require(G + '/extra');
const src = f => fs.readFileSync(G + '/' + f, 'utf8');
const KUSU = new Function('COLORS', 'drawPaper', 'document', src('kusudama.js') + '\nreturn KUSU')(COLORS, () => {}, {});
const FIGS = new Function(src('figures.js') + '\nreturn FIGS')();
const { PAPERS, PAPER_FROM, MOTIFS, DYES } = new Function(src('papers.js') + '\nreturn { PAPERS, PAPER_FROM, MOTIFS, DYES }')();
const Mural = new Function('COLORS', 'drawPaper', 'document', 'tex', 'IntersectionObserver', 'setTimeout', src('mural.js') + '\nreturn Mural')(COLORS, () => {}, {}, {}, class { observe() {} unobserve() {} }, () => {});
const lines = src('app.js').split('\n');
const one = start => { const l = lines.find(x => x.startsWith(start)); if (!l) throw Error('not found in app.js: ' + start); return l; };
const block = (start, end = '}') => { const k = lines.findIndex(x => x.startsWith(start)); if (k < 0) throw Error('not found in app.js: ' + start); let j = k; while (lines[j] !== end) j++; return lines.slice(k, j + 1).join('\n'); };
const clothsAt = lines.findIndex(x => x.startsWith('const CLOTHS = '));
const body = [
  lines[clothsAt] + '\n' + lines[clothsAt + 1], one('const KEY = '),
  one('const ORDER = '), one('const lineup = '), one('const allot = '), block('const fresh = s => {', '  return s; }; fresh(S);').replace(/fresh\(S\);$/, ''),
  one('const sum = '), one('const figName = '), one('const models = '), block('const prizes = () => {', '};'), one('const PRIZE_GOT = '),
  one('const day = '), one('const MON = '), one('function span('), one('const firstYear = '), one('const yearsOf = '), one('const weekends = '), one('const thisWeekend = '), one('const STEPS = '), one('const setOf = '),
  one('const TREATS = '), one('const GAPS = '), one('function treat('), one('const ownPapers = '), one('const ownCloth = '), one('const FIRST = '),
  block('  function clean(o) {', '  }'), one('  Native.clean = ')
].join('\n');
const make = new Function('E', 'LADDER', 'LESSONS', 'DAYS', 'PARS', 'WORLDS', 'EVENTS', 'FESTS', 'LATER', 'THEMES', 'SEASON_NAMES', 'WEEKENDS', 'SEASONS', 'COLORS', 'KUSU', 'FIGS', 'PAPERS', 'PAPER_FROM', 'RealDate', `
  const Engine = E; let NOW = 0, S = null; const Native = {};
  class Date extends RealDate { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const unitsOf0 = null;
  ${body}
  return { setNow: t => { NOW = t; }, setSave: s => { S = s; }, getSave: () => S, models, prizes, TREATS, GAPS, treat, treatDue, ownPapers, ownCloth, CLOTHS, fresh, clean: Native.clean, ORDER, winsIn, unitsOf, allot };
`);
const R = make(E, LADDER, LESSONS, DAYS, PARS, WORLDS, EVENTS, FESTS, LATER, THEMES, SEASON_NAMES, WEEKENDS, SEASONS, COLORS, KUSU, FIGS, PAPERS, PAPER_FROM, Date);

// ---- the data file
const rewards = {
  cloths: R.CLOTHS.map(([id, name, hex, unlock]) => ({ id, name, hex, unlock: String(unlock) })),   // unlock: "0" free, "1" turns up on the way, else an event id (all seven of a season's puzzles)
  papers: { motifs: MOTIFS, dyes: DYES.map(([name, ink, ground, accent]) => ({ name, ink, ground, accent })), list: PAPERS.map(p => ({ name: p.name, motif: p.m, dye: p.d })), from: PAPER_FROM },
  treats: R.TREATS.map(String), gaps: R.GAPS,
  origami: Object.keys(KUSU.LIST).map(id => ({ id, name: KUSU.LIST[id][0], units: KUSU.get(id).units, papers: KUSU.LIST[id][1].map(String) })),
  figures: Object.fromEntries(Object.entries(FIGS).map(([id, f]) => [id, f[0]])),
  murals: { names: Mural.NAMES }
};
const dir = path.join(__dirname, '..', 'UnfoldCore', 'Sources', 'UnfoldCore', 'Resources'); fs.writeFileSync(path.join(dir, 'rewards.json'), JSON.stringify(rewards));

// ---- golden cases
const NOW = Date.UTC(2027, 5, 15, 12);
const stars = (ids, v) => Object.fromEntries(ids.map(i => [i, v])), go = n => Array.from({ length: n }, (_, i) => 'go-' + i), pic = (id, n = 6) => Array.from({ length: n }, (_, i) => `${id}-${i}`);
const dayKeys = n => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10));
const base = { stars: {}, best: {}, days: {}, on: {}, open: {}, treats: {}, mine: {}, naps: {}, last: 0, v: 7 };
const saves = [
  { id: 'empty', s: { ...base } },
  { id: 'twelve wins', s: { ...base, stars: stars(go(12), 2) } },
  { id: 'a hundred wins', s: { ...base, stars: stars(go(100), 3), days: stars(dayKeys(9), 3), treats: { 0: 1, 1: 1, rose: 1 }, last: 60 } },
  { id: 'kitchen and garden', s: { ...base, stars: { ...stars(pic('kitchen'), 2), ...stars(pic('garden', 3), 3), ...stars(go(30), 1) } } },
  { id: 'seasons', s: { ...base, stars: { ...stars(pic('lights', 7), 1), ...stars(pic('lights27', 7), 1), ...stars(['blossom-0', 'blossom-1', 'blossom-2', 'blossom-3', 'blossom-4'], 2), ...stars(go(3), 1) } } },
  { id: 'weekends and fests', s: { ...base, stars: { ...stars(['we0-0', 'we0-1', 'we0-2', 'we1-0', 'we1-1', 'we1-2', 'we2-0', ...pic('lantern', 3), ...pic('koi', 2)], 2), ...stars(go(5), 3) } } },
  { id: 'origami order and whole', s: { ...base, first: ['k-ocean', 'k-snow'], whole: { 'k-garden': 1, crane: 1, lantern: 1 }, stars: stars(go(60), 2), days: stars(dayKeys(40), 2) } },
  { id: 'everything', s: { ...base, stars: { ...stars(go(300), 3), ...stars(WORLDS.flatMap(w => pic(w.id)), 3), ...stars(pic('lights', 7), 3), ...stars(pic('harvest', 7), 2) }, days: stars(dayKeys(400), 3), treats: { rose: 1, moss: 1, 12: 1, 50: 1 }, last: 700 } },
  { id: 'cloths for a season', s: { ...base, stars: stars([...pic('midsummer', 7)], 1), treats: { frost: 1, denim: 1 } } }
];
const clone = o => JSON.parse(JSON.stringify(o));
const out = { saves: saves.map(s => ({ id: s.id, s: s.s })), models: [], treats: [], migrate: [], clean: [], treatRuns: [], nowMs: NOW };
const norm = o => o === undefined ? null : o;
for (const sv of saves) {
  R.setNow(NOW); R.setSave(clone(sv.s)); const S = R.getSave(), y = Date.UTC(2027, 5, 15);
  out.models.push({ save: sv.id, models: R.models().map(m => [m.id, m.group, m.got, m.of, m.have]), allot: R.allot(S), prizes: R.prizes().map(p => [p.id, p.group, p.got, p.have, p.how]),
    treatDue: R.treatDue(), ownPapers: [...R.ownPapers()].sort((a, b) => a - b), ownCloth: R.CLOTHS.map(c => R.ownCloth(c) ? 1 : 0).join('') });
}
// handing out treats win by win: which one arrives after which win, with a busy win now and then
for (const [name, busyEvery] of [['plain', 0], ['busy sometimes', 3]]) {
  R.setSave({ ...base, stars: {}, treats: {}, last: 0 }); const S = R.getSave(), got = [];
  for (let i = 0; i < 140; i++) { S.stars['go-' + i] = 1; const before = new Set(Object.keys(S.treats)); R.treat(busyEvery ? i % busyEvery === 0 : false); const added = Object.keys(S.treats).filter(k => !before.has(k)); if (added.length) got.push([i + 1, added[0], S.last]); }
  out.treatRuns.push({ name, busyEvery, got });
}
// old saves
const old = [
  ['no version, a few stars', { stars: { 'shapes-0': 3, 'shapes-1': 3, 'shapes-2': 3, 'garden-0': 2, 'go-65': 2, 'go-71': 3 }, days: { '2026-12-01': 1, '2026-12-02': 2 } }],
  ['v1 with figures', { v: 1, stars: { ...stars(pic('shapes'), 3), ...stars(pic('garden'), 3), ...stars(go(20), 2) }, days: stars(dayKeys(8), 2), whole: { star: 1, butterfly: 1, boat: 1 } }],
  ['v2 old kusudama names', { v: 2, stars: stars(go(10), 1), whole: { star: 1, butterfly: 1, lantern: 1, tulip: 1 } }],
  ['v3 with a world finished', { v: 3, stars: { ...stars(pic('shapes'), 3), 'go-5': 3, ...stars(go(40), 2) }, whole: {} }],
  ['v4 with stars and days', { v: 4, stars: stars(go(150), 2), days: stars(dayKeys(30), 3), best: { 'go-75': 3, 'go-12': 4 } }],
  ['v5 with seasons', { v: 5, stars: { ...stars(go(200), 3), ...stars(pic('lights', 7), 1), ...stars(pic('blossom', 6), 1), ...stars(['harvest-0', 'harvest-1'], 1) }, days: stars(dayKeys(40), 3), first: ['k-shapes'] }],
  ['v6 with open worlds', { v: 6, stars: stars(go(60), 2), open: { garden: 1 }, treats: { rose: 1 }, whole: { 'k-shapes': 1 } }],
  ['v7 is left alone', { v: 7, stars: stars(go(5), 1), open: {} }],
  ['v6 empty', { v: 6, stars: {} }],
  ['no stars at all but days', { days: { '2026-12-03': 2 } }]
];
const view = s => ({ v: s.v, stars: s.stars, best: s.best, naps: Object.keys(s.naps || {}).sort(), whole: s.whole || null, open: s.open || {}, first: s.first || null, treats: s.treats || {}, last: s.last || 0, on: s.on || {} });
for (const [name, o] of old) { R.setNow(NOW); const s = clone({ stars: {}, ...o }); R.setSave(s); out.migrate.push({ name, input: clone({ stars: {}, ...o }), result: view(R.fresh(s)) }); }
// backups from outside
const rawSrc = 'raw:' + '0123456789abcdef'.repeat(2).slice(0, 30) + ':' + 'CYTW'.repeat(60), future = NOW + 864e5 * 40;
const dirty = [
  ['plain', { v: 7, stars: { 'go-0': 3, 'go-299': 1, 'go-300': 2, 'garden-5': 2, 'garden-6': 1, 'shapes-0': 4, 'we3-2': 1, 'lights27-6': 3, 'blossom-0': 2, 'nonsense-1': 3 }, best: { 'go-0': 4, 'go-1': 0, 'go-2': 1000 }, days: { '2026-12-01': 3, '2026-11-30': 2, '2027-03-04': 4, 'x': 1 }, on: { '2026-12-01': 1, '2026-12-02': 0 }, last: 12, folds: 5, at: NOW - 1e6 }],
  ['not a save', { hello: 1 }],
  ['future time and junk values', { stars: { 'go-0': 2 }, at: future, last: -4, folds: 1.5, pace: 9, music: -1, fx: 0.25, cloth: 'nope', back: 500 }],
  ['good cloth and back', { stars: {}, cloth: 'forest', back: 107, pace: 1.1, v: 5 }],
  ['whole, open, first, treats', { stars: {}, whole: { 'k-shapes': 1, 'k-shapes-2': 1, crane: 1, tulip: 1, bogus: 1, 'k-garden': 0 }, open: { garden: 1, nowhere: 1, palace: 0 }, first: ['k-ocean', 'k-ocean', 'bad', 'k-snow'], treats: { 0: 1, 107: 1, 108: 1, rose: 1, frost: 1, nope: 1, 5: 0 } }],
  ['naps', { stars: {}, naps: { 'go-0': { c: 'C', at: NOW - 5, all: { C: 3, Y: -1, Q: 2, T: 500 } }, '2026-12-01': { c: 'T', all: { T: 0 } }, 'zz': { c: 'C', all: {} }, 'go-1': { c: 'Q', all: {} } } }],
  ['made puzzles', { stars: {}, mine: { pab12: { name: 'My own', src: rawSrc, par: 4, at: NOW - 9, best: 6 }, pgone: { gone: 1, at: NOW - 1 }, bad: { name: 'x', src: rawSrc, par: 4 }, pshort: { name: 'x', src: 'raw:short', par: 4 }, ppar: { name: 'x', src: rawSrc, par: 100 }}, draft: { src: rawSrc, name: 'Draft name that is much longer than twenty four characters', id: 'pab12' } }],
  ['era and version', { stars: { 'go-0': 1 }, era: 3, v: 99 }], ['bad era', { stars: {}, era: -1 }], ['float era', { stars: {}, era: 2.5 }]
];
for (const [name, o] of dirty) {
  // a fresh copy of the game's code for every backup: its `blank` object is shared and clean() writes into it, so one backup's naps and made puzzles would leak into the next
  const Q = make(E, LADDER, LESSONS, DAYS, PARS, WORLDS, EVENTS, FESTS, LATER, THEMES, SEASON_NAMES, WEEKENDS, SEASONS, COLORS, KUSU, FIGS, PAPERS, PAPER_FROM, Date); Q.setNow(NOW); let r; try { r = Q.clean(clone(o)); } catch (e) { r = null; if (process.env.DEBUG) console.log(name, e); }
  out.clean.push({ name, input: o, result: r && { v: r.v ?? null, stars: r.stars, best: r.best, days: r.days, on: Object.fromEntries(Object.keys(r.on).map(k => [k, 1])), whole: Object.keys(r.whole || {}).filter(k => r.whole[k]).sort(), open: Object.keys(r.open).filter(k => r.open[k]).sort(), first: r.first, treats: Object.keys(r.treats).sort(), last: r.last, folds: r.folds, at: r.at,
    naps: Object.fromEntries(Object.entries(r.naps).map(([k, v]) => [k, { c: v.c, at: v.at, all: v.all }])), mine: Object.fromEntries(Object.entries(r.mine).map(([k, m]) => [k, { gone: m.gone ?? null, name: m.name ?? null, par: m.par ?? null, at: m.at, best: m.best ?? null }])),
    pace: r.pace, music: r.music, fx: r.fx, back: r.back, cloth: r.cloth, draft: r.draft ? { name: r.draft.name, id: r.draft.id } : null, era: r.era } });
}
fs.writeFileSync(path.join(__dirname, 'rewards_golden.json'), JSON.stringify(out));
console.log(rewards.cloths.length, 'cloths,', rewards.papers.list.length, 'papers,', rewards.treats.length, 'treats,', rewards.origami.length, 'origami,', Object.keys(rewards.figures).length, 'figures;', out.models.length, 'saves,', out.migrate.length, 'migrations,', out.clean.length, 'cleanings; treat runs:', out.treatRuns.map(r => r.got.length).join(','));
