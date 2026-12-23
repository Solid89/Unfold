/* The strategies, in the order the levels teach them. tools/make_ladder.js only lets a puzzle into one of the first ten steps if its rule is true there. The last five steps mix the special papers. */
const LESSONS = [
  { name: 'Count the colors', say: 'One move can only get rid of one color. So 3 colors need at least 2 moves, and 4 colors need at least 3.' },
  { name: 'Join the pieces', say: 'Look for a shape that sits between two pieces of the same color. Turn it into that color and they all become one.' },
  { name: 'Start in the middle', say: 'A color spreads outward from where you tap. From the middle, it has the shortest way to every edge.' },
  { name: 'Stay in one spot', say: 'Keep tapping the same shape. Each new color picks up more neighbors, so it grows with every move.' },
  { name: 'Finish a color', say: 'When you have one move fewer than colors, every move must use up a color completely. Look for a color with only one piece left.' },
  { name: 'Work in two places', say: 'Growing one shape isn’t always quickest. Sometimes you tidy up one side first, then join the two halves.' },
  { name: 'Cross the tracing paper', say: 'Tracing paper copies the color you unfold beside it, then passes it on. Use it as a bridge to reach the far side.' },
  { name: 'Go around the gold', say: 'Gold leaf is a wall. If it splits the sheet, each side has to reach the same color by itself.' },
  { name: 'Think backwards', say: 'Picture the last move first. The color with the most pieces is often the best one to finish on, so leave it alone until the end.' },
  { name: 'All together', say: 'No new rules now. Count the colors, look for joins, and check the middle before your first move.' },
  { name: 'Peek, then plan', say: 'Glow paper hides its color until you unfold something beside it. Look under it first, undo for free, and then count your moves.' },
  { name: 'Crack it early', say: 'Ice needs one move to crack and another to change. Crack it while you are doing something else nearby, so no move is wasted.' },
  { name: 'Two for one', say: 'Stitched pieces change together, even with gold or ice between them. Use one side to help the other.' },
  { name: 'Watch the clock', say: 'Ember changes after every move, in the order of your row. Count ahead: which color will it be when you get there?' },
  { name: 'Every paper', say: 'Ice, ember, gold, tracing, glow and stitches. Find the paper that costs the most moves, and plan around that one.' }
];
// the special papers that belong to one world each
const TWISTS = {
  glow: { name: 'Look under the glow', say: 'Glow paper hides its color. Unfold something beside it and the color shows for good. Undo is free, so you can peek first.', demo: 'T; N r 0,6 10,6; C k 5,6 3; Y k 5,6 1; ? 5,6.1' },
  ice: { name: 'Break the ice', say: 'The first color only cracks the ice. Unfold over it again to change it. Or leave it be, and finish on its color.', demo: 'Y; C* k 5,3 2; T* k 5,9 2' },
  link: { name: 'Two at once', say: 'Stitched pieces are partners. Change one and the other changes too, however far apart they are.', demo: 'N; C k 5,3 3; T k 5,9 3; Y k 5,3 1; Y k 5,9 1; & 5,3.1 5,9.1' },
  ember: { name: 'Time the ember', say: 'Ember paper turns to the next color in your row after every move. Fold over it to stop it, or finish just as it turns the right color.', demo: 'TC:h; Y! k 5,6 2; Y k 5,1 1' }
};
if (typeof module !== 'undefined') module.exports = LESSONS;
