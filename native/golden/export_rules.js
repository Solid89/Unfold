// Writes rules.json: what the web game's own rules (taken out of game/app.js and run with a stand-in save and a set date) say about
// which worlds and pictures are open, which events are on, which weekend it is, which puzzle each id is, the streak and the month calendar.
//   node native/golden/export_rules.js
process.env.TZ = 'UTC';
const fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'game'), E = require(G + '/engine'); require(G + '/more');
const LADDER = require(G + '/ladder'), LESSONS = require(G + '/lessons'), DAYS = require(G + '/days'), PARS = require(G + '/pars');
const { WORLDS, EVENTS, FESTS, LATER, THEMES, SEASON_NAMES, DAILY_PALETTES, WEEK } = require(G + '/levels'), { WEEKENDS, SEASONS } = require(G + '/extra');
const lines = fs.readFileSync(G + '/app.js', 'utf8').split('\n');
const one = start => { const l = lines.find(x => x.startsWith(start)); if (!l) throw Error('not found in app.js: ' + start); return l; };
const block = start => { const k = lines.findIndex(x => x.startsWith(start)); if (k < 0) throw Error('not found in app.js: ' + start); let j = k; while (lines[j] !== '}') j++; return lines.slice(k, j + 1).join('\n'); };
const body = [
  one('const sum = '), one('const day = '), one('const MON = '), one('function span('), one('const firstYear = '), one('const yearsOf = '), one('const liveEvent = '),
  one('const weekends = '), one('const thisWeekend = '), one('const setOf = '), one('const DAY0 = '), one('const STEPS = '), one('const upTo = '), one('const memo = '),
  one('const addDays = '), one('function streak('), one('const FIRST = '), block('function level('), one('const isOpen = '), one('const LONG = '), one('function month(')
].join('\n');
const make = new Function('E', 'LADDER', 'LESSONS', 'DAYS', 'PARS', 'WORLDS', 'EVENTS', 'FESTS', 'LATER', 'THEMES', 'SEASON_NAMES', 'DAILY_PALETTES', 'WEEK', 'WEEKENDS', 'SEASONS', 'RealDate', `
  const Engine = E, basicAt = LESSONS.basicAt; let NOW = 0, S = null, here = '';
  class Date extends RealDate { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const Sound = { _test: { SCENES: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1, h: 1 } } }, Mural = { art: () => 1 }, location = { hash: '' };
  ${body}
  return { setNow: t => { NOW = t; }, setSave: s => { S = s; }, setHere: h => { here = h; }, total, worldStars, isOpen, picOpen, picNeed, level, liveEvent, thisWeekend, weekendsDone, upTo, streak, month, day, span, yearsOf, foldedIn, weekend, season, setOf, EVENTS, FESTS, WORLDS };
`);
const R = make(E, LADDER, LESSONS, DAYS, PARS, WORLDS, EVENTS, FESTS, LATER, THEMES, SEASON_NAMES, DAILY_PALETTES, WEEK, WEEKENDS, SEASONS, Date);
const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);   // a short fingerprint of a picture's text
const tag = t => t == null ? '' : typeof t === 'number' ? 'n' + t : 's' + t;
// an id the screens never make ("lights26-0" for the first year, "we007-0") gets the web game's picture with no par: the native rules treat it as not found
const brief = l => l && { id: l.id, name: l.name, h: hash(l.src), par: l.par ?? null, next: l.next ?? null, home: l.home ?? '', scene: l.scene ?? '', tip: tag(l.tip), event: !!l.event, daily: !!l.daily, key: l.key ?? '', step: l.step ?? -1 };
const stars = (ids, v) => Object.fromEntries(ids.map(i => [i, v]));
const worldIds = id => [0, 1, 2, 3, 4, 5].map(i => `${id}-${i}`);
// saves: nothing, a few levels, a lot, one world started, one in each unlocked state, a streak
const dayKey = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const on = {}; for (let d = 1; d <= 20; d++) if (d !== 9 && d !== 10 && d !== 17) on[dayKey(2026, 12, d)] = 1;
const saves = [
  { id: 'empty', s: { stars: {}, days: {}, on: {}, open: {}, treats: {}, mine: {} } },
  { id: 'five levels', s: { stars: stars(Array.from({ length: 5 }, (_, i) => 'go-' + i), 3), days: {}, on: {}, open: {}, treats: {}, mine: {} } },
  { id: 'forty levels', s: { stars: stars(Array.from({ length: 40 }, (_, i) => 'go-' + i), 2), days: { '2026-12-01': 3, '2026-12-02': 2 }, on: { '2026-12-01': 1 }, open: {}, treats: {}, mine: {} } },
  { id: 'one world begun', s: { stars: { 'ocean-0': 1, 'garden-2': 3, 'go-0': 1 }, days: {}, on: {}, open: {}, treats: {}, mine: {} } },
  { id: 'a world opened by hand', s: { stars: { 'go-0': 1 }, days: {}, on: {}, open: { carnival: 1, palace: 1 }, treats: {}, mine: { x1: { name: 'Mine', src: 'T; Y k 5,6 5', par: 2 }, gone: { gone: 1, name: 'g', src: 'T', par: 1 } } } },
  { id: 'two hundred levels and a streak', s: { stars: { ...stars(Array.from({ length: 200 }, (_, i) => 'go-' + i), 3), ...stars(worldIds('lights'), 1), 'we0-0': 3, 'we0-1': 3, 'we0-2': 3, 'we1-0': 1 }, days: Object.fromEntries(Object.keys(on).map(k => [k, 3])), on, open: {}, treats: {}, mine: {} } },
  { id: 'all levels', s: { stars: { ...stars(Array.from({ length: 300 }, (_, i) => 'go-' + i), 3), ...stars(WORLDS.flatMap(w => worldIds(w.id)), 2), ...stars(['lights-0', 'lights-1', 'lights-2', 'lights-3', 'lights-4', 'lights-5', 'lights-6', 'blossom-0'], 3), ...stars(['lights27-0', 'lights27-1'], 3) }, days: {}, on: {}, open: {}, treats: {}, mine: {} } }
];
const nows = ['2026-12-01', '2026-12-05', '2026-12-07', '2026-12-20', '2027-01-02', '2027-02-10', '2027-03-25', '2027-06-20', '2027-09-25', '2027-12-20', '2028-01-03', '2028-12-30'];
const ids = ['go-0', 'go-4', 'go-5', 'go-6', 'go-40', 'go-41', 'go-199', 'go-200', 'go-299', 'go-300', 'relaxx', 'mine-nope', 'mine-x1', 'mine-gone', 'nonsense-1', 'daily', 'daily-2026-12-01', 'daily-2026-12-31', 'daily-2027-12-25', 'daily-2028-12-30', 'daily-2026-11-30', 'daily-2029-01-01', 'daily-2027-02-30x',
  ...WORLDS.flatMap(w => [0, 3, 5, 6].map(i => `${w.id}-${i}`)), ...['lights', 'blossom', 'midsummer', 'harvest'].flatMap(id => [0, 3, 6, 7].map(i => `${id}-${i}`)), 'lights27-0', 'lights27-5', 'lights28-6', 'blossom27-4', 'blossom29-0', 'harvest27-0', 'midsummer28-3', 'lights26-0', 'lights29-3',
  ...FESTS.flatMap(f => [0, 1, 2, 3].map(i => `${f.id}-${i}`)), 'we0-0', 'we0-2', 'we1-1', 'we2-0', 'we3-2', 'we9-1', 'we110-0', 'we111-2', 'we-1-0'];
const out = { cases: [] };
for (const sv of saves) for (const n of nows) {
  const [y, m, d] = n.split('-').map(Number); R.setNow(Date.UTC(y, m - 1, d, 15)); R.setSave(sv.s);
  const live = R.liveEvent(), tw = R.thisWeekend(), mk = `${y}-${String(m).padStart(2, '0')}`;
  const c = { save: sv.id, now: n, total: R.total(), upTo: R.upTo(), streak: R.streak(), liveEvent: live ? live.id : '', liveFest: (e => e ? e.id : '')(R.FESTS.find(f => R.span(f).live)),
    weekend: { n: tw.n, live: tw.live, name: tw.name, id: tw.id }, weekendsDone: R.weekendsDone(),
    worlds: R.WORLDS.map(w => [R.isOpen(w) ? 1 : 0, R.worldStars(w), [0, 1, 2, 3, 4, 5].map(i => R.picOpen(w, i) ? 1 : 0).join('')]),
    foldedIn: R.EVENTS.map(e => R.yearsOf(e).map(s => [s.id, R.foldedIn(s)])),
    month: (q => ({ n: q.n, gold: q.gold, got: [...q.got.entries()], full: q.full, rich: q.rich, name: q.name }))(R.month(mk)),
    levels: Object.fromEntries(ids.map(id => { let r; try { r = brief(R.level(id)); } catch (e) { r = 'threw'; } return [id, r]; })) };
  out.cases.push(c);
}
out.saves = saves.map(s => ({ id: s.id, s: s.s }));
fs.writeFileSync(path.join(__dirname, 'rules.json'), JSON.stringify(out));
console.log(out.cases.length, 'cases;', Object.values(out.cases[0].levels).filter(v => v).length, 'ids open at the start;', Object.values(out.cases).flatMap(c => Object.values(c.levels)).filter(v => v === 'threw').length, 'threw');
