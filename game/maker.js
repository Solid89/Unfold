/* The puzzle maker. It hands finished pictures back as "raw:" strings (see Engine.pack). */
const Maker = (() => {
  let b, col, tool, col1, mirror, undo, id, name, timer, best, board, api, down;
  const TOOLS = [['tri', 'Triangle'], ['sq', 'Square'], ['fill', 'Fill'], ['cut', 'Turn cut']];
  const q = s => document.querySelector(s);
  function open(app, A, src, i, nm) {
    api = A; id = i; name = nm || ''; b = Engine.build(src || 'WT'); col = b.col.slice(); tool = 'tri'; col1 = 'C'; mirror = !src; undo = []; down = false; best = null;
    app.innerHTML = `<div class="play make"><header><button class="ico" data-go="make" aria-label="Back">${A.ico('back')}</button><div><label class="nm">Name<input id="mk-name" maxlength="24" placeholder="My puzzle" autocomplete="off"></label></div><span></span></header><div class="stage"><canvas id="mk" aria-label="Drawing board"></canvas></div><p class="coach" id="mk-say" role="status"></p><div class="dyes" role="group" aria-label="Papers">${Object.keys(COLORS).map(c => `<button data-dye="${c}" aria-label="${COLORS[c][0]}" style="--k:${COLORS[c][1]};--tx:url(tex/${stockOf(c)}.webp)"></button>`).join('')}</div><div class="tools seg" role="group" aria-label="Tools">${TOOLS.map(([k, n]) => `<button class="btn alt" data-tool="${k}">${n}</button>`).join('')}</div><div class="tools"><button class="btn alt" data-mirror>Mirror</button><button class="btn alt" data-mkundo>Undo</button><button class="btn" data-mksave>Save</button></div></div>`;
    q('#mk-name').value = name; q('#mk-name').addEventListener('input', e => { name = e.target.value; keep(); });
    board = new Board(q('#mk'), A.tex); fit(); board.set(b, col); const cv = q('#mk');
    cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); undo.push([b.diag.slice(), col.slice()]); if (undo.length > 60) undo.shift(); last = -1; paint(board.hit(e)); });
    cv.addEventListener('pointermove', e => { if (down && tool !== 'fill' && tool !== 'cut') paint(board.hit(e)); });
    for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { if (down) { down = false; keep(); check(); } });
    marks(); check();
  }
  let last = -1;
  function paint(t) {
    if (t < 0 || t === last) return; last = t; const W = Engine.W, cell = t >> 1, twin = Math.floor(cell / W) * W + W - 1 - cell % W, two = mirror && twin !== cell;
    if (tool === 'cut') { b.diag[cell] ^= 1; if (two) b.diag[twin] = 1 - b.diag[cell]; }
    else if (tool === 'fill') { const go = i => Engine.flood(b, col, i).forEach(k => col[k] = col1); go(t); if (two) go(2 * twin + t % 2); }
    else { if (two) b.diag[twin] = 1 - b.diag[cell]; for (const k of tool === 'sq' ? [0, 1] : [t % 2]) { col[2 * cell + k] = col1; if (two) col[2 * twin + k] = col1; } }
    remake(); Sound.play('tick');
  }
  function remake() { b = Engine.finish(b.diag, col); board.b = b; board.col = col.slice(); board.repaint(); }
  const keep = () => api.draft({ src: Engine.pack(Engine.finish(b.diag, col)), id, name });
  function check() { best = null; marks(); q('#mk-say').textContent = 'Working out the fewest moves…'; clearTimeout(timer); timer = setTimeout(() => {
    if (!q('#mk')) return; const cur = Engine.finish(b.diag, col), n = Engine.graph(cur, col).nodes.length; let m;
    if (cur.paints.length > 6) m = `That is ${cur.paints.length} colors. Use up to six.`; else if (n > 31) m = `${n} separate areas. Bring it down to 31 or fewer.`;
    else { const s = Engine.solve(cur, col, { budget: 6e4 }); if (s.moves && s.moves.length > 1) { best = s.moves.length; m = `Fewest moves: ${best}`; } else m = s.moves ? 'Add more colors to make it a puzzle.' : s.count >= 6e4 ? 'Too tangled to work out. Try fewer areas.' : 'This one can’t be finished. Tracing paper needs a color beside it.'; }
    q('#mk-say').textContent = m; marks();
  }, 350); }
  function marks() { document.querySelectorAll('[data-dye]').forEach(x => x.setAttribute('aria-pressed', x.dataset.dye === col1)); document.querySelectorAll('[data-tool]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tool === tool)); q('[data-mirror]').setAttribute('aria-pressed', mirror); q('[data-mkundo]').disabled = !undo.length; q('[data-mksave]').disabled = !best; }
  function click(d) {
    if (d.dye) { col1 = d.dye; if (tool === 'cut') tool = 'tri'; Sound.play('pick'); } else if (d.tool) tool = d.tool; else if ('mirror' in d) mirror = !mirror;
    else if ('mkundo' in d) { const u = undo.pop(); if (u) { b.diag = u[0]; col = u[1]; remake(); keep(); check(); } }
    else if ('mksave' in d) { if (best) api.save({ id, name: name.trim() || 'My puzzle', src: Engine.pack(Engine.finish(b.diag, col)), par: best }); return true; } else return false;
    marks(); return true;
  }
  function fit() { const s = q('.stage').getBoundingClientRect(); board.size(Math.max(18, Math.min(74, (s.width - 6) / Engine.W, (s.height - 12) / Engine.H))); }
  return { open, click, fit };
})();
