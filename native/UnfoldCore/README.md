# UnfoldCore

The game's rules with no screens, in Swift. Step 1 of the native build (engine, then fold screen, menu/levels/daily, sound,
store/hints/achievements/settings, iCloud/widget). Claude writes and owns this package; Alfred owns the app target in `ios/`,
which depends on it (board decision 68).

`Sources/UnfoldCore/Engine.swift` is a line-by-line port of `game/engine.js`, the specification: building a board from picture
text or a packed `raw:` string, the area graph, playing a move (with gold, tracing paper, ice and ember), the exact solver
(iterative deepening, bit masks, the same hashing and ordering), the hint, and the seeded daily generator. Numbers keep the
32-bit wrapping behaviour the JavaScript had (`Math.imul`, shifts, `| 0`).

`Tests/` replays `../golden/*.json` (what the JavaScript computes): build, play, solve, hint and all 762 daily boards.
Run on a Mac with `cd native/UnfoldCore && swift test -c release`. The GitHub workflow `UnfoldCore` runs it on every push to `assembly` in the official Swift 6.1 Linux image (macOS runners were out of capacity; the same workflow has a macOS job you can start by hand). Result so far: 25 tests, 0 failures: all 300 puzzles build, play, solve and hint exactly as the JavaScript does, all 762 daily boards match, and the saves and star rule pass.

`Sources/UnfoldCore/Content.swift` + `Resources/content.json`: the game's content as data, written out of the web game by `../golden/export_content.js`: the 300 levels in 30 lesson steps, the lessons and tips (basics and the special-paper tips), the colours, the daily-puzzle palettes, weekday rules and the 762 stored attempts. `Content.main.daily("2026-12-01")` gives the daily puzzle for a date. Tests check it against the golden files and against the board the JavaScript builds from every lesson picture (glow paper, stitched pieces, ice and ember included).

Not here yet (screens step): save migrations for versions older than 7, prizes, treats, paper and cloth unlocks, and the worlds, events, seasons and weekends tables (`Save.clean` accepts well-formed keys for them until then), mural, origami and collection data.
