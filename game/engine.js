/* Board and solver. A board is W x H squares, each cut on one diagonal into two triangles.
   Triangle ids: 2*(y*W+x) and +1. A move recolours one connected region. */
const Engine = (() => {
  const W = 10, H = 12, N = W * H * 2;

  // ---- pictures -> triangles. Shapes are painted in order; see levels.js for the notation.
  const inPoly = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
  function painter(src) {
    const [bg, ...rest] = src.split(';').map(s => s.trim()).filter(Boolean);
    const [cols, st] = bg.split(':'), A = cols[0], B = cols[1] || A;
    const back = { v: x => x < 5, h: (x, y) => y < 6, q: (x, y) => (x < 5) === (y < 6), s: x => (x >> 1) % 2 === 0, z: (x, y) => (y / 2 | 0) % 2 === 0, d: (x, y) => Math.min(x, W - x) + Math.min(y, H - y) > 3, f: (x, y) => x > 1 && y > 1 && x < W - 1 && y < H - 1, k: (x, y) => Math.abs(x - 5) + Math.abs(y - 6) < 5 }[st] || (() => true);
    const shapes = rest.map(s => {
      const t = s.split(/\s+/), col = t[0], kind = t[1], n = t.slice(2).join(' ').split(/[\s,]+/).map(Number), mir = kind === kind.toUpperCase();
      const k = kind.toLowerCase(); let f;
      if (k === 'p') { const p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); f = (x, y) => inPoly(p, x, y); }
      if (k === 'c') f = (x, y) => ((x - n[0]) / n[2]) ** 2 + ((y - n[1]) / (n[3] || n[2])) ** 2 < 1;
      if (k === 'r') f = (x, y) => x > n[0] && y > n[1] && x < n[0] + n[2] && y < n[1] + n[3];
      if (k === 'k') f = (x, y) => Math.abs(x - n[0]) + Math.abs(y - n[1]) < n[2];
      return { col, f: mir ? (x, y) => f(x, y) || f(W - x, y) : f };
    });
    return (x, y) => { let c = back(x, y) ? A : B; for (const s of shapes) if (s.f(x, y)) c = s.col; return c; };
  }
  function build(src) {
    const at = painter(src), diag = [], col = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = at(x + .5, y + .17), e = at(x + .83, y + .5), s = at(x + .5, y + .83), w = at(x + .17, y + .5);
      let d = n === w && s === e && n !== s ? 0 : n === e && s === w && n !== s ? 1 : (x + y) % 2;
      diag.push(d); col.push(d ? n : n, s);
    }
    return finish(diag, col);
  }
  // d=0: cut "/", triangles top-left + bottom-right.  d=1: cut "\", top-right + bottom-left.
  function finish(diag, col) {
    const tri = [], adj = Array.from({ length: N }, () => []), side = [];
    for (let i = 0; i < W * H; i++) {
      const x = i % W, y = i / W | 0, a = [x, y], b = [x + 1, y], c = [x + 1, y + 1], d = [x, y + 1];
      if (diag[i]) { tri.push([a, b, c], [a, c, d]); side.push({ n: 2 * i, e: 2 * i, s: 2 * i + 1, w: 2 * i + 1 }); }
      else { tri.push([a, b, d], [b, c, d]); side.push({ n: 2 * i, w: 2 * i, e: 2 * i + 1, s: 2 * i + 1 }); }
    }
    const link = (p, q, u, v) => { adj[p].push([q, u, v]); adj[q].push([p, u, v]); };
    for (let i = 0; i < W * H; i++) {
      const x = i % W, y = i / W | 0;
      link(2 * i, 2 * i + 1, ...(diag[i] ? [[x, y], [x + 1, y + 1]] : [[x + 1, y], [x, y + 1]]));
      if (x < W - 1) link(side[i].e, side[i + 1].w, [x + 1, y], [x + 1, y + 1]);
      if (y < H - 1) link(side[i].s, side[i + W].n, [x, y + 1], [x + 1, y + 1]);
    }
    return { diag, col, tri, adj, colors: [...new Set(col)] };
  }
  const flood = (b, col, start) => { const seen = new Set([start]); for (const i of seen) for (const [j] of b.adj[i]) if (col[j] === col[start]) seen.add(j); return [...seen]; };
  function graph(b, col) {
    const id = Array(N).fill(-1), nodes = [];
    for (let i = 0; i < N; i++) if (id[i] < 0) { const t = flood(b, col, i); t.forEach(k => id[k] = nodes.length); nodes.push({ c: b.colors.indexOf(col[i]), t: t[0], size: t.length, adj: 0 }); }
    if (nodes.length <= 31) for (let i = 0; i < N; i++) for (const [j] of b.adj[i]) if (id[i] !== id[j]) nodes[id[i]].adj |= 1 << id[j];
    return { id, nodes };
  }

  // ---- exact solver: iterative deepening; a position needs at least max(colours-1, radius) moves
  function solve(b, col, { max = 12, budget = 4e5, anyColour = false, from = 0 } = {}) {
    const { nodes } = graph(b, col), n = nodes.length, K = b.colors.length;
    if (n === 1) return { moves: [], exact: true, n };
    if (n > 31) return { moves: null, exact: false, n };
    const z1 = [], z2 = []; let sd = 7; const rnd = () => (sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e3779b9 | 0) ^ sd >>> 13;
    for (let i = 0; i < n * K; i++) z1.push(rnd()), z2.push(rnd() >>> 11);
    let count = 0, seen, stop = false;
    const radius = (alive, adj) => { let best = 99; for (let m = alive; m; m &= m - 1) { const v = 31 - Math.clz32(m & -m); let r = 0, got = 1 << v, fr = got; while (got !== alive) { let nx = 0; for (let f = fr; f; f &= f - 1) nx |= adj[31 - Math.clz32(f & -f)]; fr = nx & ~got; got |= nx; if (++r >= best) break; } if (r < best) best = r; } return best; };
    const lower = (alive, adj, c) => { let m = 0, k = 0; for (let a = alive; a; a &= a - 1) m |= 1 << c[31 - Math.clz32(a & -a)]; for (; m; m &= m - 1) k++; return Math.max(k - 1, radius(alive, adj)); };
    function dfs(alive, adj, c, mem, left, h1, h2, path) {
      if (!(alive & alive - 1)) return true;
      if (++count > budget) { stop = true; return false; }
      if (lower(alive, adj, c) > left) return false;
      const key = (h1 >>> 0) * 2097152 + h2, was = seen.get(key); if (was >= left) return false; seen.set(key, left);
      const opts = [];
      for (let m = alive; m; m &= m - 1) {
        const v = 31 - Math.clz32(m & -m), by = Array(K).fill(0);
        for (let a = adj[v]; a; a &= a - 1) { const u = 31 - Math.clz32(a & -a); by[c[u]] |= 1 << u; }
        for (let k = 0; k < K; k++) if (k !== c[v] && (by[k] || anyColour)) { let reach = 0, g = 0; for (let a = by[k]; a; a &= a - 1) { reach |= adj[31 - Math.clz32(a & -a)]; g++; } for (reach |= adj[v]; reach; reach &= reach - 1) g += .1; opts.push([g, v, k, by[k]]); }
      }
      opts.sort((p, q) => q[0] - p[0]);
      for (const [, v, k, eat] of opts) {
        const A = adj.slice(), C = c.slice(), M = mem.slice(); let nb = adj[v], a1 = h1, a2 = h2;
        for (let m = mem[v]; m; m &= m - 1) { const o = 31 - Math.clz32(m & -m); a1 ^= z1[o * K + c[v]] ^ z1[o * K + k]; a2 ^= z2[o * K + c[v]] ^ z2[o * K + k]; }
        for (let a = eat; a; a &= a - 1) { const u = 31 - Math.clz32(a & -a); nb |= adj[u]; M[v] |= mem[u]; }
        nb &= ~(eat | 1 << v); A[v] = nb; C[v] = k;
        for (let a = nb; a; a &= a - 1) { const u = 31 - Math.clz32(a & -a); A[u] = A[u] & ~eat | 1 << v; }
        path.push([v, k]); if (dfs(alive & ~eat, A, C, M, left - 1, a1, a2, path)) return true; path.pop(); if (stop) return false;
      }
      return false;
    }
    const alive = n === 31 ? 0x7fffffff : (1 << n) - 1, adj = nodes.map(v => v.adj), c = nodes.map(v => v.c), mem = nodes.map((_, i) => 1 << i);
    let h1 = 0, h2 = 0; nodes.forEach((v, i) => { h1 ^= z1[i * K + v.c]; h2 ^= z2[i * K + v.c]; });
    const lb = lower(alive, adj, c);
    for (let d = Math.max(lb, from); d <= max; d++) { seen = new Map(); const path = []; if (dfs(alive, adj, c, mem, d, h1, h2, path)) return { moves: path.map(([v, k]) => ({ t: nodes[v].t, c: b.colors[k] })), exact: true, lb, n, count }; if (stop) return { moves: null, exact: false, lb, n, count }; }
    return { moves: null, exact: false, lb, n, count };
  }
  function play(b, col, t, c) { const r = flood(b, col, t), o = col.slice(); r.forEach(i => o[i] = c); return o; }
  const done = col => col.every(c => c === col[0]);
  // a best next move, or a sensible one if the exact search runs out of budget
  function hint(b, col) {
    const s = solve(b, col, { budget: 6e4 }); if (s.moves) return { ...s.moves[0], left: s.moves.length };
    let best; const { nodes } = graph(b, col); for (const v of nodes) for (const c of b.colors) if (c !== b.colors[v.c]) { const n = graph(b, play(b, col, v.t, c)).nodes.length; if (!best || n < best.n) best = { t: v.t, c, n }; }
    return best;
  }

  // ---- daily puzzle: a symmetrical pattern grown from the date, always solved before it is shown
  function daily(seed, palettes) {
    let s = seed * 7919 + 13 | 0; const r = () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 | 0, (s ^ s >>> 14) >>> 0) / 4294967296), ri = n => r() * n | 0;
    for (let tries = 0; ; tries++) {
      const pal = palettes[ri(palettes.length)], k = 4, qd = [], qc = [], cx = 5, cy = 6;
      const parts = [pal[0] + pal[1] + ':' + 'fkdq'[ri(4)]];
      for (let i = 0; i < 4 + ri(3); i++) {
        const c = pal[ri(k)], x = ri(5), y = ri(6), t = ri(4);
        if (t === 0) { const a = 1 + ri(4); parts.push(`${c} k ${cx},${cy} ${a}`); }
        else { const w = 1 + ri(3); const sh = t === 1 ? (yy => `${c} K ${x},${yy} ${w}`) : t === 2 ? (yy => `${c} P ${x},${yy} ${x + w},${yy + (yy < 6 ? w : -w)} ${x},${yy + (yy < 6 ? w : -w)}`) : null; if (sh) parts.push(sh(y), sh(H - y)); else parts.push(`${c} R ${x},${y} ${w},${w}`, `${c} R ${x},${H - y - w} ${w},${w}`); }
      }
      const src = parts.join(';'), b = build(src); if (b.colors.length < 4) continue;
      const n = graph(b, b.col).nodes.length; if (n < 11 || n > 30) continue;
      const v = solve(b, b.col, { budget: 2e4, max: 6 }); if (v.moves && v.moves.length >= 5) return { src, par: v.moves.length, board: b, tries };
    }
  }
  return { W, H, N, build, flood, graph, solve, play, done, hint, daily };
})();
if (typeof module !== 'undefined') module.exports = Engine;
