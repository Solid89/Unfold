/* Paper sheets that move as paper does.
   open(card)        a card fades in and unfolds, the opposite of a fold: folded flat and standing up, it opens out like a letter.
   snap(card), turn(snap, card)   a sheet turns over and is smaller on its back: the settings sheet becomes the privacy page and back, no fade.
   toss(card, ...)   a sheet crumples into a ball, drops onto the menu bar, bounces and rolls off, as a lost star does.
   Each works on pictures of the card (copies of it, with the canvases copied over) so the real card, its buttons and its stars are never moved. */
const Sheet = (() => {
  const { PI, sin, min, max } = Math, ease = x => (x = max(0, min(1, x))) * x * (3 - 2 * x), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || self.__noSheet === true;   // __noSheet: the test runs switch these off, apart from their own checks
  const el = (css, ...kids) => { const d = document.createElement('div'); d.style.cssText = css; d.append(...kids); return d; };
  // a picture of a card, at this size and place (its top at `top` inside a box that cuts it off)
  function copy(src, w, h, top = 0) {
    const c = src.cloneNode(true); c.inert = true; c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.setAttribute('aria-hidden', 'true'); c.style.cssText = `position:absolute;left:0;top:${top}px;width:${w}px;height:${h}px;margin:0;animation:none;visibility:visible;transform:none`;
    const a = src.querySelectorAll('canvas'), b = c.querySelectorAll('canvas'); a.forEach((s, i) => { try { b[i].getContext('2d').drawImage(s, 0, 0); } catch { } }); return c;
  }
  const run = (secs, step, end) => { const t0 = performance.now(); let over = false; const done = () => { if (!over) { over = true; end(); } }; const f = now => { if (over) return; const u = (now - t0) / 1000 / secs; if (u >= 1) { step(1); return done(); } step(u); requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(done, secs * 1000 + 400); return done; };
  const host = () => document.getElementById('modal');

  // ---- opening: four panels hinged one under the other, zigzagging flat
  const PANELS = 4, OPEN = .6;
  function open(card, done) {
    try { return opening(card, done); } catch (e) { if (card) card.style.visibility = ''; document.querySelectorAll('.sheetfx').forEach(x => x.remove()); return 0; }   // whatever goes wrong, the real card must come back
  }
  function opening(card, done) {
    if (!card || calm()) return 0;
    card.style.animation = 'none'; card.style.visibility = 'hidden'; const r = card.getBoundingClientRect(); if (!r.height) return 0; const W = r.width, H = r.height, h = H / PANELS;   // measured once the card's own tilt-in animation is off, or its box is skewed
    // flat pictures only (no 3D layers, no nested transforms): an accordion seen head-on has every panel foreshortened by the same amount, cos(a), stacked one under the other
    const wrap = el(`position:fixed;left:${r.left}px;top:${r.top}px;width:${W}px;height:${H}px;z-index:6;pointer-events:none`), ps = [];
    for (let k = 0; k < PANELS; k++) {
      const shade = el('position:absolute;inset:0;background:#2a130a;opacity:0'), pic = el(`position:absolute;left:0;top:0;width:${W}px;height:${h}px;overflow:hidden;transform-origin:0 0`, copy(card, W, H, -k * h), shade), box = el(`position:absolute;left:0;top:0;width:${W}px;height:${h}px;overflow:hidden`, pic);
      wrap.append(box); ps.push({ box, pic, shade });
    }
    wrap.className = 'sheetfx'; host().append(wrap);
    run(OPEN, u => {
      const a = (1 - ease(u)) * 1.25, c = Math.cos(a), hh = h * c; wrap.style.opacity = min(1, u * 3.2);
      ps.forEach((q, k) => { const top = k * hh; q.box.style.transform = `translateY(${top}px)`; q.box.style.height = hh + (k < PANELS - 1 ? 1 : 0) + 'px'; q.pic.style.transform = `scaleY(${c})`; q.shade.style.opacity = (.1 + .26 * (k % 2)) * sin(min(1, a / 1.25) * PI / 2); });   // one extra pixel under each panel so no hairline shows between them
    },
      () => { wrap.remove(); card.style.visibility = ''; if (done) done(); });
    return OPEN;
  }

  // ---- turning over: strips of the sheet turn one after another; the other side is another, smaller sheet
  const STRIPS = 5, TURN = .8, LAG = .09, SPAN = .6;
  const snap = card => ({ node: copy(card, card.offsetWidth, card.offsetHeight), rect: card.getBoundingClientRect() });
  function turn(from, card, done) {
    try { return turning(from, card, done); } catch (e) { if (card) card.style.visibility = ''; document.querySelectorAll('.sheetfx').forEach(x => x.remove()); return 0; }
  }
  function turning(from, card, done) {
    if (!from || !card || calm()) return 0;
    card.style.animation = 'none'; const a = from.rect, b = card.getBoundingClientRect(), W = b.width, N = STRIPS, ha = a.height / N, hb = b.height / N; if (!a.height || !b.height) return 0;
    card.style.visibility = 'hidden';
    // flat pictures again: a strip turning about its top edge is, head-on, a strip that shrinks to nothing and comes back on the other side of that edge
    const wrap = el('position:fixed;inset:0;z-index:6;pointer-events:none'), strips = [];
    for (let k = 0; k < N; k++) {
      const fs = el('position:absolute;inset:0;background:#2a130a;opacity:0'), bs = el('position:absolute;inset:0;background:#2a130a;opacity:0');
      const fh = el(`position:absolute;left:0;top:0;width:${W}px;height:${ha}px;transform-origin:0 0;overflow:hidden`, copy(from.node, W, a.height, -k * ha)), bh = el(`position:absolute;left:0;top:0;width:${W}px;height:${hb}px;transform-origin:0 0;overflow:hidden`, copy(card, W, b.height, -k * hb));
      const front = el(`position:absolute;left:${b.left}px;top:0;width:${W}px;overflow:hidden`, fh, fs), back = el(`position:absolute;left:${b.left}px;top:0;width:${W}px;overflow:hidden;display:none`, bh, bs);
      wrap.append(front, back); strips.push({ front, back, fh, bh, fs, bs });
    }
    wrap.className = 'sheetfx'; host().append(wrap); const total = (N - 1) * LAG + SPAN;
    run(TURN, u => {
      const e = ease(u), top = a.top + (b.top - a.top) * e, h = ha + (hb - ha) * e;
      strips.forEach((s, k) => {
        const t = ease((u * total - k * LAG) / SPAN), ang = t * PI, c = Math.cos(ang), ac = Math.abs(c), y = top + k * h, vis = h * ac + (k < N - 1 ? 1 : 0);
        s.front.style.display = c >= 0 ? '' : 'none'; s.back.style.display = c >= 0 ? 'none' : '';
        if (c >= 0) { s.front.style.transform = `translateY(${y}px)`; s.front.style.height = vis + 'px'; s.fh.style.transform = `scaleY(${ac * h / ha})`; } else { s.back.style.transform = `translateY(${y - h * ac}px)`; s.back.style.height = vis + 'px'; s.bh.style.transform = `scaleY(${ac * h / hb})`; }
        s.fs.style.opacity = s.bs.style.opacity = .5 * sin(ang);
      });
    },
      () => { wrap.remove(); card.style.visibility = ''; if (done) done(); });
    return TURN;
  }

  // ---- thrown away: the sheet crumples into a ball, drops onto the button beneath it, bounces, and rolls off
  const CRUMPLE = .5, G = 2300;
  function toss(card, target, cue) {
    if (!card || calm()) return false; const list = [].concat(target || []).filter(Boolean);
    const r = card.getBoundingClientRect(); if (!r.height) return false; const size = 96, cx = r.left + r.width / 2, cy = r.top + r.height / 2, pic = copy(card, r.width, r.height), out = cx < innerWidth / 2 ? 1 : -1;
    const g = el(`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:6;pointer-events:none;transform-origin:50% 50%`, pic); g.className = 'sheetfx'; document.body.append(g);
    const from = 'polygon(0 0, 50% 0, 100% 0, 100% 50%, 100% 100%, 50% 100%, 0 100%, 0 50%)', mid = 'polygon(7% 5%, 46% 11%, 93% 3%, 88% 52%, 96% 95%, 52% 88%, 5% 97%, 11% 47%)', ball = 'polygon(30% 22%, 52% 28%, 72% 20%, 70% 52%, 74% 76%, 50% 72%, 26% 78%, 30% 50%)';
    cue('crumple');
    const a = g.animate([{ transform: 'none', clipPath: from, filter: 'brightness(1)' }, { transform: 'scale(.62, .5) rotate(-7deg)', clipPath: mid, filter: 'brightness(.88)', offset: .45 }, { transform: 'scale(.2) rotate(38deg)', clipPath: ball, filter: 'brightness(.8)' }], { duration: CRUMPLE * 1000, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' });
    let thrown = false; const go = () => { if (thrown) return; thrown = true; g.remove(); drop(cx, cy, size, list, cue, out); }; a.onfinish = go; setTimeout(go, CRUMPLE * 1000 + 250);   // once only: the animation ending and the timer behind it must not each throw a ball
    return true;
  }
  function drop(x, y, size, tg, cue, out) {
    const ball = document.createElement('canvas'); ball.width = ball.height = 180; ball.className = 'tossed'; ball.style.cssText = `position:fixed;left:0;top:0;width:${size}px;height:${size}px;z-index:7;pointer-events:none;filter:drop-shadow(1px 4px 3px #2a130a66)`; Stars.ball(ball); document.body.append(ball);
    const r = size * .2, chain = tg.length > 1; let was = performance.now(), vy = -230, vx = 0, turnR = 0, spin = out * 4, bounces = 0, flat = 0, ti = 0, target = tg[0]; const T0 = target && target.getBoundingClientRect(), fall = T0 ? max(20, T0.top - r - y) : innerHeight - y, time = (-vy + Math.sqrt(vy * vy + 2 * G * fall)) / G; vx = T0 ? (T0.x + T0.width * (.5 - out * .12) - x) / time : out * 60;
    const step = now => { if (!ball.isConnected) return; const dt = min(.034, (now - was) / 1000); was = now;
      for (let n = 0; n < 2; n++) { const h = dt / 2, T = target && target.isConnected && target.getBoundingClientRect(), before = y; vy += G * h; x += vx * h; y += vy * h; turnR += spin * h;
        if (T && (chain || bounces < 4) && vy > 0 && before <= T.top - r + 6 && y >= T.top - r && x > T.left - r * .5 && x < T.right + r * .5) { y = T.top - r; const hard = vy, hit = target; vy = -max(150, min(620, vy * (bounces ? .52 : .46))); vx = out * (105 + 12 * bounces); spin = out * (7 + Math.random() * 4); flat = 1; bounces++; cue('bounce', min(1, hard / 1300));
          if (chain) { const nx = tg[++ti], N = nx && nx.isConnected && nx.getBoundingClientRect(); vy = -max(300, min(560, hard * .5)); if (N) { const tt = (-vy + Math.sqrt(vy * vy + 2 * G * max(10, N.top - r - y))) / G; vx = (N.left + N.width / 2 - x) / tt; } else vx = out * 130; target = N ? nx : null; }   // one bounce on each, in turn, then away
          hit.animate([{ transform: 'none' }, { transform: `translateY(${min(5, hard / 220)}px)` }, { transform: 'none' }], { duration: 190, easing: 'ease-out' }); } }
      flat *= Math.exp(-dt * 14); ball.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) scale(${1 + flat * .16},${1 - flat * .24}) rotate(${turnR}rad)`; if (y > innerHeight + size) return ball.remove(); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  return { open, snap, turn, toss, _test: { PANELS, STRIPS } };
})();
