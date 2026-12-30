// Writes the game's content as data files for the native port:
//   node native/golden/export_content.js
//   native/UnfoldCore/Sources/UnfoldCore/Resources/content.json   the 300 levels in 30 lesson steps, the lessons and tips, the colours,
//                                                                 the daily-puzzle palettes, weekday rules and stored attempts
//   native/golden/demos.json                                      what the JavaScript builds from every lesson picture (packed board, colours,
//                                                                 glow and stitched pieces), for the Swift tests to match
// The web game in ../../game is the specification; this only reads it.
const fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'game'), E = require(G + '/engine'); require(G + '/more');
const LADDER = require(G + '/ladder'), LESSONS = require(G + '/lessons'), DAYS = require(G + '/days'), { COLORS, DAILY_PALETTES, WEEK } = require(G + '/levels');
if (LADDER.length !== 30 || LESSONS.length !== 30) throw Error('expected 30 steps');
const steps = LADDER.map((s, k) => ({ name: LESSONS[k].name, ...(LESSONS[k].say ? { say: LESSONS[k].say } : {}), demo: s.demo, levels: s.levels.map(([src, par]) => ({ src, par })) }));
const twists = Object.fromEntries(Object.entries(LESSONS.TWISTS).map(([k, t]) => [k, { name: t.name, say: t.say, demo: t.demo }]));
const content = {
  colors: Object.fromEntries(Object.entries(COLORS).map(([k, [name, hex]]) => [k, { name, hex }])),
  colorOrder: Object.keys(COLORS), steps, basics: LESSONS.BASICS, twists, dailyPalettes: DAILY_PALETTES, week: WEEK, firstDay: '2026-12-01',
  days: DAYS.map(k => { const [t, p] = k.split('.'); return { tries: parseInt(t, 36), par: +p }; })
};
const dir = path.join(__dirname, '..', 'UnfoldCore', 'Sources', 'UnfoldCore', 'Resources'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'content.json'), JSON.stringify(content));
const demos = [...steps.map((s, k) => ['step-' + k, s.demo]), ...Object.entries(twists).map(([k, t]) => ['twist-' + k, t.demo])].map(([id, src]) => {
  const b = E.build(src), groups = b.link ? [...new Set([...b.link.values()].map(g => JSON.stringify([...new Set(g)].sort((x, y) => x - y))))].map(JSON.parse).sort((x, y) => x[0] - y[0]) : [];
  return { id, src, pack: E.pack(b), paints: b.paints, veil: [...b.veil].sort((x, y) => x - y), links: groups };
});
fs.writeFileSync(path.join(__dirname, 'demos.json'), JSON.stringify(demos));
console.log(steps.length, 'steps,', steps.reduce((a, s) => a + s.levels.length, 0), 'levels,', content.days.length, 'days,', demos.length, 'demos;', demos.filter(d => d.veil.length).length, 'with glow,', demos.filter(d => d.links.length).length, 'with stitches');
