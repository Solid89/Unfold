/* Kusudamas: modular origami, folded from many small sheets that hold each other. Each edge (or petal) of a solid is one folded unit. Its tabs slide into
   the pockets of its neighbours, so the two halves of a ball really lock: the tabs that stick out of one half go under the paper of the other. */
const KUSU = (() => {
  const P = (1 + Math.sqrt(5)) / 2, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => mul(a, 1 / len(a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => add(mul(a, 1 - t), b, t), mean = l => mul(l.reduce((a, b) => add(a, b)), 1 / l.length);
  const signs = v => { let o = [[]]; for (const x of v) o = o.flatMap(p => x ? [[...p, x], [...p, -x]] : [[...p, 0]]); return o; }, turns = ([a, b, c]) => [[a, b, c], [b, c, a], [c, a, b]], all = (...vs) => vs.flatMap(v => turns(v).flatMap(signs)).filter((p, i, l) => l.findIndex(q => len(sub(p, q)) < 1e-6) === i);
  const SOLID = { octa: () => all([1, 0, 0]), cube: () => signs([1, 1, 1]), icosa: () => all([0, 1, P]), dodeca: () => [...signs([1, 1, 1]), ...all([0, 1 / P, P])], cubocta: () => all([1, 1, 0]), icosidodeca: () => all([0, 0, P], [.5, P / 2, P * P / 2]), rhombi: () => all([1, 1, 1 + Math.SQRT2]) };
  // the flat faces of a solid, from its corners alone
  function solid(name) {
    const V = SOLID[name]().map(unit), faces = [], seen = new Set();
    // a small lean, so that a ball never sits with an edge exactly level
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) for (let k = j + 1; k < V.length; k++) { let n = cross(sub(V[j], V[i]), sub(V[k], V[i])); if (len(n) < 1e-6) continue; n = unit(n); let d = dot(n, V[i]); if (d < 0) { n = mul(n, -1); d = -d; } if (V.some(v => dot(n, v) > d + 1e-6)) continue; const on = V.map((v, q) => q).filter(q => dot(n, V[q]) > d - 1e-6), key = on.join(); if (seen.has(key)) continue; seen.add(key); const c = mul(n, d), x = unit(sub(V[on[0]], c)), y = cross(n, x); on.sort((a, b) => Math.atan2(dot(sub(V[a], c), y), dot(sub(V[a], c), x)) - Math.atan2(dot(sub(V[b], c), y), dot(sub(V[b], c), x))); faces.push({ on, n, c }); }
    const edges = new Map(); faces.forEach((f, q) => f.on.forEach((a, i) => { const b = f.on[(i + 1) % f.on.length], k = [a, b].sort((x, y) => x - y).join(); if (!edges.has(k)) edges.set(k, { id: edges.size, a, b, faces: [] }); edges.get(k).faces.push(q); })); const E = [...edges.values()], edge = (a, b) => edges.get([a, b].sort((x, y) => x - y).join()).id;
    return { V, faces, E, edge };
  }
  // units that touch get different papers
  const paint = (n, near, k) => { const c = Array(n).fill(-1); for (let i = 0; i < n; i++) { const used = Array(k).fill(0); near[i].forEach(j => { if (c[j] >= 0) used[c[j]]++; }); let b = 0; for (let q = 0; q < k; q++) { const t = (q + i) % k; if (used[t] < used[(b + i) % k]) b = q; } c[i] = (b + i) % k; } return c; };
  function build([kind, name, k, o = {}]) {
    const { V, faces, E, edge } = solid(name), F = [], T = [], put = (u, p, tone = 0, z = 0) => F.push({ u, p, tone, z }), tab = (u, to, p) => T.push({ u, to, p: p.map(v => mul(v, .965)) }), near = E.map(() => new Set()); let units = E.length;
    if (kind === 'flower') {                                 // each petal is one square, folded to a bowl with two flaps inside
      units = 0; const own = []; faces.forEach((f, q) => { const n = f.on.length, base = mul(f.n, o.deep ?? .42), first = units; f.on.forEach((a, i) => { const u = units++, tip = mul(V[a], o.tip ?? 1.12), wide = o.wide ?? 1, side = j => mul(unit(mix(mix(V[a], V[f.on[j % n]], .5 * wide), f.n, .2)), o.side ?? 1.03), l = side(i + n - 1), r = side(i + 1), m = mul(unit(mix(f.n, V[a], .6)), o.bowl ?? .7), fl = mix(base, l, .62), fr = mix(base, r, .62), top = mul(unit(mix(f.n, V[a], .34)), o.heart ?? .86);
          put(u, [base, l, m], 3); put(u, [l, tip, m], 7); put(u, [m, tip, r], -4); put(u, [base, m, r], -7); put(u, [base, fl, top], 0, 1); put(u, [base, top, fr], -6, 1); own.push(q); const nx = first + (i + 1) % n; tab(u, nx, [r, base, mix(m, r, .3)]); tab(u, nx, [r, mix(r, V[f.on[(i + 1) % n]], .55), mix(base, r, .5)]); }); });
      const nf = faces.map((f, q) => faces.map((g, j) => j).filter(j => j !== q && faces[j].on.filter(v => f.on.includes(v)).length > 1)), fc = paint(faces.length, nf, k); return finish(F, T, own.map(q => fc[q]), units, u => faces[own[u]].c);
    }
    faces.forEach((f, q) => { const n = f.on.length, ids = f.on.map((a, i) => edge(a, f.on[(i + 1) % n])); ids.forEach(a => ids.forEach(b => a !== b && near[a].add(b)));
      f.on.forEach((ai, i) => { const a = V[ai], b = V[f.on[(i + 1) % n]], u = ids[i], nx = ids[(i + 1) % n];
        if (kind === 'point') { const h = typeof o.h === 'object' ? o.h[n] ?? .3 : o.h ?? .4, top = mul(f.n, len(f.c) + h), mid = mix(a, b, .5); put(u, [a, mid, top], 4); put(u, [mid, b, top], -5); const c = V[f.on[(i + 2) % n]]; tab(u, nx, [b, mix(b, c, .42), mix(top, mix(b, c, .5), .25), top]); }
        if (kind === 'frame') { const w = o.w ?? .3, d = o.d ?? .86, x = mul(mix(a, f.c, w), 1), y = mix(b, f.c, w), x2 = mul(mix(a, f.c, w * .92), d), y2 = mix(mul(b, 1), f.c, w * .92).map(v => v * d); put(u, [a, b, y, x], 4); put(u, [x, y, y2, x2], -16); const c = V[f.on[(i + 2) % n]]; tab(u, nx, [b, mix(b, c, .3), mix(mix(b, c, .3), f.c, w), y]); }
        if (kind === 'twist') { const turn = o.turn ?? .5, s = o.s ?? .5, h = o.h ?? .16, at = j => { const p = sub(V[f.on[j % n]], f.c), t = turn, r = add(mul(p, Math.cos(t)), cross(f.n, p), Math.sin(t)); return add(add(f.c, r, s), f.n, h); }, qa = at(i), qb = at(i + 1), low = mul(f.n, len(f.c) - (o.sink ?? .1)); put(u, [a, b, qa], 5); put(u, [b, qb, qa], -6); put(u, [qa, qb, low], -14); tab(u, nx, [b, mix(b, V[f.on[(i + 2) % n]], .4), qb]); }
      }); });
    return finish(F, T, paint(units, near.map(s => [...s]), k), units, u => mix(V[E[u].a], V[E[u].b], .5));
  }
  function finish(F, T, color, units, mid) {
    // which half each unit belongs to: by height. Units on the middle line take turns, which gives the zigzag edge that lets the halves mesh
    const lean = (p, s = 1) => { const x = .33 * s, y = .21 * s; if (s > 0) { p = [p[0], p[1] * Math.cos(x) - p[2] * Math.sin(x), p[1] * Math.sin(x) + p[2] * Math.cos(x)]; return [p[0] * Math.cos(y) - p[1] * Math.sin(y), p[0] * Math.sin(y) + p[1] * Math.cos(y), p[2]]; } };
    const rank = [...Array(units).keys()].map(u => [lean(mid(u))[1], u]).sort((a, b) => a[0] - b[0]), half = Array(units); rank.forEach(([, u], i) => half[u] = i < units / 2 ? 1 : 2);
    let R = 0; for (const f of [...F, ...T]) { f.p = f.p.map(v => lean(v)); f.half = half[f.u]; f.c = color[f.u]; } F.forEach(f => f.p.forEach(p => R = Math.max(R, len(p)))); T.forEach(t => t.out = half[t.to] !== t.half);
    for (const f of [...F, ...T]) { f.p = f.p.map(v => mul(v, 1 / R)); const [a, b, c] = f.p; let n = cross(sub(b, a), sub(c, a)); if (len(n) < 1e-9) n = f.p[0]; n = unit(n); if (dot(n, mean(f.p)) < 0) n = mul(n, -1); f.n = n; f.x = unit(sub(b, a)); f.y = cross(n, f.x); f.m = mean(f.p); }
    return { F, T: T.filter(t => t.out), units };
  }

  // name, how it is built, and its papers: a colour letter, or the number of a patterned paper
  const LIST = {
    'k-shapes': ['Sonobe star', ['point', 'octa', 3, { h: .62 }], ['C', 'Y', 'T']], 'k-garden': ['Flower ball', ['flower', 'dodeca', 4], ['P', 'C', 'Y', 'V']], 'k-palace': ['Royal star', ['point', 'icosa', 3, { h: 1.05 }], ['Y', 'R', 42]],
    'k-kitchen': ['Candy swirl', ['twist', 'cubocta', 3, { h: .24, s: .56 }], ['C', 'W', 'P']], 'k-woodland': ['Forest lattice', ['frame', 'dodeca', 3, { w: .34 }], ['G', 'L', 'B']], 'k-glass': ['Window swirl', ['twist', 'icosidodeca', 4, { h: .12, s: .6, turn: .42 }], ['S', 'V', 'Y', 'T']],
    'k-ocean': ['Sea urchin', ['point', 'rhombi', 3, { h: { 3: .52, 4: .62 } }], ['T', 'S', 'N']], 'k-quilt': ['Patchwork ball', ['point', 'icosa', 5, { h: .34 }], [48, 2, 53, 'W', 29]], 'k-sky': ['Morning star', ['point', 'dodeca', 3, { h: .8 }], ['N', 'Y', 45]],
    'k-desert': ['Desert bloom', ['flower', 'cube', 3, { deep: .36, bowl: .6, heart: .8 }], ['O', 'Y', 'C']], 'k-snow': ['Snow crystal', ['frame', 'icosidodeca', 3, { w: .4 }], ['S', 'W', 44]], 'k-carnival': ['Festival ball', ['point', 'rhombi', 4, { h: .2 }], ['C', 'Y', 'S', 'W']],
    'k-music': ['Melody swirl', ['twist', 'dodeca', 3, { h: .2, s: .58, turn: .6, sink: .2 }], ['V', 'O', 'P']], 'k-clock': ['Clockwork cage', ['frame', 'rhombi', 3, { w: .42 }], ['O', 'T', 'K']], 'k-city': ['City lights', ['point', 'icosidodeca', 4, { h: { 3: .2, 5: .3 } }], ['N', 'Y', 'V', 60]],
    'k-story': ['Enchanted rose', ['flower', 'cubocta', 3, { deep: .5, heart: .95, bowl: .74 }], ['R', 'P', 'V']], 'k-volcano': ['Ember burst', ['twist', 'icosa', 3, { h: .5, s: .34, turn: .7, sink: -.3 }], ['C', 'O', 'R']]
  };
  const made = {}, get = id => made[id] || (made[id] = build(LIST[id][1])), tiles = new Map(), TILE = 120;
  const tile = (g, c, tex) => { const key = c + (tex.cotton ? 1 : 0); if (!tiles.has(key)) { const t = document.createElement('canvas'); t.width = t.height = TILE; const x = t.getContext('2d'); if (typeof c === 'number') drawPaper(x, TILE, c); else { x.fillStyle = c === 'white' ? '#eae2d4' : c === 'back' ? '#fbf6ec' : COLORS[c][1]; x.fillRect(0, 0, TILE, TILE); } const s = tex[c === 'white' ? 'back' : 'cotton']; if (s) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = .8; x.drawImage(s, 0, 0, TILE, TILE); } tiles.set(key, t); } return g.createPattern(tiles.get(key), 'repeat'); };
  const LIGHT = unit([-.45, .75, .62]);
  // view: spin and tilt in radians, gap between the halves (1 = one radius each way), twist of the upper half, got: which halves are in colour, only: draw just that half
  function draw(cv, id, tex, { spin = .5, tilt = .42, gap = 0, twist = 0, got = 3, only = 0, zoom = 1, scale = 1 } = {}) {
    const g = cv.getContext('2d'), S = Math.min(cv.width, cv.height), r = S * .455 * zoom, cx = cv.width / 2, cy = cv.height / 2, k = get(id), cols = LIST[id][2], ct = Math.cos(tilt), st = Math.sin(tilt), items = [], pats = {}; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const rot = [1, 2].map(h => { const a = spin + (h === 2 ? twist : -twist * .3); return [Math.cos(a), Math.sin(a)]; }), dir = (v, h) => { const [c, s] = rot[h - 1], x = v[0] * c + v[2] * s, z = v[2] * c - v[0] * s; return [x, v[1] * ct - z * st, v[1] * st + z * ct]; }, off = h => h === 2 ? gap : -gap;
    const pat = c => pats[c] || (pats[c] = tile(g, c, tex));
    const push = (f, isTab) => { if (only && f.half !== only) return; const h = f.half, o = off(h), n = dir(f.n, h), m = dir([f.m[0], f.m[1] + o, f.m[2]], h); items.push({ f, isTab, n, z: m[2] - (isTab ? .05 : 0) + (f.z ? .06 : 0) }); };
    k.F.forEach(f => push(f)); if (gap > .004 || only) k.T.forEach(f => push(f, true)); items.sort((a, b) => a.z - b.z);
    for (const { f, isTab, n } of items) {
      const h = f.half, o = off(h), pts = f.p.map(p => { const q = dir([p[0], p[1] + o, p[2]], h); return [cx + q[0] * r * scale, cy - q[1] * r * scale]; }), out = n[2] > 0, on = got & h, c = !on ? 'white' : isTab || !out ? 'back' : cols[f.c], X = dir(f.x, h), Y = dir(f.y, h), K = r * scale * .62 / TILE;
      g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); const p = pat(c); p.setTransform(new DOMMatrix([X[0] * K, -X[1] * K, Y[0] * K, -Y[1] * K, pts[0][0], pts[0][1]])); g.fillStyle = p; g.fill(); g.lineJoin = 'round'; g.lineWidth = Math.max(.6, S / 420); g.strokeStyle = p; g.stroke();
      // light: one lamp from the upper left; the inside of an open half is in shadow
      let l = Math.max(0, dot(out ? n : mul(n, -1), LIGHT)); l = out ? .42 + .66 * l + f.tone / 100 : .5 + .3 * l; if (isTab && out) l = Math.max(l, .72); const a = l < 1 ? [30, 14, 18, Math.min(.72, (1 - l) * .78)] : [255, 250, 235, Math.min(.35, (l - 1) * 1.6)]; g.fillStyle = `rgba(${a})`; g.fill();
      g.lineWidth = Math.max(.5, S / 520); g.strokeStyle = out ? 'rgba(255,248,232,.28)' : 'rgba(40,20,10,.18)'; g.stroke();
    }
  }
  return { LIST, get, draw };
})();
