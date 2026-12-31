/* Sound player for Unfold: rotates the two calm loops and varies the paper effects. Plain script; also loads in node for tests.
   Music: starts on a random loop, crossfades into the other near its end, then back, so a long session never settles on one tune.
   Effects: a name like 'crease' or 'tap' picks one of its variants (never the one just played) with a tiny random pitch change. */
const UnfoldSound = (() => {
  const LOOPS = ['loop-a', 'loop-b'], FADE = 6, GROUPS = { crease: ['crease', 'crease-2'], tap: ['tap', 'tap-2'] };
  const pick = (list, last, rnd = Math.random) => list.length < 2 ? list[0] : list.filter(x => x !== last)[rnd() * (list.length - 1) | 0];
  const nextLoop = (cur, loops = LOOPS) => loops[(loops.indexOf(cur) + 1) % loops.length];
  function create({ base = 'sound/', ext = '.m4a', make = src => new Audio(src), rnd = Math.random, music = true, fx = true, vol = { music: .5, fx: .8 } } = {}) {
    let cur = null, timer = null, name = null, on = false; const last = {}, cache = {};
    const track = n => cache[n] || (cache[n] = Object.assign(make(base + n + ext), { preload: 'auto' }));
    const ramp = (a, from, to, s, done) => { const t0 = Date.now(), id = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / (s * 1000)); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) { clearInterval(id); done && done(); } }, 100); };
    function play(n, fadeIn) {
      const a = track(n); a.loop = false; a.currentTime = 0; a.volume = fadeIn ? 0 : vol.music; a.play && a.play(); if (fadeIn) ramp(a, 0, vol.music, FADE);
      const prev = cur; cur = a; name = n; if (prev && prev !== a) ramp(prev, prev.volume, 0, FADE, () => prev.pause());
      clearInterval(timer); timer = setInterval(() => { if (a.duration && a.duration - a.currentTime <= FADE + .5) { clearInterval(timer); play(nextLoop(name), true); } }, 500);
    }
    return {
      startMusic() { if (!music || on) return name; on = true; play(pick(LOOPS, null, rnd)); return name; },
      stopMusic() { on = false; clearInterval(timer); if (cur) ramp(cur, cur.volume, 0, 1, () => cur && cur.pause()); },
      setMusic(v) { music = v; if (!v) this.stopMusic(); else this.startMusic(); },
      setFx(v) { fx = v; },
      play(effect) { if (!fx) return null; const n = GROUPS[effect] ? pick(GROUPS[effect], last[effect], rnd) : effect; last[effect] = n; const a = make(base + n + ext); a.volume = vol.fx; a.playbackRate = .97 + rnd() * .06; a.play && a.play(); return n; },
      now: () => name,
    };
  }
  return { create, pick, nextLoop, LOOPS, GROUPS };
})();
if (typeof module !== 'undefined') module.exports = UnfoldSound;
