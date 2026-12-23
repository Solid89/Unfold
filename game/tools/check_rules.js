// Checks the fast solver against a plain breadth-first search on small random boards with gold and tracing paper.
const E = require('../engine'); let r = 5, bad = 0, tot = 0; const ri = n => (r = Math.imul(r ^ r >>> 15, 1 | r) + 0x6d2b79f5 | 0, ((r ^ r >>> 14) >>> 0) % n);
for (let k = 0; k < 150; k++) {
  const L = 'TCY$~', bits = []; for (let i = 0; i < 7; i++) bits.push(`${L[ri(k % 3 ? 5 : 3)]} r ${ri(8)},${ri(10)} ${2 + ri(5)},${2 + ri(5)}`); const b = E.build('TC:v;' + bits.join(';')); if (E.graph(b, b.col).nodes.length > 13 || b.paints.length < 2) continue;
  let fr = [b.col], seen = new Set([b.col.join('')]), d = 0, ans = -1; while (fr.length && d <= 5) { if (fr.some(E.done)) { ans = d; break; } const nx = []; for (const c of fr) for (const v of E.graph(b, c).nodes) if (v.c < 30) for (const p of b.paints) if (p !== c[v.t]) { const o = E.play(b, c, v.t, p), s = o.join(''); if (!seen.has(s)) { seen.add(s); nx.push(o); } } fr = nx; d++; if (seen.size > 2500) break; }
  if (ans < 0) continue; tot++; const s = E.solve(b, b.col); if (!s.moves || s.moves.length !== ans) { bad++; console.log('mismatch', ans, s.moves && s.moves.length); }
}
console.log(tot, 'random boards compared,', bad, 'mismatches'); process.exit(bad ? 1 : 0);
