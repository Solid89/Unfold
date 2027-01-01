/* Draws the paper board and every fold. Flaps are cut into strips so the sheet bends as it turns. */
const stockOf = c => c === '$' ? 'washi' : c === '~' ? 'back' : ['laid', 'linen', 'washi', 'cotton'][Object.keys(COLORS).indexOf(c) % 4];
class Board {
  constructor(canvas, tex) {
    this.cv = canvas; this.x = canvas.getContext('2d'); this.base = document.createElement('canvas'); this.bx = this.base.getContext('2d');
    this.pace = 1; this.back = -1; this.tex = tex; this.flaps = []; this.air = new Set(); this.pats = {}; this.raf = 0; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  size(cell) { this.dpr = Math.min(2, devicePixelRatio || 1); this.u = Math.round(cell * this.dpr); this.m = Math.round(this.u * .55); const w = Engine.W * this.u + 2 * this.m, h = Engine.H * this.u + 2 * this.m; for (const c of [this.cv, this.base]) { c.width = w; c.height = h; } this.cv.style.width = w / this.dpr + 'px'; this.cv.style.height = h / this.dpr + 'px'; this.cv.style.margin = -this.m / this.dpr + 'px'; this.pats = {}; if (this.b) this.repaint(); }
  set(b, col, veil = []) { this.finish(); if (this.nap) { this.nap.stop(); this.nap = null; } this.b = b; this.col = col.slice(); this.gone = new Set(); this.veil = new Set(veil); this.hintSet = null; this.repaint(); }
  // what is drawn on a triangle: its colour letter, * ice, ! ember, & stitched to a partner, or ? while its colour is hidden
  face(i, col = this.col) { return col[i] + (this.b.link && this.b.link.has(i) && col[i] !== '$' ? '&' : ''); }
  pat(k) {
    if (this.pats[k]) return this.pats[k];
    const s = Math.max(64, Math.round(this.u * 4.6)), c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
    g.fillStyle = k === 'back' ? '#fdf8ee' : k === '?' ? '#1f2654' : COLORS[k[0]][1]; g.fillRect(0, 0, s, s);
    if (k === 'back' && this.back >= 0) drawPaper(g, s, this.back);
    if (k === '$') for (let i = 0; i < 26; i++) { const a = i * 2.4, x = (Math.sin(a * 3.1) * .5 + .5) * s, y = (Math.cos(a * 1.7) * .5 + .5) * s, r = s * (.12 + .1 * Math.sin(a) ** 2); for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { const h = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r), c = i % 3 ? '255,240,170' : '140,84,10'; h.addColorStop(0, `rgba(${c},.42)`); h.addColorStop(1, `rgba(${c},0)`); g.fillStyle = h; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); } }
    if (k === '~') { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = s / 70; for (let i = -12; i < 12; i++) { g.beginPath(); g.moveTo(i * s / 12, 0); g.lineTo(i * s / 12 + s, s); g.stroke(); } }
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = k === 'back' ? .8 : k === '~' ? .55 : 1;
    const t = this.tex[k === 'back' ? 'back' : k === '?' ? 'washi' : stockOf(k[0])]; if (t) g.drawImage(t, 0, 0, s, s);
    if (k !== 'back' && k.length + (k === '?') > 1) this.mark(g, s, k);
    return this.pats[k] = this.x.createPattern(c, 'repeat');
  }
  mark(g, s, k) {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineCap = 'round'; const px = i => (.31 + i * .7548777) % 1 * s, py = i => (.17 + i * .5698403) % 1 * s, rnd = i => { const v = Math.sin(i * 91.7) * 4375.5; return v - Math.floor(v); }, wrap = f => { for (const x of [-s, 0, s]) for (const y of [-s, 0, s]) { g.save(); g.translate(x, y); f(); g.restore(); } };
    if (k === '?') wrap(() => { for (let i = 0; i < 26; i++) { const x = px(i), y = py(i), r = s * (.012 + .02 * rnd(i + 99)); const h = g.createRadialGradient(x, y, 0, x, y, r * 3.2); h.addColorStop(0, 'rgba(190,255,214,.95)'); h.addColorStop(.3, 'rgba(120,240,190,.45)'); h.addColorStop(1, 'rgba(90,220,180,0)'); g.fillStyle = h; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); } });
    if (k[1] === '*') { g.fillStyle = 'rgba(196,230,252,.42)'; g.fillRect(0, 0, s, s); for (const [w, o, c] of [[s / 16, 0, .6], [s / 50, s / 13, .8], [s / 26, s / 2, .5]]) { g.strokeStyle = `rgba(255,255,255,${c})`; g.lineWidth = w; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(i * s + o, s); g.lineTo(i * s + o + s, 0); g.stroke(); } } wrap(() => { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = s / 110; for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3, r = s / 34; g.beginPath(); g.moveTo(px(i) - Math.cos(a) * r, py(i) - Math.sin(a) * r); g.lineTo(px(i) + Math.cos(a) * r, py(i) + Math.sin(a) * r); g.stroke(); } }); }
    if (k[1] === '!') wrap(() => { for (let i = 0; i < 46; i++) { const x = px(i), y = py(i), r = s * (.036 + .03 * rnd(i + 11)); const h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, 'rgba(255,250,190,1)'); h.addColorStop(.25, 'rgba(255,190,60,.9)'); h.addColorStop(.55, 'rgba(120,30,10,.5)'); h.addColorStop(1, 'rgba(60,10,5,0)'); g.fillStyle = h; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
    if (k.endsWith('&')) { g.setLineDash([s / 17, s / 26]); const pale = '$WYSPL~'.includes(k[0]); for (const [o, c] of [[s / 80, pale ? 'rgba(255,255,255,.7)' : 'rgba(30,14,6,.6)'], [0, pale ? '#7a3512' : '#ffe3a1']]) { g.strokeStyle = c; g.lineWidth = s / 46; for (let i = -7; i < 7; i++) { g.beginPath(); g.moveTo(i * s / 7 + o, o); g.lineTo(i * s / 7 + s + o, s + o); g.stroke(); } } g.setLineDash([]); }
  }
  lift(g) { g.shadowColor = 'rgba(40,22,14,.42)'; g.shadowBlur = 9 * this.dpr; g.shadowOffsetX = 0; g.shadowOffsetY = 5 * this.dpr; }
  sheet() { if (this.sh && this.sh.width === this.cv.width) return this.sh; const c = this.sh = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height; const g = c.getContext('2d'); this.lift(g); g.fillStyle = '#e9ddc8'; g.fillRect(this.m, this.m, Engine.W * this.u, Engine.H * this.u); return c; }
  P(p) { return [this.m + p[0] * this.u, this.m + p[1] * this.u]; }
  path(g, pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }
  tile(i) {
    const g = this.bx, pts = this.b.tri[i].map(p => this.P(p)); this.path(g, pts);
    if (this.gone.has(i)) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; g.lineWidth = 2.6; g.fill(); g.stroke(); g.restore(); return; }
    const p = this.pat(this.veil.has(i) ? '?' : this.face(i)); g.fillStyle = g.strokeStyle = p; g.lineWidth = 1; g.fill(); g.stroke();
    g.fillStyle = `rgba(30,15,10,${this.rise(i) * (this.col[i] === '$' ? 1.2 : 1)})`; g.fill();
  }
  // The sheet is not flat: every square rises a little and settles back, and no two do it by the same amount.
  // The light comes from the north (top of the screen), so the half of a square that faces north is lit and the half that faces
  // south is in shade. Only ever darkens (never a pale overlay): a lit slope is just left a little less dark.
  rise(i) {
    const t = this.b.tri[i], x = (t[0][0] + t[1][0] + t[2][0]) / 3, y = (t[0][1] + t[1][1] + t[2][1]) / 3, cx = Math.floor(x), cy = Math.floor(y), fx = x - cx, fy = y - cy;
    const v = Math.abs(Math.sin(cx * 12.9898 + cy * 78.233) * 43758.5453) % 1, amp = .35 + .65 * v;  // each square its own height, never the same
    const slope = amp * Math.sin(Math.PI * fx) ** 2 * Math.sin(2 * Math.PI * fy);  // + faces north (lit), - faces south (shade)
    return Math.min(.06, Math.max(0, .024 - .04 * slope));
  }
  edges(only) {
    const g = this.bx, k = this.dpr, seen = only && new Set(only); g.lineCap = 'round';
    for (let i = 0; i < Engine.N; i++) for (const [j, a, b] of this.b.adj[i]) if (i < j && (!seen || seen.has(i) || seen.has(j)) && !this.gone.has(i) && !this.gone.has(j)) {
      const [p, q] = [this.P(a), this.P(b)], cut = this.veil.has(i) || this.veil.has(j) ? this.veil.has(i) !== this.veil.has(j) : this.col[i] !== this.col[j];
      const ln = (o, c, w) => { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(p[0] + o * k, p[1] + o * k); g.lineTo(q[0] + o * k, q[1] + o * k); g.stroke(); };
      if (cut) { ln(.9, 'rgba(25,12,8,.26)', 1.6); ln(-.5, 'rgba(255,250,240,.30)', .7); } else { ln(.4, 'rgba(25,12,8,.085)', .8); ln(-.4, 'rgba(255,250,240,.13)', .7); }
    }
  }
  repaint() { this.bx.clearRect(0, 0, this.base.width, this.base.height); for (let i = 0; i < Engine.N; i++) if (!this.gone.has(i)) this.tile(i); this.edges(); this.draw(performance.now()); }
  hit(ev) { const r = this.cv.getBoundingClientRect(), x = ((ev.clientX - r.left) * this.dpr - this.m) / this.u, y = ((ev.clientY - r.top) * this.dpr - this.m) / this.u; if (x < 0 || y < 0 || x >= Engine.W || y >= Engine.H) return -1; const i = (y | 0) * Engine.W + (x | 0), fx = x % 1, fy = y % 1; return 2 * i + (this.b.diag[i] ? (fy > fx ? 1 : 0) : (fx + fy > 1 ? 1 : 0)); }

  // ---- one turning flap. hinge A-B, tip C; th: 0 flat out, PI folded back over the hinge
  flapShape(f, th, curl) {
    const [A, B, C] = f.pts, dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ex = dx / L, ey = dy / L; let nx = -ey, ny = ex, h = (C[0] - A[0]) * nx + (C[1] - A[1]) * ny; if (h < 0) { nx = -nx; ny = -ny; h = -h; }
    const K = 6, cx = this.cv.width / 2, cy = this.cv.height / 2, D = this.u * 13, out = []; let X = 0, Z = 0, ph = th, prev;
    const at = s => { const k = s / h, r = [[A[0] + (C[0] - A[0]) * k, A[1] + (C[1] - A[1]) * k], [B[0] + (C[0] - B[0]) * k, B[1] + (C[1] - B[1]) * k]].map(p => { const al = (p[0] - A[0]) * ex + (p[1] - A[1]) * ey, px = A[0] + ex * al + nx * X, py = A[1] + ey * al + ny * X, m = D / (D - Math.max(0, Z)); return [cx + (px - cx) * m, cy + (py - cy) * m, px + Z * .5, py + Z * .62]; }); return r; };
    prev = at(0);
    for (let i = 1; i <= K; i++) { ph = th + curl * (i - .5) / K; X += Math.cos(ph) * h / K; Z += Math.sin(ph) * h / K; const c = at(h * i / K), front = Math.cos(ph) > 0, sg = front ? 1 : -1, li = (-.75 * -ny * Math.sin(ph) + .66 * Math.cos(ph)) * sg / .66; out.push({ q: [prev[0], prev[1], c[1], c[0]], front, li }); prev = c; }
    return out;
  }
  draw(now) {
    if (this.nap) return;
    const g = this.x, live = []; g.clearRect(0, 0, this.cv.width, this.cv.height);
    let landed = [];
    for (const f of this.flaps) { if (now >= f.t0 && !f.on) { f.on = 1; if (f.start) f.start(); } if (now >= f.t0 + f.dur) { landed.push(f); } }
    if (landed.length) { landed.forEach(f => f.end()); const ids = landed.flatMap(f => f.tiles); this.edges(ids); this.flaps = this.flaps.filter(f => !landed.includes(f)); }
    if (!this.gone.size) g.drawImage(this.sheet(), 0, 0); g.save(); if (this.gone.size) this.lift(g); g.drawImage(this.base, 0, 0); g.restore();
    for (const f of this.flaps) if (f.on) { const u = Math.max(0, (now - f.t0) / f.dur), e = f.fold ? u * u * (3 - 2 * u) : 1 - (.3 * u + .7 * u * u * (1.7 - .7 * u)); f.s = this.flapShape(f, Math.PI * (f.fold ? .985 : .9) * e, (f.fold ? -.9 : .95) * Math.sin(Math.PI * u)); live.push(f); }
    g.fillStyle = 'rgba(38,18,12,.13)'; for (const f of live) for (const s of f.s) for (const k of [.8, 1.15]) { this.path(g, s.q.map(p => [p[0] + (p[2] - p[0]) * k, p[1] + (p[3] - p[1]) * k])); g.fill(); }
    for (const f of live) for (const s of f.s) { this.path(g, s.q); const p = this.pat(s.front || this.back < 0 ? f.front : 'back'); g.fillStyle = g.strokeStyle = p; g.lineWidth = 1; g.lineJoin = 'round'; g.fill(); g.stroke(); }
    for (const f of live) for (const s of f.s) { this.path(g, s.q); const l = s.li; g.fillStyle = `rgba(35,18,20,${Math.min(.55, Math.max(0, (1.12 - l) * .42))})`; g.fill(); }
    if (this.hintSet) { const a = .5 + .5 * Math.sin(now / 260), g2 = this.hintSet; g.strokeStyle = `rgba(255,255,255,${.55 + .45 * a})`; g.lineWidth = (3 + 2 * a) * this.dpr; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 5 * this.dpr; g.beginPath(); for (const [a1, b1] of g2) { g.moveTo(...this.P(a1)); g.lineTo(...this.P(b1)); } g.stroke(); g.shadowBlur = 0; g.shadowColor = 'transparent'; }
    if (this.cursor != null) { g.strokeStyle = '#fff'; g.lineWidth = 3 * this.dpr; this.path(g, this.b.tri[this.cursor].map(p => this.P(p))); g.stroke(); g.strokeStyle = '#000'; g.lineWidth = this.dpr; g.stroke(); }
    if (this.flaps.length || this.hintSet) this.tick(); else if (this.after) { const a = this.after; this.after = null; a(); }
  }
  tick() { if (!this.raf) this.raf = requestAnimationFrame(t => { this.raf = 0; this.draw(t); }); }
  finish() { this.after = null; this.air.forEach(e => e.remove()); this.air.clear(); if (!this.flaps.length) return; const f = this.flaps; this.flaps = []; f.forEach(x => { if (!x.on && x.start) x.start(); x.end(); }); this.repaint(); }
  outline(region) { const s = new Set(region), e = []; if (region) for (const i of region) { const t = this.b.tri[i], inn = this.b.adj[i].filter(a => s.has(a[0])).map(a => a[1] + '|' + a[2]); for (let k = 0; k < 3; k++) { const p = t[k], q = t[(k + 1) % 3]; if (!inn.includes(p + '|' + q) && !inn.includes(q + '|' + p)) e.push([p, q]); } } this.hintSet = e.length ? e : null; this.draw(performance.now()); }
  walk(start, inside) { const out = [{ i: start, d: 0, par: -1 }], seen = new Set([start]); for (const n of out) for (const [j, a, b] of this.b.adj[n.i]) if (inside.has(j) && !seen.has(j)) { seen.add(j); out.push({ i: j, d: n.d + 1, par: n.i, a, b }); }
    // pieces that change without touching: a stitched partner, or ember turning by itself
    for (const s of inside) if (!seen.has(s)) { const k = out.length; seen.add(s); out.push({ i: s, d: 2, par: -1 }); for (let q = k; q < out.length; q++) for (const [j, a, b] of this.b.adj[out[q].i]) if (inside.has(j) && !seen.has(j)) { seen.add(j); out.push({ i: j, d: out[q].d + 1, par: out[q].i, a, b }); } }
    return out; }
  hinge(n) { const t = this.b.tri[n.i]; let a = n.a, b = n.b; if (!a) { let best = 0; for (let k = 0; k < 3; k++) { const p = t[k], q = t[(k + 1) % 3], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (l > best) { best = l; a = p; b = q; } } } const c = t.find(p => !(p[0] === a[0] && p[1] === a[1]) && !(p[0] === b[0] && p[1] === b[1])); return [a, b, c].map(p => this.P(p)); }
  // unfold a new colour over a region, starting where it was tapped. Earlier colours keep going: where one has already
  // set off across a triangle the new one follows once it lands, and a triangle it has not reached yet goes straight to the new one
  // colour is one letter, or a whole new sheet when different parts end up different
  spread(start, region, colour, after, wait = 0) {
    const to = i => typeof colour === 'string' ? colour : colour[i];
    if (!wait) this.finish(); this.hintSet = null; const w = this.walk(start, new Set(region)), far = Math.max(...w.map(n => n.d)), now = performance.now(), gap = Math.min(230, 2700 / (far + 1)) / this.pace, dur = Math.max(300 / this.pace, gap * 1.9), last = [];
    if (this.calm) { region.forEach(i => { this.col[i] = to(i); this.veil.delete(i); }); this.repaint(); after && after(); return 0; }
    const due = new Map(), at = new Map(), off = new Set(); for (const f of this.flaps) for (const i of f.tiles) due.has(i) ? due.get(i).push(f) : due.set(i, [f]);
    for (const n of w) {
      const first = wait && !n.d, crack = to(n.i) === this.col[n.i][0] && this.col[n.i][1] === '*'; let base = n.par < 0 && n.d ? wait + n.d * gap : n.d ? at.get(n.par) + gap * (wait && n.d === 1 ? .4 : 1) : wait, busy = 0;
      for (const f of due.get(n.i) || []) if (first ? f.t0 + f.dur > now + base : f.t0 >= now + base) off.add(f); else busy = Math.max(busy, f.t0 + f.dur - now);
      base = Math.max(base, busy); at.set(n.i, base); const t = base + (first ? 0 : Math.random() * 26); this.flaps.push({ pts: this.hinge(n), front: this.face(n.i, { [n.i]: to(n.i) }), t0: now + t, dur: first || crack ? 0 : dur, tiles: [n.i], end: () => { this.col[n.i] = to(n.i); this.veil.delete(n.i); this.tile(n.i); } }); last.push(t);
    }
    if (off.size) this.flaps = this.flaps.filter(f => !off.has(f));
    last.sort((a, b) => a - b).filter((t, i, a) => { if (i && t - a.heard <= 90) return false; a.heard = t; return true; }).forEach(t => Sound.play('flap', (t + dur * .75) / 1000)); this.after = after; this.tick();
  }
  // play one move: works out every triangle that changes or comes to light, and sets it folding. Returns the new sheet
  move(old, t, c, veil, after, wait) {
    const b = this.b, col = Engine.play(b, old, t, c), all = new Set(Engine.touched(b, old, t)), won = Engine.done(col), lit = new Set([...veil].filter(i => won || all.has(i) || b.adj[i].some(a => all.has(a[0]))));
    for (const i of lit) for (const [j] of b.adj[i]) if (veil.has(j) && b.col[j] === b.col[i]) lit.add(j); lit.forEach(i => { veil.delete(i); all.add(i); });
    col.forEach((x, i) => { if (x !== old[i]) all.add(i); }); this.spread(t, [...all], col, after, wait); return col;
  }
  // the finished sheet folds itself into a napkin shape
  foldAway(design, after) { this.finish(); this.nap = new Napkin(this, design, after); if (this.calm) this.nap.skip(); }
  // one paper leaves its stack, turns over in the air and lands on the tapped triangle. Returns how long that takes
  fly(from, t, colour) {
    if (this.calm || !from || !from.animate) return 0;
    const k = this.dpr, u = this.u, i = t >> 1, ox = this.m + i % Engine.W * u, oy = this.m + (i / Engine.W | 0) * u, r = this.cv.getBoundingClientRect(), s = from.getBoundingClientRect(), w = u / k, dur = Math.max(260, 560 / this.pace);
    const x1 = r.left + ox / k, y1 = r.top + oy / k, dx = s.left + s.width / 2 - x1 - w / 2, dy = s.top + s.height / 2 - y1 - w / 2, k0 = s.width / w * .8, tri = this.b.tri[t].map(p => this.P(p).map((v, j) => (v - (j ? oy : ox)) / u * 100 + '%').join(' ')).join(), ax = this.b.diag[i] ? '1,1,0' : '1,-1,0';
    const side = c => { const v = document.createElement('canvas'); v.width = v.height = u; const g = v.getContext('2d'); g.translate(-ox, -oy); g.fillStyle = this.pat(c); g.fillRect(ox, oy, u, u); v.style.clipPath = `polygon(${tri})`; return v; };
    const el = document.createElement('div'), sh = document.createElement('i'), mv = document.createElement('div'), A = side(colour), B = side(this.back < 0 ? colour : 'back'); el.className = 'fly'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = `left:${x1}px;top:${y1}px;width:${w}px;height:${w}px`; sh.style.clipPath = `polygon(${tri})`; B.style.transform = `rotate3d(${ax},180deg)`; B.style.clipPath = A.style.clipPath; A.className = 'a'; mv.append(B, A); el.append(sh, mv); document.body.append(el);
    const F = [], G = []; for (let j = 0; j <= 16; j++) { const q = j / 16, e = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2, up = Math.sin(Math.PI * q), X = dx * (1 - e), Y = dy * (1 - e), z = (k0 + (1 - k0) * e) * (1 + .75 * up); F.push({ transform: `translate(${X + up * w * .5}px,${Y - up * w * 1.1}px) scale(${z}) rotate(${(1 - e) * -28}deg) rotate3d(${ax},${360 * e}deg)` }); G.push({ transform: `translate(${X + up * w * 1.1}px,${Y + up * w * .9}px) scale(${z * .92 * (.35 + .65 * Math.abs(Math.cos(2 * Math.PI * e)))})`, opacity: .15 + .3 * up }); }
    mv.animate(F, { duration: dur, fill: 'forwards' }); sh.animate(G, { duration: dur, fill: 'forwards' }); from.lastElementChild && from.lastElementChild.animate([{ opacity: 0, transform: 'translateY(5px) scale(.92)' }, { opacity: 0, offset: .15 }, { opacity: 1, transform: 'none' }], { duration: dur * .8 });
    this.air.add(el); setTimeout(() => { el.remove(); this.air.delete(el); }, dur + 40); Sound.play('flap'); return dur;
  }
}
