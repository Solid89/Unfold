/* The rules of folding. A sheet is a stack of flat layers; a fold turns everything beyond a line over that line.
   Units are board squares from the middle of the 10 x 12 sheet. Every layer keeps the map from the flat sheet to where it is now.
   A shape is a short text of steps:  s = fold the ends in to make a square     r N,turn,d = N folds in a ring, d from the middle
   o d,twist = open the points of the ring back out     t d = tuck the ring's points in     m angle,d = a mirrored pair     f angle,d = one fold */
const Fold = (() => {
  const RAD = Math.PI / 180, dir = a => [Math.cos(a * RAD), Math.sin(a * RAD)], cache = {};
  function parse(text) {
    let ring = []; return text.split(' ').map(w => { const [a = 0, b = 0, c = 0] = w.slice(1).split(',').map(Number);
      if (w[0] === 's') return [{ n: [0, -1], d: 5, strip: 1 }, { n: [0, 1], d: 5, strip: 1 }];
      if (w[0] === 'r') { ring = Array.from({ length: a }, (_, k) => b + 360 * k / a); return ring.map((q, k) => ({ n: dir(q), d: c, tag: k })); }
      if (w[0] === 'o') return ring.map((q, k) => ({ n: dir(q + b + 180), d: -a, of: k }));
      if (w[0] === 't') return ring.map((q, k) => ({ n: dir(q), d: a, of: k }));
      if (w[0] === 'm') return [{ n: dir(a), d: b }, { n: dir(180 - a), d: b }];
      return [{ n: dir(a), d: b }]; });
  }
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const at = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  const area = p => Math.abs(p.reduce((s, a, i) => { const q = p[(i + 1) % p.length]; return s + a[0] * q[1] - q[0] * a[1]; }, 0)) / 2;
  function clip(poly, n, d) { const out = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = n[0] * p[0] + n[1] * p[1] - d, b = n[0] * q[0] + n[1] * q[1] - d; if (a >= -1e-9) out.push(p); if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return out.length > 2 && area(out) > .005 ? out : null; }
  const flip = ({ n, d }) => [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[1], 1 - 2 * n[1] * n[1], 2 * d * n[0], 2 * d * n[1]];
  const sheet = () => [{ poly: [[-5, -6], [5, -6], [5, 6], [-5, 6]], M: [1, 0, 0, 1, 0, 0], back: 0, tone: 0 }];
  // cut the moving paper away from what stays; then lay it down on the other side, upside down and in reverse order
  function lift(layers, o) {
    const keep = [], move = [], m = [-o.n[0], -o.n[1]]; for (const l of layers) { if (o.of !== undefined && l.tag !== o.of) { keep.push(l); continue; } const a = clip(l.poly, m, -o.d), b = clip(l.poly, o.n, o.d); if (a) keep.push({ ...l, poly: a }); if (b) move.push({ ...l, poly: b }); } return { keep, move };
  }
  function land(o, move) { const F = flip(o); return [...move].reverse().filter(l => !l.strip).map(l => ({ poly: l.poly.map(p => at(F, p)), M: mul(F, l.M), back: 1 - l.back, tag: o.tag ?? l.tag, strip: o.strip, by: o, tone: (o.n[0] * -.5 + o.n[1] * -.56) * (l.back ? -.05 : .05) })); }
  // fold it all at once: the finished layers, their outline box, and which folds have to wait for the one before
  function plan(text) {
    if (cache[text]) return cache[text]; const stages = parse(text); let L = sheet();
    for (const st of stages) st.forEach((o, k) => { const { keep, move } = lift(L, o); o.none = !move.length; o.wait = k > 0 && move.some(l => st.includes(l.by)); L = [...keep, ...land(o, move)]; });
    const P = L.flatMap(l => l.poly), x = P.map(p => p[0]), y = P.map(p => p[1]); return cache[text] = { stages, layers: L, box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] };
  }
  const inside = (p, q) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); if (Math.abs(c) < 1e-9) continue; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } return true; };
  const face = (L, q) => { for (let i = L.length - 1; i >= 0; i--) if (inside(L[i].poly, q)) return L[i].back ? 1 : 2; return 0; };   // 0 table, 1 back of the paper, 2 colored side
  return { plan, sheet, lift, land, clip, mul, at, area, face };
})();
if (typeof module !== 'undefined') module.exports = Fold;
