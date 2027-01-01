/* Plays a fold on the board: each step of a shape (see fold.js) lifts, bends and lands with its own light and shadow. */
class Napkin {
    constructor(bd, shape, after, quiet) {
      this.bd = bd; this.after = after; const c = this.src = document.createElement('canvas'); c.width = bd.base.width; c.height = bd.base.height; c.getContext('2d').drawImage(bd.base, 0, 0);
      this.still = document.createElement('canvas'); this.still.width = c.width; this.still.height = c.height; this.dark = document.createElement('canvas'); this.dark.width = Math.ceil(c.width / 5); this.dark.height = Math.ceil(c.height / 5);   // shadows, kept small so they come out soft
      const p = this.plan = Fold.plan(shape), [x0, y0, x1, y1] = p.box; this.layers = Fold.sheet(); this.ops = []; this.look(0);
      let t = 260; const n = p.stages.length; p.stages.forEach((st, i) => { let at = t; const wait = st.some(o => o.wait), dur = wait ? 430 : i ? 640 : 560; st.forEach((o, k) => { if (k) at += o.wait ? dur : 170; this.ops.push({ ...o, t0: at, dur }); }); t = at + dur + 80; });
      const T = Math.min(1, 4300 / t) / bd.pace; this.t1 = t * T; const now = performance.now(); for (const o of this.ops) { o.t0 = now + o.t0 * T; o.dur *= T; } this.t0 = now; this.end = now + t * T + 750 / bd.pace;
      this.size = Math.max(x1 - x0, y1 - y0); this.mid = [(x0 + x1) / 2, (y0 + y1) / 2]; this.fit = Math.min(1.25, 9.7 / (x1 - x0), 11.2 / (y1 - y0));
      if (quiet) return this.all(); this.heard = 1; this.bake(); this.step = this.step.bind(this); this.raf = requestAnimationFrame(this.step);
    }
    // ease over to the middle of the finished shape while it folds
    look(q) { const { u, m } = this.bd, e = q * q * (3 - 2 * q), k = this.k = 1 + ((this.fit || 1) - 1) * e, [a, b] = this.mid || [0, 0], cx = m + 5 * u, cy = m + 6 * u; this.tx = cx - k * (cx + a * u * e); this.ty = cy - k * (cy + b * u * e); }
    lift(o) { o.on = 1; const { keep, move } = Fold.lift(this.layers, o); this.layers = keep; o.move = move; o.h = Math.max(.01, ...move.flatMap(l => l.poly.map(p => p[0] * o.n[0] + p[1] * o.n[1] - o.d))); if (this.heard) Sound.play('fold', o.dur / 1000, o.big = Math.min(1, o.h / 5)); }   // every fold is heard when it is seen
    land(o) { o.done = 1; if (this.heard) Sound.play('crease', o.big); this.layers.push(...Fold.land(o, o.move)); }
    all() { for (const o of this.ops) { if (!o.on) this.lift(o); if (!o.done) this.land(o); } this.bake(); }
    path(g, poly, A) { const { u, m } = this.bd; g.beginPath(); poly.forEach(p => { const q = A ? Fold.at(A, p) : p; g.lineTo(m + (q[0] + 5) * u, m + (q[1] + 6) * u); }); g.closePath(); }
    paper(g, l, back, A, light) {
      const { u, m, dpr } = this.bd, cx = m + 5 * u, cy = m + 6 * u, T = A ? Fold.mul(A, l.M) : l.M; g.save(); this.path(g, l.poly, A); g.clip();
      g.transform(T[0], T[1], T[2], T[3], cx + T[4] * u - T[0] * cx - T[2] * cy, cy + T[5] * u - T[1] * cx - T[3] * cy); if (back && this.bd.back >= 0) { g.fillStyle = this.bd.pat('back'); g.fillRect(0, 0, this.src.width, this.src.height); } else g.drawImage(this.src, 0, 0); g.restore();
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
      for (const b of bands) b.bits = (b.front ? o.move : [...o.move].reverse()).map(l => { const p = Fold.clip(l.poly, n, d + b.s0 - .015), q = p && Fold.clip(p, [-n[0], -n[1]], -(d + b.s1 + .015)); return q && { ...l, poly: q }; }).filter(Boolean);
      const q = this.dark.getContext('2d'); q.setTransform(.2 * this.k, 0, 0, .2 * this.k, .2 * this.tx, .2 * this.ty); q.fillStyle = '#26120c'; for (const b of bands) for (const l of b.bits) { this.path(q, l.poly, b.D); q.fill(); }
      return () => { for (const b of bands) for (const l of b.bits) this.paper(g, l, b.front ? l.back : 1 - l.back, b.A, b.li < 1 ? (b.li - 1) * .42 : (b.li - 1) * .4); };
    }
    step(now) {
      if (this.dead) return; if (!this.bd.cv.isConnected) return this.stop(); let fresh = 0; for (const o of this.ops) { if (!o.on && now >= o.t0) { this.lift(o); fresh = 1; } if (o.on && !o.done && now >= o.t0 + o.dur) { this.land(o); fresh = 1; } } if (fresh) this.bake();
      this.draw(now); if (now >= this.end) return this.finish(); this.raf = requestAnimationFrame(this.step);
    }
    draw(now) {
      this.look(Math.max(0, Math.min(1, (now - this.t0) / this.t1))); const g = this.bd.x, q = this.dark.getContext('2d'); g.clearRect(0, 0, this.bd.cv.width, this.bd.cv.height); g.save(); g.translate(this.tx, this.ty); g.scale(this.k, this.k); g.imageSmoothingQuality = 'high'; g.drawImage(this.still, 0, 0);
      q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, this.dark.width, this.dark.height); const top = this.ops.filter(o => o.on && !o.done).map(o => this.flap(g, o, Math.max(0, Math.min(1, (now - o.t0) / o.dur)))); if (top.length) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .34; g.drawImage(this.dark, 0, 0, this.dark.width * 5, this.dark.height * 5); g.restore(); } top.forEach(f => f()); g.restore();
    }
    // the finished shape alone, centered in a square
    crop(px) { const { u, m } = this.bd, s = (this.size + 1.1) * u, c = document.createElement('canvas'); c.width = c.height = px || Math.round(s); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(c.width / s, c.width / s); g.drawImage(this.still, -(m + (this.mid[0] + 5) * u - s / 2), -(m + (this.mid[1] + 6) * u - s / 2)); return c; }
    skip() { if (this.dead) return; this.heard = 0; this.all(); Sound.play('crease', 1); this.draw(1e15); this.finish(); }
    finish() { this.stop(); const a = this.after; this.after = null; a && a(); }
    stop() { this.dead = 1; cancelAnimationFrame(this.raf); }
}
