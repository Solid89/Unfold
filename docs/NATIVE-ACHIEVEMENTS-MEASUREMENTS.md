# Achievements screen: exact measurements for Alfred

Kelly chose this as the next screen (Dec 31, 2026), after Play, Level complete and Daily. Same method and caveats as the earlier measurement documents: a 390×844 iPhone, no safe-area inset, CSS pixels (= points at 390 wide), taken from the web game in a headless desktop browser, **not measured on a real device and not compared to native code**; where a number disagrees with a device, trust the device and tell me. This picture shows a test save (30 puzzles solved, **First Fold already claimed**, 4 more ready to claim) so every state is visible. Pictures in `docs/ref/`: `achievements-390x844.png`, `achievements-scrolled-390x844.png`, `achievement-claim-390x844.png`, `achievement-locked-390x844.png`. Rules: `body.ach` and `.dlg .ach-*` in `game/skin.css`; page code is `achievementsPage()` in `game/app.js`; what each achievement is and pays is `docs/ACHIEVEMENTS.md`, `docs/GAME-CENTER-REGISTRY.md` and `UnfoldCore/Achievements.swift` (19 achievements, one payout each: a number of hints or one figure, **no coins**).

## 1. The list (`#achievements`)

Wood table, tab bar visible (no tab is current on this screen). Page scrolls; content is 358 wide (16 pt margins), up to 640 on an iPad, centred.

| Element | Measured | Rule |
|---|---|---|
| Back button | x 4, y 10, **48×48** | round cream button, same as the other screens (see Play) |
| Title | x 58, y 14, h 40 | Cormorant Garamond 700 **40 pt**, cream, soft dark shadow: "Achievements" |
| Count line | x 16, y 64, h 20 | Shippori Mincho 600 **15 pt**: "1 of 19 earned, 4 to claim" (the second part only when something is ready) |
| Shelf heading | e.g. y 110, h 13 | Shippori 700 **13 pt**, upper case, letter spacing .22 em, cream, with a thin gold line on both sides that fades out toward the text |
| Shelf shelf | 358×179, 6 pt gap, padding 8 top, 6 sides, 14 bottom | a "shelf": a 10 pt cream-paper edge `#e4d4b2` along the bottom with a soft shadow (0 8 6 −4) |
| Medals per row | **3** on every shelf except Resolve, which has **4** | Discovery 3, Patience 3, Mastery 3, Folding 3, Journey 3, Resolve 4 (19 in all) |
| Shelf spacing | shelves start 220 pt apart (110, 330, 550, 770, 991); Resolve at 1211 | |
| Medal (3 per row) | **111×147** button, picture **104×124** (width = min(100%, 104)), name below | name Cormorant 700 **13 pt**, centred, cream, shadow; picture shadow 0 4 4 |
| Medal (4 per row, Resolve) | **85×123**, picture 85×102, 2 pt gaps | name 12 pt |
| Medal picture | bronze, silver or gold rosette when ready or claimed; **greyed `rosette-locked`** (brightness 0.78) when locked | tier is chosen from the achievement's position (`['rosette-bronze','rosette-silver','rosette-gold'][i % 3]`, `app.js` line 169); compare with the pictures before copying the exact index |
| Badge (the pip) | top right of the medal, **30×30** (34×34 when ready; 26×26 on the 4-per-row shelf), shadow 0 2 2 | locked = small red wax seal; claimed = green check; ready to claim = a pink tag |
| Ready to claim | a **3 pt gold ring** around the picture, 2 pt away from it | |
| Pressed | instant: down 2 pt, scale 0.97, **darker** (brightness 0.84) | never a whitish overlay |
| Focus | 3 pt light-gold ring, 2 pt offset, radius 8 | for keyboard and VoiceOver users |

Order of the 19: Discovery (First Fold, Today's Paper, Spotless), Patience (Seven Mornings, Steady Hands, A Whole Month), Mastery (Ten Perfect, Fifty Perfect, Flawless), Folding (Warm Up, Busy Hands, Folding Master), Journey (Twenty-five Steps, One Hundred, The Whole Road), Resolve (A Little Help, Own Way, Sure Hands, Unaided).

## 2. The sheet (tap a medal)

A dark veil (`#1a0d06` at 55%) covers the screen and a paper card (`.dlg.paper`) opens over it. Card **358 wide**, x 16, centred vertically; height 506 (ready) to 522 (locked), 2 pt corner radius, turned top-right corner, as on the win card.

| Element | Ready to claim ("Spotless") | Rule |
|---|---|---|
| Big medal | x 120, y 209, **150×179** | same rosette, shadow 0 6 5 |
| Name | y 392, h 36 | Cormorant 700 **34 pt**, red `#7a2e1e`. After claiming it says "Reward claimed" and the name moves to the line below |
| What to do | y 434, h 23 | Shippori 500 **16 pt**, ink `#26262f`: "Earn three stars on a puzzle" |
| Label | y 467 | "REWARD": Shippori 700 **12 pt**, upper case, letter spacing .14 em, gold `#9a7420` |
| Prize box | x 52, y 487, **286×78**, 12 pt radius, 1.5 pt border `#b9945a` at 60%, padding 10 | picture **64** wide (bulb for hints, the figure for a figure) then text Cormorant 700 **30 pt**: "2 hints" or "Gilded crane" |
| Buttons | y 579, h 56: **Claim** x 52 w 139 (rose tab), **Not yet** x 199 w 139 (cream tab) | Cormorant 700 **20 pt**; Claim becomes the only action while the reward is ready |
| After Claim | the text reads "Added to your hints. You have N." for hints, or the figure is added to the Collection; the medal gets its green check | claiming adds hints to the credit balance (`Ach.claim`), nothing else |

| Element | Locked ("Flawless") | |
|---|---|---|
| Big medal | greyed rosette | |
| Prize box | x 52, y 479, 286×69 | figure picture 64 wide + "Gilded crane" |
| State line | y 556, h 17 | Shippori 700 **13 pt**, upper case, letter spacing .08 em, grey `#5a4f43`: "Locked: 12 of 150" |
| Button | one **Close**, x 52, y 587, 286×56, cream tab | |

## Rules to keep

- Progress counts (the "12 of 150") come from `Achievements` and the save, never from anything new; hint and figure rewards are never named in Game Center text.
- Each reward is claimed once; unlocking pops up a notice and the reward waits on this screen until claimed (the win card mentions "N achievements ready" and links here).
- No coins, no timers, no ads, nothing to buy to earn any of them.
- All tap feedback is instant.

## Not measured

An iPad layout, VoiceOver order, and the pop-up that appears at the moment of unlocking (it is on the win card, see the Level complete section). The figure pictures for the Torii gate and Paper kite are the real art now; the doll, crane and fan are the older pictures.
