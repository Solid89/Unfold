# Assembly review list (for Kelly, before anything merges to `main`)

Branch `assembly` is 91 commits ahead of `main` (290 files, about 6,400 lines added, 57 removed). **`ios/` has no change at all.** Nothing here has been merged, released or submitted. Prepared Dec 31, 2026.

## What to look at, in the order that matters

| # | Area | What changed | How to see it | Checked by |
|---|---|---|---|---|
| 1 | Look of the game | Wood table, paper sheets and tabs, wax seals, round badges on the fold screen, menu, levels, daily, free play, collection, world pages, Events, maker, settings | private game artifact, `game/` | full browser test suite (about 2.5 min) |
| 2 | Title page and How to play | Title page, four-panel tutorial (once for a new player, again from Settings) | game artifact | test suite |
| 3 | Achievements | 19 achievements, claim flow, medals, win-card line, figures (the real Torii gate and Paper kite are in) | game artifact: Achievements | test suite, art checked on white and dark |
| 4 | Hints | Start with 3 credits, claimed hint rewards add more, a hint costs a credit and no star; Show me in relax is free | game artifact, any puzzle | test suite |
| 5 | Settings | Paper switches for music and sound, Language, Credits, Privacy | game artifact: Settings | test suite |
| 6 | Sound | Recorded CC0 paper effects and two calm loops that rotate; licences in `game/sound/LICENSES.md` | sound board page, design-pages artifact | player check; **nobody has listened on a real phone** |
| 7 | Store preview | Packs screen is a preview only; nothing is sold | game artifact: Packs | test suite |
| 8 | Puzzles | 9 too-easy puzzles swapped; every one of the 50 launch pars proven by two independent solvers | `game/tools/QA_LAUNCH.md` | solver runs |
| 9 | Native Swift core | `native/UnfoldCore`: engine, saves, store rules, achievements, Game Center ids, iCloud, widget and reminder rules, sound rules | GitHub Actions run | 78 tests, 0 failures (Linux only) |
| 10 | Design pages | Menu, levels, daily, packs, achievements, settings, play page, sound board | "Unfold design pages" artifact | opened in a browser |

## Things I would like Kelly to decide or fix before a merge

1. **App Store listing says "coins".** `design-assets/APP-STORE-LISTING.md` line 22 (and spec line 42) still say achievements pay out coins. The ruling is hints or a figure, no coins. The listing needs that one line changed; I have not touched it.
2. **Listing says "Packs, hints, and cosmetics"** and a "Collection" shelf: true in the game, but the Store is a preview, so nothing can be bought yet.
3. **Support email** is blank by ruling. App Store Connect will ask for one at submission.
4. **No LICENSE file** by ruling (all rights reserved). The repository is public, so people can read the code.
5. **Sounds are stand-ins** for seven live-made effects; the CC0 recordings are real.
6. **The web game in the iOS app.** `ios/` packs `game/` into the app at every build, so merging `assembly` changes what the existing iOS app shows after the next build. Alfred should know before the merge.

## Not tested anywhere

A real iPhone or iPad, real audio on a device, StoreKit, iCloud, Game Center, notifications, and the iOS build itself (its macOS run has never started; Alfred is re-running it).

## Still owed (not blocking a merge)

19 achievement images at 1024×1024 (prompts in `ACHIEVEMENT-ART-PROMPTS.md`), App Store product ids and paper pack contents (`STORE-PROPOSAL.md`), native screens (`NATIVE-SCREEN-SPEC.md`), Android, iPad rotation layouts.

## Suggested merge order, if Kelly approves

Merge `assembly` into `main` in one step after Alfred confirms the iOS build, pull first on both sides, then run the full tests on `main` and let GitHub Pages redeploy. Nothing is released to the App Store by that.
