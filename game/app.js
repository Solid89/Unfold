{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), modal = $('#modal');
const ICON = { back: 'M15 5l-7 7 7 7', gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6', box: 'M4 9l8-5 8 5v8l-8 4-8-4zM4 9l8 4 8-4M12 13v8', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', pen: 'M5 19l1-4L16 5l3 3L9 18z', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', leaf: 'M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l7-7' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const starSvg = on => `<svg viewBox="0 0 100 100" aria-hidden="true">` + (on ? FIGS.star[2].map(([d, p]) => `<polygon points="${p}" fill="${shadeHex('#f7b928', d)}"/>`).join('') : '<path d="M50 6 61 38 95 39 68 60 78 92 50 72 22 92 32 60 5 39 39 38Z" fill="#0002" stroke="#0004" stroke-width="3"/>') + '</svg>';
const starRow = (n, cls = '') => `<span class="stars ${cls}" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => starSvg(i < n)).join('')}</span>`;
const lum = h => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.slice(i, i + 2), 16) * [.3, .59, .11][k], 0), inkOn = h => lum(h) > 150 ? '#33272a' : '#fff';
const CLOTHS = [['canvas', 'Canvas', '#d9cdb8', 0], ['rose', 'Rose linen', '#dba9a0', 12], ['moss', 'Moss', '#93a37a', 30], ['denim', 'Denim', '#4d6791', 55], ['ink', 'Ink', '#4a4145', 85]];

// ---------- progress: kept in this browser at once, and with the page's own storage when signed in
const KEY = 'unfold-save-1', blank = { stars: {}, best: {}, days: {}, on: null, naps: {}, mine: {}, folds: 0, back: -1, pace: 1.6, draft: null, music: .5, fx: .8, cloth: 'canvas', at: 0 };
let S = { ...blank }; try { S = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
const fresh = s => { if (!s.on) { s.on = {}; for (const k in s.days) s.on[k] = 1; } return s; }; fresh(S);
let doc = null, writing = false, dirty = false;
const top2 = (a = {}, b = {}, f = Math.max) => { const o = { ...a }; for (const k in b) o[k] = k in o ? f(o[k], b[k]) : b[k]; return o; };
const merge = (a, b) => { const n = (b.at || 0) > (a.at || 0) ? b : a; return { ...blank, ...n, stars: top2(a.stars, b.stars), days: top2(a.days, b.days), best: top2(a.best, b.best, Math.min), on: top2(a.on || {}, b.on || {}), folds: Math.max(a.folds || 0, b.folds || 0), naps: top2(a.naps, b.naps, (x, y) => ({ ...((y.at || 0) > (x.at || 0) ? y : x), all: { ...x.all, ...y.all } })), mine: top2(a.mine, b.mine, (x, y) => (y.at || 0) > (x.at || 0) ? y : x) }; };
function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } push(); }
async function push() { if (!doc) return; if (writing) { dirty = true; return; } writing = true; try { await doc.set(JSON.parse(JSON.stringify(S))); } catch { } writing = false; if (dirty) { dirty = false; push(); } }
async function connect() {
  try {
    const c = window.claude; if (!c || !c.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; const d = db.doc(`data/users/${id}/save`), snap = await d.get();
    if (snap.exists) { const was = JSON.stringify([S.stars, S.days, S.naps, S.mine, S.cloth, S.back]); S = merge(S, fresh({ ...snap.data() })); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } Sound.set({ music: S.music, fx: S.fx }); if (was !== JSON.stringify([S.stars, S.days, S.naps, S.mine, S.cloth, S.back])) refresh(); }
    else if (snap.metadata && snap.metadata.fromCache) return;
    doc = d; push();
  } catch { }
}

// ---------- what has been earned
const sum = o => Object.values(o).reduce((a, b) => a + b, 0), total = () => sum(S.stars) + sum(S.days), worldStars = w => w.puzzles.reduce((a, _, i) => a + (S.stars[`${w.id}-${i}`] || 0), 0);
const prizes = () => [...WORLDS.flatMap(w => [9, 18].map((n, i) => ({ id: w.fig[i], have: worldStars(w) >= n, f: worldStars(w) / n, more: `${n - worldStars(w)} more stars in ${w.name}`, go: total() >= w.need ? 'world-' + w.id : '', how: `${n} stars in ${w.name}`, now: `${Math.min(n, worldStars(w))} of ${n}`, group: w.id }))),
  ...EVENTS.map(e => { const d = e.puzzles.filter((_, i) => S.stars[`${e.id}-${i}`]).length; return { id: e.fig, have: d === 3, f: span(e).live ? d / 3 + .01 : 0, more: `${3 - d} more ${e.name} ${d === 2 ? 'puzzle' : 'puzzles'}`, go: 'events', how: `All three ${e.name} puzzles`, now: `${d} of 3`, group: e.id }; }),
  (() => { const d = Object.keys(S.days).length; return { id: 'crane', have: d >= 7, f: d / 7, more: `${7 - d} more daily ${d === 6 ? 'puzzle' : 'puzzles'}`, go: 'calendar', how: 'Seven daily puzzles', now: `${Math.min(7, d)} of 7`, group: 'daily' }; })()];

// ---------- dates (all local time)
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], short = ([m, d]) => `${d} ${MON[m - 1]}`;
function span(e, now = new Date()) { for (const y of [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]) { const a = new Date(y, e.from[0] - 1, e.from[1]), b = new Date(y + (e.to[0] < e.from[0] ? 1 : 0), e.to[0] - 1, e.to[1] + 1); if (now < b) return { a, b, live: now >= a }; } }
const liveEvent = () => EVENTS.find(e => span(e).live);
const left = to => { const m = Math.max(0, (to - Date.now()) / 6e4 | 0); return m >= 2880 ? `${m / 1440 | 0} days left` : m >= 60 ? `${m / 60 | 0} h ${m % 60} min left` : `${m} min left`; };
const DAY0 = Date.UTC(2026, 11, 1) / 864e5, dayPuzzle = (n, w) => { const k = DAYS[n - DAY0], [t, p] = k ? k.split('.') : []; return Engine.daily(n, DAILY_PALETTES, w, k && { tries: parseInt(t, 36), par: +p }); };   // worked out ahead of time
// ---------- the main path: 100 levels, ten for each lesson. The worlds and events are extras
const STEPS = LADDER.length, MAIN = { id: 'go', puzzles: LADDER.flatMap(s => s.levels).map((l, i) => { PARS['go-' + i] = l[1]; return [`Level ${i + 1}`, l[0]]; }) }, SETS = [MAIN, ...WORLDS, ...EVENTS], stepOf = i => i / 10 | 0;
const upTo = () => { const i = MAIN.puzzles.findIndex((_, i) => !S.stars['go-' + i]); return i < 0 ? MAIN.puzzles.length : i; };
const memo = {}, daily = (k = day()) => { if (!memo[k]) { const [y, m, d] = k.split('-').map(Number), w = WEEK[new Date(y, m - 1, d).getDay()]; memo[k] = { k, w, ...dayPuzzle(Date.UTC(y, m - 1, d) / 864e5, w) }; } return memo[k]; };
const addDays = (n, from = new Date()) => { const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + n); return d; };
// days in a row, counting only puzzles played on their own day. One missed day in any seven is forgiven.
function streak() { let n = 0, since = 6, i = S.on[day()] ? 0 : -1; for (; ; i--) { if (S.on[day(addDays(i))]) { n++; since++; } else if (since >= 6 && S.on[day(addDays(i - 1))]) since = 0; else return n; } }
const papers = () => Math.min(PAPERS.length, Object.keys(S.days).length), FIRST = '2026-12-01', making = () => /^make-/.test(location.hash.slice(1)), mine = () => Object.entries(S.mine).filter(([, m]) => !m.gone).sort((a, b) => b[1].at - a[1].at);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function level(id) {
  if (id.startsWith('daily')) { const k = id.slice(6) || day(); if (!/^\d{4}-\d\d-\d\d$/.test(k) || k < FIRST || k > day()) return null; const d = daily(k); return { id, daily: 1, key: k, name: d.w.name, src: d.src, par: d.par, home: 'mural', scene: Object.keys(Sound._test.SCENES)[1 + new Date(k + 'T12:00').getDay()] }; }
  if (id === 'relax') { const n = DAY0 + 380 + Math.random() * (DAYS.length - 380) | 0, d = dayPuzzle(n, WEEK[new Date(n * 864e5).getUTCDay()]); return { id, relax: 1, name: 'Relax', src: d.src, par: 0, home: 'make', scene: 'relax' }; }
  if (id.startsWith('mine-')) { const m = S.mine[id.slice(5)]; return m && !m.gone ? { id, own: id.slice(5), name: m.name, src: m.src, par: m.par, home: 'make', scene: 'kitchen' } : null; }
  if (id.startsWith('go-')) { const n = +id.slice(3), p = MAIN.puzzles[n]; return p && n <= upTo() ? { id, name: p[0], src: p[1], par: PARS[id], step: stepOf(n), tip: stepOf(n), home: here === 'levels' ? 'levels' : '', scene: Object.keys(Sound._test.SCENES)[1 + stepOf(n) % 7], next: MAIN.puzzles[n + 1] ? 'go-' + (n + 1) : null } : null; }
  const [g, n] = id.split('-'), w = WORLDS.find(x => x.id === g), e = EVENTS.find(x => x.id === g), p = (w || e)?.puzzles[n]; if (!p) return null;
  if (w && total() < w.need && !S.stars[id]) return null; if (e && !span(e).live) return null;
  return { id, name: p[0], src: p[1], par: PARS[id], home: w ? 'world-' + g : 'events', scene: g, tip: w && w.tip, next: (w || e).puzzles[+n + 1] ? `${g}-${+n + 1}` : null };
}
const minis = {}; function mini(cv, src) {
  const b = minis[src] || (minis[src] = Engine.build(src)), u = 26, g = cv.getContext('2d'); cv.width = Engine.W * u; cv.height = Engine.H * u;
  b.tri.forEach((t, i) => { g.beginPath(); t.forEach(([x, y]) => g.lineTo(x * u, y * u)); g.closePath(); const k = b.col[i], hid = b.veil && b.veil.has(i); g.fillStyle = g.strokeStyle = shadeHex(hid ? '#1f2654' : COLORS[k[0]][1], Math.sin(i * 12.99) * (k === '$' ? 9 : 3) + (k[1] === '*' ? 22 : 0)); g.fill(); g.stroke();
    if (hid || k[1] === '!' || b.link && b.link.has(i)) { const c = [0, 1].map(j => (t[0][j] + t[1][j] + t[2][j]) / 3 * u); g.beginPath(); g.arc(c[0], c[1], hid ? 2.2 : 3.4, 0, 7); g.fillStyle = hid ? '#9ff0c8' : k[1] === '!' ? '#ffd95e' : '#ffe3a1'; g.fill(); } });
  const draw = () => { g.globalCompositeOperation = 'multiply'; g.drawImage(tex.cotton, 0, 0, 260, 260); g.drawImage(tex.cotton, 0, 260, 260, 260); }; if (tex.cotton) draw();
}
const swatch = i => `<canvas class="swatch" data-paper="${i}"></canvas>`, swatches = root => root.querySelectorAll('canvas[data-paper]').forEach(c => { c.width = c.height = 180; const g = c.getContext('2d'); drawPaper(g, 180, +c.dataset.paper); if (tex.back) { g.globalCompositeOperation = 'multiply'; g.drawImage(tex.back, 0, 0, 180, 180); } });
const minisIn = root => root.querySelectorAll('canvas[data-src]').forEach(c => mini(c, c.dataset.src));

// ---------- pages
const theme = c => `style="--c:${c};--on:${inkOn(c)}"`;
const head = (c, title, sub, back = '') => `<div class="head" ${theme(c)}><div class="w"><div class="row ${back === null ? 'top0' : ''}">${back === null ? '' : `<button class="ico" data-go="${back}" aria-label="Back">${ico('back')}</button>`}<h2>${title}</h2></div>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
const cut = n => { const pts = []; const k = 9 + n % 3; for (let i = 0; i <= k; i++) pts.push(`${(i / k * 100).toFixed(1)}% ${i % 2 ? 4 + (i * 13 + n * 17) % 22 : 34 + (i * 7 + n * 11) % 26}px`); return `polygon(${pts.join(',')},100% 100%,0 100%)`; };
const flake = (x, y, s) => `<svg class="flake" style="left:${x}%;top:${y}px;width:${s}px" viewBox="0 0 100 100" aria-hidden="true">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 50 50)" d="M50 50 44 38 47 38 47 28 38 20 47 22 50 4 53 22 62 20 53 28 53 38 56 38Z"/>`).join('')}</svg>`;

const isOpen = w => total() >= w.need || worldStars(w) > 0; let every = '';   // the front page shows the open worlds and the next one to open; the rest wait behind a button
function home() {
  const shut = WORLDS.findIndex(w => !isOpen(w)), last = Math.max(shut < 0 ? WORLDS.length - 1 : shut, WORLDS.findLastIndex(isOpen));
  const ev = liveEvent(), n = upTo(), p = MAIN.puzzles[n], evDone = ev && ev.puzzles.filter((_, i) => S.stars[`${ev.id}-${i}`]).length;
  app.innerHTML = `<div class="sky" ${theme(ev ? ev.color : '#8ccbe0')}>${ev && ev.id === 'lights' ? [[62, 60, 52], [84, 92, 32], [48, 40, 24]].map(f => flake(...f)).join('') : ''}<div class="w">
    <div class="top"><span class="total">${starSvg(true)}${total()}</span><button class="ico" data-settings aria-label="Settings">${ico('gear')}</button></div>
    <h1>Unfold</h1>${total() ? '' : '<p class="lead">Fold the whole sheet into one color, in as few moves as you can.</p>'}
    <div class="today"><button class="tile next paper" data-go="${p ? 'play-go-' + n : 'levels'}"><canvas data-src="${(p || MAIN.puzzles[99])[1]}"></canvas><span><h2>${p ? p[0] : 'All 100 folded'}</h2><p>${p ? LESSONS[stepOf(n)].name : 'Go back for the stars you missed'}</p><b class="btn">${p ? n ? 'Play' : 'Start' : 'See levels'}</b></span></button><button class="tile slim paper" data-go="levels"><h3>All levels</h3><p>${n} of 100</p></button>${ev ? `<button class="tile slim paper" data-go="events"><h3>${ev.name}</h3><p>${evDone === 3 ? 'All folded' : left(span(ev).b)}</p></button>` : ''}</div><h2 class="bonus">Bonus collections</h2></div></div>
    ${WORLDS.map((w, i) => { const st = worldStars(w), open = isOpen(w), tx = ['laid', 'washi', 'linen', 'cotton', 'washi', 'laid', 'cotton'][i % 7]; if (i > last && !every) return '';
      return `<section class="land" style="--c:${w.color};--on:${inkOn(w.color)};--tx:url(tex/${tx}.jpg);--cut:${cut(i)}"><button data-go="${open ? 'world-' + w.id : ''}" ${open ? '' : `data-locked="${w.need}"`}><span class="w"><span><h2>${w.name}</h2><p>${open ? (f => f === 2 ? 'Both figures collected' : `${f} of 2 figures`)(prizes().filter(p => p.group === w.id && p.have).length) : `Opens at ${w.need} stars`}</p></span><span class="pic">${prizes().filter(p => p.group === w.id).map(p => figure(p.id, !p.have)).join('')}</span></span></button></section>`; }).join('')}${last < WORLDS.length - 1 ? `<div class="w more"><button class="btn alt" data-every="${every ? '' : 1}">${every ? 'Show fewer worlds' : `See ${WORLDS.length - 1 - last} more ${last === WORLDS.length - 2 ? 'world' : 'worlds'}`}</button></div>` : ''}`;
  minisIn(app);
}

function levels() {
  const n = upTo(); app.innerHTML = head('#12808a', 'Levels', `${n} of 100 folded`) + `<div class="w on-cloth steps">${LESSONS.map((l, k) => k > stepOf(Math.min(n, 99)) ? `<p class="shut"><b>${l.name}</b> Opens at level ${k * 10 + 1}</p>` : `<section><div><h2>${l.name}</h2><button class="btn alt" data-lesson="${k}">Tip</button></div><div class="nums">${LADDER[k].levels.map((_, i) => { const j = k * 10 + i, st = S.stars['go-' + j] || 0; return `<button class="paper" data-go="play-go-${j}" aria-label="Level ${j + 1}, ${st} of 3 stars" ${j > n ? 'disabled' : ''} ${j === n ? 'aria-current="step"' : ''}>${j + 1}${st ? starRow(st) : ''}</button>`; }).join('')}</div></section>`).join('')}</div>`;
}
// a lesson: the strategy in words, and a small sheet that solves itself over and over
function lesson(k) {
  const l = TWISTS[k] || { ...LESSONS[k], demo: LADDER[k].demo }; show(`<canvas id="lb" role="img" aria-label="A small puzzle being solved"></canvas><p id="lb-t"></p><h2>${l.name}</h2><p>${+k !== 0 ? '' : 'Fold the whole sheet into one color, in as few moves as you can. '}${l.say}</p><div class="go"><button class="btn" data-close>Got it</button></div>`);
  const cv = $('#lb'), bd = new Board(cv, tex), b = Engine.build(l.demo), sol = Engine.solve(b, b.col).moves, on = f => () => { if (cv.isConnected) f(); else bd.hintSet = null; }, say = t => { $('#lb-t').textContent = t; };
  bd.pace = S.pace; bd.back = -1; bd.size(Math.min(20, (modal.clientWidth - 110) / 11.1, innerHeight * .4 / 13.1)); cv.style.margin = '-10px auto 4px';
  const start = () => { let col = b.col.slice(), i = 0; const veil = new Set(b.veil); bd.set(b, col, veil); say(`${b.paints.length} colors`); const step = () => { const m = sol[i]; if (!m) { say(`One color, in ${sol.length} moves`); return setTimeout(on(start), 2600); } bd.outline(Engine.flood(b, col, m.t)); say(`Move ${i + 1}: ${COLORS[m.c][0].toLowerCase()}`); setTimeout(on(() => { i++; col = bd.move(col, m.t, m.c, veil, () => setTimeout(on(step), 450)); }), 1200); }; setTimeout(on(step), 1100); }; start();
}

// ---------- the monthly mural: every finished daily puzzle turns over one piece
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function month(ym) { const [y, m] = ym.split('-').map(Number), n = new Date(y, m, 0).getDate(), got = new Map(); for (let i = 1; i <= n; i++) { const st = S.days[`${ym}-${String(i).padStart(2, '0')}`]; if (st) got.set(i, st); } const gold = [...got.values()].filter(v => v === 3).length; return { ym, y, m, n, got, gold, art: Mural.art(y, m), full: got.size === n, rich: gold === n, name: LONG[m - 1] }; }
const muralCv = ym => `<canvas class="mural" data-mural="${ym}" role="img" aria-label="${month(ym).name} mural, ${month(ym).got.size} of ${month(ym).n} pieces"></canvas>`, murals = root => root.querySelectorAll('canvas[data-mural]').forEach(c => { const q = month(c.dataset.mural); Mural[c.closest('.pz,.card') ? 'thumb' : 'draw'](c, q.art, q.n, q.got, tex, null, 'seams' in c.dataset); });
let apart; function muralPage(ym, split) {
  apart = !!split;
  const now = day(); shown = ym || shown || now.slice(0, 7); const q = month(shown), months = []; for (let d = new Date(2026, 11, 1); day(d) <= now; d.setMonth(d.getMonth() + 1)) months.unshift(day(d).slice(0, 7));
  const run = streak(), d = daily(), today = shown === now.slice(0, 7) && !S.days[now];
  app.innerHTML = head('#a8324c', q.full ? Mural.NAMES[q.art - 1] : q.name, q.full ? `${q.name} ${q.y}` : 'Every daily puzzle turns over a piece of the picture. Tap any day you missed.', null) + `<div class="w on-cloth wall"><div class="frame ${q.full ? 'gilt' : ''} ${q.rich ? 'rich' : ''} ${apart ? 'apart' : ''}">${apart ? muralCv(shown).replace('data-mural', 'data-seams data-mural') : muralCv(shown)}<div class="bits">${Mural.pieces(q.n).map(([x, y, w, h], i) => { const k = `${shown}-${String(i + 1).padStart(2, '0')}`; const st = q.got.get(i + 1); return st === 3 || k > now || k < FIRST ? '' : `<button data-go="play-daily-${k}" class="${k === now ? 'now' : ''}" aria-label="${st ? `Replay ${i + 1} ${q.name} for gold, ${st} stars now` : `Play ${i + 1} ${q.name}`}" style="left:${x / 1.2}%;top:${y / 1.1}%;width:${w / 1.2}%;height:${h / 1.1}%"></button>`; }).join('')}</div></div>
    <p class="tally"><b>${q.got.size} of ${q.n} pieces, ${q.gold} gold.</b> ${apart ? 'Tap a piece without a gold edge to replay it.' : q.rich ? 'Every piece is gold! Tap the origami to say hello.' : q.full ? 'Tap the origami to say hello.' : run > 1 ? `${run} days in a row.` : ''}</p>${today || q.full ? `<div class="go2">${today ? `<button class="btn" data-go="play-daily">Play ${d.w.name}</button>` : ''}${q.full ? `<button class="btn alt" data-apart="${apart ? '' : 1}">${apart ? 'Watch it move' : 'See the pieces'}</button>` : ''}</div>` : ''}
    ${months.length > 1 ? `<h2>Your murals</h2><div class="grid">${months.map(k => { const z = month(k); return `<button class="pz paper" data-mu="${k}" ${k === shown ? 'aria-current="true"' : ''}>${muralCv(k)}<h3>${z.full ? Mural.NAMES[z.art - 1] : `${z.name} ${z.y}`}</h3><small>${z.full ? `${z.name} ${z.y}` : `${z.got.size} of ${z.n} pieces`}${z.gold ? `, ${z.rich ? 'all' : z.gold} gold` : ''}</small></button>`; }).join('')}</div>` : ''}</div>`; murals(app); Sound.scene(q.full && !apart ? 'm' + q.art : 'home'); if (q.full && !apart) Mural.live($('.frame canvas'), q.art, tex, () => Sound.play('boop'));
}
let shown;
function make() {
  const list = mine(); app.innerHTML = head('#4c9c57', 'Free play', '', null) + `<div class="w free"><button class="big paper" data-go="play-relax">${figure('butterfly')}<span><h2>Relax</h2><p>Endless puzzles. No stars, no counting.</p></span></button><button class="big paper" data-go="make-${S.draft ? 'draft' : 'new'}">${figure('tulip')}<span><h2>Make a puzzle</h2><p>${S.draft ? 'Continue your drawing.' : 'Draw a picture, then fold it.'}</p></span></button>${S.draft ? '<div class="go2"><button class="btn alt" data-go="make-new">Start a new drawing</button></div>' : ''}${list.length ? '<h2 class="on-cloth">Your puzzles</h2>' : ''}<div class="grid">${list.map(([id, m]) => `<div class="pz paper own"><button data-go="play-mine-${esc(id)}" aria-label="Play ${esc(m.name)}"><canvas data-src="${esc(m.src)}"></canvas><h3>${esc(m.name)}</h3><small>${m.best ? `Your best ${m.best}, fewest ${m.par}` : `Fewest moves ${m.par}`}</small></button><div><button data-go="make-${esc(id)}">Edit</button><button data-code="${esc(id)}">Copy code</button><button data-del="${esc(id)}">Delete</button></div></div>`).join('')}</div><details class="paper ev"><summary>Add a puzzle from a code</summary><p>Someone can copy a code from their puzzle and send it to you.</p><div class="add"><input id="code" aria-label="Puzzle code" autocomplete="off" placeholder="Paste a code"><button class="btn" data-add>Add</button></div><p id="codemsg" role="status"></p></details></div>`; minisIn(app);
}
function openMaker(id) { const d = id === 'draft' ? S.draft : id === 'new' ? null : S.mine[id]; if (id !== 'new' && (!d || d.gone)) return go('make'); Maker.open(app, { ico, tex, draft: x => { S.draft = x; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }, save: x => { const k = x.id || 'p' + Date.now().toString(36), old = S.mine[k]; S.mine[k] = { name: x.name, src: x.src, par: x.par, at: Date.now(), ...(old && old.src === x.src && old.best ? { best: old.best } : {}) }; S.draft = null; save(); Sound.play('gift', 0); go('make'); } }, d && d.src, id === 'new' ? null : id === 'draft' ? d.id : id, d && d.name); }
function addCode(t) { const m = /^\s*UNFOLD1\|([^|]{0,60})\|(raw:[0-9a-f]{30}:[^\s]{240})\s*$/.exec(t); let msg = 'That code isn’t complete. Copy the whole thing and try again.'; if (m && [...m[2].slice(35)].every(c => COLORS[c])) { const b = Engine.build(m[2]), s = b.paints.length > 6 ? {} : Engine.solve(b, b.col, { budget: 6e4 }); if (s.moves && s.moves.length > 1) { S.mine['p' + Date.now().toString(36)] = { name: m[1].slice(0, 24) || 'Puzzle', src: m[2], par: s.moves.length, at: Date.now() }; save(); make(); $('details').open = true; msg = 'Added.'; } else msg = 'That puzzle can’t be solved here.'; } $('#codemsg').textContent = msg; }
const card = (w, p, i) => { const id = `${w.id}-${i}`, st = S.stars[id] || 0; return `<button class="pz paper" data-go="play-${id}"><canvas data-src="${p[1]}"></canvas><h3>${p[0]}</h3><small>${S.best[id] ? `Your best ${S.best[id]}, fewest ${PARS[id]}` : `3 stars in ${PARS[id]} moves`}</small>${starRow(st)}</button>`; };
const prizeCard = p => `<div class="prize paper">${figure(p.id, !p.have)}<div><h3>${FIGS[p.id][0]}</h3><p>${p.have ? 'In your collection' : `${p.how}<br>${p.now} so far`}</p></div></div>`;
function world(id) { const w = WORLDS.find(x => x.id === id); if (!w || (total() < w.need && !worldStars(w))) return go(''); app.innerHTML = head(w.color, w.name, `${worldStars(w)} of 18 stars${w.note ? '. ' + w.note : ''}`) + `<div class="w"><div class="grid">${w.puzzles.map((p, i) => card(w, p, i)).join('')}</div><div class="prizes">${prizes().filter(p => p.group === id).map(prizeCard).join('')}</div></div>`; minisIn(app); }
function events() {
  const list = [...EVENTS].sort((a, b) => span(b).live - span(a).live || span(a).a - span(b).a);
  app.innerHTML = head(liveEvent()?.color || '#8ccbe0', 'Events', 'Each one is open for a short time every year. Its figure can only be folded while it is open.') + `<div class="w" style="padding-top:26px">${list.map(e => { const s = span(e), pz = prizes().find(p => p.group === e.id); return s.live ? `<h2 class="on-cloth">${e.name}</h2><p class="on-cloth">${e.blurb} <b>${left(s.b)}.</b></p><div class="grid">${e.puzzles.map((p, i) => card(e, p, i)).join('')}</div><div class="prizes">${prizeCard(pz)}</div>` : `<div class="ev paper prize">${figure(e.fig, !pz.have)}<div><h3>${e.name}</h3><p>${short(e.from)} to ${short(e.to)}. ${pz.have ? 'You have this one.' : `Opens in ${Math.ceil((s.a - Date.now()) / 864e5)} days.`}</p></div></div>`; }).join('')}</div>`; minisIn(app);
}
// ---------- napkins: every level folds into its own shape. The drawer keeps each one, in every color it was finished in
const idsOf = gs => gs.flatMap(g => g.puzzles.map((_, i) => `${g.id}-${i}`)), LEVELS = idsOf([...WORLDS.slice(0, 7), ...EVENTS]), MORE = idsOf(WORLDS.slice(7)), /* the order the shapes were handed out in */ isDay = k => /^\d{4}-/.test(k), hashOf = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const shapeOf = k => { if (k.startsWith('go-')) return SHAPES[454 + +k.slice(3)]; if (MORE.includes(k)) return SHAPES[554 + MORE.indexOf(k)]; const n = 400, i = LEVELS.indexOf(k); return SHAPES[i >= 0 ? i : LEVELS.length + (isDay(k) ? Date.parse(k + 'T00:00Z') / 864e5 - DAY0 : hashOf(k)) % n]; };
const napKey = L => L.key || (L.relax ? 'relax' + Math.random() : L.id), srcOf = k => { if (isDay(k)) return daily(k).src; const [g, i] = k.split('-'); return SETS.find(x => x.id === g).puzzles[i][1]; }, colorsOf = k => Engine.build(srcOf(k)).paints;
const napOf = k => S.naps[k] || ((isDay(k) ? S.days[k] : S.stars[k]) ? (c => ({ c, all: { [c]: -1 } }))(colorsOf(k)[0]) : null);   // solved before the drawer existed: shown in the puzzle's first color
function keepNap(k, c) { const old = napOf(k), back = board.back; S.naps[k] = { c, at: Date.now(), all: { ...(old ? old.all : {}), [c]: back } }; }
function solved(bd, k, c, back) { const b = Engine.build(srcOf(k)); if (bd.back !== back) { bd.back = back; bd.pats = {}; } bd.set(b, b.col.map(x => x === '$' ? x : c)); }
let artist = null; const pics = {}, waiting = [], wish = new WeakMap(); let busy = 0;
const onView = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { onView.unobserve(e.target); waiting.push(e.target); } if (!busy && waiting.length) { busy = 1; setTimeout(paintNext, 20); } }, { rootMargin: '250px' });
function paintNext() { const cv = waiting.shift(); if (!cv) { busy = 0; return; } if (cv.isConnected) { const [k, c, back] = wish.get(cv), id = [k, c, back].join(); if (!artist) { artist = new Board(document.createElement('canvas'), tex); artist.size(16 / Math.min(2, devicePixelRatio || 1)); } if (!pics[id]) { solved(artist, k, c, back); pics[id] = new Napkin(artist, shapeOf(k), null, true).crop(170); } cv.width = cv.height = 170; cv.getContext('2d').drawImage(pics[id], 0, 0); } setTimeout(paintNext, 0); }
const napkins = root => root.querySelectorAll('canvas[data-nap]').forEach(c => { const k = c.dataset.nap, n = napOf(k); wish.set(c, [k, n.c, n.all[n.c]]); onView.observe(c); });
const nameOf = k => { if (isDay(k)) return short([+k.slice(5, 7), +k.slice(8)]); const [g, i] = k.split('-'); return SETS.find(x => x.id === g).puzzles[i][0]; };
const slot = k => napOf(k) ? `<button data-open="${k}"><canvas data-nap="${k}"></canvas>${nameOf(k)}</button>` : `<div><i></i>${nameOf(k)}</div>`;
let nb = null; function openNap(k, c) {
  const n = napOf(k), cs = colorsOf(k), have = cs.filter(x => x in n.all), playable = level(isDay(k) ? 'daily-' + k : k); c = c || n.c;
  show(`<canvas id="nb" role="img" aria-label="${nameOf(k)}, folded"></canvas><h2>${nameOf(k)}</h2><p>${have.length === cs.length ? 'You have folded it in every color.' : `Folded in ${have.length} of ${cs.length} colors. Finish the puzzle in another color to add it.`}</p><div class="dots">${cs.map(x => x in n.all ? `<button data-dot="${x}" data-of="${k}" aria-pressed="${x === c}" aria-label="${COLORS[x][0]}" style="--k:${COLORS[x][1]}"></button>` : `<i style="--k:${COLORS[x][1]}"></i>`).join('')}</div><div class="go">${playable ? `<button class="btn alt" data-go="play-${isDay(k) ? 'daily-' + k : k}">Play it</button>` : ''}<button class="btn" data-close>Done</button></div>`); foldNap(k, c);
}
function foldNap(k, c) { if (nb && nb.nap) nb.nap.stop(); nb = new Board($('#nb'), tex); nb.pace = S.pace * 1.3; nb.size(Math.min(22, (modal.clientWidth - 110) / 11.1)); nb.cv.style.margin = '-6px auto'; solved(nb, k, c, napOf(k).all[c]); nb.foldAway(shapeOf(k), null); }
let tab = 'napkins'; function collection(t) {
  tab = t || tab; const ps = prizes(), st = total(), days = Object.keys(S.days).sort().reverse(), n = [...LEVELS, ...MORE].filter(napOf).length, main = MAIN.puzzles.map((_, i) => 'go-' + i).filter(napOf);
  const body = { napkins: () => `<h2>Levels</h2>${main.length ? `<div class="drawer">${main.map(slot).join('')}</div>` : '<p>Every level you finish leaves its folded napkin here.</p>'}${[...WORLDS, ...EVENTS].map(w => { const ks = w.puzzles.map((_, i) => `${w.id}-${i}`), h = ks.filter(napOf).length; return h ? `<h2>${w.name}</h2><div class="drawer">${ks.map(slot).join('')}</div>` : ''; }).join('')}${days.length ? `<h2>Daily puzzles</h2><div class="drawer">${days.slice(0, 60).map(slot).join('')}</div>` : ''}`,
    figures: () => `<div class="shelf">${ps.map(p => `<div>${figure(p.id, !p.have)}<h3>${FIGS[p.id][0]}</h3><small>${p.have ? 'Folded' : p.how}</small></div>`).join('')}</div>`,
    papers: () => `<p>Choose one to see it on the back of your sheets as they fold.</p><div class="sw pp"><button data-back="-1" aria-pressed="${S.back < 0}"><i style="--k:#fdf8ee"></i>Plain</button>${PAPERS.slice(0, papers()).map((p, i) => `<button data-back="${i}" aria-pressed="${S.back === i}">${swatch(i)}${p.name}</button>`).join('')}</div>${papers() < PAPERS.length ? `<p>${PAPERS.length - papers()} still to find. Each daily puzzle wins one.</p>` : ''}`,
    cloths: () => `<div class="sw">${CLOTHS.map(([id, nm, k, need]) => `<button data-cloth="${id}" aria-pressed="${S.cloth === id}" ${st < need ? 'disabled' : ''} style="--k:${k};${st < need ? 'opacity:.55;cursor:default' : ''}"><i></i>${nm}${st < need ? `<br>${need} stars` : ''}</button>`).join('')}</div>` }[tab]();
  const sub = { napkins: `${main.length} of 100 levels, ${n} of ${LEVELS.length + MORE.length} bonus${days.length ? `, ${days.length} daily` : ''}`, figures: `${ps.filter(p => p.have).length} of ${ps.length} folded`, papers: `${papers()} of ${PAPERS.length} found`, cloths: `${CLOTHS.filter(c => c[3] <= st).length} of ${CLOTHS.length} open` }[tab];
  app.innerHTML = head('#f2b233', 'Collection', sub, null) + `<div class="w on-cloth coll"><div class="seg" role="group" aria-label="Show">${[['napkins', 'Napkins'], ['figures', 'Figures'], ['papers', 'Papers'], ['cloths', 'Cloths']].map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${v}</button>`).join('')}</div>${body}</div>`; swatches(app); napkins(app);
}
function dress() { const c = CLOTHS.find(x => x[0] === S.cloth) || CLOTHS[0]; document.documentElement.style.setProperty('--cloth', c[2]); document.documentElement.style.setProperty('--cink', inkOn(c[2])); }

// ---------- playing
let P = null, board = null; const tex = {};
function startPlay(id, from) {
  const L = level(id); if (!L) return go(id.startsWith('mine-') ? 'make' : id.startsWith('daily') ? 'mural' : EVENTS.some(e => id.startsWith(e.id)) ? 'events' : '');
  const b = Engine.build(L.src), first = id === 'shapes-0' && !total();
  P = { L, b, col: b.col.slice(), past: [], hinted: false, pick: b.paints[0], over: false, veil: new Set(from && from.id === id ? [] : b.veil) }; if (from && from.id === id && from.key === L.key) { P.past = from.past; P.col = from.col; P.hinted = from.hinted; P.pick = from.pick; }
  app.innerHTML = `<div class="play"><header><button class="ico" data-go="${L.home}" aria-label="Back">${ico('back')}</button><div><h3>${esc(L.name)}</h3><span id="st"></span><small id="mv"></small></div><button class="ico" data-settings aria-label="Settings">${ico('gear')}</button></header><div class="stage"><canvas id="cv" tabindex="0" role="application" aria-label="Paper board. Arrow keys move, Enter unfolds the chosen paper, number keys choose a paper."></canvas></div><p class="coach" id="co"></p><div class="stacks" role="group" aria-label="Papers">${b.paints.map((c, i) => `<button data-pick="${c}" aria-label="${COLORS[c][0]}" style="--k:${COLORS[c][1]};--tx:url(tex/${stockOf(c)}.jpg)"><i></i><i></i><i></i></button>`).join('')}</div><div class="tools"><button class="btn alt" data-undo>Undo</button><button class="btn alt" data-again>Restart</button><button class="btn" data-hint></button></div></div>`;
  Sound.scene(L.scene || 'home'); board = new Board($('#cv'), tex); board.pace = S.pace; board.back = S.back < papers() ? S.back : -1; fit(); board.set(b, P.col, P.veil); if (first) P.pick = 'Y'; coach(first ? 'Tap the red diamond to unfold yellow paper over it.'  : L.tip != null ? '' : [b.col.includes('$') && 'Gold leaf stays put.', b.col.includes('~') && 'Tracing paper copies the color you unfold beside it.'].filter(Boolean).join(' ')); status();
  if (id === 'go-0' && !S.stars[id] && !P.past.length) { const m = Engine.solve(b, b.col).moves[0]; P.pick = m.c; board.outline(Engine.flood(b, b.col, m.t)); coach(`Tap the outlined part to unfold ${COLORS[m.c][0].toLowerCase()} over it.`); status(); }
  if (L.step != null && id === `go-${L.step * 10}` && !S.stars[id] && !(from && from.id === id)) lesson(L.step);
  if (TWISTS[L.tip] && id.endsWith('-0') && !S.stars[id] && !(from && from.id === id)) lesson(L.tip);
}
const coach = t => { const c = $('#co'); if (t || P.L.tip == null) c.textContent = t; else c.innerHTML = `<button data-lesson="${P.L.tip}">Tip: ${(TWISTS[P.L.tip] || LESSONS[P.L.tip]).name.toLowerCase()}</button>`; };
function fit() { if (!P || !board) return; const s = $('.stage').getBoundingClientRect(); board.size(Math.max(22, Math.min(62, (s.width - 6) / Engine.W, (s.height - 16) / Engine.H))); }
const worth = () => { const n = P.past.length, over = n - P.L.par; return Math.max(1, 3 - (over > 2 ? 2 : over > 0 ? 1 : 0) - (P.hinted ? 1 : 0)); };
function status() {
  const n = P.past.length, calm = P.L.relax; $('#st').innerHTML = calm ? '' : starRow(worth()); $('#mv').textContent = calm ? 'No stars, no counting' : `${n} ${n === 1 ? 'move' : 'moves'}, fewest is ${P.L.par}`;
  app.querySelectorAll('[data-pick]').forEach(x => { x.setAttribute('aria-pressed', x.dataset.pick === P.pick); x.classList.toggle('tip', x.dataset.pick === P.tip); }); $('[data-undo]').disabled = $('[data-again]').disabled = !n; $('[data-hint]').textContent = calm ? 'Show me' : P.hinted ? 'Hint' : 'Hint, costs 1 star';
}
function tap(t) {
  if (P && P.over && board.nap) return board.nap.skip();
  if (!P || P.over || t < 0) return; const c = P.pick, sp = P.col[t]; if (Engine.special(sp)) { Sound.play('no'); $('#co').textContent = sp === '$' ? 'Gold leaf never changes. Match everything around it.' : 'Unfold a color next to the tracing paper and it will copy it.'; return; }
  if (P.veil.has(t)) { Sound.play('no'); $('#co').textContent = 'This paper keeps its color hidden. Unfold something beside it first.'; return; }
  if (P.col[t][0] === c) { Sound.play('no'); $('#co').textContent = `That part is already ${COLORS[c][0].toLowerCase()}. Choose another paper.`; return; }
  const old = P.col; P.past.push(old); P.col = Engine.play(P.b, old, t, c); P.tip = null; coach(''); const won = Engine.done(P.col); P.over = won; const me = P;
  const wait = board.fly($(`[data-pick="${c}"]`), t, c); board.move(old, t, c, P.veil, won ? () => { if (P === me) board.foldAway(shapeOf(napKey(P.L)), () => { if (P === me) (me.L.relax ? route() : win()); }); } : null, wait); if (won) credit(); status();
  $('#say').textContent = won ? 'Solved' : `${COLORS[c][0]}. ${Engine.graph(P.b, P.col).nodes.length} areas left.`;
}
// why a move is good, in words, so that a hint teaches something
function reason(t, c) {
  if (P.col.some(x => x.length > 1)) return ''; const { id, nodes } = Engine.graph(P.b, P.col), me = nodes[id[t]], k = P.b.paints.indexOf(c), n = nodes.filter((v, i) => me.adj >>> i & 1 && v.c === k).length; if (nodes.length > 31) return '';
  if (nodes.filter(v => v.c === me.c).length === 1 && nodes.length > 2) return ` That was the last ${COLORS[P.b.paints[me.c]][0].toLowerCase()} piece.`;
  return n > 1 ? ` It joins ${n} ${COLORS[c][0].toLowerCase()} pieces.` : '';
}
// the first move that brought the sheet no closer to done, or -1
function slip() { const at = [...P.past, P.col]; let need = P.L.par; for (let i = 1; i < at.length; i++) { if (Engine.done(at[i])) return -1; const s = Engine.solve(P.b, at[i], { budget: 2e4 }); if (!s.moves) return -1; if (s.moves.length >= need) return i - 1; need = s.moves.length; } return -1; }
function better(i) { hide(); P.col = P.past[i]; P.past = P.past.slice(0, i); P.over = false; board.set(P.b, P.col, P.veil); hint(); }
function hint() {
  if (!P || P.over) return; board.finish(); const h = Engine.hint(P.b, P.col); if (!h) return; P.hinted = true; P.pick = P.tip = h.c; if (P.veil.has(h.t)) { const q = new Set([h.t]); for (const i of q) for (const [j] of P.b.adj[i]) if (P.veil.has(j) && P.b.col[j] === P.b.col[i]) q.add(j); q.forEach(i => { P.veil.delete(i); board.veil.delete(i); }); board.repaint(); } board.outline(Engine.flood(P.b, P.col, h.t)); Sound.play('hint');
  $('#co').textContent = `Unfold ${COLORS[h.c][0].toLowerCase()} on the outlined part.` + reason(h.t, h.c); $('#say').textContent = $('#co').textContent; status();
}
function undo(all) { if (!P || P.over || !P.past.length) return; P.col = all ? P.past[0] : P.past.pop(); if (all) P.past = []; P.tip = null; Sound.play('undo'); board.set(P.b, P.col, P.veil); coach(''); status(); }
function credit() {                                          // saved the moment it is solved, before any animation
  const { L } = P, n = P.past.length, st = worth(); S.folds = (S.folds || 0) + 1; if (L.relax || L.own) { if (L.own) { const m = S.mine[L.own]; m.best = Math.min(m.best || 99, n); m.at = Date.now(); } P.end = { st, n, paper: -1, gifts: [], cloth: [], worlds: [] }; return save(); }
  const p0 = papers(), was = L.daily ? S.days[L.key] || 0 : 0, piece = L.daily && (!was || was < 3 && st === 3) ? L.key : '', had = new Set(prizes().filter(p => p.have).map(p => p.id)), t0 = total();
  keepNap(napKey(L), P.col.find(c => !Engine.special(c))[0]); if (L.daily) { if (L.key === day()) S.on[L.key] = 1; S.days[L.key] = Math.max(S.days[L.key] || 0, st); } else { S.stars[L.id] = Math.max(S.stars[L.id] || 0, st); S.best[L.id] = Math.min(S.best[L.id] || 99, n); }
  P.end = { st, n, paper: papers() > p0 ? p0 : -1, piece, again: was > 0, gifts: prizes().filter(p => p.have && !had.has(p.id)), cloth: CLOTHS.filter(c => c[3] > t0 && c[3] <= total()), worlds: WORLDS.filter(w => w.need > t0 && w.need <= total()) }; save();
}
function win() {
  const { L, end: e } = P, why = e.st === 3 ? 'Perfect fold. Nobody can do it in fewer.' : [e.n > L.par && `The fewest is ${L.par}.`, P.hinted && 'The hint cost one star.'].filter(Boolean).join(' '), bad = e.n > L.par && !L.relax ? slip() : -1;
  show(`${e.piece ? '' : '<canvas class="nap" role="img" aria-label="Your folded sheet"></canvas>'}<h2>${e.st === 3 ? 'Perfect!' : 'All folded'}</h2>${starRow(e.st, 'big')}<p><b>${e.n} moves.</b> ${why}</p>${bad >= 0 ? `<p>Move ${bad + 1} was the extra one. <button class="why" data-better="${bad}">Show a better move</button></p>` : ''}${e.piece ? `<div class="gift">${muralCv(e.piece.slice(0, 7))}<h3 id="mu-t">${e.again ? 'That piece is gold now' : e.st === 3 ? 'A gold mural piece' : 'A new mural piece'}</h3><p id="mu-p">${(q => e.again ? `${q.gold} of ${q.n} gold in the ${q.name} mural` : `${q.got.size} of ${q.n} in the ${q.name} mural`)(month(e.piece.slice(0, 7)))}</p></div>` : ''}${e.gifts.map(g => `<div class="gift">${figure(g.id)}<h3>${FIGS[g.id][0]}</h3><p>New in your collection</p></div>`).join('')}${e.paper >= 0 ? `<div class="gift row">${swatch(e.paper)}<div><h3>${PAPERS[e.paper].name}</h3><p>New patterned paper</p><button class="btn alt" data-back="${e.paper}">Fold with it</button></div></div>` : ''}${L.daily && L.key === day() ? `<p style="margin-top:14px"><b>${streak() > 1 ? `${streak()} days in a row. ` : ''}</b>Tomorrow is ${WEEK[addDays(1).getDay()].name}.</p>` : ''}${e.worlds.map(w => `<div class="gift"><h3>${w.name} is open</h3></div>`).join('')}${e.cloth.map(c => `<div class="gift"><h3>New table cloth: ${c[1]}</h3></div>`).join('')}<div class="go">${e.piece && month(e.piece.slice(0, 7)).full ? '<button class="btn alt" data-go="mural">See the mural</button>' : '<button class="btn alt" data-replay>Play again</button>'}<button class="btn" data-go="${L.next ? 'play-' + L.next : L.home}">${L.next ? L.step != null ? 'Next level' : 'Next puzzle' : 'Done'}</button></div>`);
  if (e.piece) { shown = e.piece.slice(0, 7); const q = month(e.piece.slice(0, 7)); Mural.unfold($('canvas[data-mural]', modal), q.m, q.n, q.got, tex, +e.piece.slice(8), S.pace, () => { Sound.play('flap'); if (e.again) { if (q.rich) { $('#mu-t').textContent = 'Every piece is gold!'; Sound.play('gift', .2); } } else if (q.full) { $('#mu-t').textContent = `${Mural.NAMES[q.art - 1]} is finished!`; $('#mu-p').textContent = `Every piece of the ${q.name} mural is in place.`; Sound.play('gift', .2); Sound.scene('m' + q.art); Mural.live($('canvas[data-mural]', modal), q.art, tex, () => Sound.play('boop')); } }, e.again); }
  const nap = $('.nap', modal); if (nap && board.nap) { const s = board.nap.crop(420); nap.width = nap.height = 420; nap.getContext('2d').drawImage(s, 0, 0); }
  minisIn(modal); swatches(modal); for (let i = 0; i < e.st; i++) Sound.play('star', .15 + i * .22, i); if (e.gifts.length) Sound.play('gift', .95);
}
let back; function show(html) { back = document.activeElement; modal.innerHTML = `<div class="dlg paper" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; modal.hidden = false; $('.dlg').focus({ preventScroll: true }); }
function hide() { modal.hidden = true; modal.innerHTML = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); }
function settings() { show(`<h2>Settings</h2><label for="v-music">Lo-fi music<input id="v-music" type="range" min="0" max="1" step=".05" value="${S.music}"></label><label for="v-fx">Paper sounds<input id="v-fx" type="range" min="0" max="1" step=".05" value="${S.fx}"></label><label for="v-pace">Folding speed<input id="v-pace" type="range" min=".6" max="2.4" step=".1" value="${S.pace}"><span class="ends"><span>Slow</span><span>Quick</span></span></label><div class="go"><button class="btn" data-close>Done</button></div>`); }

// ---------- moving between pages
const bar = $('#tabs'), spots = {}; let here = '', touching = false, moved = 0;
bar.innerHTML = [['', 'home', 'Play'], ['mural', 'cal', 'Daily'], ['make', 'leaf', 'Free play'], ['collection', 'box', 'Collection']].map(([h, i, n]) => `<button data-go="${h}" data-top>${ico(i)}${n}</button>`).join('');
for (const e of ['touchstart', 'touchmove']) addEventListener(e, () => { touching = true; moved = performance.now(); }, { passive: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, ev => { touching = ev.touches.length > 0; moved = performance.now(); }, { passive: true }); addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
function refresh() { if (P || making() || !modal.hidden) return; if (touching || performance.now() - moved < 700) return setTimeout(refresh, 400); const y = scrollY; route(null, y); }
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
function route(state, y) { const h = location.hash.slice(1), home0 = h.startsWith('world-') || h === 'events' || h === 'levels' ? '' : h; if (y === undefined && here !== null) spots[here] = scrollY; const playing = h.startsWith('play-') || h.startsWith('make-'); bar.hidden = playing; document.body.classList.toggle('bare', playing); bar.querySelectorAll('button').forEach(b => { b.dataset.go === home0 ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); b.classList.toggle('dot', b.dataset.go === 'mural' && !S.days[day()]); }); lastDay = day(); if (!modal.hidden) hide(); if (board) { board.flaps = []; board.after = null; board.hintSet = null; } P = board = null; Sound.scene(h.startsWith('world-') ? h.slice(6) : 'home'); dress(); if (h.startsWith('play-')) startPlay(h.slice(5), state && state.id ? state : null); else if (h.startsWith('world-')) world(h.slice(6)); else if (h === 'events') events(); else if (h === 'levels') levels(); else if (h === 'mural' || h === 'calendar') muralPage(); else if (h === 'make') make(); else if (h.startsWith('make-')) openMaker(h.slice(5)); else if (h === 'collection') collection(); else home(); const back = here && !['mural', 'make', 'collection'].includes(here) || h.startsWith('world-'); scrollTo(0, playing ? 0 : y ?? (back && here !== h ? spots[h] || 0 : 0)); here = h; }
let lastDay = '';
addEventListener('hashchange', () => route());
addEventListener('pointerup', () => Sound.start(), true); addEventListener('keydown', () => Sound.start(), true); addEventListener('click', () => Sound.start(), true);
document.addEventListener('click', ev => {
  const t = ev.target.closest('button,#cv'); if (!t) { if (ev.target === modal && $('[data-close]')) hide(); return; } const d = t.dataset;
  if (making() && Maker.click(d)) return;
  if (t.id === 'cv') { board.cursor = null; tap(board.hit(ev)); }
  else if (d.locked) { Sound.play('no'); const p = $('p', t); p.textContent = `Collect ${d.locked - total()} more stars to open this world.`; $('#say').textContent = p.textContent; }
  else if ('go' in d) { Sound.play('pick'); go(d.go); }
  else if (d.pick) { P.pick = d.pick; Sound.play('pick'); status(); }
  else if ('undo' in d) undo(); else if ('again' in d) undo(true); else if ('hint' in d) hint(); else if ('settings' in d) settings(); else if ('close' in d) hide(); else if ('replay' in d) route();
  else if (d.lesson) { Sound.play('pick'); lesson(d.lesson); } else if ('every' in d) { every = d.every; home(); } else if (d.better) better(+d.better); else if (d.tab) { collection(d.tab); Sound.play('pick'); } else if (d.open) openNap(d.open); else if (d.dot) { modal.querySelectorAll('[data-dot]').forEach(x => x.setAttribute('aria-pressed', x === t)); foldNap(d.of, d.dot); } else if ('apart' in d) muralPage(shown, d.apart); else if (d.mu) { muralPage(d.mu); scrollTo(0, 0); }
  else if (d.back) { S.back = +d.back; save(); document.querySelectorAll('[data-back]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.back === S.back)); if (!modal.hidden) t.textContent = 'Chosen'; Sound.play('flap'); }
  else if (d.code) { const m = S.mine[d.code], c = `UNFOLD1|${m.name.replace(/\|/g, ' ')}|${m.src}`; Promise.resolve().then(() => navigator.clipboard.writeText(c)).then(() => t.textContent = 'Copied', () => { $('#code').value = c; $('#code').select(); $('#codemsg').textContent = 'Copy the code from this box.'; }); }
  else if (d.del) { if (t.dataset.sure) { S.mine[d.del] = { gone: 1, at: Date.now() }; save(); make(); } else { t.dataset.sure = 1; t.textContent = 'Really?'; } }
  else if ('add' in d) addCode($('#code').value);
  else if (d.cloth) { S.cloth = d.cloth; save(); dress(); app.querySelectorAll('[data-cloth]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cloth === S.cloth)); Sound.play('pick'); }
});
modal.addEventListener('input', e => { const k = e.target.id.slice(2); S[k] = +e.target.value; if (k === 'pace') { if (board) board.pace = S.pace; return; } Sound.set({ [k]: S[k] }); Sound.start(); if (k === 'fx') Sound.play('flap'); });
modal.addEventListener('change', save);
addEventListener('keydown', e => {
  if (!modal.hidden) { if (e.key === 'Escape' && $('[data-close]')) hide(); if (e.key === 'Tab') { const f = [...modal.querySelectorAll('button,input')], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } return; }
  if (!P) return; const n = +e.key; if (n && P.b.paints[n - 1]) { P.pick = P.b.paints[n - 1]; Sound.play('pick'); return status(); }
  if (document.activeElement !== $('#cv')) return; const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (mv) { e.preventDefault(); const c = board.cursor ?? Engine.W * Engine.H, k = c % 2, i = c >> 1, x = i % Engine.W, y = i / Engine.W | 0; if (mv[0] && (mv[0] > 0 ? !k : k)) board.cursor = 2 * i + (k ? 0 : 1); else { const nx = Math.max(0, Math.min(Engine.W - 1, x + mv[0])), ny = Math.max(0, Math.min(Engine.H - 1, y + mv[1])); board.cursor = 2 * (ny * Engine.W + nx) + (mv[0] ? (mv[0] > 0 ? 0 : 1) : k); } board.draw(performance.now()); const w = P.col[board.cursor], q = P.veil.has(board.cursor) ? 'Glow paper, color hidden' : COLORS[w[0]][0] + (w[1] === '*' ? ' under ice' : w[1] === '!' ? ' ember' : '') + (P.b.link && P.b.link.has(board.cursor) ? ', linked' : ''); $('#say').textContent = q; }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (board.cursor != null) tap(board.cursor); }
});
document.addEventListener('visibilitychange', () => { touching = false; if (!document.hidden && lastDay !== day()) refresh(); });
addEventListener('resize', () => { if (making()) return Maker.fit(); if (P && !P.over) { board.finish(); fit(); } });
const load = n => new Promise(r => { const i = new Image(); i.onload = () => { tex[n] = i; r(); }; i.onerror = r; i.src = `tex/${n}.jpg`; });
window.claude?.hot?.snapshot?.(() => P && !P.over && !P.L.relax ? { id: P.L.id, key: P.L.key, past: P.past, col: P.col, hinted: P.hinted, pick: P.pick } : {});
async function boot(d) { Sound.set({ music: S.music, fx: S.fx }); await Promise.all(['laid', 'linen', 'washi', 'cotton', 'back'].map(load)); route(d); connect(); }
if (window.claude?.hot?.ready) window.claude.hot.ready(d => boot(d || {})); else boot({});
}
