/* The 19 achievements (docs/ACHIEVEMENTS.md, locked by Kelly on Dec 29, 2026), with the same names, goals and rewards as the app's UnfoldCore
   (Achievements.swift), so a player sees the same list everywhere. Each pays ONE reward: a number of hints or one origami figure.
   Counts come from the game's own save, which is only read. What the game cannot work out from it (puzzles solved with or without a hint, claims)
   is kept apart, under the app's own key `unfold-extras-1`, so the saved game itself is never touched and a backup still goes both ways.
   The web game has no hint credits yet (a hint still costs a star), so a claimed hint reward is recorded and shown, and becomes usable once credits arrive. */
const Ach = (() => {
  const KEY = 'unfold-extras-1', LAST = 300, H = n => ({ hints: n }), F = f => ({ figure: f });
  const LIST = [
    ['first-fold', 'Discovery', 'First Fold', 'Solve your first puzzle.', 'solved', 1, H(2)], ['todays-paper', 'Discovery', 'Today’s Paper', 'Solve a daily puzzle.', 'dailies', 1, H(2)], ['spotless', 'Discovery', 'Spotless', 'Earn three stars on a puzzle.', 'perfect', 1, H(2)],
    ['seven-mornings', 'Patience', 'Seven Mornings', 'Solve 7 daily puzzles.', 'dailies', 7, H(5)], ['steady-hands', 'Patience', 'Steady Hands', 'Solve the daily on its own day, on 14 different days.', 'steady', 14, H(5)], ['a-whole-month', 'Patience', 'A Whole Month', 'Solve 28 daily puzzles.', 'dailies', 28, F('Paper doll')],
    ['ten-perfect', 'Mastery', 'Ten Perfect', 'Three stars on 10 puzzles.', 'perfect', 10, H(3)], ['fifty-perfect', 'Mastery', 'Fifty Perfect', 'Three stars on 50 puzzles.', 'perfect', 50, H(5)], ['flawless', 'Mastery', 'Flawless', 'Three stars on 150 puzzles.', 'perfect', 150, F('Gilded crane')],
    ['warm-up', 'Folding', 'Warm Up', 'Finish 50 sheets. Replays count.', 'sheets', 50, H(2)], ['busy-hands', 'Folding', 'Busy Hands', 'Finish 250 sheets.', 'sheets', 250, H(5)], ['folding-master', 'Folding', 'Folding Master', 'Finish 1,000 sheets.', 'sheets', 1000, F('Paper fan')],
    ['twenty-five-steps', 'Journey', 'Twenty-five Steps', 'Solve 25 puzzles.', 'solved', 25, H(3)], ['one-hundred', 'Journey', 'One Hundred', 'Solve 100 puzzles.', 'solved', 100, H(5)], ['the-whole-road', 'Journey', 'The Whole Road', 'Solve all 300 puzzles.', 'solved', 300, F('Torii gate')],
    ['a-little-help', 'Resolve', 'A Little Help', 'Use a hint for the first time.', 'hinted', 1, H(1)], ['own-way', 'Resolve', 'Own Way', 'Solve 25 puzzles without using a hint on them.', 'unaided', 25, H(3)], ['sure-hands', 'Resolve', 'Sure Hands', 'Solve 100 puzzles without using a hint on them.', 'unaided', 100, H(5)], ['unaided', 'Resolve', 'Unaided', 'Three stars on 50 puzzles without using a hint on them.', 'unaidedStars', 50, F('Paper kite')],
  ].map(([id, shelf, name, text, measure, need, reward]) => ({ id, shelf, name, text, measure, need, reward }));
  const SHELVES = ['Discovery', 'Patience', 'Mastery', 'Folding', 'Journey', 'Resolve'];
  const FIGURE_ART = { 'Paper doll': 'doll', 'Gilded crane': 'crane', 'Paper fan': 'fan', 'Torii gate': 'doll', 'Paper kite': 'doll' };   // stand-in pictures until the real figure art is chosen
  const main = k => { const m = /^go-(0|[1-9]\d*)$/.exec(k); return m && +m[1] < LAST ? +m[1] + 1 : null; };   // "go-0" is puzzle 1
  const nums = a => [...new Set((Array.isArray(a) ? a : []).filter(n => Number.isInteger(n) && n >= 1 && n <= LAST))];
  const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } };
  const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } };
  const sets = () => { const o = read(), unaided = nums(o.unaided); return { o, hinted: nums(o.hinted), unaided, unaidedStars: nums(o.unaidedStars).filter(n => unaided.includes(n)), claimed: (Array.isArray(o.claimed) ? o.claimed : []).filter(id => LIST.some(a => a.id === id)), figures: Array.isArray(o.figures) ? o.figures : [] }; };
  const have = (m, s, x = sets()) => ({
    solved: () => Object.keys(s.stars || {}).filter(k => main(k) && s.stars[k] > 0).length, perfect: () => Object.keys(s.stars || {}).filter(k => main(k) && s.stars[k] === 3).length,
    dailies: () => Object.values(s.days || {}).filter(v => v > 0).length, steady: () => Object.keys(s.on || {}).length, sheets: () => s.folds || 0,
    hinted: () => x.hinted.length, unaided: () => x.unaided.length, unaidedStars: () => x.unaidedStars.length })[m]();
  const status = s => { const x = sets(); return LIST.map(a => { const n = have(a.measure, s, x); return { ...a, have: n, shown: Math.min(n, a.need), state: x.claimed.includes(a.id) ? 'claimed' : n >= a.need ? 'ready' : 'locked' }; }); };
  const readyIds = s => status(s).filter(a => a.state !== 'locked').map(a => a.id);
  return {
    LIST, SHELVES, FIGURE_ART, main, status, readyIds,
    ready: s => status(s).filter(a => a.state === 'ready').length,
    /* the ones that became ready since `was` (a readyIds list), for the line on the win card */
    fresh: (was, s) => status(s).filter(a => a.state === 'ready' && !was.includes(a.id)),
    /* a hint was pressed on a puzzle */
    hint(level) { const n = main(level); if (!n) return; const x = sets(); if (!x.hinted.includes(n)) write({ ...x.o, hinted: [...x.hinted, n].sort((a, b) => a - b) }); },
    /* a puzzle was finished; `aided` is whether a hint was pressed anywhere in that play. Dailies, free play and the player's own puzzles are left out. */
    finished(level, stars, aided) {
      const n = main(level); if (!n || stars < 1 || aided) return; const x = sets(), u = x.unaided.includes(n) ? x.unaided : [...x.unaided, n].sort((a, b) => a - b), us = stars === 3 && !x.unaidedStars.includes(n) ? [...x.unaidedStars, n].sort((a, b) => a - b) : x.unaidedStars;
      if (u !== x.unaided || us !== x.unaidedStars) write({ ...x.o, unaided: u, unaidedStars: us });
    },
    /* take an achievement's reward: the reward, or null when it is not ready, already taken or unknown */
    claim(id, s) {
      const a = status(s).find(z => z.id === id); if (!a || a.state !== 'ready') return null; const x = sets();
      return write({ ...x.o, claimed: [...x.claimed, id].sort(), figures: a.reward.figure && !x.figures.includes(a.reward.figure) ? [...x.figures, a.reward.figure].sort() : x.figures }) ? a.reward : null;
    },
  };
})();
