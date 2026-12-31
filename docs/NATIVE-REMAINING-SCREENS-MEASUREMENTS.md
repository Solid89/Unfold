# Settings, Store, World page, Collection, Free play and Events: exact measurements for Alfred

Kelly + Drizzle (Dec 31, 2026): measure all the remaining screens. Same method and caveats as the earlier measurement documents (`NATIVE-TITLE-HOME-MEASUREMENTS.md`, `NATIVE-PLAY-COMPLETE-DAILY-MEASUREMENTS.md`, `NATIVE-ACHIEVEMENTS-MEASUREMENTS.md`): a 390×844 iPhone, no safe-area inset, CSS pixels (= points at 390 wide), taken from the web game in a headless desktop browser with a test save (30 puzzles solved, nothing claimed). **Not measured on a real device and not compared to native code**; where a number disagrees with a device, trust the device and tell me. Pictures in `docs/ref/`: `settings-390x844.png`, `store-390x844.png`, `world-390x844.png`, `collection-390x844.png`, `free-play-390x844.png`, `events-390x844.png`. The "page starts" figure is where the page title row sits in the picture (the pages other than the Store sit 20–24 pt below the top edge). Rules: `skin.css` (`body.lvls`, `body.store`, `body.free`, `body.coll`, `.dlg`), page code in `game/app.js` (`storePage`, `world`, `collection`, `make`, `events`, `settings`).

Shared look, as on the other screens: wood table `#3a2320`; Cormorant Garamond 700 for titles and buttons, Shippori Mincho for text; cream `#f1e6cf`; round 48×48 cream back button at x 4; paper tabs (`tab-cream`, `tab-rose`, `tab-indigo`) as 9-slice buttons with 20–22 pt side borders; pressed = instant, down 3 pt, scale 0.985, **darker** (brightness 0.86), never a whitish overlay. Tab bar (390×68) at the bottom of every screen except Settings (a sheet).

## 1. Settings (sheet, opened from the round button at the top right)

Dark veil (`#1a0d06` at 55%) and a paper card (`.dlg.paper`): x 16, y 20, **358×805**, content column x 52 to 338 (286 wide). It scrolls if the screen is short.

| Element | Measured | Rule |
|---|---|---|
| Title "Settings" | y 64, h 36 | Cormorant 700 **34 pt**, red `#7a2e1e` |
| Music row | y 105, 286×52 | icon 36×36 at x 54; label Cormorant 700 **21 pt**; paper switch 92×44 at x 244 (green `#7d8c5e` when on, "ON" and a diamond knob) |
| Sound row | y 157, 286×52 | same, with the small line "Paper folds and taps" (Shippori 500 12 pt, `#5a4f43`) |
| Folding speed | y 223, 286×96 | label Cormorant 700 **22 pt**; slider 286×34, ends "Slow" and "Quick" (Shippori 600 14 pt); range 0.6× to 2.4× in the save |
| Link tabs | 2×2, each **139×46**, y 329 and 379, 8 pt gaps | How to play, Language, Credits, Privacy; cream tabs, Cormorant 700 **18 pt** |
| Your progress | heading y 469 (Cormorant 700 **26 pt**, red), text y 504 (Shippori 500 15 pt) "Saved on this device." | |
| Back up, Restore | y 536, each **138×56** | cream tabs, Cormorant 700 **20 pt** |
| Add to your home screen | y 602, 286×56 | **web only: leave out of the native app** |
| Reset progress | y 670, 118×44 | plain underlined text button, Shippori 700 16 pt; asks again before it does anything |
| Done | y 728, 286×56 | **rose tab**, Cormorant 700 20 pt |

Native additions (not in the web page): the reminder row (`Settings` in UnfoldCore) and the Game Center and iCloud rows go here; their wording is in `UnfoldCore`.

## 2. Store (`#store`)

Page starts at y 0, tab bar visible. In the web game this is a **preview, nothing is sold**; the native screen is the real one (StoreKit 2, prices from the App Store, ids in `STORE-PROPOSAL.md`).

| Element | Measured | Rule |
|---|---|---|
| Title "Packs" | x 58, y 14, h 40 | Cormorant 700 **40 pt**; back button 48×48 at x 4, y 10 |
| Lead | x 16, y 64, 358×39 | Shippori 600 15 pt: "Puzzles 1 to 50 and the daily puzzle are always free" |
| Pack cards | **173×260**, two per row (x 16 and 201), rows at y 119, 395, 670 | cover picture fills the card (`cover-*.webp`), 6 pt radius; name Cormorant 700 **31 pt** at the top (dark ink; cream on the dark Master Fold cover); a paper **price tag** at the lower right (72×136) with the price (Cormorant 700 **18 pt**) and "BUY" (Shippori 700 10 pt). What an owned pack looks like was **not measured** (nothing was owned in the test save) |
| Order | Crease $1.49, Pleat $1.49, Origami $1.49, Tessellation $1.99, Master Fold $1.99 | |
| Unlock All | y 946, 358×64 | **indigo tab**, cream text Cormorant 700 20 pt, "Unlock All  $5.99" |
| Restore Purchases | y 1022, 358×64 | cream tab, dark text 20 pt |
| Section ornament | 34 pt tall pictures between sections (sakura, lotus, waves) | |
| Hints heading | y 1156, h 18 | Shippori 700 14 pt, upper case |
| Hint items | **113×129**, three across (x 16, 139, 261), 10 pt gaps | bulb picture 86×74, name Cormorant 700 **15 pt**, price Cormorant 700 **17 pt** in light gold `#f6d98a`: 10 hints $0.99, 35 hints $1.99, 100 hints $3.99 |
| Papers heading | y 1384 | Papers: Sakura $1.49, Indigo Nights $1.49, Gold Foil Deluxe $1.99; items 113×140 with an 86×86 tile picture |
| Starter Bundle | y 1624, 358×129 | heading Cormorant 700 **26 pt** cream, "30 hints and the Sakura paper collection" (Shippori 500 16 pt), **rose tab 180×64** "$2.99" |
| Small print | y 1773, 358×50 | Shippori 600 12 pt at 69% opacity; web only ("Preview: nothing is on sale"); replace with the purchase and restore notes Apple requires |

Rules: hint credits are consumable and cannot be restored; packs, papers and the bundle are restorable; puzzles 1–50 and the daily are always free; no timers, no ads.

## 3. World page (`#world-<id>`, Shapes shown)

Page starts at y 24. The title is the world's own lettering picture, not text.

| Element | Measured | Rule |
|---|---|---|
| Name | x 58, y 34, **273×76** | a picture of the world's name (here "SHAPES" in coloured paper letters); back button x 4, y 48 |
| Star line | x 16, y 116, h 20 | Shippori 600 15 pt: "0 of 18 stars" |
| Puzzle cards | **170×271**, two per row (x 16 and 204), rows 289 apart (y 170, 459, 747…) | paper card (`sheet.webp` style 9-slice): picture 138×166 at the top, name Cormorant 700 **20 pt** red `#7a2e1e`, small line Shippori 500 13 pt `#5a4f43` ("3 stars in 2 moves" = the target), three stars 66×20 below |
| Prize cards | y 1044 and 1176, **358×116** | a paper card with the prize and its goal: "Paper boat, 9 stars in Shapes" and a figure that is "In your collection"; figure picture 84×84 |
| Locked puzzle | not in this picture (every world puzzle here is open) | tapping a locked one plays the "no" sound and puts "Collect N more stars to open this." in the line under the card (from `game/app.js`); the look of the lock was **not measured** |

## 4. Collection (`#collection`)

Page starts at y 20. Title block: "Collection" (Cormorant 700 **40 pt**, y 64), "3 of 39 folded" (Shippori 600 15 pt, y 130).

| Element | Measured | Rule |
|---|---|---|
| Tabs | x 16, y 178, **358×48**, four equal tabs 89×44: **Origami, Napkins, Papers, Cloths** | a dark strip (`#1a0d06` at 60%, radius 6); the chosen tab is a **cream fill with dark text**, the others cream text; Cormorant 700 **17 pt** |
| Origami (figures) | two per row, each **171×184** (x 16 and 203), rows 205 apart | the folded figure picture 171×141 above its name (Cormorant 700 **20 pt**, cream) and a small line ("9 stars in Garden", "Folded"); how an unfolded (not yet earned) figure looks was **not measured** |
| Other tabs | Napkins (your folded sheets), Papers (the patterned back papers, choose one), Cloths (table colours) | same card size rules; **not measured in detail** |
| Count | 39 figures in this test save (3 folded) | |

## 5. Free play (`#make`)

Page starts at y 24. Title "Free play" (Cormorant 700 40 pt, y 42).

| Element | Measured | Rule |
|---|---|---|
| Relax card | x 16, y 122, **358×128** | big paper card; butterfly picture at left; "Relax" Cormorant 700 **30 pt** red; text Shippori 500 15 pt: "Endless puzzles. No stars, no counting." |
| Make a puzzle card | y 266, 358×128 | tulip picture; "Make a puzzle" 30 pt; "Draw a picture, then fold it." |
| Your puzzles | grid at y 410 (52 tall while empty) | one small card per puzzle you made |
| Add from a code | y 462, 358×64 | a paper "details" row: "Add a puzzle from a code" Cormorant 700 **20 pt**; opens to a field and a button |

The maker (drawing screen) is a separate screen, not measured.

## 6. Events (`#events`)

Page starts at y 24.

| Element | Measured | Rule |
|---|---|---|
| Title | x 58, y 38, h 40 | Cormorant 700 **40 pt**: "Events"; lead (Shippori 600 15 pt): "A new weekend every Saturday. Four seasons and four small festivals a year." |
| Live event heading | y 161, 358×29 | Shippori **900 28 pt**, cream: e.g. "Winter Lights"; line under it Shippori 500 16 pt with "5 days left." in 700 `#f6e3a8` |
| Goals card | y 237, **358×164** | paper card with three goals, each 103×132: picture 95×62, "2 puzzles" Cormorant 700 **18 pt** red, prize name Shippori 500 13 pt ("Night snowflakes", "Midwinter pine", "Frost cloth") |
| Event puzzles | grid at y 421, same **170×271** cards as a world page | |
| "Coming up" | heading Shippori 900 28 pt at y 1610, then **358×116** paper cards each with an 84×84 swatch, a name (Cormorant 700 20 pt) and its dates | |

## Not measured

An iPad layout, VoiceOver order, the sub-sheets (Language, Credits, Privacy, How to play, a collection item's turn-around view), the maker screen, and any state other than this test save. Messages for failed purchases and the Restore result are native and not in the web preview.
