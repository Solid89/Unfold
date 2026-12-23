{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), modal = $('#modal');
const ICON = { back: 'M15 5l-7 7 7 7', gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6', box: 'M4 9l8-5 8 5v8l-8 4-8-4zM4 9l8 4 8-4M12 13v8' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const starSvg = on => `<svg viewBox="0 0 100 100" aria-hidden="true">` + (on ? FIGS.star[2].map(([d, p]) => `<polygon points="${p}" fill="${shadeHex('#f7b928', d)}"/>`).join('') : '<path d="M50 6 61 38 95 39 68 60 78 92 50 72 22 92 32 60 5 39 39 38Z" fill="#0002" stroke="#0004" stroke-width="3"/>') + '</svg>';
const starRow = (n, cls = '') => `<span class="stars ${cls}" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => starSvg(i < n)).join('')}</span>`;
const lum = h => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.slice(i, i + 2), 16) * [.3, .59, .11][k], 0), inkOn = h => lum(h) > 150 ? '#33272a' : '#fff';
const CLOTHS = [['canvas', 'Canvas', '#d9cdb8', 0], ['rose', 'Rose linen', '#dba9a0', 12], ['moss', 'Moss', '#93a37a', 30], ['denim', 'Denim', '#4d6791', 55], ['ink', 'Ink', '#4a4145', 85]];

// ---------- progress: kept in this browser at once, and with the page's own storage when signed in
const KEY = 'unfold-save-1', blank = { stars: {}, best: {}, days: {}, music: .5, fx: .8, cloth: 'canvas', at: 0 };
let S = { ...blank }; try { S = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
let doc = null, writing = false, dirty = false;
const top2 = (a = {}, b = {}, f = Math.max) => { const o = { ...a }; for (const k in b) o[k] = k in o ? f(o[k], b[k]) : b[k]; return o; };
const merge = (a, b) => { const n = (b.at || 0) > (a.at || 0) ? b : a; return { ...blank, ...n, stars: top2(a.stars, b.stars), days: top2(a.days, b.days), best: top2(a.best, b.best, Math.min) }; };
function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } push(); }
async function push() { if (!doc) return; if (writing) { dirty = true; return; } writing = true; try { await doc.set(JSON.parse(JSON.stringify(S))); } catch { } writing = false; if (dirty) { dirty = false; push(); } }
async function connect() {
  try {
    const c = window.claude; if (!c || !c.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; const d = db.doc(`data/users/${id}/save`), snap = await d.get();
    if (snap.exists) { S = merge(S, snap.data()); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } Sound.set({ music: S.music, fx: S.fx }); if (!P) route(); }
    else if (snap.metadata && snap.metadata.fromCache) return;
    doc = d; push();
  } catch { }
}

// ---------- what has been earned
const sum = o => Object.values(o).reduce((a, b) => a + b, 0), total = () => sum(S.stars) + sum(S.days), worldStars = w => w.puzzles.reduce((a, _, i) => a + (S.stars[`${w.id}-${i}`] || 0), 0);
const prizes = () => [...WORLDS.flatMap(w => [9, 18].map((n, i) => ({ id: w.fig[i], have: worldStars(w) >= n, how: `${n} stars in ${w.name}`, now: `${Math.min(n, worldStars(w))} of ${n}`, group: w.id }))),
  ...EVENTS.map(e => { const d = e.puzzles.filter((_, i) => S.stars[`${e.id}-${i}`]).length; return { id: e.fig, have: d === 3, how: `All three ${e.name} puzzles`, now: `${d} of 3`, group: e.id }; }),
  (() => { const d = Object.keys(S.days).length; return { id: 'crane', have: d >= 7, how: 'Seven daily puzzles', now: `${Math.min(7, d)} of 7`, group: 'daily' }; })()];

// ---------- dates (all local time)
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], short = ([m, d]) => `${d} ${MON[m - 1]}`;
function span(e, now = new Date()) { for (const y of [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]) { const a = new Date(y, e.from[0] - 1, e.from[1]), b = new Date(y + (e.to[0] < e.from[0] ? 1 : 0), e.to[0] - 1, e.to[1] + 1); if (now < b) return { a, b, live: now >= a }; } }
const liveEvent = () => EVENTS.find(e => span(e).live);
const left = to => { const m = Math.max(0, (to - Date.now()) / 6e4 | 0); return m >= 2880 ? `${m / 1440 | 0} days left` : m >= 60 ? `${m / 60 | 0} h ${m % 60} min left` : `${m} min left`; };
let dailyMemo; const daily = () => { const k = day(); if (!dailyMemo || dailyMemo.k !== k) { const [y, m, d] = k.split('-').map(Number); dailyMemo = { k, ...Engine.daily(Date.UTC(y, m - 1, d) / 864e5, DAILY_PALETTES) }; } return dailyMemo; };

function level(id) {
  if (id === 'daily') { const d = daily(); return { id, key: d.k, name: 'Daily puzzle', src: d.src, par: d.par, home: '' }; }
  const [g, n] = id.split('-'), w = WORLDS.find(x => x.id === g), e = EVENTS.find(x => x.id === g), p = (w || e)?.puzzles[n]; if (!p) return null;
  if (w && total() < w.need && !S.stars[id]) return null; if (e && !span(e).live) return null;
  return { id, name: p[0], src: p[1], par: PARS[id], home: w ? 'world-' + g : 'events', next: (w || e).puzzles[+n + 1] ? `${g}-${+n + 1}` : null };
}
const minis = {}; function mini(cv, src) {
  const b = minis[src] || (minis[src] = Engine.build(src)), u = 26, g = cv.getContext('2d'); cv.width = Engine.W * u; cv.height = Engine.H * u;
  b.tri.forEach((t, i) => { g.beginPath(); t.forEach(([x, y]) => g.lineTo(x * u, y * u)); g.closePath(); g.fillStyle = g.strokeStyle = shadeHex(COLORS[b.col[i]][1], Math.sin(i * 12.99) * 3); g.fill(); g.stroke(); });
  const draw = () => { g.globalCompositeOperation = 'multiply'; g.drawImage(tex.cotton, 0, 0, 260, 260); g.drawImage(tex.cotton, 0, 260, 260, 260); }; if (tex.cotton) draw();
}
const minisIn = root => root.querySelectorAll('canvas[data-src]').forEach(c => mini(c, c.dataset.src));

// ---------- pages
const theme = c => `style="--c:${c};--on:${inkOn(c)}"`;
const head = (c, title, sub, back = '') => `<div class="head" ${theme(c)}><div class="w"><div class="row"><button class="ico" data-go="${back}" aria-label="Back">${ico('back')}</button><h2>${title}</h2></div>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
const cut = n => { const pts = []; const k = 9 + n % 3; for (let i = 0; i <= k; i++) pts.push(`${(i / k * 100).toFixed(1)}% ${i % 2 ? 4 + (i * 13 + n * 17) % 22 : 34 + (i * 7 + n * 11) % 26}px`); return `polygon(${pts.join(',')},100% 100%,0 100%)`; };
const flake = (x, y, s) => `<svg class="flake" style="left:${x}%;top:${y}px;width:${s}px" viewBox="0 0 100 100" aria-hidden="true">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 50 50)" d="M50 50 44 38 47 38 47 28 38 20 47 22 50 4 53 22 62 20 53 28 53 38 56 38Z"/>`).join('')}</svg>`;

function home() {
  const ev = liveEvent(), nextEv = [...EVENTS].sort((a, b) => span(a).a - span(b).a).find(e => !span(e).live), c = ev ? ev.color : '#8ccbe0', d = daily(), ds = S.days[d.k];
  const evDone = ev && ev.puzzles.filter((_, i) => S.stars[`${ev.id}-${i}`]).length, tomorrow = new Date(); tomorrow.setHours(24, 0, 0, 0);
  app.innerHTML = `<div class="sky" ${theme(c)}>${ev && ev.id === 'lights' ? [[60, 66, 58], [85, 84, 36], [47, 48, 26], [3, 430, 40], [90, 425, 46], [40, 440, 26]].map(f => flake(...f)).join('') : ''}<div class="w">
    <div class="top"><span class="total">${starSvg(true)}${total()}</span><div><button class="ico" data-go="collection" aria-label="Collection">${ico('box')}</button><button class="ico" data-settings aria-label="Sound settings">${ico('gear')}</button></div></div>
    <h1>Unfold</h1><p class="lead">Fold the whole sheet into one color, in as few moves as you can.</p>
    <div class="today">
      <button class="card paper" data-go="play-daily"><canvas data-src="${d.src}"></canvas><span><h3>Daily puzzle</h3><p>${ds ? `Best is ${d.par} moves. New one in ${left(tomorrow).replace(' left', '')}.` : `Can you do it in ${d.par} moves?`}</p>${ds ? starRow(ds) : `<b>${left(tomorrow)}</b>`}</span></button>
      <button class="card paper" data-go="events">${ev ? figure(ev.fig, evDone < 3) : figure(nextEv.fig, true)}<span><h3>${ev ? ev.name : nextEv.name}</h3><p>${ev ? `${evDone} of 3 puzzles folded` : `Opens ${short(nextEv.from)}`}</p>${ev ? `<b>${left(span(ev).b)}</b>` : ''}</span></button>
    </div></div></div>
    ${WORLDS.map((w, i) => { const st = worldStars(w), open = total() >= w.need || st, on = inkOn(w.color), tx = ['laid', 'washi', 'linen', 'cotton', 'washi'][i];
      return `<section class="land"><button data-go="${open ? 'world-' + w.id : ''}" ${open ? '' : `data-locked="${w.need}"`} style="--c:${w.color};--on:${on};--tx:url(tex/${tx}.jpg);--cut:${cut(i)}"><span class="w"><span><h2>${w.name}</h2><p>${open ? `${st} of 18 stars` : `Opens at ${w.need} stars`}</p><span class="bar" style="display:block"><i style="width:${open ? st / 18 * 100 : total() / w.need * 100}%"></i></span></span><span class="pic">${figure(w.fig[0], !open)}</span></span></button></section>`; }).join('')}`;
  minisIn(app);
}
const card = (w, p, i) => { const id = `${w.id}-${i}`, st = S.stars[id] || 0; return `<button class="pz paper" data-go="play-${id}"><canvas data-src="${p[1]}"></canvas><h3>${p[0]}</h3><small>${S.best[id] ? `Your best ${S.best[id]}, fewest ${PARS[id]}` : `3 stars in ${PARS[id]} moves`}</small>${starRow(st)}</button>`; };
const prizeCard = p => `<div class="prize paper">${figure(p.id, !p.have)}<div><h3>${FIGS[p.id][0]}</h3><p>${p.have ? 'In your collection' : `${p.how}<br>${p.now} so far`}</p></div></div>`;
function world(id) { const w = WORLDS.find(x => x.id === id); if (!w || (total() < w.need && !worldStars(w))) return go(''); app.innerHTML = head(w.color, w.name, `${worldStars(w)} of 18 stars`) + `<div class="w"><div class="grid">${w.puzzles.map((p, i) => card(w, p, i)).join('')}</div><div class="prizes">${prizes().filter(p => p.group === id).map(prizeCard).join('')}</div></div>`; minisIn(app); }
function events() {
  const list = [...EVENTS].sort((a, b) => span(b).live - span(a).live || span(a).a - span(b).a);
  app.innerHTML = head(liveEvent()?.color || '#8ccbe0', 'Events', 'Each one is open for a short time every year. Its figure can only be folded while it is open.') + `<div class="w" style="padding-top:26px">${list.map(e => { const s = span(e), pz = prizes().find(p => p.group === e.id); return s.live ? `<h2 class="on-cloth">${e.name}</h2><p class="on-cloth">${e.blurb} <b>${left(s.b)}.</b></p><div class="grid">${e.puzzles.map((p, i) => card(e, p, i)).join('')}</div><div class="prizes">${prizeCard(pz)}</div>` : `<div class="ev paper prize">${figure(e.fig, !pz.have)}<div><h3>${e.name}</h3><p>${short(e.from)} to ${short(e.to)}. ${pz.have ? 'You have this one.' : `Opens in ${Math.ceil((s.a - Date.now()) / 864e5)} days.`}</p></div></div>`; }).join('')}</div>`; minisIn(app);
}
function collection() {
  const ps = prizes(), n = ps.filter(p => p.have).length, t = total();
  app.innerHTML = head('#f2b233', 'Collection', `${n} of ${ps.length} figures folded`) + `<div class="w on-cloth"><div class="shelf">${ps.map(p => `<div>${figure(p.id, !p.have)}<h3>${FIGS[p.id][0]}</h3><small>${p.have ? 'Folded' : `${p.how} (${p.now})`}</small></div>`).join('')}</div><h2>Table cloths</h2><div class="sw">${CLOTHS.map(([id, nm, k, need]) => `<button data-cloth="${id}" aria-pressed="${S.cloth === id}" ${t < need ? 'disabled' : ''} style="--k:${k};${t < need ? 'opacity:.55;cursor:default' : ''}"><i></i>${nm}${t < need ? `<br>${need} stars` : ''}</button>`).join('')}</div></div>`;
}
function dress() { const c = CLOTHS.find(x => x[0] === S.cloth) || CLOTHS[0]; document.documentElement.style.setProperty('--cloth', c[2]); document.documentElement.style.setProperty('--cink', inkOn(c[2])); }

// ---------- playing
let P = null, board = null; const tex = {};
function startPlay(id, from) {
  const L = level(id); if (!L) return go(EVENTS.some(e => id.startsWith(e.id)) ? 'events' : '');
  const b = Engine.build(L.src), first = id === 'shapes-0' && !S.stars[id];
  P = { L, b, col: b.col.slice(), past: [], hinted: false, pick: b.colors[0], over: false }; if (from && from.id === id && from.key === L.key) { P.past = from.past; P.col = from.col; P.hinted = from.hinted; P.pick = from.pick; }
  app.innerHTML = `<div class="play"><header><button class="ico" data-go="${L.home}" aria-label="Back">${ico('back')}</button><div><h3>${L.name}</h3><span id="st"></span><small id="mv"></small></div><button class="ico" data-settings aria-label="Sound settings">${ico('gear')}</button></header><div class="stage"><canvas id="cv" tabindex="0" role="application" aria-label="Paper board. Arrow keys move, Enter unfolds the chosen paper, number keys choose a paper."></canvas></div><p class="coach" id="co"></p><div class="stacks" role="group" aria-label="Papers">${b.colors.map((c, i) => `<button data-pick="${c}" aria-label="${COLORS[c][0]}" style="--k:${COLORS[c][1]};--tx:url(tex/${['laid', 'linen', 'washi', 'cotton'][Object.keys(COLORS).indexOf(c) % 4]}.jpg)"><i></i><i></i><i></i></button>`).join('')}</div><div class="tools"><button class="btn alt" data-undo>Undo</button><button class="btn alt" data-again>Restart</button><button class="btn" data-hint></button></div></div>`;
  board = new Board($('#cv'), tex); fit(); board.set(b, P.col); if (first) P.pick = 'Y'; $('#co').textContent = first ? 'Tap the red diamond to unfold yellow paper over it.' : ''; status();
}
function fit() { if (!P || !board) return; const s = $('.stage').getBoundingClientRect(); board.size(Math.max(22, Math.min(62, (s.width - 6) / Engine.W, (s.height - 16) / Engine.H))); }
const worth = () => { const n = P.past.length, over = n - P.L.par; return Math.max(1, 3 - (over > 2 ? 2 : over > 0 ? 1 : 0) - (P.hinted ? 1 : 0)); };
function status() {
  const n = P.past.length; $('#st').innerHTML = starRow(worth()); $('#mv').textContent = `${n} ${n === 1 ? 'move' : 'moves'}, fewest is ${P.L.par}`;
  app.querySelectorAll('[data-pick]').forEach(x => { x.setAttribute('aria-pressed', x.dataset.pick === P.pick); x.classList.toggle('tip', x.dataset.pick === P.tip); }); $('[data-undo]').disabled = $('[data-again]').disabled = !n; $('[data-hint]').textContent = P.hinted ? 'Hint' : 'Hint, costs 1 star';
}
function tap(t) {
  if (!P || P.over || t < 0) return; const c = P.pick, region = Engine.flood(P.b, P.col, t);
  if (P.col[t] === c) { Sound.play('no'); $('#co').textContent = `That part is already ${COLORS[c][0].toLowerCase()}. Choose another paper.`; return; }
  P.past.push(P.col); P.col = Engine.play(P.b, P.col, t, c); P.tip = null; $('#co').textContent = ''; const won = Engine.done(P.col); P.over = won; const me = P;
  board.spread(t, region, c, won ? () => { if (P === me) board.foldAway(() => { if (P === me) win(); }); } : null); if (won) credit(); status();
  $('#say').textContent = won ? 'Solved' : `${COLORS[c][0]}. ${Engine.graph(P.b, P.col).nodes.length} areas left.`;
}
function hint() {
  if (!P || P.over) return; board.finish(); const h = Engine.hint(P.b, P.col); if (!h) return; P.hinted = true; P.pick = P.tip = h.c; board.outline(Engine.flood(P.b, P.col, h.t)); Sound.play('hint');
  $('#co').textContent = `Unfold ${COLORS[h.c][0].toLowerCase()} on the outlined part.` + (h.left ? ` ${h.left} to go.` : ''); $('#say').textContent = $('#co').textContent; status();
}
function undo(all) { if (!P || P.over || !P.past.length) return; P.col = all ? P.past[0] : P.past.pop(); if (all) P.past = []; P.tip = null; Sound.play('undo'); board.set(P.b, P.col); $('#co').textContent = ''; status(); }
function credit() {                                          // saved the moment it is solved, before any animation
  const { L } = P, n = P.past.length, st = worth(), had = new Set(prizes().filter(p => p.have).map(p => p.id)), t0 = total();
  if (L.id === 'daily') S.days[L.key] = Math.max(S.days[L.key] || 0, st); else { S.stars[L.id] = Math.max(S.stars[L.id] || 0, st); S.best[L.id] = Math.min(S.best[L.id] || 99, n); }
  P.end = { st, n, gifts: prizes().filter(p => p.have && !had.has(p.id)), cloth: CLOTHS.filter(c => c[3] > t0 && c[3] <= total()), worlds: WORLDS.filter(w => w.need > t0 && w.need <= total()) }; save();
}
function win() {
  const { L, end: e } = P, why = e.st === 3 ? 'Perfect fold. Nobody can do it in fewer.' : [e.n > L.par && `The fewest is ${L.par}.`, P.hinted && 'The hint cost one star.'].filter(Boolean).join(' ');
  show(`<canvas data-src="${L.src}"></canvas><h2>${e.st === 3 ? 'Perfect!' : 'All folded'}</h2>${starRow(e.st, 'big')}<p><b>${e.n} moves.</b> ${why}</p>${e.gifts.map(g => `<div class="gift">${figure(g.id)}<h3>${FIGS[g.id][0]}</h3><p>New in your collection</p></div>`).join('')}${e.worlds.map(w => `<div class="gift"><h3>${w.name} is open</h3></div>`).join('')}${e.cloth.map(c => `<div class="gift"><h3>New table cloth: ${c[1]}</h3></div>`).join('')}<div class="go"><button class="btn alt" data-replay>Play again</button><button class="btn" data-go="${L.next ? 'play-' + L.next : L.home}">${L.next ? 'Next puzzle' : 'Done'}</button></div>`);
  minisIn(modal); for (let i = 0; i < e.st; i++) Sound.play('star', .15 + i * .22, i); if (e.gifts.length) Sound.play('gift', .95);
}
let back; function show(html) { back = document.activeElement; modal.innerHTML = `<div class="dlg paper" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; modal.hidden = false; $('.dlg').focus({ preventScroll: true }); }
function hide() { modal.hidden = true; modal.innerHTML = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); }
function settings() { show(`<h2>Sound</h2><label for="v-music">Lo-fi music<input id="v-music" type="range" min="0" max="1" step=".05" value="${S.music}"></label><label for="v-fx">Paper sounds<input id="v-fx" type="range" min="0" max="1" step=".05" value="${S.fx}"></label><div class="go"><button class="btn" data-close>Done</button></div>`); }

// ---------- moving between pages
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
function route(state) { const h = location.hash.slice(1); if (!modal.hidden) hide(); if (board) { board.flaps = []; board.after = null; board.hintSet = null; } P = board = null; dress(); scrollTo(0, 0); if (h.startsWith('play-')) startPlay(h.slice(5), state && state.id ? state : null); else if (h.startsWith('world-')) world(h.slice(6)); else if (h === 'events') events(); else if (h === 'collection') collection(); else home(); }
addEventListener('hashchange', () => route());
addEventListener('pointerdown', () => Sound.start(), true); addEventListener('keydown', () => Sound.start(), true); addEventListener('click', () => Sound.start(), true);
document.addEventListener('click', ev => {
  const t = ev.target.closest('button,#cv'); if (!t) { if (ev.target === modal && $('[data-close]')) hide(); return; } const d = t.dataset;
  if (t.id === 'cv') { board.cursor = null; tap(board.hit(ev)); }
  else if (d.locked) { Sound.play('no'); const p = $('p', t); p.textContent = `Collect ${d.locked - total()} more stars to open this world.`; $('#say').textContent = p.textContent; }
  else if ('go' in d) { Sound.play('pick'); go(d.go); }
  else if (d.pick) { P.pick = d.pick; Sound.play('pick'); status(); }
  else if ('undo' in d) undo(); else if ('again' in d) undo(true); else if ('hint' in d) hint(); else if ('settings' in d) settings(); else if ('close' in d) hide(); else if ('replay' in d) route();
  else if (d.cloth) { S.cloth = d.cloth; save(); dress(); app.querySelectorAll('[data-cloth]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cloth === S.cloth)); Sound.play('pick'); }
});
modal.addEventListener('input', e => { const k = e.target.id.slice(2); S[k] = +e.target.value; Sound.set({ [k]: S[k] }); Sound.start(); if (k === 'fx') Sound.play('flap'); });
modal.addEventListener('change', save);
addEventListener('keydown', e => {
  if (!modal.hidden) { if (e.key === 'Escape' && $('[data-close]')) hide(); if (e.key === 'Tab') { const f = [...modal.querySelectorAll('button,input')], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } return; }
  if (!P) return; const n = +e.key; if (n && P.b.colors[n - 1]) { P.pick = P.b.colors[n - 1]; Sound.play('pick'); return status(); }
  if (document.activeElement !== $('#cv')) return; const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (mv) { e.preventDefault(); const c = board.cursor ?? Engine.W * Engine.H, k = c % 2, i = c >> 1, x = i % Engine.W, y = i / Engine.W | 0; if (mv[0] && (mv[0] > 0 ? !k : k)) board.cursor = 2 * i + (k ? 0 : 1); else { const nx = Math.max(0, Math.min(Engine.W - 1, x + mv[0])), ny = Math.max(0, Math.min(Engine.H - 1, y + mv[1])); board.cursor = 2 * (ny * Engine.W + nx) + (mv[0] ? (mv[0] > 0 ? 0 : 1) : k); } board.draw(performance.now()); const q = COLORS[P.col[board.cursor]][0]; $('#say').textContent = q; }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (board.cursor != null) tap(board.cursor); }
});
addEventListener('resize', () => { if (P) { board.finish(); fit(); } });
const load = n => new Promise(r => { const i = new Image(); i.onload = () => { tex[n] = i; r(); }; i.onerror = r; i.src = `tex/${n}.jpg`; });
window.claude?.hot?.snapshot?.(() => P && !P.over ? { id: P.L.id, key: P.L.key, past: P.past, col: P.col, hinted: P.hinted, pick: P.pick } : {});
async function boot(d) { Sound.set({ music: S.music, fx: S.fx }); await Promise.all(['laid', 'linen', 'washi', 'cotton', 'back'].map(load)); route(d); connect(); }
if (window.claude?.hot?.ready) window.claude.hot.ready(d => boot(d || {})); else boot({});
}
