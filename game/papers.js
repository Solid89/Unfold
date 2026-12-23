/* Patterned papers (chiyogami). One is earned for every daily puzzle; any of them can be the reverse side of your sheets. */
const MOTIFS = ['waves', 'rings', 'dots', 'stripes', 'checks', 'scales', 'blossoms'], DYES = [['Indigo', '#2b3f73', '#f6ecd6', '#8ccbe0'], ['Coral', '#e2563f', '#fbe3cf', '#f2b233'], ['Moss', '#3f7d53', '#f1efcf', '#b2cf4e'], ['Plum', '#80406f', '#f7d9de', '#f2a0ae']];
const PAPERS = Array.from({ length: 28 }, (_, i) => { const m = i * 3 % 7, d = i % 4; return { name: `${DYES[d][0]} ${MOTIFS[m]}`, m, d }; });
function drawPaper(g, s, i) {                                // fills an s x s tile that repeats without a seam
  const { m, d } = PAPERS[i], [, a, b, c] = DYES[d], n = 6, u = s / n; g.fillStyle = b; g.fillRect(0, 0, s, s); g.lineCap = 'round';
  const disc = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (m === 0) { const R = u / 2; for (let y = -1; y <= 2 * n + 2; y++) for (let x = -1; x <= n + 1; x++) { const X = x * u + (y & 1 ? R : 0), Y = y * R; disc(X, Y, R, a); disc(X, Y, R * .74, b); disc(X, Y, R * .5, a); disc(X, Y, R * .24, c); } }
  if (m === 1) { g.strokeStyle = a; g.lineWidth = u * .07; for (let y = -1; y <= 2 * n + 1; y++) for (let x = -1; x <= n + 1; x++) { const X = x * u + (y & 1 ? u / 2 : 0), Y = y * u / 2; g.beginPath(); g.arc(X, Y, u / 2, 0, 7); g.stroke(); disc(X, Y, u * .07, c); } }
  if (m === 2) { g.fillStyle = a; g.fillRect(0, 0, s, s); for (let y = 0; y <= 2 * n; y++) for (let x = 0; x <= n; x++) disc(x * u + (y & 1 ? u / 2 : 0), y * u / 2, u * .15, (x + y) % 3 ? b : c); }
  if (m === 3) for (let k = -n; k < n; k++) for (const [o, w, f] of [[.25, .34, a], [.68, .1, c]]) { g.strokeStyle = f; g.lineWidth = u * w * .72; g.beginPath(); g.moveTo((k + o) * u - u, -u); g.lineTo((k + o) * u + s + u, s + u); g.stroke(); }
  if (m === 4) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x + y) % 2) { g.fillStyle = a; g.fillRect(x * u, y * u, u, u); } else disc((x + .5) * u, (y + .5) * u, u * .13, c);
  if (m === 5) for (let y = 0; y < n; y++) for (let x = -1; x <= n; x++) { const X = x * u + (y & 1 ? u / 2 : 0); g.fillStyle = (x + n + y) % 3 ? a : c; if (x < 0 || x === n) g.fillStyle = (0 + n + n + y) % 3 ? a : c; g.beginPath(); g.moveTo(X, (y + 1) * u); g.lineTo(X + u, (y + 1) * u); g.lineTo(X + u / 2, y * u); g.fill(); }
  if (m === 6) { g.fillStyle = a; g.fillRect(0, 0, s, s); for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) if ((x + y) % 2 === 0) { const X = x * u, Y = y * u; for (let k = 0; k < 5; k++) disc(X + Math.sin(k * 1.2566) * u * .22, Y - Math.cos(k * 1.2566) * u * .22, u * .17, b); disc(X, Y, u * .1, c); } else disc(x * u, y * u, u * .06, c); }
}
