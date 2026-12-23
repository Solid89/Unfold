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
  const SCALE = [72, 74, 76, 79, 81, 84];
  // Every world has its own key, tempo, lead sound and air. drums 0 = none.
  const SCENES = {
    home: {}, shapes: { bpm: 76 }, garden: { key: 2, bpm: 70, air: 'rain', extra: 'birds' }, palace: { key: -2, bpm: 72, lead: 'pluck', air: 'hush', extra: 'bell' },
    kitchen: { key: 5, bpm: 80, air: 'simmer', extra: 'clink' }, woodland: { key: -3, bpm: 68, air: 'wind', extra: 'owl' }, glass: { key: 4, bpm: 66, air: 'hush', extra: 'chime', lead: 'glass' },
    ocean: { key: -5, bpm: 64, air: 'waves', lead: 'glass' }, lights: { key: 0, bpm: 72, air: 'wind', extra: 'chime', lead: 'glass' }, blossom: { key: 3, bpm: 72, extra: 'birds', air: 'hush', lead: 'pluck' },
    midsummer: { key: 5, bpm: 78, extra: 'birds', air: 'waves' }, harvest: { key: -4, bpm: 68, air: 'wind', extra: 'owl' }, relax: { key: -2, bpm: 58, air: 'rain', drums: 0, lead: 'glass' },
    m1: { key: 1, bpm: 62, air: 'wind', extra: 'chime', lead: 'glass', drums: 0 }, m2: { key: -2, bpm: 68, air: 'waves', extra: 'bell', lead: 'pluck' }, m3: { key: 4, bpm: 70, air: 'hush', extra: 'birds', lead: 'pluck' }, m4: { key: 7, bpm: 78, air: 'wind', extra: 'birds' },
    m5: { key: 2, bpm: 60, air: 'hush', extra: 'chime', lead: 'pluck' }, m6: { key: 5, bpm: 76, air: 'waves', extra: 'birds' }, m7: { key: -6, bpm: 56, air: 'waves', extra: 'chime', lead: 'glass', drums: 0 }, m8: { key: -1, bpm: 72, air: 'waves', lead: 'pluck' },
    m9: { key: -3, bpm: 64, air: 'wind', extra: 'owl', lead: 'glass' }, m10: { key: -5, bpm: 70, air: 'wind', extra: 'owl', lead: 'pluck' }, m11: { key: 3, bpm: 66, air: 'rain', extra: 'clink' }, m12: { key: 0, bpm: 60, air: 'wind', extra: 'bell', lead: 'glass' },
    m13: { key: -4, bpm: 56, air: 'wind', extra: 'chime', lead: 'glass', drums: 0 }, m14: { key: 6, bpm: 80, air: 'hush', extra: 'clink', lead: 'pluck' }, m15: { key: 2, bpm: 82, air: 'wind', extra: 'birds', lead: 'pluck' }, m16: { key: -1, bpm: 64, air: 'rain', extra: 'birds' },
    m17: { key: 3, bpm: 62, air: 'wind', extra: 'bell', lead: 'glass' }, m18: { key: 5, bpm: 80, air: 'hush', extra: 'clink' }, m19: { key: 1, bpm: 74, air: 'waves', extra: 'bell', lead: 'pluck' }, m20: { key: -5, bpm: 60, air: 'waves', extra: 'bell', lead: 'glass' },
    m21: { key: 4, bpm: 84, air: 'wind', extra: 'clink', lead: 'pluck' }, m22: { key: -3, bpm: 68, air: 'wind', extra: 'owl', lead: 'glass' }, m23: { key: -2, bpm: 58, air: 'hush', extra: 'birds', lead: 'glass', drums: 0 }, m24: { key: 0, bpm: 70, air: 'hush', extra: 'chime', lead: 'pluck' },
    quilt: { key: 1, bpm: 70, air: 'hush', extra: 'clink', lead: 'pluck' }, sky: { key: -1, bpm: 58, air: 'wind', extra: 'chime', lead: 'glass', drums: 0 }, desert: { key: -6, bpm: 74, air: 'wind', extra: 'bell', lead: 'pluck' }, snow: { key: 3, bpm: 64, air: 'wind', extra: 'chime', lead: 'glass' },
    carnival: { key: 6, bpm: 86, air: 'hush', extra: 'bell', lead: 'pluck' }, music: { key: 0, bpm: 82, extra: 'clink', lead: 'pluck' }, clock: { key: -2, bpm: 78, air: 'hush', extra: 'tick', lead: 'pluck' }, city: { key: -4, bpm: 80, air: 'rain', extra: 'clink' }, story: { key: 2, bpm: 66, air: 'hush', extra: 'chime', lead: 'glass' }, volcano: { key: -7, bpm: 72, air: 'simmer', extra: 'bell' }
  };
  let scene = SCENES.home, airStop = null, sceneName = 'home', lick = [];
  function air(c, nb, kind, out) {                          // returns a function that fades it out
    if (!kind) return null; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
    s.buffer = nb; s.loop = true; const [t1, fr, t2, fr2, lev, rate, dep] = { rain: ['highpass', 900, 'lowpass', 6500, .05, .07, .012], waves: ['lowpass', 620, 'highpass', 60, .16, .09, .13], wind: ['bandpass', 380, 'lowpass', 900, .16, .06, .1], simmer: ['bandpass', 240, 'lowpass', 700, .12, 3.1, .03], hush: ['lowpass', 500, 'highpass', 90, .035, .05, .015] }[kind];
    f.type = t1; f.frequency.value = fr; f2.type = t2; f2.frequency.value = fr2; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(lev, c.currentTime + 2.5); lfo.frequency.value = rate; lg.gain.value = dep; lfo.connect(lg); lg.connect(g.gain);
    s.connect(f); f.connect(f2); f2.connect(g); g.connect(out); s.start(); lfo.start(); return () => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .5); lg.gain.setTargetAtTime(0, t, .3); s.stop(t + 3); lfo.stop(t + 3); };
  }
  const extras = {
    birds: (c, nb, t, o) => { const f = 2300 + Math.random() * 1400; for (let i = 0; i < 2 + Math.random() * 3; i++) { const q = tone(c, t + i * .13, f, 'sine', .022, .01, .07, o); q.frequency.linearRampToValueAtTime(f * (1.15 + Math.random() * .2), t + i * .13 + .06); } },
    owl: (c, nb, t, o) => { for (const d of [0, .34, .55]) { const q = tone(c, t + d, 392, 'sine', .035, .05, .24, o); q.frequency.linearRampToValueAtTime(360, t + d + .25); } },
    bell: (c, nb, t, o) => [1, 2.76, 5.4].forEach((k, i) => tone(c, t, 330 * k, 'sine', .035 / (i + 1), .004, 2.6 / (i + 1), o)),
    clink: (c, nb, t, o) => [0, .09].forEach(d => tone(c, t + d, 2700 + Math.random() * 500, 'sine', .016, .002, .16, o)),
    tick: (c, nb, t, o) => { for (let i = 0; i < 6; i++) tone(c, t + i * .5, i % 2 ? 1500 : 1900, 'triangle', .02, .001, .04, o); },
    chime: (c, nb, t, o) => { for (let i = 0; i < 4; i++) tone(c, t + i * .16, hz(84 + [0, 2, 4, 7, 9][Math.random() * 5 | 0] + (scene.key || 0)), 'sine', .018, .004, 1.6, o); }
  };
  function setScene(n) { const s = SCENES[n] || SCENES.home; if (n === sceneName) return; sceneName = n; scene = s; if (ac) { if (airStop) airStop(); airStop = air(ac, noise, s.air, musicBus); } }
  function warm(c, out) {                                   // tape-ish colour for the whole band
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; lp.Q.value = .3;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; lp.connect(comp); comp.connect(out);
    const b = c.createBuffer(1, c.sampleRate * 5, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() - .5) * .006 + (Math.random() < .00009 ? (Math.random() - .5) * .5 : 0);
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(comp); s.start(); return lp;
  }
  function sixteenth(c, nb, n, t0, out) {
    const S16 = 15 / (scene.bpm || 74), key = scene.key || 0, bar = n / 16 | 0, s = n % 16, t = t0 + (s % 2 ? S16 * .28 : 0), sect = (bar / 8 | 0) % 2 ? B : A, ch = sect[bar % 4], quiet = bar % 16 < 2, r = Math.random;
    if (s === 0 || (s === 10 && bar % 2)) ch.slice(1).forEach((m, i) => { const v = (s ? .035 : .06), tt = t + i * .016; tone(c, tt, hz(m + key), 'sine', v, .012, 2.2, out, -6 + r() * 5); tone(c, tt, hz(m + key), 'triangle', v * .35, .01, 1.1, out, 6); tone(c, tt, hz(m + key + 12), 'sine', v * .22, .004, .35, out); });
    if (s === 0 || s === 7 || (s === 11 && r() < .5)) tone(c, t, hz(ch[0] + key - (ch[0] > 47 ? 12 : 0)), 'triangle', s ? .13 : .2, .012, s ? .28 : .6, out);
    if (n % 32 === 20 && scene.extra && r() < .55) extras[scene.extra](c, nb, t + r(), out);
    if (!quiet && scene.drums !== 0) {
      if (s === 0 || s === 10 || (s === 3 && bar % 4 === 3)) { const k = tone(c, t, 120, 'sine', .42, .003, .22, out); k.frequency.exponentialRampToValueAtTime(42, t + .1); }
      if (s === 4 || s === 12) { hiss(c, nb, t + .008, 'bandpass', 1700, .7, .26, .002, .15, out); tone(c, t + .008, 185, 'triangle', .1, .002, .08, out); }
      if (s % 2 === 0 || r() < .16) hiss(c, nb, t, 'highpass', 6500, .5, s % 4 === 2 ? .075 : .04, .001, .045, out);
    }
    if (n % 64 === 0) { lick = []; let p = 1 + r() * 4 | 0; for (let i = 0; i < 5 + r() * 3; i++) { p = Math.max(0, Math.min(5, p + [-2, -1, -1, 1, 1, 2][r() * 6 | 0])); lick.push([[2, 6, 8, 14, 18, 22, 24, 30][i], SCALE[p]]); } }
    if (bar % 4 < 2 && bar % 16 >= 4) for (const [at, m] of lick) if (at === n % 32) { const f = hz(m + key); if (scene.lead === 'pluck') { tone(c, t, f, 'sawtooth', .02, .002, .28, out); tone(c, t, f, 'triangle', .05, .002, .5, out); } else if (scene.lead === 'glass') { tone(c, t, f, 'sine', .045, .01, 1.3, out); tone(c, t, f * 3, 'sine', .008, .004, .5, out); } else tone(c, t, f, 'triangle', .045, .006, .7, out, -8); tone(c, t + S16 * 3, f, 'sine', .014, .006, .7, out); }
  }
  function pump() { while (next < ac.currentTime + .35) { sixteenth(ac, noise, step++, next, musicBus.in); next += 15 / (scene.bpm || 74); } }
  function start() {                                        // call from a tap or key press
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); noise = makeNoise(ac); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 16; lim.attack.value = .002; lim.connect(ac.destination); musicBus = ac.createGain(); musicBus.connect(lim); musicBus.in = warm(ac, musicBus); fxBus = ac.createGain(); fxBus.connect(lim); set(vol); airStop = air(ac, noise, scene.air, musicBus); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (vol.music > 0 && !timer) { next = ac.currentTime + .1; timer = setInterval(pump, 90); }
  }
  function set(v) { vol = { ...vol, ...v }; if (!ac) return; musicBus.gain.setTargetAtTime(vol.music * 2.8, ac.currentTime, .08); fxBus.gain.setTargetAtTime(vol.fx, ac.currentTime, .02); if (!vol.music) { clearInterval(timer); timer = 0; } }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { clearInterval(timer); timer = 0; ac.suspend(); } else start(); });
  // ---- paper sounds
  const fx = {
    flap: (d = 0) => { const t = ac.currentTime + d, f = 1500 + Math.random() * 1700, b = hiss(ac, noise, t, 'bandpass', f, .9, .10 + Math.random() * .06, .012, .07, fxBus); b.frequency.exponentialRampToValueAtTime(f * .5, t + .09); hiss(ac, noise, t + .06, 'lowpass', 420, .4, .16, .002, .05, fxBus); },
    tick: () => hiss(ac, noise, ac.currentTime, 'bandpass', 2600 + Math.random() * 900, 1.2, .07, .003, .035, fxBus),
    crumple: () => { for (let i = 0; i < 9; i++) hiss(ac, noise, ac.currentTime + i * .045 + Math.random() * .03, 'bandpass', 1800 + Math.random() * 3800, 1.4, .07 + Math.random() * .09, .004, .035 + Math.random() * .03, fxBus); },
    bounce: (v = 1) => { const t = ac.currentTime; hiss(ac, noise, t, 'lowpass', 520, .5, .1 + .2 * v, .002, .06, fxBus); hiss(ac, noise, t, 'bandpass', 2600, 1.2, .03 + .06 * v, .002, .03, fxBus); },
    pick: () => { const t = ac.currentTime, b = hiss(ac, noise, t, 'bandpass', 2400, 1.1, .16, .02, .11, fxBus); b.frequency.linearRampToValueAtTime(5200, t + .12); },
    boop: () => { const m = [72, 74, 76, 79, 81][Math.random() * 5 | 0] + (scene.key || 0), t = ac.currentTime; tone(ac, t, hz(m), 'sine', .16, .004, .5, fxBus); tone(ac, t + .1, hz(m + 7), 'sine', .1, .004, .6, fxBus); fx.flap(.02); },
    no: () => { hiss(ac, noise, ac.currentTime, 'lowpass', 300, .6, .3, .002, .07, fxBus); },
    undo: () => { const t = ac.currentTime, b = hiss(ac, noise, t, 'bandpass', 3600, 1, .18, .03, .14, fxBus); b.frequency.exponentialRampToValueAtTime(1100, t + .16); },
    hint: () => [76, 83].forEach((m, i) => tone(ac, ac.currentTime + i * .11, hz(m), 'sine', .14, .005, .6, fxBus)),
    star: (d, i) => { const t = ac.currentTime + d; tone(ac, t, hz([72, 76, 79][i]), 'sine', .2, .004, .8, fxBus); tone(ac, t, hz([84, 88, 91][i]), 'triangle', .06, .004, .4, fxBus); },
    win: (len = 1) => { for (let t = .1; t < len; t += .12) fx.flap(t + Math.random() * .03); },
    gift: d => [67, 72, 76, 79, 84].forEach((m, i) => tone(ac, ac.currentTime + d + i * .07, hz(m), 'sine', .13, .004, .9, fxBus))
  };
  const play = (k, ...a) => { if (ac && ac.state === 'running' && vol.fx) fx[k](...a); };
  return { start, set, play, scene: setScene, _test: { makeNoise, warm, sixteenth, air, SCENES, use: n => scene = SCENES[n] } };
})();
