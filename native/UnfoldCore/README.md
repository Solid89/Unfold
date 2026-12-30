# UnfoldCore

The game's rules with no screens, in Swift. Step 1 of the native build (engine, then fold screen, menu/levels/daily, sound,
store/hints/achievements/settings, iCloud/widget). Claude writes and owns this package; Alfred owns the app target in `ios/`,
which depends on it (board decision 68).

`Sources/UnfoldCore/Engine.swift` is a line-by-line port of `game/engine.js`, the specification: building a board from picture
text or a packed `raw:` string, the area graph, playing a move (with gold, tracing paper, ice and ember), the exact solver
(iterative deepening, bit masks, the same hashing and ordering), the hint, and the seeded daily generator. Numbers keep the
32-bit wrapping behaviour the JavaScript had (`Math.imul`, shifts, `| 0`).

`Tests/` replays `../golden/*.json` (what the JavaScript computes): build, play, solve, hint and all 762 daily boards.
Run on a Mac with `cd native/UnfoldCore && swift test -c release`. The GitHub workflow `UnfoldCore` runs it on every push to `assembly` in the official Swift 6.1 Linux image (macOS runners were out of capacity; the same workflow has a macOS job you can start by hand). Result so far: 19 tests, 0 failures: all 300 puzzles build, play, solve and hint exactly as the JavaScript does, all 762 daily boards match, and the saves and star rule pass.

Not here yet: saves format, stars/par thresholds, lessons, puzzle data as files (the 300 puzzles are read from the golden file
for now), mural pieces, origami and collection data. They are the next pieces of step 1.
