/* Puzzle pictures. The board is 10 wide and 12 tall.
   "TY:f; C k 5,6 4; ..." = background colours (T, second Y, pattern f), then shapes painted in order:
   colour, kind, numbers. p polygon, c ellipse (x,y rx ry), r box (x,y w,h), k diamond (x,y size).
   A capital kind is also mirrored left to right. Pattern: v h q s z d f k (see engine.js).
   Colours are the letters in COLORS. "par" is worked out by tools/check.js, never typed by hand. */
const COLORS = {
  C: ['Coral', '#e2563f'], Y: ['Mustard', '#f2b233'], T: ['Teal', '#12808a'], W: ['Cream', '#f6ecd6'], G: ['Leaf', '#4c9c57'],
  P: ['Blossom', '#f2a0ae'], N: ['Indigo', '#2b3f73'], B: ['Bark', '#8d5230'], O: ['Tangerine', '#f0812f'], S: ['Sky', '#8ccbe0'],
  V: ['Plum', '#80406f'], L: ['Lime', '#b2cf4e'], K: ['Ink', '#3d3839'], R: ['Cherry', '#c92f35'],
  $: ['Gold leaf', '#d8a632'], '~': ['Tracing paper', '#e6eef0']
};
const WORLDS = [
  { id: 'shapes', name: 'Shapes', color: '#e2563f', need: 0, fig: ['boat', 'star'], puzzles: [
    ['Diamond', 'T; Y k 5,6 5; C k 5,6 3'],
    ['Envelope', 'C; W r 1,3 8,6; Y p 1,3 9,3 5,7; C k 5,7 1'],
    ['Heart', 'PW:d; R p 5,10 1,6 1,4 3,2 5,4 7,2 9,4 9,6; W k 3,4 1; Y k 5,6 1'],
    ['Pinwheel', 'TW:f; C p 5,6 1,2 5,2; Y p 5,6 9,2 9,6; C p 5,6 9,10 5,10; Y p 5,6 1,10 1,6'],
    ['Arrow stack', 'YT:v; C p 5,1 9,5 1,5; W p 5,4 9,8 1,8; N p 5,7 9,11 1,11; Y k 5,10 1'],
    ['Kaleidoscope', 'TY:q; C k 5,6 5; W K 5,2 2; W K 5,10 2; N k 5,6 2; Y k 5,6 1; W K 1,6 1']] },
  { id: 'garden', name: 'Garden', color: '#4c9c57', need: 6, fig: ['tulip', 'butterfly'], puzzles: [
    ['Monstera', 'PW:k; G p 5,1 9,5 9,8 6,11 4,11 1,8 1,5; L p 5,2 6,3 6,10 5,11 4,10 4,3; W P 1,5 3,7 1,7; P P 2,9 4,7 4,9'],
    ['Tulip', 'SL:h; G r 4,7 2,5; G P 1,8 4,11 4,12 3,12 1,10; C p 2,2 4,4 5,3 6,4 8,2 8,6 6,8 4,8 2,6; Y p 5,3 6,4 6,7 5,8 4,7 4,4'],
    ['Mushroom', 'LG:h; W p 4,6 6,6 7,11 3,11; R p 1,6 1,5 4,2 6,2 9,5 9,6 8,7 2,7; W k 5,4 1; W K 2,5 1; K r 4,9 2,2'],
    ['Cactus', 'YO:h; G r 4,2 2,8; G R 1,4 1,3; G R 1,6 3,1; C p 2,9 8,9 7,12 3,12; W r 2,9 6,1; P k 5,2 1'],
    ['Sunflower', 'S; G r 4,8 2,4; L K 3,10 1; Y k 5,5 5; Y r 2,2 6,6; O r 3,3 4,4; B k 5,5 2'],
    ['Potted fern', 'SY:v; G k 5,4 4; L K 2,3 2; L k 5,5 2; Y k 5,3 1; B r 3,7 4,1; B p 3,8 7,8 6,11 4,11; W r 0,11 10,1; Y k 5,9 1']] },
  { id: 'palace', name: 'Palace', color: '#a8324c', need: 10, fig: ['crown', 'lantern'], note: 'Gold leaf never changes. Match everything around it.', puzzles: [
    ['Gilt frame', 'TC:q; $ r 2,2 6,8; W r 3,3 4,6; C k 5,6 2; T k 5,6 1'],
    ['Crown', 'VP:h; $ p 1,3 3,5 5,2 7,5 9,3 9,9 1,9; R k 5,7 1; P K 3,8 1; V k 5,4 1; W r 1,10 8,1'],
    ['Key', 'RP:v; $ k 5,3 3; N k 5,3 1; $ r 4,6 2,6; $ r 6,8 2,1; $ r 6,10 2,1; W K 1,2 1; N K 1,9 1; W k 9,6 1'],
    ['Koi', 'TS:h; $ p 1,6 5,2 9,6 5,10; R p 3,6 5,4 7,6 5,8; W k 5,6 1; R P 0,9 2,11 0,11; W K 1,3 1; R k 5,1 1'],
    ['Folding fan', 'NV:h; $ p 0,3 3,1 7,1 10,3 6,10 4,10; C p 1,3 3,2 4,2 5,9; W p 4,2 6,2 5,9; C p 6,2 7,2 9,3 5,9; N k 5,4 1; W K 1,9 1; W k 5,11 1'],
    ['Temple gate', 'SP:h; $ r 0,2 10,1; R p 0,2 1,0 9,0 10,2; R r 2,3 1,8; R r 7,3 1,8; R r 1,5 8,1; W k 5,8 2; T k 5,8 1; T r 0,11 10,1']] },
  { id: 'kitchen', name: 'Kitchen', color: '#f2b233', need: 14, fig: ['cup', 'candy'], puzzles: [
    ['Watermelon', 'SY:h; G p 0,3 10,3 5,8; G p 0,3 10,3 10,4 5,9 0,4; W p 1,3 9,3 5,7; R p 2,3 8,3 5,6; K k 5,4 1'],
    ['Avocado', 'PC:q; G p 4,1 6,1 9,5 9,9 7,11 3,11 1,9 1,5; L p 4,2 6,2 8,5 8,9 7,10 3,10 2,9 2,5; B k 5,7 2; Y k 5,4 1'],
    ['Strawberry', 'WS:d; R p 2,3 8,3 9,4 9,6 5,11 1,6 1,4; G p 2,2 8,2 7,4 6,3 5,5 4,3 3,4; Y K 3,6 1; Y k 5,8 1; L r 4,1 2,1'],
    ['Layer cake', 'SP:k; W r 1,4 8,2; C r 1,6 8,1; B r 1,7 8,2; C r 1,9 8,1; P P 1,4 3,4 2,5; Y k 5,2 1; C r 4,3 2,1; C r 0,10 10,1; Y k 5,8 1; W K 3,5 1'],
    ['Ice cream', 'PW:s; B p 3,6 7,6 5,12; Y p 3,6 7,6 5,8; T c 5,4 3 3; W p 2,4 4,4 5,5 6,4 8,4 7,6 3,6; R k 5,1 1'],
    ['Ramen bowl', 'YO:z; N p 1,6 9,6 9,8 7,10 3,10 1,8; W r 1,6 8,1; C k 3,5 1; W c 6.5,4.5 1.6 1.6; O k 6.5,5 1; R p 7,0 8,0 9,4 8,4; C k 5,8 1; N r 3,10 4,1']] },
  { id: 'woodland', name: 'Woodland', color: '#80406f', need: 23, fig: ['fox', 'owl'], puzzles: [
    ['Fox', 'LG:h; O p 1,1 4,4 6,4 9,1 9,7 5,11 1,7; W P 1,7 3,7 5,9 5,11; K k 5,10 1; K K 3,6 .9; W P 2,3 3,4 2,5'],
    ['Bear', 'GL:q; B C 2.5,3 1.5; B p 3,2 7,2 9,4 9,8 7,10 3,10 1,8 1,4; Y p 4,6 6,6 7,7 7,9 6,10 4,10 3,9 3,7; K k 5,7 1; K K 3,5 1; P K 2,3 1'],
    ['Hare', 'SG:h; W R 3,0 1,5; P R 3,1 1,3; W p 3,4 7,4 9,6 9,9 7,11 3,11 1,9 1,6; K K 3,7 1; P k 5,8 1; C k 5,10 1; P K 1,9 1'],
    ['Hedgehog', 'YL:z; B p 1,9 1,6 3,3 5,2 7,3 9,6 9,9; K p 2,6 3,4 4,6 5,3 6,6 7,4 8,6 7,8 3,8; W p 3,7 7,7 8,10 2,10; K k 5,9 1; O K 1,10 1; O r 0,11 10,1'],
    ['Owl', 'NV:d; B p 2,1 4,2 6,2 8,1 8,9 6,11 4,11 2,9; W K 3.5,4 1.6; K K 3.5,4 .8; Y p 4,5 6,5 5,7; Y p 3,8 7,8 5,10; W k 5,9 1'],
    ['Woodpecker', 'SW:v; B r 7,0 3,12; K r 7,3 3,1; K r 7,8 3,1; R p 4,1 6,3 3,3; K p 3,3 6,3 5,8 3,11 2,8; W p 3,4 5,4 4,8 3,7; Y p 5,3 7,4 5,4; Y k 1,2 2; R k 1,11 2; Y r 7,5 3,1']] },
  { id: 'glass', name: 'Glasshouse', color: '#5b8f9d', need: 27, fig: ['dragonfly', 'koi'], note: 'Tracing paper takes on the color you unfold beside it, and passes it along.', puzzles: [
    ['Window', 'YW:f; ~ r 4,1 2,10; ~ r 1,5 8,2; C R 1,1 3,4; T R 1,7 3,4; C k 5,6 1'],
    ['Lantern', 'NV:d; $ r 3,1 4,1; ~ p 3,2 7,2 9,4 9,8 7,10 3,10 1,8 1,4; R r 3,4 4,4; Y k 5,6 2; R K 2,6 .9; $ r 3,10 4,1; Y k 5,6 1'],
    ['Dragonfly', 'SL:q; ~ P 5,3 1,1 0,3 4,5; ~ P 5,5 0,6 1,8 4,6; N r 4,2 2,9; T k 5,5 1; C k 5,2 1; T k 5,9 1; W K 2,10 1; W k 5,0 1'],
    ['Rose window', 'KN:d; ~ k 5,6 5; R K 3,4 1; R K 3,8 1; Y k 5,6 3; ~ k 5,6 2; R k 5,6 1; Y k 5,2 1; Y k 5,10 1; W K 1,2 1; W K 1,10 1'],
    ['Fish bowl', 'PY:h; ~ p 3,1 7,1 9,4 9,8 7,10 3,10 1,8 1,4; S p 2,4 8,4 8,8 7,9 3,9 2,8; O k 4,6 2; O p 5,6 8,4 8,8; W k 3,6 1; G r 6,8 1,1; Y k 5,2 1; W r 0,11 10,1'],
    ['Moth', 'VN:h; ~ P 5,3 1,1 0,2 0,6 3,7 5,6; ~ P 5,6 2,7 1,10 3,11 5,9; C K 2,4 1; W K 3,8 1; B r 4,2 2,8; C k 5,4 1; W k 5,7 1; W k 5,1 1; B K 1,3 .9; C k 5,11 1']] },
  { id: 'ocean', name: 'Ocean', color: '#12808a', need: 32, fig: ['whale', 'turtle'], puzzles: [
    ['Fish', 'ST:h; O p 0,3 3,6 0,9; O k 6,6 4; W p 5,3 6,2 8,4 8,8 6,10 5,9; C p 6,2 8,4 8,8 6,10; K k 8,6 1; T k 5,6 1'],
    ['Whale', 'SW:d; N p 1,5 3,3 7,3 9,5 9,8 7,10 3,10 1,8; W p 1,7 9,7 9,8 7,10 3,10 1,8; K K 3,5 1; T r 0,10 10,2; S P 2,8 4,10 2,10; P k 5,8 1; W k 5,1 1; T K 0,3 1'],
    ['Crab', 'YS:h; R p 3,5 7,5 9,7 7,9 3,9 1,7; R K 2,3 2; S K 2,2 1; K K 4,6 1; W p 4,8 6,8 5,9; K R 1,9 1,2; K R 3,9 1,2; T r 0,11 10,1'],
    ['Sailboat', 'SW:h; T r 0,9 10,3; C p 1,8 9,8 7,10 3,10; Y p 5,1 5,7 1,7; W p 6,2 9,7 6,7; B r 5,0 1,8; B r 0,11 10,1; Y k 9,1 1'],
    ['Lighthouse', 'NT:h; W p 4,3 6,3 7,10 3,10; R r 3,5 4,1; R r 3,8 4,1; Y r 4,2 2,1; R p 3,2 5,0 7,2; Y P 0,1 4,3 0,5; B p 1,10 9,10 10,12 0,12; W k 5,11 1; W K 1,8 1'],
    ['Octopus', 'TN:q; V p 3,1 7,1 9,3 9,6 7,7 3,7 1,6 1,3; V R 0,7 1,4; V R 2,7 1,4; V r 4,7 2,4; W K 3,4 1; N k 5,6 1; P K 1,11 1; P K 3,11 1; Y k 5,2 1; P k 5,11 1']] }
];
// Months are 1-12. Windows repeat every year.
const EVENTS = [
  { id: 'lights', name: 'Winter Lights', from: [12, 15], to: [1, 5], color: '#2b3f73', ink: '#fff', fig: 'pine', blurb: 'Three puzzles for the longest nights. Finish all three to fold the pine.', puzzles: [
    ['Snowflake', 'NS:d; W r 4,1 2,10; W r 1,5 8,2; W K 2,3 1; W K 2,9 1; S k 5,6 2; N k 5,6 1; S k 5,2 1; S k 5,10 1; S K 2,6 1'],
    ['Pine', 'NN:h; G p 5,1 7,3 3,3; T p 5,2 8,5 2,5; G p 5,4 9,8 1,8; R r 4,8 2,2; W r 0,10 10,2; Y k 5,1 1; R K 3,7 1; R k 5,4 1; Y k 5,6 1'],
    ['Candle', 'VR:k; W r 3,5 4,5; Y k 5,3 2; R k 5,3 1; Y r 2,10 6,1; N r 0,11 10,1; V r 3,6 1,3; R k 5,8 1; Y K 1,2 1; W K 1,6 1']] },
  { id: 'blossom', name: 'Blossom Week', from: [3, 20], to: [4, 5], color: '#f2a0ae', ink: '#3d2226', fig: 'blossom', blurb: 'The trees are out. Finish all three to fold the blossom.', puzzles: [
    ['Blossom', 'SW:d; P K 3,4 2; P K 3,8 2; P k 5,3 2; Y k 5,6 2; C k 5,6 1; C K 3,4 1; W K 3,8 1; P k 5,10 1'],
    ['Paper kite', 'SL:h; C p 5,0 9,4 5,4; Y p 5,0 5,4 1,4; Y p 5,4 9,4 5,9; C p 1,4 5,4 5,9; W k 5,4 1; C r 4,9 1,3; P K 3,11 1'],
    ['Nest', 'LP:k; B p 1,6 9,6 9,8 7,10 3,10 1,8; Y p 2,7 8,7 6,9 4,9; S K 3,5 1.6; W k 5,5 2; S k 5,4 1; B P 0,10 2,12 0,12; P k 5,9 1']] },
  { id: 'midsummer', name: 'Midsummer', from: [6, 14], to: [6, 30], color: '#f0812f', ink: '#33170a', fig: 'sun', blurb: 'Two weeks of late sun. Finish all three to fold the sun.', puzzles: [
    ['Sun', 'SW:q; Y k 5,6 5; O r 2,3 6,6; Y r 3,4 4,4; C k 5,6 2; W k 5,6 1; O K 0,6 1'],
    ['Popsicle', 'YP:s; C p 3,2 4,1 6,1 7,2 7,9 3,9; W r 3,4 4,2; S r 3,7 4,2; B r 4,9 2,3; Y r 4,2 1,5; S K 1,2 1; S K 1,10 1'],
    ['Beach day', 'ST:h; Y r 0,8 10,4; R p 5,1 9,5 1,5; W p 5,1 7,5 3,5; R p 5,1 6,5 4,5; B r 5,5 1,5; T r 1,9 3,2; W r 2,9 1,2; R k 8,10 1; Y k 1,1 2']] },
  { id: 'harvest', name: 'Harvest Moon', from: [9, 20], to: [10, 8], color: '#80406f', ink: '#fff', fig: 'moon', blurb: 'A big low moon and full baskets. Finish all three to fold the moon.', puzzles: [
    ['Pumpkin', 'NV:h; O p 3,3 7,3 9,5 9,9 7,11 3,11 1,9 1,5; Y p 4,3 6,3 7,5 7,9 6,11 4,11 3,9 3,5; O p 5,3 6,5 6,9 5,11 4,9 4,5; G r 4,1 2,2; K K 3,7 1; K k 5,9 1'],
    ['Moon rabbit', 'NV:d; Y c 5,6 4.6 4.6; W p 3,5 7,5 8,7 8,9 2,9 2,7; W R 3,2 1,3; P K 4,7 1; N k 5,8 1; P k 5,4 1'],
    ['Acorn', 'GY:q; B p 2,5 8,5 8,7 5,11 2,7; O p 3,5 5,5 5,10 3,7; K p 1,5 3,2 7,2 9,5; Y K 3,4 1; Y k 5,3 1; B r 4,0 2,2; R K 1,10 1']] }
];
const DAILY_PALETTES = ['TYCW', 'NSWP', 'GLYR', 'VPOW', 'BYSW', 'COTW', 'NYPR', 'GWPC'];
// Each weekday has its own kind of daily puzzle. extra: special papers used. Sunday first.
const WEEK = [
  { name: 'Big Sunday', extra: '$$', min: 6 }, { name: 'Gentle Monday', extra: '', min: 4, most: 4 }, { name: 'Tracing Tuesday', extra: '~', min: 4 },
  { name: 'Midweek Fold', extra: '', min: 5 }, { name: 'Tracing Thursday', extra: '~~', min: 5 }, { name: 'Gilded Friday', extra: '$', min: 5 }, { name: 'Mixed Saturday', extra: '$~', min: 5 }
];
if (typeof module !== 'undefined') module.exports = { COLORS, WORLDS, EVENTS, DAILY_PALETTES, WEEK };
