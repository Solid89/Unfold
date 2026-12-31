# Play, Level complete and Daily: exact measurements for Alfred

Kelly chose these as the next three screens after title and Home (Dec 31, 2026). Same method and same caveats as `NATIVE-TITLE-HOME-MEASUREMENTS.md`: a 390×844 iPhone, fresh save, no safe-area inset, numbers in CSS pixels (= points at 390 wide), taken from the web game in a headless desktop browser. **Not measured on a real iPhone or iPad, and not compared to native code**: where a number disagrees with a device, trust the device and tell me. Pictures: `docs/ref/play-390x844.png`, `level-complete-390x844.png`, `daily-390x844.png` (shown at 2x). Rules are in `game/skin.css` (named below); the board itself is drawn by `game/board.js`, which `UnfoldCore` already ports (`Geometry`, `Flap`, `Shading`).

Fonts and colours as in the Home document: Cormorant Garamond 700 (display), Shippori Mincho 500/600/700 (text). Wood `#3a2320`, cream `#f1e6cf`, gold `#f1cf72`, paper ink `#26262f`, win-card red `#7a2e1e`.

## 1. Play (`#play-<id>`, level 1 shown)

No tab bar on this screen. Wood table behind everything. Source: `body.skin .play`, `.ico`, `.stacks`, `.tools` in `skin.css`.

| Element | Measured | Rule |
|---|---|---|
| Header | x 10, y 4, 370×71 | three parts in a row |
| Back button | x 10, y 15, **48×48** | round: cream radial gradient `#f6ecd6` → `#e4d4b2`, 2 pt border `#c9a95c`, inner ring 3 pt `#f1e6cf`, shadow 0 4 5 at 44%; chevron icon 24×24 |
| Settings button | x 334, y 15, 48×48 | same style, sliders icon |
| Title "Level 1" | centred, y 4, h 27 | Cormorant 700 **26 pt**, line height 1.05, cream, soft dark shadow |
| Stars row | centred, y 34, three stars 23×23, 2 pt apart (x 158 to 232) | a soft shadow; filled gold when earned, outline when not |
| Moves line | centred, y 57, h 18 | Shippori 600 **14 pt**, letter spacing .04 em: "0 moves, fewest is 1" |
| Stage (board area) | x 10, y 75, 370×563 | the board is centred in it |
| Board canvas | x −7.5, y 117, **405×478** | wider than the screen on purpose: the extra margin is room for flaps that swing out. **The sheet itself is about 365×439** (x 13 to 378, y 137 to 576): 10 columns by 12 rows of 36.5 pt squares, each split into two triangles (`u` = canvas width ÷ 11.1) |
| Coach line | x 10, y 638, 370×60 | Shippori 600 **16 pt**, line height 1.35, centred, cream, shadow; one short hint of what to do ("Tap the outlined part to unfold blossom over it.") |
| Colour stacks | y 686 to 764, each about 66–71 square, 8 pt apart, centred | each is three slightly offset sheets of that colour with a small shadow (0 1 1 and 1 4 6 dark); the chosen colour has a **3 pt gold ring** inset 6 pt; pressed: instantly darker (brightness 0.82) |
| Tool buttons | y 778, h 56: **Undo** x 10 w 115, **Restart** x 131 w 115, **Hint** x 251 w 129 | paper tabs: grey-cream 9-slice `tab-cream.webp` with 20 pt side borders, label Cormorant 700 **18 pt** (Hint 16 pt, "Hint, 3 left"), ink `#26262f`; 6 pt gaps; Hint is the widest (flex 1.7) |
| Disabled button | stays visible, darker (brightness 0.78, desaturated), never faded white | e.g. Undo before any move; "No hints left" when credits are 0 |
| Pressed (all) | instantly: down 3 pt, scale 0.985, **darker** 0.86, shadow shrinks | never a whitish overlay |

Rules you must keep: tap feedback is immediate; no timer; a hint costs one credit and no star; Show me in relax is free; moves counter and "fewest is N" come from `Engine`.

## 2. Level complete (the win card)

Appears when the last flap lands. A dark veil (`#1a0d06` at 55%) covers the screen, then the paper card (`.dlg.paper.win`, source `skin.css` around `.dlg`) slides over it. For level 1 the card is tall, so it **scrolls** on a small screen.

| Element | Measured | Rule |
|---|---|---|
| Card | x 12, y 10, 366×824 (varies with content) | `art/sheet.webp` 9-slice with a turned top-right corner, drop shadow |
| Folded sheet picture | x 136, y 50, 119×119 | your sheet folded into its figure (canvas) |
| Title "Perfect!" | y 173, h 36 | Cormorant 700 **34 pt**, red `#7a2e1e`; other titles by stars (e.g. "Solved!") |
| Stars | y 206 to 276, three: 64 / **70** / 64 pt, centred | gold; the middle one is bigger; they unfold in one after another (about 2.6 s for all three) |
| Praise line | y 274, h 23 | Shippori 500 16 pt, ink: "Not one fold wasted." |
| Moves | y 305 | Shippori 700 16 pt: "1 move." |
| Achievements ready | y 337, 294×67 | Shippori 500 16 pt line, then an underlined 700 link of the names ("First Fold, Spotless"), tap target 165×44 |
| Gifts | y 418, 294×292, stacked in **one column** on every screen size | picture, name (Cormorant 700 34 pt, red) and small count line (Shippori 500 16 pt): "Magic ring", "1 of 8 units" |
| Buttons | y 738, h 56: **Play again** x 48 w 143, **Next level** x 199 w 143 | Play again = cream tab, Next level = rose tab (`tab-rose.webp`), Cormorant 700 **20 pt**, 8 pt gap |

Contents and order come from `Rewards`, `Achievements` and `Progress`; a win never mentions coins (there are none). The claim of achievement rewards happens on the Achievements screen, not here.

## 3. Daily (`#mural`)

Wood table, tab bar visible with **Daily** current (gold, with a gold bar over it; the red dot is on Daily until today's puzzle is folded). Source: `body.day` rules in `skin.css`.

| Element | Measured | Rule |
|---|---|---|
| Month title | x 16, y 18, h 40 | Cormorant 700 **40 pt**, cream, soft dark shadow: "December" |
| Lead line | x 16, y 72, 358×41 | Shippori 600 **15 pt**, line height 1.35, max 40 characters wide |
| Picture frame | x 16, y 145, **358×330** | cream paper `#fdf6e7`, shadow 0 10 18 and 0 2 3; the day's mural lies inside it |
| Mural | x 28, y 157, **334×306** | the month's picture, one piece per day, face-down until that day is folded |
| Day pieces | 31 buttons, each about **56×61** (rows of 6, 6, 7, 6, 6 pieces; the 7-piece row is 48 wide) | the layout is the mural's own cut, **not** a week grid; each shows its day number; today's piece has a **3 pt gold ring** |
| Tally | y 493, h 24 | Shippori 600 **17 pt**, centred: "0 of 31 pieces, 0 gold." with the streak flame (34×34) beside it once a streak exists |
| Play button | x 73, y 530, **243×56** | rose tab, Cormorant 700 **20 pt**, no wrapping: "Play Tracing Thursday" (today's themed name) |

Rules: the daily is always free, any past day can be tapped and played (the calendar is open), a missed day in seven is forgiven in the streak, today is solved "on its own day" only on that day. Data: `Day`, `Progress`, `Catalog`.

## For Alfred

- Do the pressed states first; they are what is most easily got wrong.
- The board must draw outside its own bounds by about 7.5 pt per side while a flap is in the air.
- I measured one state of each screen (fresh save). More stars, a streak, or a locked world will change text and counts but not the sizes above.
