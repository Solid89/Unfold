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
    if (src.startsWith('raw:')) { const [, d, c] = src.split(':'); if (!/^[0-9a-f]{30}$/.test(d) || c.length !== N) throw Error('bad puzzle'); return finish([...d].flatMap(h => [...parseInt(h, 16).toString(2).padStart(4, '0')].map(Number)), [...c]); }
    const parts = src.split(';').map(s => s.trim()), mark = k => parts.filter(s => s[0] === k).map(s => s.slice(1).trim().split(/\s+/).map(p => p.split(',').map(Number)));
    const at = painter(parts.filter(s => !/^[?&]/.test(s)).join(';')), diag = [], col = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = at(x + .5, y + .17), e = at(x + .83, y + .5), s = at(x + .5, y + .83), w = at(x + .17, y + .5);
      let d = n === w && s === e && n !== s ? 0 : n === e && s === w && n !== s ? 1 : (x + y) % 2;
      diag.push(d); col.push(d ? n : n, s);
    }
    const b = finish(diag, col), id = ([x, y]) => { const i = (y | 0) * W + (x | 0), fx = x % 1, fy = y % 1; return 2 * i + (diag[i] ? (fy > fx ? 1 : 0) : (fx + fy > 1 ? 1 : 0)); };
    b.veil = new Set(mark('?').flat().flatMap(p => flood(b, col, id(p))));                       // glow paper: its colour is hidden until something is unfolded beside it
    const links = mark('&').map(g => g.flatMap(p => flood(b, col, id(p)))); if (links.length) b.link = new Map(links.flatMap(g => g.map(i => [i, g])));   // linked paper: the pieces always change together
    return b;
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
    return { diag, col, tri, adj, paints: [...new Set(col.map(c => c[0]))].filter(c => c !== '$' && c !== '~') };
  }
  // A colour letter can carry a mark: 'T*' is teal under ice, 'T!' is teal ember. Pieces join by letter alone.
  const flood = (b, col, start) => { const seen = new Set([start]), k = col[start][0]; for (const i of seen) { for (const [j] of b.adj[i]) if (col[j][0] === k) seen.add(j); if (b.link && b.link.has(i)) for (const j of b.link.get(i)) if (col[j][0] === k) seen.add(j); } return [...seen]; };
  function graph(b, col) {
    const id = Array(N).fill(-1), nodes = [];
    for (let i = 0; i < N; i++) if (id[i] < 0) { const t = flood(b, col, i); t.forEach(k => id[k] = nodes.length); nodes.push({ c: col[i] === '$' ? 30 : col[i] === '~' ? 31 : b.paints.indexOf(col[i][0]), t: t[0], size: t.length, adj: 0 }); }
    if (nodes.length <= 31) for (let i = 0; i < N; i++) for (const [j] of b.adj[i]) if (id[i] !== id[j]) nodes[id[i]].adj |= 1 << id[j];
    return { id, nodes };
  }

  // ---- special papers. '$' gold leaf can never be recoloured. '~' tracing paper can't be tapped:
  // it takes the colour unfolded next to it, and so joins up whatever lies beyond it.
  const special = c => c === '$' || c === '~';
  // every triangle that changes when region t becomes c
  function touched(b, col, t) { const r = flood(b, col, t), s = new Set(r); for (const i of r) for (const [j] of b.adj[i]) if (col[j] === '~' && !s.has(j)) flood(b, col, j).forEach(k => s.add(k)); return [...s]; }
  // ice only cracks the first time and keeps its colour; ember that is still burning moves on to the next colour after every move
  const after = (b, c) => b.paints[(b.paints.indexOf(c[0]) + 1) % b.paints.length] + '!';
  function play(b, col, t, c) { const o = col.slice(); touched(b, col, t).forEach(i => o[i] = o[i][1] === '*' ? o[i][0] : c); for (let i = 0; i < N; i++) if (o[i][1] === '!') o[i] = after(b, o[i]); return o; }
  const done = col => { const f = col.find(c => c !== '$')[0]; return f !== '~' && col.every(c => c === '$' || c[0] === f); };

  // exact solver for ice and ember, whose pieces do not simply melt together: tries every move, one depth at a time.
  // A piece is a colour number and a mark (1 ice, 2 ember). Gold is left out; tracing paper is the colour K, which no move can pick.
  function solveTwist(b, col, { max = 12, budget = 4e5 } = {}) {
    const id = Array(N).fill(-1), nodes = [], K = b.paints.length;
    for (let i = 0; i < N; i++) if (id[i] < 0 && col[i] !== '$') { const q = new Set([i]); for (const x of q) for (const [j] of b.adj[x]) if (col[j] === col[i]) q.add(j); q.forEach(x => id[x] = nodes.length); nodes.push({ t: i, c: col[i] === '~' ? K : b.paints.indexOf(col[i][0]), f: col[i][1] === '*' ? 1 : col[i][1] === '!' ? 2 : 0 }); }
    const n = nodes.length; if (n > 31) return { moves: null, exact: false, n }; const adj = Array(n).fill(0), tie = Array(n).fill(0), bit = m => 31 - Math.clz32(m & -m);
    for (let i = 0; i < N; i++) if (id[i] >= 0) { for (const [j] of b.adj[i]) if (id[j] >= 0 && id[i] !== id[j]) adj[id[i]] |= 1 << id[j]; if (b.link && b.link.has(i)) for (const j of b.link.get(i)) if (id[j] >= 0 && id[i] !== id[j]) tie[id[i]] |= 1 << id[j]; }
    const bound = s => { let m = 0, a = 0, k = 0; for (const v of s) { a |= 1 << (v >> 2); if ((v & 3) !== 2 && v >> 2 !== K) m |= 1 << (v >> 2); } if (!(a & a - 1)) return 0; for (; m; m &= m - 1) k++; return Math.max(1, k - 1); };
    let count = 0, stop = false, seen; const s0 = nodes.map(v => v.c << 2 | v.f), path = [];
    const spread = (s, from, c) => { let r = from, f = from; while (f) { let nx = 0; for (let m = f; m; m &= m - 1) { const u = bit(m); nx |= adj[u] | tie[u]; } f = 0; for (let m = nx & ~r; m; m &= m - 1) { const u = bit(m); if (s[u] >> 2 === c) f |= 1 << u; } r |= f; } return r; };
    const dfs = (s, left) => {
      const lb = bound(s); if (!lb) return true; if (lb > left) return false; if (++count > budget) { stop = true; return false; }
      const key = String.fromCharCode(...s.map(v => v + 1)); if (seen.get(key) >= left) return false; seen.set(key, left);
      const opts = []; for (let did = 0, v = 0; v < n; v++) { if (did >> v & 1 || s[v] >> 2 === K) continue; let r = spread(s, 1 << v, s[v] >> 2), ring = 0, tr = 0; did |= r; for (let m = r; m; m &= m - 1) ring |= adj[bit(m)]; ring &= ~r;
        for (let m = ring; m; m &= m - 1) if (s[bit(m)] >> 2 === K) tr |= m & -m; if (tr) { tr = spread(s, tr, K); for (let m = tr; m; m &= m - 1) ring |= adj[bit(m)]; r |= tr; ring &= ~r; }
        const by = Array(K).fill(0); for (let m = ring; m; m &= m - 1) { const q = s[bit(m)] >> 2; if (q < K) by[q]++; } for (let c = 0; c < K; c++) if (c !== s[v] >> 2) opts.push([by[c], v, c, r]); }
      opts.sort((p, q) => q[0] - p[0]);
      for (const [, v, c, r] of opts) { const o = s.slice(); for (let i = 0; i < n; i++) { if (r >> i & 1) o[i] = (o[i] & 3) === 1 ? o[i] & ~3 : c << 2; if ((o[i] & 3) === 2) o[i] = ((o[i] >> 2) + 1) % K << 2 | 2; } path.push([v, c]); if (dfs(o, left - 1)) return true; path.pop(); if (stop) return false; }
      return false;
    };
    const lb = bound(s0); for (let d = lb; d <= max; d++) { seen = new Map(); if (dfs(s0, d)) return { moves: path.map(([v, c]) => ({ t: nodes[v].t, c: b.paints[c] })), exact: true, lb, n, count }; if (stop) break; }
    return { moves: null, exact: false, lb, n, count };
  }

  // ---- exact solver: iterative deepening. Gold is a wall, so it is left out of the graph.
  // A position needs at least max(colours - 1, the summed radius of its separate parts) moves.
  function solve(b, col, { max = 12, budget = 4e5, anyColour = false } = {}) {
    if (col.some(c => c.length > 1)) return solveTwist(b, col, { max, budget });
    const { nodes } = graph(b, col), n = nodes.length, K = b.paints.length, V = 31;
    if (n > 31) return { moves: null, exact: false, n };
    let alive0 = 0, vel = false; nodes.forEach((v, i) => { if (v.c !== 30) alive0 |= 1 << i; if (v.c === V) vel = true; });
    const bit = m => 31 - Math.clz32(m & -m), Z = K + 1, ci = c => c === V ? K : c, z1 = [], z2 = []; let sd = 7; const rnd = () => (sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e3779b9 | 0) ^ sd >>> 13;
    for (let i = 0; i < n * Z; i++) z1.push(rnd()), z2.push(rnd() >>> 11);
    let count = 0, seen, stop = false, parts = 0;
    const radius = (alive, adj) => {
      let sum = 0; parts = 0;
      for (let rest = alive; rest;) {
        let comp = rest & -rest, f = comp; while (f) { let nx = 0; for (; f; f &= f - 1) nx |= adj[bit(f)]; f = nx & ~comp; comp |= nx; }
        let best = 99; for (let m = comp; m; m &= m - 1) { let got = m & -m, fr = got, r = 0; while (got !== comp) { let nx = 0; for (; fr; fr &= fr - 1) nx |= adj[bit(fr)]; fr = nx & ~got; got |= nx; if (++r >= best) break; } if (r < best) best = r; }
        sum += vel ? Math.ceil(best / 2) : best; parts++; rest &= ~comp;
      }
      return sum;
    };
    const lower = (alive, adj, c) => { let m = 0, k = 0, tr = 0; for (let a = alive; a; a &= a - 1) { const x = c[bit(a)]; if (x === V) tr = 1; else m |= 1 << x; } for (; m; m &= m - 1) k++; return Math.max(k - 1, tr, radius(alive, adj)); };
    function dfs(alive, adj, c, mem, left, h1, h2, path) {
      const lb = lower(alive, adj, c), free = anyColour || parts > 1; if (!lb) return true;
      if (++count > budget) { stop = true; return false; }
      if (lb > left) return false;
      const key = (h1 >>> 0) * 2097152 + h2, was = seen.get(key); if (was >= left) return false; seen.set(key, left);
      const opts = [];
      for (let m = alive; m; m &= m - 1) {
        const v = bit(m); if (c[v] === V) continue; const by = Array(K).fill(0); let tr = 0, far = adj[v];
        for (let a = adj[v]; a; a &= a - 1) { const u = bit(a); if (c[u] === V) { tr |= 1 << u; far |= adj[u]; } }
        for (let a = far & ~(1 << v); a; a &= a - 1) { const u = bit(a); if (c[u] !== V) by[c[u]] |= 1 << u; }
        for (let k = 0; k < K; k++) if (k !== c[v]) { const eat = by[k] | tr; if (!eat && !free) continue; let reach = adj[v], g = 0; for (let a = eat; a; a &= a - 1) { reach |= adj[bit(a)]; g++; } for (; reach; reach &= reach - 1) g += .1; opts.push([g, v, k, eat]); }
      }
      opts.sort((p, q) => q[0] - p[0]);
      for (const [, v, k, eat] of opts) {
        const A = adj.slice(), C = c.slice(), M = mem.slice(); let nb = adj[v], a1 = h1, a2 = h2;
        for (let e = eat | 1 << v; e; e &= e - 1) { const u = bit(e); nb |= adj[u]; M[v] |= mem[u]; if (c[u] !== k) for (let m = mem[u]; m; m &= m - 1) { const o = bit(m) * Z; a1 ^= z1[o + ci(c[u])] ^ z1[o + k]; a2 ^= z2[o + ci(c[u])] ^ z2[o + k]; } }
        nb &= ~(eat | 1 << v); A[v] = nb; C[v] = k;
        for (let a = nb; a; a &= a - 1) { const u = bit(a); A[u] = A[u] & ~eat | 1 << v; }
        path.push([v, k]); if (dfs(alive & ~eat, A, C, M, left - 1, a1, a2, path)) return true; path.pop(); if (stop) return false;
      }
      return false;
    }
    const adj = nodes.map(v => v.adj & alive0), c = nodes.map(v => v.c), mem = nodes.map((_, i) => 1 << i);
    let h1 = 0, h2 = 0; nodes.forEach((v, i) => { if (v.c !== 30) { h1 ^= z1[i * Z + ci(v.c)]; h2 ^= z2[i * Z + ci(v.c)]; } });
    const lb = lower(alive0, adj, c);
    for (let d = lb; d <= max; d++) { seen = new Map(); const path = []; if (dfs(alive0, adj, c, mem, d, h1, h2, path)) return { moves: path.map(([v, k]) => ({ t: nodes[v].t, c: b.paints[k] })), exact: true, lb, n, count }; if (stop) break; }
    return { moves: null, exact: false, lb, n, count };
  }
  // a best next move, or a sensible one if the exact search runs out of budget
  function hint(b, col) {
    const s = solve(b, col, { budget: 5e4 }); if (s.moves) return s.moves.length ? { ...s.moves[0], left: s.moves.length } : null;
    let best; const { nodes } = graph(b, col); for (const v of nodes) if (v.c < 30) b.paints.forEach((c, i) => { if (i === v.c) return; const n = graph(b, play(b, col, v.t, c)).nodes.length; if (!best || n < best.n) best = { t: v.t, c, n }; });
    return best;
  }
  const pack = b => 'raw:' + b.diag.join('').match(/.{4}/g).map(x => parseInt(x, 2).toString(16)).join('') + ':' + b.col.join('');

  // ---- daily puzzle: a symmetrical pattern grown from a number, always solved before it is shown
  function daily(seed, palettes, { extra = '', min = 5, most = 9 } = {}, known) {   // known: { tries, par } from days.js, so nothing has to be solved again
    let s = seed * 7919 + 13 | 0; const r = () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 | 0, (s ^ s >>> 14) >>> 0) / 4294967296), ri = n => r() * n | 0;
    for (let tries = 0; ; tries++) {
      s = s + Math.imul(tries, 0x9e3779b9) | 0; if (tries && tries % 300 === 0 && min > 4) min--;                  // never loops, never hangs
      const pal = palettes[ri(palettes.length)], parts = [pal[0] + pal[1] + ':' + 'fkdq'[ri(4)]];
      const shape = c => {
        const x = ri(5), y = ri(6), t = ri(4), w = 1 + ri(3);
        if (t === 0) parts.push(`${c} k 5,6 ${1 + ri(4)}`);
        else if (t === 1) parts.push(`${c} K ${x},${y} ${w}`, `${c} K ${x},${H - y} ${w}`);
        else if (t === 2) for (const yy of [y, H - y]) { const e = yy + (yy < 6 ? w : -w); parts.push(`${c} P ${x},${yy} ${x + w},${e} ${x},${e}`); }
        else parts.push(`${c} R ${x},${y} ${w},${w}`, `${c} R ${x},${H - y - w} ${w},${w}`);
      };
      for (let i = 0; i < 3 + ri(3); i++) shape(pal[ri(4)]); for (const c of extra) shape(c); shape(pal[ri(4)]);
      if (known && tries < known.tries) continue; const src = parts.join(';'), b = build(src); if (known) return { src, par: known.par, board: b, tries }; if (b.paints.length < 4 || [...extra].some(c => !b.col.includes(c))) continue;
      const n = graph(b, b.col).nodes.length; if (n < 11 || n > (extra ? 24 : 30)) continue;
      const v = solve(b, b.col, { budget: 2500, max: Math.min(most, min + 1) }); if (v.moves && v.moves.length >= min) return { src, par: v.moves.length, board: b, tries };
    }
  }
  return { W, H, N, build, finish, pack, special, touched, flood, graph, solve, play, done, hint, daily };
})();
if (typeof module !== 'undefined') module.exports = Engine;
