const U = require('./player.js'); let bad = 0; const ok = (c, w) => { if (!c) { bad++; console.log('FAIL', w); } };
ok(U.nextLoop('loop-a') === 'loop-b' && U.nextLoop('loop-b') === 'loop-a', 'loops alternate');
let last = null, repeats = 0, seen = new Set(); for (let i = 0; i < 500; i++) { const n = U.pick(U.GROUPS.crease, last); if (n === last) repeats++; seen.add(n); last = n; } ok(repeats === 0, 'no immediate repeat'); ok(seen.size === 2, 'both variants used');
const made = []; const fake = src => { const a = { src, volume: 1, currentTime: 0, duration: 20, loop: false, paused: true, play() { this.paused = false; }, pause() { this.paused = true; } }; made.push(a); return a; };
const s = U.create({ make: fake, ext: '.m4a' }); const first = s.startMusic(); ok(U.LOOPS.includes(first), 'starts on a loop'); ok(s.startMusic() === first, 'second start does nothing');
const a0 = made.find(a => a.src.includes(first)); a0.currentTime = 15; // within 6.5 s of the end of 20 s
setTimeout(() => { ok(s.now() === U.nextLoop(first), 'crossfades into the other loop'); const b = made.find(a => a.src.includes(s.now())); ok(!b.paused, 'second loop playing');
  const f = s.play('crease'), g = s.play('crease'); ok(f !== g, 'effect varies'); s.setFx(false); ok(s.play('tap') === null, 'effects off is silent'); s.stopMusic(); console.log(bad ? bad + ' failures' : 'player: all checks pass'); process.exit(bad ? 1 : 0); }, 800);
