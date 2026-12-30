/* The title page. A picture, the name, and a gold line that fills as the game's own pictures and fonts are really fetched: it never pretends.
   It stays for at least 1.3 seconds so it is not a flash, and never more than 7, so a slow or missing file cannot trap anyone behind it.
   It shows once each time the game is opened (not on every reload inside the same visit), and not under automated tests unless asked (?boot). */
(() => {
  const boot = document.getElementById('boot'); if (!boot || boot.hidden) return;
  try { sessionStorage.setItem('unfold-booted', '1'); } catch { }
  const FILES = ['art/wood.jpg', 'art/crane.webp', 'art/sheet.webp', 'art/tab-cream.webp', 'art/tab-indigo.webp', 'art/tab-rose.webp', 'art/seal.webp', 'art/tile-sakura.webp', 'art/tile-mountain.webp', 'art/tile-bamboo.webp', 'art/orn-sakura.webp', 'art/orn-waves.webp', 'art/orn-lotus.webp',
    'fonts/cormorant-garamond-latin-700-normal.woff2', 'fonts/shippori-mincho-latin-500-normal.woff2', 'fonts/shippori-mincho-latin-700-normal.woff2', 'fonts/zen-maru-700.woff2'],
    fill = document.getElementById('boot-fill'), bar = document.getElementById('boot-bar'), petals = [...boot.querySelectorAll('.boot-petals b')], MIN = 1300, MAX = 7000, t0 = performance.now();
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches; let done = 0, over = false;
  const show = p => { fill.style.width = p + '%'; bar.setAttribute('aria-valuenow', Math.round(p)); petals.forEach((b, i) => b.classList.toggle('on', p >= (i + 1) * 20 - 1)); };
  const finish = () => {
    if (over) return; over = true; show(100); boot.classList.add('out');
    setTimeout(() => { boot.hidden = true; document.dispatchEvent(new Event('unfold:ready')); }, quick ? 0 : 450);
  };
  const tick = () => { done++; show(done / FILES.length * 100); };
  const pageLoaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }));
  Promise.all([...FILES.map(f => fetch(f).then(r => r.blob()).catch(() => { }).then(tick)), pageLoaded]).then(() => new Promise(r => setTimeout(r, Math.max(0, MIN - (performance.now() - t0))))).then(finish);
  setTimeout(finish, MAX);
})();
