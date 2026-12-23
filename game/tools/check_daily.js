// Solves every daily puzzle for the next year. node check_daily.js
const E = require('../engine'), { DAILY_PALETTES } = require('../levels'), t0 = Date.UTC(2026, 11, 23) / 864e5, par = {}; let slow = 0, seen = new Set();
for (let i = 0; i < 366; i++) { const t = Date.now(), d = E.daily(t0 + i, DAILY_PALETTES); slow = Math.max(slow, Date.now() - t); par[d.par] = (par[d.par] || 0) + 1; seen.add(d.src); const s = E.solve(d.board, d.board.col); let c = d.board.col; s.moves.forEach(m => c = E.play(d.board, c, m.t, m.c)); if (!E.done(c) || s.moves.length !== d.par) throw 'bad day ' + i; }
console.log('366 days solved, fewest moves:', JSON.stringify(par), 'different boards:', seen.size, 'slowest to make:', slow + 'ms');
