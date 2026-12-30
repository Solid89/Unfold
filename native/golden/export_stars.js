// Writes stars.json: what the web game's star rule (`worth` in game/app.js) gives for a grid of moves, pars, paint counts and hint use.
//   node native/golden/export_stars.js [outdir]
// The rule is read out of game/app.js itself, so a change there shows up as a changed golden file.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'game', 'app.js'), 'utf8');
const line = src.split('\n').find(l => l.startsWith('const worth = () =>'));
if (!line) throw Error('worth() not found in game/app.js');
const worth = new Function('P', 'return (' + line.replace(/^const worth = /, '').replace(/;\s*$/, '') + ')()');
const rows = [];
for (const par of [1, 2, 3, 4, 6, 9, 12]) for (const extra of [-1, 0, 1, 2, 3, 4, 6]) for (const paints of [2, 3, 4, 5, 6, 8]) for (const hinted of [false, true]) {
  const moves = par + extra; if (moves < 1) continue;
  rows.push({ moves, par, paints, hinted, stars: worth({ past: { length: moves }, L: { par }, b: { paints: { length: paints } }, hinted }) });
}
fs.writeFileSync(path.join(process.argv[2] || __dirname, 'stars.json'), JSON.stringify(rows));
console.log(rows.length, 'star cases written');
