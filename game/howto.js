/* How to play: four panels, shown once to a brand-new player after the title page, and again whenever Settings > How to play is tapped.
   The words sit on the paper strip at the bottom of each picture. Skipping counts as seen. Nothing here touches the saved game. */
const Howto = (() => {
  const SEEN = 'unfold-how', SAVE = 'unfold-save-1', SLIDES = [
    ['One sheet, many colors', 'Fold the whole sheet into a single color.'],
    ['Pick a color, then tap', 'Choose a color, then tap a part of the sheet.'],
    ['The paper unfolds', 'The color spreads outward, flap by flap.'],
    ['Fewer moves, more stars', 'Finish in the fewest moves for three stars. There is no timer.']];
  let box = null;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  /* new = nothing played yet. The save is read straight from storage, so this file does not depend on the game's own code. */
  const fresh = () => { try { const o = JSON.parse(get(SAVE) || get(SAVE + '-copy') || 'null') || {}; return !Object.keys(o.stars || {}).length && !Object.keys(o.days || {}).length && !(o.folds > 0); } catch { return true; } };
  function open(fromSettings) {
    if (box) return; const opener = document.activeElement, quiet = ['app', 'tabs', 'modal', 'say'].map(id => document.getElementById(id)).filter(Boolean), was = quiet.map(e => e.inert); let at = 0, x0 = null;
    box = document.createElement('div'); box.className = 'how'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'How to play');
    box.innerHTML = `<div class="how-card"><div class="how-view"><div class="how-track">${SLIDES.map(([t, s], i) => `<figure class="how-slide" aria-hidden="${i ? 'true' : 'false'}"><img src="art/tut-${i + 1}.webp" alt=""><figcaption><b>${t}</b><span>${s}</span></figcaption></figure>`).join('')}</div></div></div>
      <p class="how-n" role="status" aria-live="polite"></p><div class="how-go"><button class="how-btn alt" data-how-skip>Skip</button><button class="how-btn" data-how-next>Next</button></div>`;
    document.body.append(box); quiet.forEach(e => e.inert = true);
    const track = box.querySelector('.how-track'), n = box.querySelector('.how-n'), next = box.querySelector('[data-how-next]'), skip = box.querySelector('[data-how-skip]');
    const draw = () => {
      track.style.transform = `translateX(${-at * 100}%)`; box.querySelectorAll('.how-slide').forEach((f, i) => f.setAttribute('aria-hidden', i === at ? 'false' : 'true'));
      n.textContent = `${at + 1} of ${SLIDES.length}. ${SLIDES[at][0]}. ${SLIDES[at][1]}`; next.textContent = at === SLIDES.length - 1 ? (fromSettings ? 'Done' : 'Start folding') : 'Next'; skip.hidden = at === SLIDES.length - 1;
    };
    const close = () => {
      try { localStorage.setItem(SEEN, '1'); } catch { } removeEventListener('keydown', key, true); box.remove(); box = null; quiet.forEach((e, i) => e.inert = was[i]);
      document.body.dispatchEvent(new Event('howto:closed')); if (opener && opener.isConnected) opener.focus();
    };
    const go = d => { const to = Math.max(0, Math.min(SLIDES.length - 1, at + d)); if (to === at && d > 0) return close(); at = to; draw(); };
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'Tab') { const bs = [...box.querySelectorAll('button:not([hidden])')], i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); }
    };
    addEventListener('keydown', key, true); next.onclick = () => go(1); skip.onclick = close;
    box.addEventListener('pointerdown', e => { x0 = e.clientX; }); box.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 44) go(e.clientX < x0 ? 1 : -1); x0 = null; }); box.addEventListener('pointercancel', () => { x0 = null; });
    draw(); box.tabIndex = -1; box.focus();
  }
  /* Brand-new players see it once, after the title page. Not under automated tests unless asked (?how). */
  function maybe() {
    if (get(SEEN) || !fresh()) return; if (navigator.webdriver && !/[?&]how\b/.test(location.search)) return;
    const b = document.getElementById('boot'); if (b && !b.hidden) document.addEventListener('unfold:ready', () => open(false), { once: true }); else open(false);
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-howto]')) open(true); });
  addEventListener('load', maybe);
  return { open, maybe };
})();
