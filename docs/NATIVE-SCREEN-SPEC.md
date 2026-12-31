# Screen-by-screen spec for Alfred (from the web game)

**Read this first.** The iOS app in `ios/` is a web wrapper: it packs the whole `game/` folder at every build, so every screen below already exists in the app through the web game. This spec is for the **native Swift** version of each screen (Kelly's order: native iOS first, then web, then Android). The rules and data for every screen are already in `native/UnfoldCore` (78 passing tests); the screens should only draw them. Look at each screen in the private game artifact for the reference picture. iOS 18.0 floor, English only, no ads, no timer, offline, local-first saves, StoreKit 2. Puzzles 1–50 and the daily are free.

Web route in brackets. Tab bar (four): **Play, Daily, Free play, Collection** (web `home`, `mural`, `make`, `collection`).

| # | Screen | Web route | Shows | UnfoldCore |
|---|---|---|---|---|
| 1 | Title page | first launch | crane, title, one Begin button, then splash/loading | `Settings` |
| 2 | How to play | first launch, Settings | four panels, once, again from Settings | `Settings` (check whether the seen flag is there; I did not verify) |
| 3 | Home / Play | `#` | worlds list with locked/open state, Events strip, star total | `Catalog`, `Progress` |
| 4 | World page | `#world-<id>` | the world's puzzles as sheets with stars and wax seal if locked | `Catalog`, `Content` |
| 5 | Play | `#play-<id>` | board, moves and "fewest is N", colour tabs, Undo, Restart, Hint (credits left), settings badge | `Engine`, `Board`/`Geometry`/`Flap`/`Shading` |
| 6 | Level complete | after a win | stars, folded sheet, gifts in a column, next | `Rewards`, `Progress` |
| 7 | Daily | `#mural` | month calendar, streak flame, today's puzzle (always free; the calendar is open) | `Day`, `Progress` |
| 8 | Events | `#events` | weekend, four seasons, four festivals | `Catalog` |
| 9 | Free play | `#make` | your own puzzles, maker, share code | `Content`, `Save` |
| 10 | Collection | `#collection` | tabs: napkins, figures, papers, cloths, murals | `Collection`, `Rewards` |
| 11 | Achievements | `#achievements` | 19 achievements by shelf, medal states, claim sheet | `Achievements` |
| 12 | Store | `#store` | five packs, Unlock All, three hint packs, three paper packs, Starter Bundle, Restore Purchases | `Store` |
| 13 | Settings | sheet | music and sound switches, volume, pace, Language, Credits, Privacy, Reminder row, reset | `Settings` |
| 14 | Game Center | system | 3 leaderboards, 19 achievements | `GameCenter` |
| 15 | Widget | home screen | today's daily and streak | `Widget` |
| 16 | Reminders | local only | gentle words, user opt-in, no push | `Settings`, `Cloud` |

## Rules that are easy to get wrong

- **Look:** never a whitish overlay on artwork; pressed = darker and sinks; tap feedback is immediate; art is true-transparent PNG/WebP, no white halo.
- **Hints:** start with 3, achievements add more, a hint costs one credit and **no star**; Show me in relax is free; label "Hint, N left" / "No hints left".
- **Stars:** the rule is in `Progress` and checked against `native/golden/stars.json` from the web engine; do not re-derive it.
- **Saves:** `unfold-save-1` format (version 7) with a copy; merging across devices is already in `Save`/`Cloud`.
- **Rewards:** each achievement pays one thing, a number of hints or one figure. No coins. Game Center text never mentions hint or figure rewards.
- **Sound:** two calm loops that rotate with a crossfade; paper effects vary; silent switch off is the player's choice; the seven live-made effects have stand-ins in `native/sounds`.
- **Daily:** always free, calendar of past days open, one missed day in seven forgiven in the streak.

## What I do not know

I cannot build or run Swift here (CI only), so none of this was tried on a device. Animation timings and exact layouts are in the web CSS (`game/skin.css`), not re-measured for native. Tell me which screen you start with and I will write its exact measurements and a golden image from the web game.
