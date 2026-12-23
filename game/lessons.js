/* The ten strategies, in the order the levels teach them. tools/make_ladder.js only lets a puzzle into a step if its rule is true there. */
const LESSONS = [
  { name: 'Count the colors', say: 'One move can only get rid of one color. So 3 colors need at least 2 moves, and 4 colors need at least 3.' },
  { name: 'Join the pieces', say: 'Look for a shape that sits between two pieces of the same color. Turn it into that color and they all become one.' },
  { name: 'Start in the middle', say: 'A color spreads outward from where you tap. From the middle, it has the shortest way to every edge.' },
  { name: 'Stay in one spot', say: 'Keep tapping the same shape. Each new color picks up more neighbors, so it grows with every move.' },
  { name: 'Finish a color', say: 'When you have one move fewer than colors, every move must use up a color completely. Look for a color with only one piece left.' },
  { name: 'Work in two places', say: 'Growing one shape isn’t always quickest. Sometimes you tidy up one side first, then join the two halves.' },
  { name: 'Go around the gold', say: 'Gold leaf is a wall. If it splits the sheet, each side has to reach the same color by itself.' },
  { name: 'Cross the tracing paper', say: 'Tracing paper copies the color you unfold beside it, then passes it on. Use it as a bridge to reach the far side.' },
  { name: 'Think backwards', say: 'Picture the last move first. The color with the most pieces is often the best one to finish on, so leave it alone until the end.' },
  { name: 'All together', say: 'No new rules now. Count the colors, look for joins, and check the middle before your first move.' }
];
if (typeof module !== 'undefined') module.exports = LESSONS;
