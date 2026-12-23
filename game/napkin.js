/* The finished sheet folds itself into a napkin shape. Units are board squares, measured from the middle of the sheet.
   Every layer keeps the affine map from the flat sheet to where it is now, so the paper's own print stays on it. */
const Napkin = (() => {
  const R = Math.SQRT1_2, EDGE = 5 * R, dirs = [[R, -R], [R, R], [-R, R], [-R, -R]], turn = (n, a) => [n[0] * Math.cos(a) - n[1] * Math.sin(a), n[0] * Math.sin(a) + n[1] * Math.cos(a)];
  // a fold: everything beyond the line n.p = d turns over it. of: which flap (undefined = the whole sheet)
  const open = (d, a = 0) => dirs.map((n, k) => { const [x, y] = turn(n, a); return { n: [-x, -y], d: -d, of: k }; }), tuck = d => dirs.map((n, k) => ({ n, d, of: k }));
  const DESIGNS = [
    [open(2.35)],                             // star
    [open(2.5), tuck(EDGE)],                  // flower: the points tuck back in
    [open(1.85, .42)],                        // pinwheel
    [open(EDGE / 2)],                         // window: the points meet the edge
    [open(2.75), tuck(4.35)]                  // crown: blunt points
  ];
  const START = [[{ n: [0, -1], d: 5, strip: 1 }, { n: [0, 1], d: 5, strip: 1 }], dirs.map((n, k) => ({ n, d: EDGE, tag: k }))];
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const at = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  function clip(poly, n, d) { const out = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = n[0] * p[0] + n[1] * p[1] - d, b = n[0] * q[0] + n[1] * q[1] - d; if (a >= -1e-9) out.push(p); if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return out.length > 2 && Math.abs(out.reduce((s, p, i) => { const q = out[(i + 1) % out.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) > .01 ? out : null; }
  const flip = ({ n, d }) => [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[1], 1 - 2 * n[1] * n[1], 2 * d * n[0], 2 * d * n[1]];
  return class {
    constructor(bd, design, after) {
      this.bd = bd; this.after = after; const c = this.src = document.createElement('canvas'); c.width = bd.base.width; c.height = bd.base.height; c.getContext('2d').drawImage(bd.base, 0, 0);
      this.still = document.createElement('canvas'); this.still.width = c.width; this.still.height = c.height;
      this.dark = document.createElement('canvas'); this.dark.width = Math.ceil(c.width / 5); this.dark.height = Math.ceil(c.height / 5);   // shadows, kept small so they come out soft
      this.layers = [{ poly: [[-5, -6], [5, -6], [5, 6], [-5, 6]], M: [1, 0, 0, 1, 0, 0], back: 0, tone: 0 }];
      const T = 1 / bd.pace; let t = performance.now() + 260 * T; this.ops = [];
      [...START, ...DESIGNS[design % DESIGNS.length]].forEach((stage, i) => { const dur = [520, 780, 620, 520][i] * T, gap = [60, 210, 150, 110][i] * T; stage.forEach((o, k) => { this.ops.push({ ...o, t0: t + k * gap, dur }); Sound.play('flap', (t + k * gap + dur * .7 - performance.now()) / 1000); }); t += gap * (stage.length - 1) + dur + 90 * T; });
      this.end = t + 700 * T; Sound.play('win', (t - performance.now() - 200 * T) / 1000); this.bake(); this.step = this.step.bind(this); this.raf = requestAnimationFrame(this.step);
    }
    lift(o) {                                                  // cut the moving paper away from what stays
      o.on = 1; o.move = []; const keep = [], m = [-o.n[0], -o.n[1]];
      for (const l of this.layers) { if (o.of !== undefined && l.tag !== o.of) { keep.push(l); continue; } const a = clip(l.poly, m, -o.d), b = clip(l.poly, o.n, o.d); if (a) keep.push({ ...l, poly: a }); if (b) o.move.push({ ...l, poly: b }); }
      this.layers = keep; o.h = Math.max(.01, ...o.move.flatMap(l => l.poly.map(p => p[0] * o.n[0] + p[1] * o.n[1] - o.d)));
    }
    land(o) { o.done = 1; const F = flip(o); for (const l of [...o.move].reverse()) { if (l.strip) continue; this.layers.push({ poly: l.poly.map(p => at(F, p)), M: mul(F, l.M), back: 1 - l.back, tag: o.tag ?? l.tag, strip: o.strip, tone: (o.n[0] * -.5 + o.n[1] * -.56) * (l.back ? -.05 : .05) }); } }
    path(g, poly, A) { const { u, m } = this.bd; g.beginPath(); poly.forEach(p => { const q = A ? at(A, p) : p; g.lineTo(m + (q[0] + 5) * u, m + (q[1] + 6) * u); }); g.closePath(); }
    paper(g, l, back, A, light) {
      const { u, m, dpr } = this.bd, cx = m + 5 * u, cy = m + 6 * u, T = A ? mul(A, l.M) : l.M; g.save(); this.path(g, l.poly, A); g.clip();
      g.transform(T[0], T[1], T[2], T[3], cx + T[4] * u - T[0] * cx - T[2] * cy, cy + T[5] * u - T[1] * cx - T[3] * cy); if (back) { g.fillStyle = this.bd.pat('back'); g.fillRect(0, 0, this.src.width, this.src.height); } else g.drawImage(this.src, 0, 0); g.restore();
      if (light) { this.path(g, l.poly, A); g.fillStyle = light < 0 ? `rgba(35,18,20,${Math.min(.55, -light)})` : `rgba(255,252,240,${Math.min(.4, light)})`; g.fill(); }
    }
    bake() { const g = this.still.getContext('2d'), k = this.bd.dpr; g.clearRect(0, 0, this.still.width, this.still.height); this.layers.forEach((l, i) => { this.path(g, l.poly); g.save(); g.shadowColor = 'rgba(40,20,14,.5)'; g.shadowBlur = (i ? 6 : 9) * k; g.shadowOffsetX = (i ? 1.5 : 3) * k; g.shadowOffsetY = (i ? 2.5 : 5) * k; g.fillStyle = '#cbb79a'; g.fill(); g.restore(); this.paper(g, l, l.back, null, l.tone); this.path(g, l.poly); g.lineJoin = 'round'; g.strokeStyle = 'rgba(40,20,14,.28)'; g.lineWidth = k; g.stroke(); }); }
    flap(g, o, u) {
      const e = u * u * (3 - 2 * u), th = Math.PI * e, curl = -1.15 * Math.sin(Math.PI * u), K = 8, { n, d, h } = o, L = [0, -.17], bands = []; let X = 0, Z = 0;
      for (let i = 0; i < K; i++) {
        const ph = th + curl * (i + .5) / K, c = Math.cos(ph), s = Math.sin(ph), s0 = h * i / K, a = X - c * s0, b = c - 1, r = Z - s * s0;
        const map = L => [1 + b * n[0] * n[0] + s * L[0] * n[0], b * n[0] * n[1] + s * L[1] * n[0], b * n[0] * n[1] + s * L[0] * n[1], 1 + b * n[1] * n[1] + s * L[1] * n[1], n[0] * (a - b * d) + L[0] * (r - s * d), n[1] * (a - b * d) + L[1] * (r - s * d)], A = map(L), D = map([.42, .67]);
        const front = c > 0, sg = front ? 1 : -1, li = (-(-.5 * n[0] - .56 * n[1]) * s + .66 * c) * sg / .66; X += c * h / K; Z += s * h / K; bands.push({ A, D, front, li, s0, s1: h * (i + 1) / K });
      }
      for (const b of bands) b.bits = (b.front ? o.move : [...o.move].reverse()).map(l => { const p = clip(l.poly, n, d + b.s0 - .015), q = p && clip(p, [-n[0], -n[1]], -(d + b.s1 + .015)); return q && { ...l, poly: q }; }).filter(Boolean);
      const q = this.dark.getContext('2d'); q.setTransform(.2, 0, 0, .2, 0, 0); q.fillStyle = '#26120c'; for (const b of bands) for (const l of b.bits) { this.path(q, l.poly, b.D); q.fill(); }
      return () => { for (const b of bands) for (const l of b.bits) this.paper(g, l, b.front ? l.back : 1 - l.back, b.A, b.li < 1 ? (b.li - 1) * .42 : (b.li - 1) * .4); };
    }
    step(now) {
      if (this.dead) return; let fresh = 0; for (const o of this.ops) { if (!o.on && now >= o.t0) { this.lift(o); fresh = 1; } if (o.on && !o.done && now >= o.t0 + o.dur) { this.land(o); fresh = 1; } } if (fresh) this.bake();
      this.draw(now); if (now >= this.end) return this.finish(); this.raf = requestAnimationFrame(this.step);
    }
    draw(now) { const g = this.bd.x; g.clearRect(0, 0, this.bd.cv.width, this.bd.cv.height); g.drawImage(this.still, 0, 0); const q = this.dark.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, this.dark.width, this.dark.height); const top = this.ops.filter(o => o.on && !o.done).map(o => this.flap(g, o, Math.max(0, Math.min(1, (now - o.t0) / o.dur)))); if (top.length) { g.globalAlpha = .34; g.imageSmoothingQuality = 'high'; g.drawImage(this.dark, 0, 0, this.dark.width * 5, this.dark.height * 5); g.globalAlpha = 1; } top.forEach(f => f()); }
    skip() { if (this.dead) return; for (const o of this.ops) { if (!o.on) this.lift(o); if (!o.done) this.land(o); } this.bake(); this.draw(Infinity); this.finish(); }
    finish() { this.stop(); const a = this.after; this.after = null; a && a(); }
    stop() { this.dead = 1; cancelAnimationFrame(this.raf); }
  };
})();
