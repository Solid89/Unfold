/* Puzzle pictures. The board is 10 wide and 12 tall.
   "TY:f; C k 5,6 4; ..." = background colours (T, second Y, pattern f), then shapes painted in order:
   colour, kind, numbers. p polygon, c ellipse (x,y rx ry), r box (x,y w,h), k diamond (x,y size).
   A capital kind is also mirrored left to right. Pattern: v h q s z d f k (see engine.js).
   Colours are the letters in COLORS. "par" is worked out by tools/check.js, never typed by hand. */
const COLORS = {
  C: ['Coral', '#e4483f'], Y: ['Mustard', '#f6bc2b'], T: ['Teal', '#13808b'], W: ['Cream', '#f8efdc'], G: ['Leaf', '#3f9552'],
  P: ['Blossom', '#f2a7ba'], N: ['Indigo', '#23437c'], B: ['Bark', '#8b5a2c'], O: ['Tangerine', '#f57d1d'], S: ['Sky', '#8bcdec'],
  V: ['Plum', '#884382'], L: ['Lime', '#abd346'], K: ['Ebony', '#292220'], R: ['Cherry', '#8a1a30'],
  $: ['Gold leaf', '#d8a632'], '~': ['Tracing paper', '#e6eef0']
};
const WORLDS = [
  { id: 'shapes', name: 'Shapes', color: '#c74c37', need: 0, fig: ['boat', 'k-shapes'], puzzles: [
    ['Diamond', 'T; Y k 5,6 5; C k 5,6 3'],
    ['Envelope', 'C; W r 1,3 8,6; Y p 1,3 9,3 5,7; C k 5,7 1'],
    ['Heart', 'PW:d; R p 5,10 1,6 1,4 3,2 5,4 7,2 9,4 9,6; W k 3,4 1; Y k 5,6 1'],
    ['Pinwheel', 'TW:f; C p 5,6 1,2 5,2; Y p 5,6 9,2 9,6; C p 5,6 9,10 5,10; Y p 5,6 1,10 1,6'],
    ['Arrow stack', 'YT:v; C p 5,1 9,5 1,5; W p 5,4 9,8 1,8; N p 5,7 9,11 1,11; Y k 5,10 1'],
    ['Kaleidoscope', 'TY:q; C k 5,6 5; W K 5,2 2; W K 5,10 2; N k 5,6 2; Y k 5,6 1; W K 1,6 1']] },
  { id: 'garden', name: 'Garden', color: '#408349', need: 22, fig: ['tulip', 'k-garden'], puzzles: [
    ['Monstera', 'PW:k; G p 5,1 9,5 9,8 6,11 4,11 1,8 1,5; L p 5,2 6,3 6,10 5,11 4,10 4,3; W P 1,5 3,7 1,7; P P 2,9 4,7 4,9'],
    ['Tulip', 'SL:h; G r 4,7 2,5; G P 1,8 4,11 4,12 3,12 1,10; C p 2,2 4,4 5,3 6,4 8,2 8,6 6,8 4,8 2,6; Y p 5,3 6,4 6,7 5,8 4,7 4,4'],
    ['Mushroom', 'LG:h; W p 4,6 6,6 7,11 3,11; R p 1,6 1,5 4,2 6,2 9,5 9,6 8,7 2,7; W k 5,4 1; W K 2,5 1; K r 4,9 2,2'],
    ['Cactus', 'YO:h; G r 4,2 2,8; G R 1,4 1,3; G R 1,6 3,1; C p 2,9 8,9 7,12 3,12; W r 2,9 6,1; P k 5,2 1'],
    ['Sunflower', 'S; G r 4,8 2,4; L K 3,10 1; Y k 5,5 5; Y r 2,2 6,6; O r 3,3 4,4; B k 5,5 2'],
    ['Potted fern', 'SY:v; G k 5,4 4; L K 2,3 2; L k 5,5 2; Y k 5,3 1; B r 3,7 4,1; B p 3,8 7,8 6,11 4,11; W r 0,11 10,1; Y k 5,9 1']] },
  { id: 'palace', name: 'Palace', color: '#a8324c', need: 44, fig: ['crown', 'k-palace'], note: 'Gold leaf never changes. Match everything around it.', puzzles: [
    ['Gilt frame', 'TC:q; $ r 2,2 6,8; W r 3,3 4,6; C k 5,6 2; T k 5,6 1'],
    ['Crown', 'VP:h; $ p 1,3 3,5 5,2 7,5 9,3 9,9 1,9; R k 5,7 1; P K 3,8 1; V k 5,4 1; W r 1,10 8,1'],
    ['Key', 'RP:v; $ k 5,3 3; N k 5,3 1; $ r 4,6 2,6; $ r 6,8 2,1; $ r 6,10 2,1; W K 1,2 1; N K 1,9 1; W k 9,6 1'],
    ['Koi', 'TS:h; $ p 1,6 5,2 9,6 5,10; R p 3,6 5,4 7,6 5,8; W k 5,6 1; R P 0,9 2,11 0,11; W K 1,3 1; R k 5,1 1'],
    ['Folding fan', 'NV:h; $ p 0,3 3,1 7,1 10,3 6,10 4,10; C p 1,3 3,2 4,2 5,9; W p 4,2 6,2 5,9; C p 6,2 7,2 9,3 5,9; N k 5,4 1; W K 1,9 1; W k 5,11 1'],
    ['Temple gate', 'SP:h; $ r 0,2 10,1; R p 0,2 1,0 9,0 10,2; R r 2,3 1,8; R r 7,3 1,8; R r 1,5 8,1; W k 5,8 2; T k 5,8 1; T r 0,11 10,1']] },
  { id: 'kitchen', name: 'Kitchen', color: '#f2b233', need: 66, fig: ['cup', 'k-kitchen'], puzzles: [
    ['Watermelon', 'SY:h; G p 0,3 10,3 5,8; G p 0,3 10,3 10,4 5,9 0,4; W p 1,3 9,3 5,7; R p 2,3 8,3 5,6; K k 5,4 1'],
    ['Avocado', 'PC:q; G p 4,1 6,1 9,5 9,9 7,11 3,11 1,9 1,5; L p 4,2 6,2 8,5 8,9 7,10 3,10 2,9 2,5; B k 5,7 2; Y k 5,4 1'],
    ['Strawberry', 'WS:d; R p 2,3 8,3 9,4 9,6 5,11 1,6 1,4; G p 2,2 8,2 7,4 6,3 5,5 4,3 3,4; Y K 3,6 1; Y k 5,8 1; L r 4,1 2,1'],
    ['Layer cake', 'SP:k; W r 1,4 8,2; C r 1,6 8,1; B r 1,7 8,2; C r 1,9 8,1; P P 1,4 3,4 2,5; Y k 5,2 1; C r 4,3 2,1; C r 0,10 10,1; Y k 5,8 1; W K 3,5 1'],
    ['Ice cream', 'PW:s; B p 3,6 7,6 5,12; Y p 3,6 7,6 5,8; T c 5,4 3 3; W p 2,4 4,4 5,5 6,4 8,4 7,6 3,6; R k 5,1 1'],
    ['Ramen bowl', 'YO:z; N p 1,6 9,6 9,8 7,10 3,10 1,8; W r 1,6 8,1; C k 3,5 1; W c 6.5,4.5 1.6 1.6; O k 6.5,5 1; R p 7,0 8,0 9,4 8,4; C k 5,8 1; N r 3,10 4,1']] },
  { id: 'woodland', name: 'Woodland', color: '#80406f', need: 88, fig: ['fox', 'k-woodland'], puzzles: [
    ['Fox', 'LG:h; O p 1,1 4,4 6,4 9,1 9,7 5,11 1,7; W P 1,7 3,7 5,9 5,11; K k 5,10 1; K K 3,6 .9; W P 2,3 3,4 2,5'],
    ['Bear', 'GL:q; B C 2.5,3 1.5; B p 3,2 7,2 9,4 9,8 7,10 3,10 1,8 1,4; Y p 4,6 6,6 7,7 7,9 6,10 4,10 3,9 3,7; K k 5,7 1; K K 3,5 1; P K 2,3 1'],
    ['Hare', 'SG:h; W R 3,0 1,5; P R 3,1 1,3; W p 3,4 7,4 9,6 9,9 7,11 3,11 1,9 1,6; K K 3,7 1; P k 5,8 1; C k 5,10 1; P K 1,9 1'],
    ['Hedgehog', 'YL:z; B p 1,9 1,6 3,3 5,2 7,3 9,6 9,9; K p 2,6 3,4 4,6 5,3 6,6 7,4 8,6 7,8 3,8; W p 3,7 7,7 8,10 2,10; K k 5,9 1; O K 1,10 1; O r 0,11 10,1'],
    ['Owl', 'NV:d; B p 2,1 4,2 6,2 8,1 8,9 6,11 4,11 2,9; W K 3.5,4 1.6; K K 3.5,4 .8; Y p 4,5 6,5 5,7; Y p 3,8 7,8 5,10; W k 5,9 1'],
    ['Woodpecker', 'SW:v; B r 7,0 3,12; K r 7,3 3,1; K r 7,8 3,1; R p 4,1 6,3 3,3; K p 3,3 6,3 5,8 3,11 2,8; W p 3,4 5,4 4,8 3,7; Y p 5,3 7,4 5,4; Y k 1,2 2; R k 1,11 2; Y r 7,5 3,1']] },
  { id: 'glass', name: 'Glasshouse', color: '#4e7b87', need: 110, fig: ['dragonfly', 'k-glass'], note: 'Tracing paper takes on the color you unfold beside it, and passes it along.', puzzles: [
    ['Window', 'YW:f; ~ r 4,1 2,10; ~ r 1,5 8,2; C R 1,1 3,4; T R 1,7 3,4; C k 5,6 1'],
    ['Lantern', 'NV:d; $ r 3,1 4,1; ~ p 3,2 7,2 9,4 9,8 7,10 3,10 1,8 1,4; R r 3,4 4,4; P k 5,6 2; R K 2,6 .9; $ r 3,10 4,1; P k 5,6 1'],
    ['Dragonfly', 'SL:q; ~ P 5,3 1,1 0,3 4,5; ~ P 5,5 0,6 1,8 4,6; N r 4,2 2,9; T k 5,5 1; C k 5,2 1; T k 5,9 1; W K 2,10 1; W k 5,0 1'],
    ['Rose window', 'KN:d; ~ k 5,6 5; R K 3,4 1; R K 3,8 1; Y k 5,6 3; ~ k 5,6 2; R k 5,6 1; Y k 5,2 1; Y k 5,10 1; W K 1,2 1; W K 1,10 1'],
    ['Fish bowl', 'PY:h; ~ p 3,1 7,1 9,4 9,8 7,10 3,10 1,8 1,4; S p 2,4 8,4 8,8 7,9 3,9 2,8; O k 4,6 2; O p 5,6 8,4 8,8; W k 3,6 1; G r 6,8 1,1; Y k 5,2 1; W r 0,11 10,1'],
    ['Moth', 'VN:h; ~ P 5,3 1,1 0,2 0,6 3,7 5,6; ~ P 5,6 2,7 1,10 3,11 5,9; C K 2,4 1; W K 3,8 1; B r 4,2 2,8; C k 5,4 1; W k 5,7 1; W k 5,1 1; B K 1,3 .9; C k 5,11 1']] },
  { id: 'ocean', name: 'Ocean', color: '#12808a', need: 132, fig: ['whale', 'k-ocean'], puzzles: [
    ['Fish', 'ST:h; O p 0,3 3,6 0,9; O k 6,6 4; W p 5,3 6,2 8,4 8,8 6,10 5,9; C p 6,2 8,4 8,8 6,10; K k 8,6 1; T k 5,6 1'],
    ['Whale', 'SW:d; N p 1,5 3,3 7,3 9,5 9,8 7,10 3,10 1,8; W p 1,7 9,7 9,8 7,10 3,10 1,8; K K 3,5 1; T r 0,10 10,2; S P 2,8 4,10 2,10; P k 5,8 1; W k 5,1 1; T K 0,3 1'],
    ['Crab', 'YS:h; R p 3,5 7,5 9,7 7,9 3,9 1,7; R K 2,3 2; S K 2,2 1; K K 4,6 1; W p 4,8 6,8 5,9; K R 1,9 1,2; K R 3,9 1,2; T r 0,11 10,1'],
    ['Sailboat', 'SW:h; T r 0,9 10,3; C p 1,8 9,8 7,10 3,10; Y p 5,1 5,7 1,7; W p 6,2 9,7 6,7; B r 5,0 1,8; B r 0,11 10,1; Y k 9,1 1'],
    ['Lighthouse', 'NT:h; W p 4,3 6,3 7,10 3,10; R r 3,5 4,1; R r 3,8 4,1; Y r 4,2 2,1; R p 3,2 5,0 7,2; Y P 0,1 4,3 0,5; B p 1,10 9,10 10,12 0,12; W k 5,11 1; W K 1,8 1'],
    ['Octopus', 'TN:q; V p 3,1 7,1 9,3 9,6 7,7 3,7 1,6 1,3; V R 0,7 1,4; V R 2,7 1,4; V r 4,7 2,4; W K 3,4 1; N k 5,6 1; P K 1,11 1; P K 3,11 1; Y k 5,2 1; P k 5,11 1']] },
  { id: 'quilt', name: 'Quilt Room', color: '#a76073', need: 154, fig: ['teddy', 'k-quilt'], puzzles: [
    ['Flying geese', 'W; N R 0,0 1,12; N p 5,0 8,3 2,3; C p 5,3 8,6 2,6; T p 5,6 8,9 2,9; Y p 5,9 8,12 2,12'],
    ['Nine patch', 'TW:f; C R 2,3 2,2; Y r 4,3 2,2; Y R 2,5 2,2; C r 4,5 2,2; C R 2,7 2,2; Y r 4,7 2,2; N k 5,6 1; N K 2,2 1; N K 2,10 1'],
    ['Log cabin', 'T; C r 0,2 8,10; Y r 2,2 6,8; N r 2,4 4,6; W r 4,4 2,4; R r 4,6 2,2'],
    ['Button', 'PC:z; W p 3,1 7,1 10,4 10,8 7,11 3,11 0,8 0,4; T p 3,2 7,2 9,4 9,8 7,10 3,10 1,8 1,4; Y p 4,3 6,3 8,5 8,7 6,9 4,9 2,7 2,5; N K 4,5 1; N K 4,7 1; W k 5,6 1'],
    ['Patchwork star', 'NW:f; T p 3,4 5,2 7,4; T p 3,8 5,10 7,8; T P 3,4 1,6 3,8; Y r 3,4 4,4; C K 2,3 1; C K 2,9 1; R k 5,6 2; W k 5,6 1'],
    ['Thread spool', 'YP:v; B p 1,1 9,1 7,3 3,3; B p 3,9 7,9 9,11 1,11; C r 3,3 4,6; W r 3,4 4,1; W r 3,6 4,1; T r 3,8 4,1; N k 5,2 1; N k 5,10 1; W K 1,6 1']] },
  { id: 'sky', name: 'Night Sky', color: '#2f3a78', need: 176, fig: ['rocket', 'k-sky'], tip: 'glow', note: 'Glow paper hides its color until you unfold something beside it.', puzzles: [
    ['Crescent', 'NV:h; Y p 4,1 7,1 5,3 5,9 7,11 4,11 1,8 1,4; W k 8,4 1; C k 7,7 1; W k 9,9 1; ? 7.9,4.1 7.1,6.9'],
    ['Ringed planet', 'N; O p 4,2 6,2 8,4 8,8 6,10 4,10 2,8 2,4; C r 2,4 6,1; Y p 0,7 1,6 9,6 10,7 9,8 1,8; C r 3,8 4,1; W k 1,2 1; W k 9,10 1; ? 5,3 5,8.5'],
    ['Rocket', 'NV:h; W p 5,0 7,2 7,9 3,9 3,2; C p 5,0 7,2 3,2; C P 3,5 1,7 1,9 3,9; S k 5,4 1; Y p 3,9 7,9 5,11; O p 4,9 6,9 5,10; W K 1,2 1; S r 4,7 2,1; ? 5,4.1 5,1.5 5,10.5'],
    ['Comet', 'NV:d; S p 4,5 9,0 10,0 10,3 6,8; W p 3,5 8,0 9,0 5,7; Y k 3,8 3; C k 3,8 1; W k 1,2 1; Y k 8,10 1; ? 3,8.1 8,10.1 9.5,1.2'],
    ['Constellation', 'NT:k; W k 2,2 1; Y k 5,3 1; W k 8,4 1; V r 4,5 2,2; Y k 3,7 1; C k 7,8 1; W k 4,10 1; Y k 8,11 1; C k 1,9 1; V k 9,1 1; ? 2,2.1 5,3.1 8,4.1 3,7.1 7,8.1 4,10.1'],
    ['Observatory', 'NV:s; T r 0,10 10,2; W r 2,6 6,4; S p 2,6 2,4 4,2 6,2 8,4 8,6; Y p 4,2 6,2 6,5 4,5; C r 4,8 2,2; W K 1,1 1; Y k 5,11 1; ? 5,3.5 3,5 5,11.1']] },
  { id: 'desert', name: 'Desert', color: '#d9994e', need: 198, fig: ['camel', 'k-desert'], puzzles: [
    ['Dunes', 'S; Y k 8,2 1; O p 0,8 4,4 10,10 10,12 0,12; Y p 0,10 5,5 5,12 0,12; C p 3,12 7,8 10,11 10,12; B k 2,11 1'],
    ['Scorpion', 'YP:d; K p 4,6 6,6 7,8 6,10 4,10 3,8; K p 4,1 7,1 8,2 8,4 6,6 5,6 7,4 7,2 5,2; R k 4,2 1; K R 1,8 1,3; K r 2,8 6,1; R K 1,8 1; O k 5,8 1; W k 5,10 1'],
    ['Pyramid', 'SP:h; Y p 5,2 9,6 9,10 1,10 1,6; O p 5,2 9,6 9,10 5,10; B r 4,8 2,2; W p 5,2 6,3 5,4 4,3; O r 0,10 10,2; B k 1,11 1; C k 8,2 1; Y k 9,11 1'],
    ['Camel', 'YO:h; B p 2,8 2,6 3,5 4,6 5,5 6,6 8,6 8,8; B r 2,8 1,3; B r 6,8 1,3; B p 8,8 8,3 10,3 10,4 9,5 9,7; C r 3,6 3,1; W k 2,2 1; C r 0,11 10,1; T k 5,9 1; K k 9,4 .9'],
    ['Oasis', 'YS:h; O r 0,8 10,4; T p 2,9 8,9 9,10 8,11 2,11 1,10; B r 4,4 1,5; G p 4.5,1 9,4 0,4; W k 5,10 1; C k 8,1 1; C K 4,5 .9'],
    ['Hourglass', 'TS:q; B r 1,0 8,1; B r 1,11 8,1; W p 2,1 8,1 8,3 5,6 8,9 8,11 2,11 2,9 5,6 2,3; Y p 3,3 7,3 5,5; Y p 3,11 5,9 7,11; C k 5,2 1; O k 5,10 1; C K 1,6 1']] },
  { id: 'snow', name: 'Snow Peak', color: '#7fb4d6', need: 220, fig: ['penguin', 'k-snow'], tip: 'ice', note: 'Ice cracks the first time. Unfold over it again to change its color.', puzzles: [
    ['Mountain', 'S; N p 5,2 10,7 10,12 0,12 0,7; W p 5,2 7,4 6,5 5,4 4,5 3,4; W* r 0,10 10,2; Y k 8,2 1'],
    ['Penguin', 'SW:h; N p 3,2 5,0 7,2 8,5 8,9 6,11 4,11 2,9 2,5; W* p 5,4 7,6 7,8 5,10 3,8 3,6; W K 4,3 1; O k 5,4 1; O r 3,11 4,1; N K 4,3 .4'],
    ['Igloo', 'NT:h; W p 1,9 1,6 4,3 6,3 9,6 9,9; S r 1,5 8,1; N r 4,7 2,2; W* r 0,9 10,3; Y K 1,2 1; S k 5,4 1'],
    ['Mitten', 'WS:d; C p 3,1 6,1 8,3 8,9 2,9 2,2; C p 8,5 9,4 10,5 10,6 8,8; W* r 2,9 6,2; Y k 5,5 2; T k 5,5 1; N K 0,1 1; N k 1,8 1'],
    ['Cocoa mug', 'PN:h; C r 2,4 5,6; C p 7,5 9,5 9,8 7,8; P r 7,6 1,1; W* p 2,4 7,4 6,3 3,3; B r 3,4 3,1; W k 4.5,7 1; S r 1,10 7,1; W* k 5,1 1; N* K 1,1 1'],
    ['Snowman', 'TS:h; W c 5,8.5 3 3; W* c 5,4 2 2; N r 3,1 4,1; N r 4,0 2,1; O k 5,4 1; N k 5,8 1; R r 3,6 4,1; B P 0,5 2,7 2,8 0,6']] },
  { id: 'carnival', name: 'Carnival', color: '#cb3f37', need: 242, fig: ['elephant', 'k-carnival'], puzzles: [
    ['Ticket', 'VN:d; Y r 1,3 8,6; V K 1,6 1; C r 2,4 6,4; W k 5,6 2; Y k 5,6 1; W K 3,1 1; W K 3,11 1; C r 4,3 2,1'],
    ['Circus tent', 'SG:h; C p 5,1 10,6 0,6; W p 5,1 7,6 3,6; C r 1,6 8,5; W r 3,6 4,5; Y p 5,7 6,8 6,11 4,11 4,8; N k 5,1 1'],
    ['Popcorn', 'TY:h; W p 1,5 9,5 7,12 3,12; C p 2,5 4,5 4,12 3,12; C p 6,5 8,5 7,12 6,12; Y k 3,4 1.6; W k 5,3 2; Y k 7,4 1.6; O k 5,4 1; W K 1,1 1'],
    ['Ferris wheel', 'NV:h; W c 5,5 4.4 4.4; N c 5,5 3.3 3.3; W r 4.9,1 .2,8; Y k 5,1 1; C K 1,5 1; T k 5,9 1; O k 5,5 1; C p 5,6 8,12 2,12; Y K 2,2 1; N p 5,8 7,12 3,12'],
    ['Carousel', 'PY:h; T p 5,0 9,4 1,4; W p 5,0 6,4 4,4; C r 1,4 8,1; Y r 5,5 0,5; W K 3,8 2; Y R 1,5 1,5; T r 0,10 10,2; C k 5,8 1; O k 5,11 1; C k 5,1 1'],
    ['Juggler’s balls', 'YP:q; N r 0,9 10,3; C k 5,2 2; T k 2,5 2; W k 8,5 2; W k 5,2 1; C k 2,5 1; T k 8,5 1; R p 3,10 5,8 7,10 7,12 3,12; W k 5,10 1']] },
  { id: 'music', name: 'Music Shop', color: '#8a5a3c', need: 264, fig: ['guitar', 'k-music'], puzzles: [
    ['Piano keys', 'C; W r 0,3 10,8; K r 1,3 1,5; K r 3,3 1,5; K r 6,3 1,5; K r 8,3 1,5; Y k 5,1 1; C r 5,3 .2,8; T r 0,11 10,1'],
    ['Record', 'YO:d; K p 3,1 7,1 10,4 10,8 7,11 3,11 0,8 0,4; C k 5,6 3; W k 5,6 1; S k 2,4 .9; S k 8,8 .9; S K 1,1 1'],
    ['Radio', 'PC:k; B r 1,3 8,7; Y r 2,4 4,5; K k 4,6.5 1.6; W r 7,4 1,2; C k 7.5,8 1; T r 6,1 1,2; T r 2,10 1,1; T r 7,10 1,1; O k 4,6.5 .8; W k 2,1 1'],
    ['Guitar', 'LG:d; B r 4,0 2,6; O p 3,5 7,5 8,6 7,7 9,9 7,12 3,12 1,9 3,7 2,6; K k 5,8 1; W r 4,10 2,1; W r 4,1 2,1; W r 4,3 2,1; K r 4,0 2,1; C K 1,3 1'],
    ['Songbook', 'NV:q; W p 0,3 4,3 5,4 6,3 10,3 10,10 6,10 5,11 4,10 0,10; K R 1,5 3,1; K R 1,7 3,1; C r 4,3 1,8; Y k 5,1 1; K K 2,8 1; T K 2,11 1; Y r 5,5 1,3'],
    ['Drum', 'TS:h; C r 1,4 8,6; W p 3,2 7,2 9,4 7,5 3,5 1,4; Y k 3,7 1.4; Y k 7,7 1.4; Y k 5,7 1; N r 1,10 8,1; B P 1,0 2,0 5,3 4,3; N r 1,5 8,1']] },
  { id: 'clock', name: 'Clockwork', color: '#66737a', need: 286, fig: ['robot', 'k-clock'], tip: 'link', note: 'Stitched pieces are linked. Change one and its partner changes too.', puzzles: [
    ['Gears', 'NT:h; Y k 3,4 3; O k 7,8 3; W k 3,4 1; W k 7,8 1; C k 8,2 1; C k 2,10 1; & 3,4.1 7,8.1'],
    ['Pocket watch', 'VR:d; Y p 3,2 7,2 9,4 9,8 7,10 3,10 1,8 1,4; W p 4,3 6,3 8,5 8,7 6,9 4,9 2,7 2,5; Y r 4,0 2,2; N k 5,4 1; N k 5,8 1; C k 5,6 1; & 5,4.1 5,8.1'],
    ['Steam train', 'SG:h; R r 1,5 6,4; N r 6,2 3,7; Y r 7,3 1,2; N r 2,2 1,3; W k 2,1 1; Y k 3,9.5 1.5; Y k 7,9.5 1.5; B r 0,11 10,1; W r 3,6 2,1; & 3,9.1 7,9.1'],
    ['Wind-up key', 'PY:q; T k 3,3 2; T k 7,3 2; N k 3,3 1; N k 7,3 1; T r 4,4 2,7; C r 3,7 4,1; T r 6,9 2,2; W K 1,10 1; C k 5,3 1; N k 5,10 1; & 3,3.1 5,10.1; & 1,10.1 9,10.1'],
    ['Robot', 'SW:z; T r 2,2 6,4; Y K 4,4 1; N r 1,7 8,4; C r 3,8 4,2; T r 4,6 2,1; C r 4,0 2,2; Y k 5,9 1; K R 0,7 1,3; N R 2,11 2,1; & 4,4.1 6,4.1 5,9.1'],
    ['Cuckoo clock', 'GL:v; B p 5,0 9,4 9,9 1,9 1,4; W k 5,6 2; R k 5,2 1; K k 5,6 1; Y r 2,9 1,3; Y r 7,9 1,3; R K 2,8 1; Y K 2,5 1; & 2.5,11 7.5,11 ; & 1.9,7.9 8.1,7.9']] },
  { id: 'city', name: 'City Lights', color: '#4b4f73', need: 308, fig: ['taxi', 'k-city'], puzzles: [
    ['Skyline', 'VN:h; K r 0,5 3,7; T r 3,2 3,10; K r 6,7 2,5; C r 8,4 2,8; Y r 1,6 1,2; Y r 4,3 1,3; Y r 4,8 1,2; Y r 8,6 1,3; W k 8,2 1'],
    ['Traffic light', 'ST:v; K r 3,0 4,10; R k 5,2 1.4; Y k 5,5 1.4; G k 5,8 1.4; K r 4,10 2,2; W K 1,3 1; W K 1,9 1; Y K 1,6 1'],
    ['Bridge', 'OP:h; C R 2,2 1,8; C P 3,2 5,5 5,6 3,4; C P 2,2 0,4 0,5 2,3; K r 0,7 10,1; T r 0,9 10,3; Y k 5,2 1; W k 3,11 1; W k 8,10 1; Y r 0,8 2,1; Y r 8,8 2,1'],
    ['Umbrella', 'SN:s; R p 3,2 7,2 10,5 10,6 0,6 0,5; Y p 4,2 6,2 7,6 3,6; B r 5,6 1,4; B r 3,10 3,1; W r 4.5,0 1,2; T k 1,9 1; T k 8,9 1; T k 9,2 1; R k 5,4 1'],
    ['Taxi', 'NV:h; Y p 0,9 0,7 2,6 3,4 7,4 8,6 10,7 10,9; S p 3,6 4,5 6,5 7,6; K K 2,9 1; W r 4,3 2,1; K r 0,10 10,2; C K 0,8 1; Y r 1,11 2,1; Y r 5,11 2,1; K r 2,7 6,1'],
    ['Metro', 'KN:d; W r 1,1 8,9; R r 1,7 8,1; S R 2,3 2,3; Y K 2.5,9 .9; N r 4,3 2,4; R r 4,1 2,1; B r 0,11 10,1; Y k 5,8 1; K k 5,5 1']] },
  { id: 'story', name: 'Storybook', color: '#6b4a92', need: 330, fig: ['unicorn', 'k-story'], puzzles: [
    ['Potion', 'VK:q; W r 4,1 2,3; B r 4,0 2,1; W p 4,4 6,4 9,7 9,9 7,11 3,11 1,9 1,7; G p 2,7 8,7 8,9 7,10 3,10 2,9; Y k 4,8 1; Y k 7,9 .9; Y K 1,3 1; C k 5,3 1'],
    ['Wizard hat', 'NV:h; T p 5,0 8,9 2,9; T p 0,10 2,9 8,9 10,10 8,11 2,11; Y k 5,5 1; C r 2,8 6,1; Y K 3,10 .9; W K 1,3 1; W k 5,2 1'],
    ['Castle', 'SG:h; W r 2,5 6,6; W R 1,3 2,8; C P 2,1 4,3 0,3; N r 4,8 2,3; Y k 5,6 1; C p 5,2 7,4 7,5 3,5 3,4; N K 2,6 .9; Y K 0,1 1; L r 0,11 10,1'],
    ['Dragon', 'VN:h; Y P 1,0 3,2 1,4; G p 3,2 7,2 9,4 9,7 7,9 7,11 3,11 3,9 1,7 1,4; C k 5,3 1; W K 3,5 1; Y r 3,8 4,3; K K 4,9 1; C p 4,11 6,11 7,12 3,12; Y K 0,8 1; C k 5,7 1'],
    ['Open book', 'PV:k; B p 0,3 5,4 10,3 10,10 5,11 0,10; W p 1,3 5,4 5,10 1,9; Y p 9,3 5,4 5,10 9,9; T k 3,6 1.4; C k 7,6 1.4; R r 4.5,4 1,8; Y k 5,1 1; W K 2,1 1'],
    ['Magic mirror', 'VN:s; Y p 3,0 7,0 9,2 9,7 7,9 3,9 1,7 1,2; S p 4,1 6,1 8,3 8,6 6,8 4,8 2,6 2,3; W p 3,5 6,2 7,3 4,6; Y r 4,9 2,3; C k 5,10 1; C K 1,4 1; W K 2,11 1; T k 6,6 1']] },
  { id: 'volcano', name: 'Volcano', color: '#a83a24', need: 352, fig: ['trex', 'k-volcano'], tip: 'ember', note: 'Ember paper turns to the next color in your row after every move, until you fold over it.', puzzles: [
    ['Crater', 'SP:h; B p 3,5 7,5 10,10 10,12 0,12 0,10; C! p 3,5 7,5 6,7 5,9 4,7; W k 5,2 1; W K 1,3 1; C r 0,11 10,1; N K 2,9 1; W k 5,10 1'],
    ['Dinosaur', 'YO:h; G p 5,1 9,1 9,4 7,4 7,9 5,9 2,9 0,7 2,7 4,5 5,4; G r 3,9 1,2; G r 6,9 1,2; O! k 5,7 1; W k 7,3 1; W r 0,11 10,1; B k 1,3 1; N k 2,5 1; Y k 3,8 .9; W k 3,1 1; N k 8,7 1; B k 8,10 1; W k 7,6 .9; Y k 5,10 1'],
    ['Dinosaur egg', 'GL:h; W p 4,2 6,2 8,5 8,8 6,10 4,10 2,8 2,5; C! k 5,6 1; G k 4,4 1; L k 6,8 1; C r 0,11 10,1; W K 1,2 1; C K 0,7 1; T k 6,4 1; T k 4,8 1; T K 1,10 1'],
    ['Lava flow', 'KB:v; C p 3,0 7,0 6,4 7,7 5,9 6,12 2,12 3,8 2,5; Y! k 5,3 1; Y k 4,7 1; W k 8,9 1; C k 1,3 1; C k 8,4 1; W k 4,10 1; O k 8,6 1; O k 1,8 1; Y k 1,10 1'],
    ['Fossil', 'YB:d; W p 3,2 7,2 9,4 9,8 7,10 3,10 1,8 1,4; B k 5,6 3; W k 5,6 2; N! k 5,6 1; N K 1,1 1; Y K 2,6 .9; W K 1,11 1; T k 5,3 1; T k 5,9 1'],
    ['Fern', 'YP:q; G p 4,0 6,0 6,12 4,12; G P 1,2 4,5 4,3; G P 1,6 4,9 4,7; P! k 5,3 1; Y! k 5,8 1; P K 1,10 1; W K 2,4 1; W k 5,11 1; T K 1,1 1; Y K 0,7 1; W K 3,8 .9']] }
];
// Months are 1-12. Windows repeat every year.
const EVENTS = [
  { id: 'lights', name: 'Winter Lights', from: [12, 15], to: [1, 5], color: '#2b3f73', ink: '#fff', fig: 'pine', blurb: 'Seven puzzles for the longest nights.', puzzles: [
    ['Snowflake', 'NS:d; W r 4,1 2,10; W r 1,5 8,2; W K 2,3 1; W K 2,9 1; S k 5,6 2; N k 5,6 1; S k 5,2 1; S k 5,10 1; S K 2,6 1'],
    ['Pine', 'NN:h; G p 5,1 7,3 3,3; T p 5,2 8,5 2,5; G p 5,4 9,8 1,8; R r 4,8 2,2; W r 0,10 10,2; Y k 5,1 1; R K 3,7 1; R k 5,4 1; Y k 5,6 1'],
    ['Candle', 'VR:k; W r 3,5 4,5; Y k 5,3 2; R k 5,3 1; Y r 2,10 6,1; N r 0,11 10,1; V r 3,6 1,3; R k 5,8 1; Y K 1,2 1; W K 1,6 1']] },
  { id: 'blossom', name: 'Blossom Week', from: [3, 20], to: [4, 5], color: '#f2a0ae', ink: '#3d2226', fig: 'blossom', blurb: 'The trees are out.', puzzles: [
    ['Blossom', 'SW:d; P K 3,4 2; P K 3,8 2; P k 5,3 2; Y k 5,6 2; C k 5,6 1; C K 3,4 1; W K 3,8 1; P k 5,10 1'],
    ['Paper kite', 'SL:h; C p 5,0 9,4 5,4; Y p 5,0 5,4 1,4; Y p 5,4 9,4 5,9; C p 1,4 5,4 5,9; W k 5,4 1; C r 4,9 1,3; P K 3,11 1'],
    ['Nest', 'LP:k; B p 1,6 9,6 9,8 7,10 3,10 1,8; Y p 2,7 8,7 6,9 4,9; S K 3,5 1.6; W k 5,5 2; S k 5,4 1; B P 0,10 2,12 0,12; P k 5,9 1']] },
  { id: 'midsummer', name: 'Midsummer', from: [6, 14], to: [6, 30], color: '#f0812f', ink: '#33170a', fig: 'sun', blurb: 'Two weeks of late sun.', puzzles: [
    ['Sun', 'SW:q; Y k 5,6 5; O r 2,3 6,6; Y r 3,4 4,4; C k 5,6 2; W k 5,6 1; O K 0,6 1'],
    ['Popsicle', 'YP:s; C p 3,2 4,1 6,1 7,2 7,9 3,9; W r 3,4 4,2; S r 3,7 4,2; B r 4,9 2,3; Y r 4,2 1,5; S K 1,2 1; S K 1,10 1'],
    ['Beach day', 'ST:h; Y r 0,8 10,4; R p 5,1 9,5 1,5; W p 5,1 7,5 3,5; R p 5,1 6,5 4,5; B r 5,5 1,5; T r 1,9 3,2; W r 2,9 1,2; R k 8,10 1; Y k 1,1 2']] },
  { id: 'harvest', name: 'Harvest Moon', from: [9, 20], to: [10, 8], color: '#80406f', ink: '#fff', fig: 'moon', blurb: 'A big low moon and full baskets.', puzzles: [
    ['Pumpkin', 'NV:h; O p 3,3 7,3 9,5 9,9 7,11 3,11 1,9 1,5; Y p 4,3 6,3 7,5 7,9 6,11 4,11 3,9 3,5; O p 5,3 6,5 6,9 5,11 4,9 4,5; G r 4,1 2,2; K K 3,7 1; K k 5,9 1'],
    ['Moon rabbit', 'NV:d; Y c 5,6 4.6 4.6; W p 3,5 7,5 8,7 8,9 2,9 2,7; W R 3,2 1,3; P K 4,7 1; N k 5,8 1; P k 5,4 1'],
    ['Acorn', 'GY:q; B p 2,5 8,5 8,7 5,11 2,7; O p 3,5 5,5 5,10 3,7; K p 1,5 3,2 7,2 9,5; Y K 3,4 1; Y k 5,3 1; B r 4,0 2,2; R K 1,10 1']] }
];
// The four puzzles that are new each year in a season, after its three pictures
// Small festivals in the quiet weeks between the seasons: three pictures each, and a patterned paper for folding all three
const FESTS = [
  { id: 'lantern', name: 'Lantern Festival', from: [2, 6], to: [2, 15], color: '#a8324c', scene: 'story', fest: 1, puzzles: [
    ['Paper lantern', 'NN:h; Y r 3,1 4,1; C p 3,2 7,2 9,5 9,7 7,10 3,10 1,7 1,5; O r 4,2 2,8; Y k 5,6 1.5; Y r 3,10 4,1; W K 0,1 1; W K 0,11 1'],
    ['Moon gate', 'NV:h; W k 5,4 3; T p 0,12 0,9 3,7 5,9 7,7 10,9 10,12; C r 1,8 1,4; C r 8,8 1,4; Y r 4,9 2,3; Y K 1,2 1'],
    ['Lamp boat', 'NT:h; Y k 5,4 2; O p 5,3 6,4 5,5 4,4; C p 1,7 9,7 7,10 3,10; W p 5,6 7,7 3,7; Y K 1,2 1']] },
  { id: 'koi', name: 'Koi Festival', from: [5, 1], to: [5, 10], color: '#12808a', scene: 'garden', fest: 1, puzzles: [
    ['Koi kite', 'SS:h; C p 5,1 8,4 8,8 5,10 2,8 2,4; W k 5,6 2; O p 5,8 8,12 2,12; N K 4,3 .8; W K 0,2 1; W K 0,10 1'],
    ['Streamers', 'SG:q; B r 1,0 1,12; C p 2,1 8,1 7,2 8,3 2,3; O p 2,4 9,4 8,5 9,6 2,6; T p 2,7 7,7 6,8 7,9 2,9; W k 4,2 .8; W k 8,10 1'],
    ['Paper spinner', 'SL:h; K r 5,6 1,6; C p 5,5 1,1 5,1; Y p 5,5 9,1 9,5; C p 5,5 9,9 5,9; Y p 5,5 1,9 1,5; W k 5,5 1']] },
  { id: 'tide', name: 'Low Tide', from: [8, 4], to: [8, 13], color: '#2b5f8f', scene: 'ocean', fest: 1, puzzles: [
    ['Baby turtle', 'YT:d; G k 5,6 4; L k 5,6 2; B K 1,3 1.5; B K 1,9 1.5; G r 4,0 2,2; W r 4,11 2,1; O k 5,6 1'],
    ['Scallop', 'TY:h; P p 5,1 9,4 9,6 6,10 4,10 1,6 1,4; W p 5,1 6,1 6,10 4,10 4,1; C r 3,9 4,2; W K 1,10 1; O k 5,5 1'],
    ['Moonlit beach', 'NY:h; W k 5,3 2; T r 0,5 10,3; S r 2,6 6,1; C k 3,10 1; C k 7,10 1; W K 1,1 1']] },
  { id: 'owl', name: 'Owl Night', from: [10, 30], to: [11, 8], color: '#6b4a92', scene: 'sky', fest: 1, puzzles: [
    ['Barn owl', 'NO:h; B p 5,1 9,3 9,9 5,12 1,9 1,3; W K 3,4 1.6; K K 3,4 .8; Y p 5,5 6,6 5,7 4,6; O k 5,9 1.6; Y K 0,0 2'],
    ['Pumpkin', 'VK:h; G r 4,1 2,2; O p 3,3 7,3 9,5 9,8 7,11 3,11 1,8 1,5; Y P 2,6 4,6 3,4; Y p 3,8 7,8 6,10 4,10; C r 4,3 2,2; W K 0,1 1'],
    ['Old house', 'VN:d; K r 2,5 6,7; R p 5,1 9,5 1,5; Y R 3,6 1,2; O r 4,9 2,3; Y k 5,4 1; W K 1,2 1']] }
];
// A world's first three pictures open with the world. The other three open this many stars later, one at a time
const LATER = [0, 0, 0, 22, 44, 66];
const SEASON_NAMES = { lights: ['Frost', 'Icicles', 'Lantern glow', 'Midnight'], blossom: ['Petals', 'Drizzle', 'Breeze', 'Picnic'], midsummer: ['Embers', 'Long day', 'Heat haze', 'Bonfire'], harvest: ['Gold leaf', 'Owl light', 'Full moon', 'Last field'] };
// Every weekend is about one special paper, in this order. tip: the lesson to show, scene: whose music plays
const THEMES = [
  { name: 'Gold Weekend', color: '#8f6719', tip: 7, scene: 'palace' }, { name: 'Glow Weekend', color: '#2f3a78', tip: 'glow', scene: 'sky' }, { name: 'Ice Weekend', color: '#7fb4d6', tip: 'ice', scene: 'snow' }, { name: 'Tracing Weekend', color: '#627378', tip: 6, scene: 'glass' },
  { name: 'Linked Weekend', color: '#66737a', tip: 'link', scene: 'clock' }, { name: 'Ember Weekend', color: '#a83a24', tip: 'ember', scene: 'volcano' }, { name: 'Mixed Weekend', color: '#6b4a92', tip: 14, scene: 'story' }
];
const DAILY_PALETTES = ['TYCW', 'NSWP', 'GLYR', 'VPOW', 'BYSW', 'COTW', 'NYPR', 'GWPC'];
// Each weekday has its own kind of daily puzzle. extra: special papers used. Sunday first.
const WEEK = [
  { name: 'Big Sunday', extra: '$$', min: 6 }, { name: 'Gentle Monday', extra: '', min: 4, most: 4 }, { name: 'Tracing Tuesday', extra: '~', min: 4 },
  { name: 'Midweek Fold', extra: '', min: 5 }, { name: 'Tracing Thursday', extra: '~~', min: 5 }, { name: 'Gilded Friday', extra: '$', min: 5 }, { name: 'Mixed Saturday', extra: '$~', min: 5 }
];
if (typeof module !== 'undefined') module.exports = { FESTS, LATER, THEMES, SEASON_NAMES, COLORS, WORLDS, EVENTS, DAILY_PALETTES, WEEK };
