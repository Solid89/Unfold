# Unfold: native Swift plan (draft for Kelly, Dec 29, 2026)

Ruling: all studio apps are native Swift on iOS first (the most important version), then web, then Android.
This is a plan to report, not a start. Nothing here has been built.

## Where we are

- The iPhone and iPad app today (`ios/`, about 530 lines of Swift) is a thin shell: a web view that shows the web game in `game/`, plus iCloud saves, touch feedback, a reminder and a widget. All the game (board, solver, 300 puzzles, drawing, sound, screens) is JavaScript, about 570 KB in `game/`.
- The new look (design system, recorded sounds, skinned screens) is being built in `game/` on the `assembly` branch. It is the visual and behavioural reference for the native app.
- The pack store, achievements, coins and hints described in `design-assets/ASSEMBLY-SPEC.md` do not exist in the game yet. In a native-first plan they are built in Swift directly (StoreKit 2), and the web version gets them afterwards.
- This container has no Swift or Xcode. Swift can be written here but not compiled or run. Every build and test result would come from the GitHub macOS runner (`.github/workflows/ios.yml`, Xcode on macos-15) or a Mac.

## Approach

Rewrite the game as a real SwiftUI app, using the working web game as the exact specification. The web game stays as the reference and as the web version.

1. **UnfoldCore (pure Swift, no screens).** The board and solver (`engine.js`: build, solve, play, hint, daily, done), the 300 puzzles as data files instead of code (`ladder.js`, `extra.js`, `more.js`), lessons, rules, the saves format (`unfold-save-1`, so a web backup can be restored in the app and the other way round), daily seeding, mural pieces, and the origami and collection data.
   - **Proof it matches:** the JavaScript exports golden files (pars, hint walks, the 366 daily boards, rule checks, star thresholds). Swift unit tests must reproduce them exactly. The same files become the shared spec for the Android port.
   - **Main risk:** daily boards come from a seeded random number generator written for JavaScript number arithmetic; it has to be reproduced bit for bit. The 366-day golden file catches any drift.
2. **Board and fold screen.** SwiftUI with Canvas for the board and fold animation, real touch handling and haptics (CoreHaptics), the paper-craft skin from the design system (9-slice paper via resizable images, bundled Cormorant Garamond and Shippori Mincho, art from `assembly/art/`).
3. **Menu, level select, daily and mural, collection and origami figures, free play and its maker.** Same screens as the web game now has, in the new design. The figures and murals are drawn in code today (`shapes.js`, `kusudama.js`, `mural.js`, `napkin.js`); these are the biggest drawing port.
4. **Sound.** AVAudioEngine: the recorded effects (varied pitch, no repeats) and the two calm loops with a crossfade, separate music and effects switches, music pauses when the app is in the background. The `.m4a` files are reused as they are.
5. **New systems from the spec.** Pack store with StoreKit 2 (prices and packs as in the spec, restore purchases, owned seals), hints as credits, achievements, settings, "Tell us what you think" paying hints, four anonymous purchase events only, no tracking, no ads.
6. **Platform.** iCloud key-value saves plus Game Center (achievements mirrored, three leaderboards; Kelly, Dec 30, 2026), the daily reminder, the Home Screen widget (already Swift), accessibility including Colorblind Assist, English strings externalised, iOS 18.0 floor, universal iPhone and iPad. Internal TestFlight only until Kelly says otherwise.
7. **Then web, then Android.** Web keeps being served from `game/` and gets the new systems from the spec. Android is a third port against the same golden files.

## What gets checked at each stage

- Core: Swift tests against the JavaScript golden files, run on the GitHub Mac runner.
- Screens: simulator pictures from the runner for iPhone and iPad (the pipeline in `ios.yml` already keeps pictures), compared with the web screenshots. Pictures go to Kelly before any stage is called done.
- Still needs a real iPhone: touch feel, haptics, sound levels and the loop seam, performance.

## Decisions needed from Kelly (nothing starts until these are answered)

1. **Who writes the Swift, and where does it live?** The rule is Alfred owns `ios/` and Claude owns everything outside it. Proposal: Claude writes `UnfoldCore` as a Swift package outside `ios/` (for example `native/UnfoldCore/`), with the golden files and tests; Alfred's `ios/` app depends on it and owns the app target, the screens and the Xcode project. Or: Alfred takes the whole native app and Claude only supplies the golden files, art, sounds and specs. Either way Alfred and Kelvin should agree before anything is created in `ios/`.
2. **Compiling without a Mac here.** Claude cannot compile or run Swift in this container, so every Swift change would be checked only by the GitHub runner (a few minutes per round). That works but is slower than a Mac session. Is that acceptable, or will a Mac be attached for the Swift work?
3. **The current web-view app.** Keep it as the internal TestFlight build until the native app catches up, or stop investing in it now? (`ios/README.md` says iOS 17; the spec says iOS 18.0. The native app would follow the spec.)
4. **The web skin work in `game/`** (settings screen is the last integration step). Finish it first, since the web game is the reference and the web version, or pause it and start the native core now?
5. **Order inside the native build.** Proposed: core with golden tests, then board and fold screen, then menu and level select, then the rest, then StoreKit and the new systems. Anything to move earlier, such as the store?

## Not changed by this plan

`main`, `ios/`, the published web address, the puzzles, the folder and push arrangements. Assembly work stays on the `assembly` branch.
