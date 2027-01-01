/* The three stars of a win. They start as blank paper. Each one earned is tapped and unfolds into gold, point by point; each one lost is crumpled up,
   drops, bounces on a button and rolls off the screen. */
const Stars = (() => {
  const C = [50, 52], IN = [[39, 38], [61, 38], [68, 60], [50, 72], [32, 60]], TIP = [[50, 6], [95, 39], [78, 92], [22, 92], [5, 39]], SH = [[-12, 14], [4, -16], [10, -20], [2, -10], [16, -4]], GOLD = '#f7b928', BLANK = '#e9e2d6', { PI, sin, cos, min, max, hypot } = Math;
  const ease = x => (x = max(0, min(1, x))) * x * (3 - 2 * x), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], arm = i => ({ a: IN[i], b: IN[(i + 1) % 5], t: TIP[i], m: mix(IN[i], IN[(i + 1) % 5], .5), s: SH[i] });
  const poly = (g, p, c) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = .5; g.lineJoin = 'round'; g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fill(); g.stroke(); };
  function begin(cv) { const g = cv.getContext('2d'), k = cv.width / 120; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, 10 * k, 10 * k); return g; }
  const flat = (g, c) => { for (let i = 0; i < 5; i++) { const { a, b, t, s } = arm(i); poly(g, [t, a, C], shadeHex(c, s[0] * (c === GOLD ? 1 : .75) - (c === GOLD ? 0 : 5))); poly(g, [t, b, C], shadeHex(c, s[1] * (c === GOLD ? 1 : .75) - (c === GOLD ? 0 : 5))); } };
  const hole = cv => { const g = begin(cv); g.globalAlpha = .13; for (let i = 0; i < 5; i++) { const { a, b, t } = arm(i); g.fillStyle = '#2a130a'; g.beginPath(); [t, b, C, a].forEach(q => g.lineTo(q[0], q[1])); g.fill(); } g.globalAlpha = 1; };
  const shadow = (g, on) => { g.shadowColor = on ? '#2a130a66' : 'transparent'; g.shadowBlur = on ? 5 : 0; g.shadowOffsetY = on ? 3 : 0; };
  const OPEN = .78;   // seconds for one star
  // u: seconds since the tap
  function unfold(cv, u) {
    const g = begin(cv), press = u < .16 ? 1 - .1 * sin(u / .16 * PI) : 1 + .13 * sin(min(1, max(0, (u - OPEN + .22) / .3)) * PI); g.translate(50, 52); g.scale(press, press); g.translate(-50, -52);
    flat(g, BLANK); if (u <= 0) return; const heart = ease((u - .05) / .16); if (heart) { for (let i = 0; i < 5; i++) { const { a, b, m, s } = arm(i); [[a, m, s[0]], [m, b, s[1]]].forEach(([p, q, k]) => poly(g, [C, mix(C, p, heart), mix(C, q, heart)], shadeHex(GOLD, k))); } }
    // every point lies folded in over the middle, shows its pale back, and swings out over the edge
    for (let i = 0; i < 5; i++) { const { a, b, t, m, s } = arm(i), w = (u - .17 - i * .06) / .34; if (w <= 0) continue; const th = ease(w) * PI, k = -cos(th), up = sin(th), T = [m[0] + (t[0] - m[0]) * k * (1 + .12 * up), m[1] + (t[1] - m[1]) * k * (1 + .12 * up) - up * 11]; shadow(g, up > .1); if (k < 0) { poly(g, [T, a, m], shadeHex('#fff3cf', -4 - 8 * up)); poly(g, [T, m, b], shadeHex('#fff3cf', -10 - 8 * up)); } else { poly(g, [T, a, m], shadeHex(GOLD, s[0] + 14 * up)); poly(g, [T, m, b], shadeHex(GOLD, s[1] + 14 * up)); } shadow(g, 0); }
    if (u < .42) { const r = ease(u / .42); g.globalAlpha = .55 * (1 - r); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(50, 52, 8 + 44 * r, 0, 7); g.stroke(); g.globalAlpha = 1; }
  }
  // a crumpled ball has its own random creases. k: 0 still a star, 1 a tight ball
  function creases() { const r = Math.random; return { o: Array.from({ length: 10 }, (_, i) => { const a = (i / 10 + r() * .05) * 2 * PI - PI / 2, d = 21 + r() * 8; return [50 + d * cos(a), 50 + d * sin(a)]; }), m: Array.from({ length: 10 }, (_, i) => { const a = (i / 10 + .05 + r() * .08) * 2 * PI - PI / 2, d = 8 + r() * 9; return [50 + d * cos(a), 50 + d * sin(a)]; }), c: [46 + r() * 8, 46 + r() * 8], s: Array.from({ length: 30 }, () => r() * 40 - 34) }; }
  function crumple(cv, q, k) {
    const g = begin(cv), from = TIP.flatMap((t, i) => [t, IN[(i + 1) % 5]]), e = ease(k), wob = (1 - k) * k * 14, o = from.map((p, i) => { const v = mix(p, q.o[i], ease(k * 1.5 - (i % 2 ? .1 : i * .05))); return [v[0] + wob * sin(i * 5 + k * 40), v[1] + wob * cos(i * 7 + k * 40)]; }), m = from.map((p, i) => mix(mix(C, mix(p, from[(i + 1) % 10], .5), .5), q.m[i], e)), c = mix(C, q.c, e), sh = i => { const n = i % 10, own = (n % 2 ? SH[(n + 1) / 2 % 5][0] : SH[n / 2][1]) * .75 - 5; return shadeHex(BLANK, own + (q.s[i] - own) * e); };
    for (let i = 0; i < 10; i++) { const j = (i + 1) % 10; poly(g, [m[i], o[i], o[j]], sh(i)); poly(g, [m[i], o[j], m[j]], sh(10 + i)); poly(g, [c, m[i], m[j]], sh(20 + i)); }
  }
  const hits = [];
  // row: where the stars go. won: how many are earned. targets(): the buttons for the middle and the last star. Gives back how long to keep the rest quiet, in seconds
  function play(row, won, targets, cue, lead = 0) {
    const cvs = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = c.height = 180; row.append(c); return c; }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) { cvs.forEach((c, i) => i < won ? unfold(c, 9) : hole(c)); return 0; }
    cvs.forEach(c => unfold(c, 0)); const t0 = performance.now(), first = .4 + lead, gap = .42, end = first + (won - 1) * gap + OPEN, heard = new Set(), once = (k, f) => { if (!heard.has(k)) { heard.add(k); f(); } };
    const step = now => { if (!row.isConnected) return; const t = (now - t0) / 1000; let busy = false;
      cvs.forEach((c, i) => { if (i < won) { const u = t - first - i * gap; if (u < OPEN + .2) { busy = true; unfold(c, u); } else once('done' + i, () => unfold(c, 9)); if (u > 0) once('tap' + i, () => cue('pick')); if (u > .3) once('star' + i, () => cue('star', 0, i)); return; }
        const u = t - end - .1 - (i - won) * .45; if (u > 0) once('drop' + i, () => { cue('crumple'); drop(row, c, targets, i, cue); }); else busy = true; }); if (busy) requestAnimationFrame(step); }; requestAnimationFrame(step);
    return won === 3 ? end - .2 : end + 1.5 + (2 - won) * .45;
  }
  function drop(row, slot, targets, i, cue) {
    const ball = document.createElement('canvas'), q = creases(), size = slot.getBoundingClientRect().width, r = size * .2, G = 2300; ball.width = ball.height = 180; ball.className = 'ball'; ball.style.width = ball.style.height = size + 'px'; row.closest('#modal').append(ball); hole(slot);
    let was = performance.now(), age = 0, x = 0, y = 0, vx = 0, vy = 0, turn = 0, spin = 0, state = 0, bounces = 0, flat = 0; const out = i === 1 ? -1 : 1;
    const step = now => { if (!ball.isConnected) return; let dt = min(.034, (now - was) / 1000); was = now; age += dt;
      if (!state) { const b = slot.getBoundingClientRect(); x = b.x + b.width / 2; y = b.y + b.height / 2; crumple(ball, q, min(1, age / .42)); if (age > .5) { state = 1; const b = targets()[i - 1], T = b && b.getBoundingClientRect(); vy = -230; const fall = T ? max(20, T.top - r - y) : innerHeight - y, time = (-vy + Math.sqrt(vy * vy + 2 * G * fall)) / G; vx = T ? (T.x + T.width * (.5 - out * .12) - x) / time : out * 60; spin = out * 4; } }
      else for (let n = 0; n < 2; n++) { const h = dt / 2, b = targets()[i - 1], T = b && b.isConnected && b.getBoundingClientRect(), before = y; vy += G * h; x += vx * h; y += vy * h; turn += spin * h; if (T && bounces < 4 && vy > 0 && before <= T.top - r + 6 && y >= T.top - r && x > T.left - r * .5 && x < T.right + r * .5) { y = T.top - r; const hard = vy; vy = -max(150, min(620, vy * (bounces ? .52 : .46))); vx = out * (105 + 12 * bounces); spin = out * (7 + Math.random() * 4); flat = 1; bounces++; hits.push(i); cue('bounce', min(1, hard / 1300)); b.animate([{ transform: 'none' }, { transform: `translateY(${min(5, hard / 220)}px)` }, { transform: 'none' }], { duration: 190, easing: 'ease-out' }); } }
      flat *= Math.exp(-dt * 14); ball.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) scale(${1 + flat * .16},${1 - flat * .24}) rotate(${turn}rad)`; if (y > innerHeight + size) return ball.remove(); requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  return { play, ball: cv => crumple(cv, creases(), 1), _test: { hits, unfold, crumple, creases } };
})();
