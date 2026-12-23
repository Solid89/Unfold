// Works out every puzzle's fewest moves and proves it. Writes ../pars.js.  node check.js [--write] [part/parts]
const E = require('../engine'), { WORLDS, EVENTS, FESTS } = require('../levels'), fs = require('fs');
const all = [...WORLDS, ...EVENTS, ...FESTS].flatMap(w => w.puzzles.map((p, i) => [`${w.id}-${i}`, ...p])), pars = {}; let bad = 0;
for (const [id, name, src] of all) {
  const b = E.build(src), t = Date.now(), s = E.solve(b, b.col, { budget: 3e6 }), p = s.moves && s.moves.length;
  let how = '-'; if (p) { let c = b.col; s.moves.forEach(m => c = E.play(b, c, m.t, m.c)); if (!E.done(c)) how = 'BROKEN';
    else if (p === s.lb) how = 'by bound'; else { const a = E.solve(b, b.col, { budget: 3e6, max: p - 1, anyColour: true }); how = a.moves ? 'BEATEN' : a.count > 3e6 ? 'UNPROVEN' : 'searched'; } }
  if (!p || /[A-Z]/.test(how)) bad++; pars[id] = p; console.log(id.padEnd(12), name.padEnd(14), 'regions', String(s.n).padStart(2), 'colours', b.paints.length, 'best', p, how, Date.now() - t + 'ms');
}
console.log(all.length, 'puzzles,', bad, 'problems'); if (process.argv.includes('--write') && !bad) fs.writeFileSync(__dirname + '/../pars.js', '/* made by tools/check.js: fewest moves for every puzzle */\nconst PARS = ' + JSON.stringify(pars) + ';\nif (typeof module !== "undefined") module.exports = PARS;\n');
