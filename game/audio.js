/* All sound is made here, live: a slow lo-fi beat and paper noises. No recordings. */
const Sound = (() => {
  let ac, musicBus, fxBus, noise, timer, step = 0, next = 0, vol = { music: .5, fx: .8 };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function makeNoise(c) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function env(c, t, peak, a, d, out) { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(out); return g; }
  function tone(c, t, f, type, peak, a, d, out, det = 0) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(env(c, t, peak, a, d, out)); o.start(t); o.stop(t + a + d + .05); return o; }
  function hiss(c, nb, t, kind, f, q, peak, a, d, out) { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = nb; b.type = kind; b.frequency.setValueAtTime(f, t); b.Q.value = q; s.connect(b); b.connect(env(c, t, peak, a, d, out)); s.start(t, Math.random()); s.stop(t + a + d + .05); return b; }
  // ---- music
  const A = [[50, 60, 64, 65, 69], [43, 59, 64, 65, 69], [48, 59, 62, 64, 67], [45, 55, 60, 64, 71]], B = [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [50, 57, 60, 64, 65], [43, 57, 59, 62, 65]];
  const SCALE = [72, 74, 76, 79, 81, 84], S16 = 60 / 74 / 4;
  let lick = [];
  function warm(c, out) {                                   // tape-ish colour for the whole band
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; lp.Q.value = .3;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; lp.connect(comp); comp.connect(out);
    const b = c.createBuffer(1, c.sampleRate * 5, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() - .5) * .006 + (Math.random() < .00009 ? (Math.random() - .5) * .5 : 0);
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(comp); s.start(); return lp;
  }
  function sixteenth(c, nb, n, t0, out) {
    const bar = n / 16 | 0, s = n % 16, t = t0 + (s % 2 ? S16 * .28 : 0), sect = (bar / 8 | 0) % 2 ? B : A, ch = sect[bar % 4], quiet = bar % 16 < 2, r = Math.random;
    if (s === 0 || (s === 10 && bar % 2)) ch.slice(1).forEach((m, i) => { const v = (s ? .035 : .06), tt = t + i * .016; tone(c, tt, hz(m), 'sine', v, .012, 2.2, out, -6 + r() * 5); tone(c, tt, hz(m), 'triangle', v * .35, .01, 1.1, out, 6); tone(c, tt, hz(m + 12), 'sine', v * .22, .004, .35, out); });
    if (s === 0 || s === 7 || (s === 11 && r() < .5)) tone(c, t, hz(ch[0] - (ch[0] > 47 ? 12 : 0)), 'triangle', s ? .13 : .2, .012, s ? .28 : .6, out);
    if (!quiet) {
      if (s === 0 || s === 10 || (s === 3 && bar % 4 === 3)) { const k = tone(c, t, 120, 'sine', .42, .003, .22, out); k.frequency.exponentialRampToValueAtTime(42, t + .1); }
      if (s === 4 || s === 12) { hiss(c, nb, t + .008, 'bandpass', 1700, .7, .26, .002, .15, out); tone(c, t + .008, 185, 'triangle', .1, .002, .08, out); }
      if (s % 2 === 0 || r() < .16) hiss(c, nb, t, 'highpass', 6500, .5, s % 4 === 2 ? .075 : .04, .001, .045, out);
    }
    if (n % 64 === 0) { lick = []; let p = 1 + r() * 4 | 0; for (let i = 0; i < 5 + r() * 3; i++) { p = Math.max(0, Math.min(5, p + [-2, -1, -1, 1, 1, 2][r() * 6 | 0])); lick.push([[2, 6, 8, 14, 18, 22, 24, 30][i], SCALE[p]]); } }
    if (bar % 4 < 2 && bar % 16 >= 4) for (const [at, m] of lick) if (at === n % 32) { tone(c, t, hz(m), 'triangle', .045, .006, .7, out, -8); tone(c, t + S16 * 3, hz(m), 'sine', .014, .006, .7, out); }
  }
  function pump() { while (next < ac.currentTime + .35) { sixteenth(ac, noise, step++, next, musicBus.in); next += S16; } }
  function start() {                                        // call from a tap or key press
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); noise = makeNoise(ac); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 16; lim.attack.value = .002; lim.connect(ac.destination); musicBus = ac.createGain(); musicBus.connect(lim); musicBus.in = warm(ac, musicBus); fxBus = ac.createGain(); fxBus.connect(lim); set(vol); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (vol.music > 0 && !timer) { next = ac.currentTime + .1; timer = setInterval(pump, 90); }
  }
  function set(v) { vol = { ...vol, ...v }; if (!ac) return; musicBus.gain.setTargetAtTime(vol.music * 2.8, ac.currentTime, .08); fxBus.gain.setTargetAtTime(vol.fx, ac.currentTime, .02); if (!vol.music) { clearInterval(timer); timer = 0; } }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { clearInterval(timer); timer = 0; ac.suspend(); } else start(); });
  // ---- paper sounds
  const fx = {
    flap: (d = 0) => { const t = ac.currentTime + d, f = 1500 + Math.random() * 1700, b = hiss(ac, noise, t, 'bandpass', f, .9, .10 + Math.random() * .06, .012, .07, fxBus); b.frequency.exponentialRampToValueAtTime(f * .5, t + .09); hiss(ac, noise, t + .06, 'lowpass', 420, .4, .16, .002, .05, fxBus); },
    pick: () => { const t = ac.currentTime, b = hiss(ac, noise, t, 'bandpass', 2400, 1.1, .16, .02, .11, fxBus); b.frequency.linearRampToValueAtTime(5200, t + .12); },
    no: () => { hiss(ac, noise, ac.currentTime, 'lowpass', 300, .6, .3, .002, .07, fxBus); },
    undo: () => { const t = ac.currentTime, b = hiss(ac, noise, t, 'bandpass', 3600, 1, .18, .03, .14, fxBus); b.frequency.exponentialRampToValueAtTime(1100, t + .16); },
    hint: () => [76, 83].forEach((m, i) => tone(ac, ac.currentTime + i * .11, hz(m), 'sine', .14, .005, .6, fxBus)),
    star: (d, i) => { const t = ac.currentTime + d; tone(ac, t, hz([72, 76, 79][i]), 'sine', .2, .004, .8, fxBus); tone(ac, t, hz([84, 88, 91][i]), 'triangle', .06, .004, .4, fxBus); },
    win: () => { for (let i = 0; i < 9; i++) fx.flap(i * .09 + Math.random() * .03); },
    gift: d => [67, 72, 76, 79, 84].forEach((m, i) => tone(ac, ac.currentTime + d + i * .07, hz(m), 'sine', .13, .004, .9, fxBus))
  };
  const play = (k, ...a) => { if (ac && ac.state === 'running' && vol.fx) fx[k](...a); };
  return { start, set, play, _test: { makeNoise, warm, sixteenth, S16 } };
})();
