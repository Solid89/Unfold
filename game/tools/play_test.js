// Plays the real game in a phone-sized browser. Needs Playwright. node play_test.js [folder for screenshots]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), D = path.join(__dirname, '..'), O = process.argv[2], E = require('../engine'), L = require('../levels');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg' };
const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? '/index.html' : q.url); try { const b = fs.readFileSync(f); r.setHeader('content-type', T[f.split('.').pop()]); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const stars = n => { const s = {}; for (const w of L.WORLDS) for (let i = 0; i < 6; i++) if (n >= 3) { s[`${w.id}-${i}`] = 3; n -= 3; } return s; };
(async () => {
  const br = await chromium.launch(), fails = [], ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'FAIL', n, x); if (!v) fails.push(n); };
  async function part(name, save, fn, vp = { width: 390, height: 844 }, when) {
    if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
    const c = await br.newContext({ viewport: vp, deviceScaleFactor: O ? 2 : 1 }), p = await c.newPage(), err = []; p.setDefaultTimeout(9000); p.on('pageerror', e => err.push(e.stack)); if (when) await p.clock.install({ time: new Date(when) });
    await p.addInitScript(s => { if (!localStorage.getItem('unfold-save-1')) localStorage.setItem('unfold-save-1', s); }, JSON.stringify({ pace: 2.4, ...save }));
    const h = {
      p, go: async x => { await p.evaluate(x => location.hash = x, x); await p.waitForTimeout(250); }, shot: (n, full) => O && p.screenshot({ path: `${O}/${n}.png`, fullPage: !!full }), save: () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold-save-1'))), wide: () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      tri: async (sel, t, diag) => { const b = await p.locator(sel).boundingBox(), u = b.width / 11.1, i = t >> 1, o = diag ? (t % 2 ? [.3, .7] : [.7, .3]) : (t % 2 ? [.7, .7] : [.3, .3]); await p.mouse.click(b.x + u * (.55 + i % 10 + o[0]), b.y + u * (.55 + (i / 10 | 0) + o[1])); },
      solve: async (src, mid) => { const b = E.build(src), s = E.solve(b, b.col); for (const [k, m] of s.moves.entries()) { await p.click(`[data-pick="${m.c}"]`); await h.tri('#cv', m.t, b.diag[m.t >> 1]); if (mid && k === 1) { await p.waitForTimeout(260); await h.shot(mid); } } await p.waitForSelector('.dlg'); await p.waitForTimeout(700); return (await p.innerText('.dlg')).replace(/\s+/g, ' '); }
    };
    try { await p.goto(`http://localhost:${sv.address().port}/`); await p.waitForSelector('.land'); await fn(h); } catch (e) { ok(name + ' ran', false, e.message.split('\n')[0]); }
    ok(name + ': no page errors', !err.length, err[0] || ''); await c.close();
  }
  const W = (id, i) => L.WORLDS.find(w => w.id === id).puzzles[i][1];
  await Promise.all([
    part('worlds', { stars: stars(60) }, async h => {
      await h.shot('home', 1); ok('all seven worlds listed', await h.p.locator('.land').count() === 7); await h.go('world-palace'); await h.shot('palace');
      await h.go('play-palace-1'); let t = await h.solve(W('palace', 1), 'gold'); ok('gold puzzle solved in fewest', /Perfect/.test(t), t.slice(0, 60)); await h.go('play-glass-5'); await h.shot('trace0'); t = await h.solve(W('glass', 5), 'trace'); ok('tracing puzzle solved in fewest', /Perfect/.test(t));
      await h.go('play-palace-0'); const b = E.build(W('palace', 0)), g = b.col.indexOf('$'); await h.tri('#cv', g, b.diag[g >> 1]); ok('gold refuses a tap', /never changes/.test(await h.p.innerText('#co')) && /^0 moves/.test(await h.p.innerText('#mv')));
    }),
    part('daily', { days: { [day(-1)]: 3, [day(-2)]: 2, [day(-4)]: 1 } }, async h => {
      const src = await h.p.getAttribute('.today canvas', 'data-src'); await h.p.click('[data-go=play-daily]'); await h.p.waitForSelector('#cv'); const t = await h.solve(src); await h.shot('dailywin'); ok('daily win gives a paper and tomorrow', /New patterned paper/.test(t) && /Tomorrow is/.test(t)); ok('a missed day is forgiven', /4 days in a row/.test(t), t.match(/\d+ days in a row/));
      ok('win turns over a mural piece', /of \d+ in the \w+ mural/.test(t)); await h.shot('muralwin'); { const b = await h.p.locator('.dlg .go').boundingBox(); ok('win buttons are on screen', b.y + b.height <= 844, Math.round(b.y + b.height)); } await h.p.waitForTimeout(900); await h.p.click('.dlg [data-back]'); await h.go('mural'); await h.shot('mural', 1); const free = await h.p.locator('.bits button').count(); ok('finished pieces are not buttons', free === new Date().getDate() - Math.min(4, new Date().getDate()) + 2  || new Date().getDate() < 5, free);
      if (free) { await h.p.locator('.bits button').first().click(); await h.p.waitForSelector('#cv'); ok('a mural piece opens its day', /play-daily-/.test(await h.p.evaluate(() => location.hash))); } await h.go('calendar'); await h.shot('calendar', 1); ok('calendar marks four days', await h.p.locator('.got').count() === 4 || new Date().getDate() < 5); await h.p.click(`[data-go="play-daily-${day(-3)}"]`); await h.p.waitForSelector('#cv'); ok('missed day opens', /fewest is/.test(await h.p.innerText('#mv')));
      await h.go('collection'); await h.shot('collection', 1); const s = await h.save(); ok('chosen paper saved', s.back === 3 && s.on[day(0)] === 1); await h.go(`play-daily-${day(1)}`); ok('tomorrow stays closed', await h.p.evaluate(() => location.hash) === '#calendar');
    }),
    part('gold pieces', { days: Object.fromEntries(Array.from({ length: 31 }, (_, i) => ['2027-12-' + String(i + 1).padStart(2, '0'), i ? 3 : 2])), on: {} }, async h => {
      await h.go('mural'); await h.p.click('[data-mu="2027-12"]'); ok('second year has a new picture', /By the fire/.test(await h.p.innerText('.head'))); await h.shot('second', 1); await h.p.click('[data-apart]'); await h.shot('apart', 1); ok('only the piece that is not gold can be replayed', await h.p.locator('.bits button').count() === 1);
      await h.p.click('.bits button'); await h.p.waitForSelector('#cv'); const d = E.daily(Date.UTC(2027, 11, 1) / 864e5, L.DAILY_PALETTES, L.WEEK[3]); await h.solve(d.src); await h.p.waitForFunction(() => /Every piece is gold/.test(document.querySelector('#mu-t').textContent)); ok('replaying for three stars turns the last piece gold', true); await h.shot('goldwin'); await h.p.click('.dlg [data-go=mural]'); await h.p.waitForSelector('.frame'); ok('all-gold mural gets the rich frame', await h.p.locator('.rich').count() === 1); await h.shot('rich', 1);
    }, undefined, '2028-01-03T12:00:00'),
    part('finished mural', { days: Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['2026-12-' + String(i + 1).padStart(2, '0'), 3])), on: {} }, async h => {
      const y = '2026-12-31', d = E.daily(Date.UTC(2026, 11, 31) / 864e5, L.DAILY_PALETTES, L.WEEK[4]); await h.go('play-daily-' + y); await h.p.waitForSelector('#cv'); await h.solve(d.src); await h.p.waitForFunction(() => /is finished!/.test(document.querySelector('#mu-t').textContent)); ok('last piece finishes the mural', true); await h.shot('muraldone'); await h.go('mural'); await h.p.click('[data-mu="2026-12"]'); ok('finished mural is named and framed', await h.p.locator('.gilt').count() === 1 && /Winter village/.test(await h.p.innerText('.head'))); await h.shot('muralfull', 1);
      const px = () => h.p.evaluate(() => { const c = document.querySelector('.frame canvas'); return c.getContext('2d').getImageData(0, 0, 960, 400).data.reduce((a, v, i) => (a * 31 + v) | 0, 7); }), a = await px(); await h.p.waitForTimeout(400); ok('finished mural moves', a !== await px()); await h.p.locator('.frame canvas').click({ position: { x: 175, y: 45 } });
    }, undefined, '2027-01-03T12:00:00'),
    part('maker', {}, async h => {
      await h.go('make-new'); await h.p.fill('#mk-name', '<b>Kite'); await h.p.click('[data-dye=C]'); await h.p.click('[data-tool=sq]'); for (const c of [22, 23, 32, 33]) await h.tri('#mk', 2 * c, 0); await h.p.click('[data-dye=T]'); for (const c of [52, 63]) await h.tri('#mk', 2 * c, 0); await h.p.click('[data-dye="$"]'); await h.tri('#mk', 2 * 84, 0);
      await h.p.waitForFunction(() => /Fewest/.test(document.querySelector('#mk-say').textContent)); await h.shot('maker'); await h.p.click('[data-mksave]'); await h.p.waitForSelector('.own'); let s = await h.save(); const [id, m] = Object.entries(s.mine)[0]; ok('own puzzle saved, name shown as text', await h.p.innerText('.own h3') === '<b>Kite', 'fewest ' + m.par);
      await h.p.click('.own [data-go^=play]'); await h.p.waitForSelector('#cv'); ok('own puzzle solved', /Perfect/.test(await h.solve(m.src))); await h.go('make'); await h.shot('mylist'); await h.p.fill('#code', `UNFOLD1|Copy|${m.src}`); await h.p.click('[data-add]'); ok('code adds a puzzle', await h.p.locator('.own').count() === 2); await h.p.fill('#code', 'UNFOLD1|x|raw:zz'); await h.p.click('[data-add]'); ok('bad code refused', /isn’t complete/.test(await h.p.innerText('#codemsg')));
      await h.p.click('.own [data-del]'); await h.p.click('.own [data-del]'); ok('delete works', await h.p.locator('.own').count() === 1); ok('own puzzles give no stars', Object.keys((await h.save()).stars).length === 0);
    }),
    part('relax and settings', { stars: { 'shapes-0': 3 } }, async h => {
      await h.p.evaluate(() => { window.__r = Math.random; Math.random = () => .5; }); const rb = E.daily(500000, L.DAILY_PALETTES, { ...L.WEEK[4], min: 4, most: 6 }), rs = E.solve(rb.board, rb.board.col);
      await h.p.click('[data-go=play-relax]'); await h.p.waitForSelector('#cv'); await h.p.evaluate(() => { Math.random = window.__r; document.querySelector('#cv').dataset.old = 1; }); ok('relax has no stars', await h.p.locator('#st svg').count() === 0); await h.shot('relax');
      for (const m of rs.moves) { await h.p.click(`[data-pick="${m.c}"]`); await h.tri('#cv', m.t, rb.board.diag[m.t >> 1]); } await h.p.waitForSelector('#cv:not([data-old])'); ok('relax deals a new sheet', (await h.save()).folds === 1 && await h.p.locator('.dlg').count() === 0);
      await h.go('play-shapes-0'); await h.p.click('[data-pick=Y]'); const b = E.build(W('shapes', 0)), t = E.solve(b, b.col).moves[0].t; await h.p.click('[data-hint]'); ok('hint costs a star', await h.p.getAttribute('#st .stars', 'aria-label') === '2 of 3 stars'); await h.p.click('[data-settings]'); await h.p.locator('#v-pace').fill('0.6'); await h.shot('settings'); await h.p.click('[data-close]'); ok('fold speed saved', (await h.save()).pace === .6);
      await h.tri('#cv', t, b.diag[t >> 1]); ok('tap counts', /^1 move/.test(await h.p.innerText('#mv'))); await h.p.click('[data-undo]'); ok('undo works mid-fold', /^0 moves/.test(await h.p.innerText('#mv')));
    }),
    part('small phone', { stars: stars(30) }, async h => { for (const x of ['', 'mural', 'calendar', 'collection', 'make', 'make-new', 'events', 'world-shapes', 'play-kitchen-5', 'play-daily']) { await h.go(x); const w = await h.wide(); if (w > 0) ok('fits: ' + (x || 'home'), false, w + 'px over'); if (x === 'make-new') await h.shot('smallmaker'); } ok('all screens fit 360px', true); }, { width: 360, height: 640 }),
    part('desktop', { stars: stars(60), days: { [day(0)]: 3 } }, async h => { await h.shot('desk'); ok('desktop fits', await h.wide() <= 0); }, { width: 1280, height: 860 })
  ]);
  await br.close(); sv.close(); console.log(fails.length ? fails.length + ' FAILED' : 'everything passed'); process.exit(fails.length ? 1 : 0);
})();
