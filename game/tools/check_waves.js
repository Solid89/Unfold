// Rapid taps: colours must spread side by side, never jump, and always end on the right sheet, on every level and with every kind of paper. node check_waves.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), at = f => path.join(__dirname, '..', f);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log(e.stack); }); await p.setContent('<canvas></canvas>');
  for (const f of ['engine', 'levels', 'ladder', 'extra', 'more', 'papers', 'board']) await p.addScriptTag({ content: fs.readFileSync(at(f + '.js'), 'utf8') });
  const r = await p.evaluate(() => {
    window.Sound = { play() { } }; let clock = 1000; performance.now = () => clock; window.requestAnimationFrame = () => 1; const out = { games: 0, taps: 0, wrong: 0, jumps: 0, together: 0, slowest: 0, ends: 0 };
    [...LADDER.flatMap(s => s.levels).map(l => l[0]), ...WORLDS.slice(7).flatMap(w => w.puzzles.map(p => p[1])), ...Object.values(SEASONS).flat().map(p => p[0]), ...WEEKENDS.slice(0, 40).map(w => w[2][0])].forEach((src, g) => {
      const bd = new Board(document.querySelector('canvas'), {}); bd.calm = false; bd.size(6); const b = Engine.build(src); let col = b.col.slice(), done = 0; const veil = new Set(b.veil); bd.set(b, col, veil); out.games++;
      const run = ms => { for (const to = clock + ms; clock < to;) { clock += 16; const was = bd.col.slice(), n = bd.flaps.length; bd.raf = 0; bd.draw(clock); const ch = bd.col.filter((c, i) => c !== was[i]).length; if (ch > 40) out.jumps++; if (new Set(bd.flaps.filter(f => f.on).map(f => f.wave)).size > 1) out.together++; } };
      const taps = 3 + g % 4; for (let k = 0; k < taps; k++) {
        let t, c, tries = 0; do { t = Math.random() * 240 | 0; c = b.paints[Math.random() * b.paints.length | 0]; } while ((Engine.special(col[t]) || col[t][0] === c || veil.has(t)) && ++tries < 500); if (tries >= 500) break;
        const seen = bd.col.slice(), old = new Set(bd.flaps); col = bd.move(col, t, c, veil, k === taps - 1 ? () => { done++; } : null, 560); bd.flaps.forEach(f => { if (!old.has(f)) f.wave = k; }); out.taps++;
        if (bd.col.some((x, i) => x !== seen[i])) out.jumps++; run([60, 250, 600, 1200][Math.random() * 4 | 0]);
      }
      const t0 = clock; while (bd.flaps.length && clock - t0 < 30000) run(16); run(32); out.slowest = Math.max(out.slowest, clock - t0); if (bd.col.some((x, i) => x !== col[i])) out.wrong++; if (veil.size !== bd.veil.size || [...veil].some(i => !bd.veil.has(i))) out.wrong++; if (done === 1) out.ends++;
    }); return out;
  });
  await b.close(); console.log(JSON.stringify(r)); if (bad || r.wrong || r.jumps || !r.together || r.ends !== r.games) { console.log('FAILED'); process.exit(1); } console.log('colors run side by side and always end right');
})();
