/* The warning before all progress is thrown away: a nervous caution sign of yellow paper. It crumples while the button is held and smooths out again
   when it is let go. Held to the end, it is a ball that bounces off the other button and drops away. */
const Warn = (() => {
  const { sin, cos, PI, min, max, sqrt } = Math, HOLD = 1.9, ease = x => (x = max(0, min(1, x))) * x * (3 - 2 * x), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], C = [100, 112], N = 12;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // twelve points around a triangle with blunt corners
  const RIM = [[100, 10], [109, 14], [136, 62], [162, 108], [189, 156], [184, 168], [142, 170], [100, 170], [58, 170], [16, 168], [11, 156], [91, 14]], BALL = RIM.map((_, i) => { const a = i / N * 2 * PI - PI / 2, d = 44 + 13 * sin(i * 7.3); return [100 + d * cos(a), 112 + d * sin(a)]; }), MID = RIM.map((_, i) => { const a = (i + .5) / N * 2 * PI - PI / 2, d = 19 + 11 * sin(i * 4.1); return [100 + d * cos(a), 112 + d * sin(a)]; });
  const poly = (g, p, c) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = .7; g.lineJoin = 'round'; g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fill(); g.stroke(); };
  // k: 0 smooth, 1 a ball. t: seconds, for blinking and shaking. glad: the happy white sheet of the new start
  function sign(cv, k, t, glad) {
    const g = cv.getContext('2d'), z = cv.width / 200; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const shake = k && k < 1 ? 1 + 3 * k : 0; g.setTransform(z, 0, 0, z, z * shake * sin(t * 47), z * shake * cos(t * 39));
    const e = ease(k), wob = (1 - k) * k * 16, o = RIM.map((p, i) => { const v = mix(p, BALL[i], ease(k * 1.35 - (i % 3) * .1)); return [v[0] + wob * sin(i * 5 + k * 30), v[1] + wob * cos(i * 7 + k * 30)]; }), inn = o.map(p => mix(C, p, .84 + .16 * e)), m = inn.map((p, i) => mix(mix(C, mix(p, inn[(i + 1) % N], .5), .5), MID[i], e)), base = glad ? '#f7efe0' : '#f7b928';
    g.save(); g.shadowColor = '#2a130a66'; g.shadowBlur = 8 * z; g.shadowOffsetY = 5 * z; poly(g, o, glad ? '#d9cdb8' : '#33272a'); g.restore();
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, side = i < 1 || i > 10 ? 9 : i < 5 ? -13 : i < 9 ? -4 : 7, s = n => shadeHex(base, side * (1 - e) + e * (26 * sin(i * 3.7 + n * 2.1) - 10)); poly(g, [m[i], inn[i], inn[j]], s(0)); poly(g, [m[i], inn[j], m[j]], s(1)); poly(g, [C, m[i], m[j]], s(2)); }
    if (e < .97) {   // the face
      g.save(); g.translate(100, 112 - 6 * e); g.scale(1 - .42 * e, 1 - .42 * e); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#33272a'; g.lineWidth = 5.5; const line = (...p) => { g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.stroke(); }, blink = t % 3.4 < .13;
      for (const s of [-1, 1]) {
        if (glad) { g.beginPath(); g.arc(s * 21, 2, 9, PI * 1.1, PI * 1.9); g.stroke(); } else if (k > .55) { line([s * 30, -10], [s * 14, -1], [s * 30, 8]); } else if (blink) line([s * 30, 0], [s * 13, 0]);
        else { const r = 12 + 5 * k; g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 21, 0, r, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#33272a'; g.beginPath(); g.arc(s * 21 + 3 * sin(t * .9), 5, 5.5 - 2 * k, 0, 7); g.fill(); g.lineWidth = 5.5; line([s * 33, -19 - 8 * k], [s * 15, -25 - 12 * k]); }
      }
      g.beginPath(); if (glad) g.arc(0, 14, 15, PI * .12, PI * .88); else if (k > .05) g.ellipse(0, 32, 9 + 4 * k, 7 + 9 * k, 0, 0, 7); else for (let x = -18; x <= 18; x += 2) g.lineTo(x, 31 + 3.2 * sin(x * .5 + t * 5)); glad || k <= .05 ? g.stroke() : g.fill();
      if (!glad && k < .5) { const u = t * .55 % 1; g.globalAlpha = sin(u * PI); g.fillStyle = '#7fc4ea'; g.beginPath(); const x = 47 + 9 * u, y = -14 + 34 * u; g.moveTo(x, y - 9); g.quadraticCurveTo(x + 8, y + 5, x, y + 6); g.quadraticCurveTo(x - 8, y + 5, x, y - 9); g.fill(); } g.restore();
    }
  }
  function fall(cv, floor, cue, done) {
    const b = cv.getBoundingClientRect(), T = floor.getBoundingClientRect(), r = b.height * .3; cv.className = 'ball'; cv.style.width = b.width + 'px'; cv.style.height = b.height + 'px'; document.querySelector('#modal').append(cv); let x = b.x, y = b.y, vx = 0, vy = -260, turn = 0, was = performance.now(), hit = 0; const mid = b.height * .56;
    const step = now => { if (!cv.isConnected) return; const dt = min(.034, (now - was) / 1000); was = now; vy += 2300 * dt; x += vx * dt; y += vy * dt; turn += vx * dt / 60; if (hit < 2 && vy > 0 && y + mid + r > T.top) { y = T.top - mid - r; vy = hit ? -230 : -max(330, min(560, vy * .5)); vx = hit ? 190 : 120; hit++; cue('bounce', 1); if (!calm()) floor.animate([{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'none' }], { duration: 190 }); } cv.style.transform = `translate(${x}px,${y}px) rotate(${turn}rad)`; if (y > innerHeight + 40) { cv.remove(); return done(); } requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  // cv: the sign. hold: the button to keep pressed. keep: the other one. done runs once, when it is a ball
  function arm(cv, hold, keep, cue, gone, done) {
    let k = 0, down = false, over = false, was = performance.now(), sure = false, short = 0, finger = -1e4; const t0 = was, word = hold.querySelector('span'), press = on => { if (over || down === on) return; down = on; if (on) { short = performance.now(); cue('crumple'); if (calm()) k = max(k, .001); } else if (performance.now() - short < 350) { word.textContent = 'Keep holding'; } };
    hold.onpointerdown = e => { finger = performance.now(); if (e.button) return; try { hold.setPointerCapture(e.pointerId); } catch { } press(true); }; hold.onpointerup = hold.onpointercancel = hold.onlostpointercapture = () => { finger = performance.now(); press(false); }; hold.oncontextmenu = e => e.preventDefault();
    hold.onkeydown = e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!e.repeat) press(true); }; hold.onkeyup = hold.onblur = () => press(false);
    // a screen reader cannot hold a button, so there it takes two presses
    hold.onclick = e => { if (e.detail || over || performance.now() - finger < 1500) return; if (sure) k = 1; else { sure = true; word.textContent = 'Press again to reset'; } };
    let half = false; const step = now => { if (!cv.isConnected || over) return; const dt = min(.05, (now - was) / 1000); was = now; if (k < 1) k = max(0, min(1, k + (down ? dt / HOLD : -dt / .5))); if (k > .5 && !half) { half = true; cue('crumple'); } if (!k) half = false; hold.style.setProperty('--k', k); sign(cv, k, calm() ? 1 : (now - t0) / 1000);
      if (k >= 1) { over = true; sign(cv, 1, 0); cue('crumple'); gone(); if (calm()) return done(); return fall(cv, keep, cue, done); } requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  return { sign, arm };
})();
