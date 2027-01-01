# Title page and Home: exact measurements for Alfred

Kelly approved starting with the title page and home (Dec 31, 2026). Reference pictures: `docs/ref/title-390x844.png` and `docs/ref/home-390x844.png` (a 390×844 iPhone, shown at 2x). Taken from the web game in a headless browser, fresh save, no safe-area inset (so the status bar and home indicator are **not** in them). Numbers are CSS pixels, which equal points at 390 pt wide. The source of truth is `game/skin.css` (rules named below). **Not measured on a real iPhone or iPad, and not compared to any native code.**

Fonts (in `game/fonts/`, all open licences): **Cormorant Garamond 700** is the display font (titles, tile headings); **Shippori Mincho 500/700** is the text font; Zen Maru 700 is used in a few labels. Colours: wood `#3a2320`, cream text `#f1e6cf`, title cream `#f6ecd6`, gold `#f1cf72`, paper ink `#26262f`, indigo `#2a3a5c`.

## 1. Title page (the loading screen)

Shown once per launch, at least **3.5 s** and at most 7 s (changed Dec 31 so the player has a moment to get ready). The bar climbs steadily from empty to full over the 3.5 s and never shows more than has really loaded; if loading is slow it waits at most 7 s in total. In a run it read 15% at 0.5 s, 44% at 1.5 s, 75% at 2.6 s and 95% at 3.3 s, gone at about 3.9 s. The bar never pretends. Fades out over 0.45 s (0 with Reduce Motion). Source: `.boot` rules, `boot.js`.

| Element | Measured at 390×844 | Rule |
|---|---|---|
| Background | full screen, `art/splash.webp`, centre, scale to fill, base colour `#eadbb9` | `cover` |
| Name "Unfold" | y 118, full width, centred, height 81.5 | top = 14% of screen height + top safe inset |
| Name type | Cormorant Garamond 700, **85.8 pt** (= 22% of width, limited to 64–108), line height 0.95 | colour `#2a3a5c`, a light 1 pt white shadow above and a soft brown glow |
| Progress bar | x 46.8, y 710, w 296.4, h 12 | width = min(width minus 24% side padding, 360); radius 6; 2 pt border `#b8922f`; track `#c9b78c` at 33% |
| Bar fill | inside the border (8 pt tall), vertical gradient `#f1d070` → `#c9962c` (55%) → `#a8761a`; grows left to right in 0.25 s steps | real progress |
| Five petals | y 744, each 20×24, 18 pt apart, centred (x 109 to 281) | off `#b8922f` at 40%; on gradient `#e9a7a0` → `#c4705f`; one lights per 20% |
| Layout | the bar and petals sit 9% of height (plus bottom safe inset) above the bottom, 18 pt apart | |

## 2. Home (Play tab)

Wood table background (`art/wood.jpg`, tiled 640 pt wide, colour `#3a2320`) scrolls with the page; the tab bar is fixed. Page padding 16 pt each side, content width 358. Source: `body.menu` rules.

| Element | Measured | Notes |
|---|---|---|
| Top row | y 18, h 48 | star total left (Cormorant 700, 24 pt, number in gold), round paper settings button right |
| Title "Unfold" | y 76, h 70.4 | Cormorant 700, **74.1 pt** (= 19% of width, limited to 60–104), line height 0.95, cream `#f6ecd6`, 0 2 shadow `#7a5a2a` plus a soft dark glow |
| Crane picture | top right of the title, overlaps it: right −4, top −26 relative to the title | width = 30% of width limited to 96–150 (116.9 at 390); `art/crane.webp` (`@2x`); drop shadow 0 6 6 `#1a0d06` at 60% |
| Lead line | y 152.4, h 47.6 | Shippori 600, 17 pt, line height 1.4, cream, soft dark shadow |
| Big card ("next level") | x 16, y 218, **358×236** | a paper sheet: `art/sheet.webp` stretched with a 34 pt border (slice 100), drop shadow 0 8 10 at 50%. Level picture on the left, "Level 1" Cormorant 700 in `#7a2e1e`, name below in Shippori 500, rose paper button "Start" (Cormorant 700, 20 pt, height 52, 20 pt side borders from `art/tab-rose.webp`) |
| Slim tiles | 2 per row, **173×76** each, 12 pt gap (x 16 and 201; y 468 and 556) | `art/tab-cream.webp` stretched (20 pt side borders); heading Cormorant 700 20 pt; sub-line Shippori 500 13 pt; padding 10 top, 12 bottom. A lone last tile spans the full width |
| World tile | x 16, y 646, 358×116 | e.g. "Magic ring": blue `#1f4a8a`, gold 2 pt border, white text |
| Pressed state (all tiles) | instantly (no transition): moves down 3 pt, scales to 0.985, **darker** (brightness 0.86), shadow shrinks | never lighter, never a whitish overlay |
| Tab bar | fixed bottom, x 0, y 776, **390×68** (plus the home-indicator inset) | four equal buttons 94.5 wide with 6 pt side margin: Play, Daily, Free play, Collection. Label Shippori 13 pt; current tab bold (900) and gold `#f1cf72` with a gold bar above it; others 700 cream. The Daily icon has a small red dot until today's puzzle is folded |
| Tab bar background | near-black brown with a 2 pt gold top line | see `#tabs` in `game/skin.css` |

Below the world tile the web page continues (more worlds, Events, a Bonus heading at y 882). In the native version that is the same scrolling list; the tab bar stays fixed.

## What the content is (from `UnfoldCore`, do not re-invent)

- Star total: sum of all stars. The big card is the next unsolved puzzle; once all 300 are done it offers today's daily, then a puzzle still short of three stars (rule in `home()`, `game/app.js`).
- "All levels: N of 300", "Achievements: N of 19" (from `Achievements`), the live event tile with days left, then the worlds.
- All text is English; nothing here is behind a purchase.

## For Alfred

- Draw the pressed state first (it is the thing most easily got wrong).
- Use the same image files; do not redraw or recolour them. The 9-slice borders above are the sizes the web version uses.
- If a number here disagrees with what you see on a device, trust the device and tell me: the web numbers come from a desktop browser's layout.
