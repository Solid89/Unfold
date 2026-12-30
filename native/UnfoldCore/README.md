# UnfoldCore

The game's rules with no screens, in Swift. Step 1 of the native build (engine, then fold screen, menu/levels/daily, sound,
store/hints/achievements/settings, iCloud/widget). Claude writes and owns this package; Alfred owns the app target in `ios/`,
which depends on it (board decision 68).

`Sources/UnfoldCore/Engine.swift` is a line-by-line port of `game/engine.js`, the specification: building a board from picture
text or a packed `raw:` string, the area graph, playing a move (with gold, tracing paper, ice and ember), the exact solver
(iterative deepening, bit masks, the same hashing and ordering), the hint, and the seeded daily generator. Numbers keep the
32-bit wrapping behaviour the JavaScript had (`Math.imul`, shifts, `| 0`).

`Tests/` replays `../golden/*.json` (what the JavaScript computes): build, play, solve, hint and all 762 daily boards.
Run on a Mac with `cd native/UnfoldCore && swift test -c release`. The GitHub workflow `UnfoldCore` runs it on every push to `assembly` in the official Swift 6.1 Linux image (macOS runners were out of capacity; the same workflow has a macOS job you can start by hand). Result so far: 35 tests, 0 failures: all 300 puzzles build, play, solve and hint exactly as the JavaScript does, all 762 daily boards match, and the saves and star rule pass.

`Sources/UnfoldCore/Content.swift` + `Resources/content.json`: the game's content as data, written out of the web game by `../golden/export_content.js`: the 300 levels in 30 lesson steps, the lessons and tips (basics and the special-paper tips), the colours, the daily-puzzle palettes, weekday rules and the 762 stored attempts. `Content.main.daily("2026-12-01")` gives the daily puzzle for a date. Tests check it against the golden files and against the board the JavaScript builds from every lesson picture (glow paper, stitched pieces, ice and ember included).

`Sources/UnfoldCore/Geometry.swift`, `Shading.swift`, `Flap.swift`: what the fold screen needs to be drawn, with no drawing in it. `Layout` (board size in pixels), tap to triangle, a triangle's corners, the order the fold ripples out (`Geometry.walk`) and each flap's hinge, the paper stock of each colour, what is printed on each piece, the sheet's shading (`Shading.rise`), seams between pieces and how they are stroked, the bending flap's strips with their light (`Flap.shape`), its pose over time, and the pacing of a fold. Tests compare all of it with what `game/board.js` computes (`../golden/board.json`, written by `export_board.js`): 22 boards of shading, 10,164 taps, 88 ripples and their hinges, 38 boards of faces and seams, and 45 flap shapes. Not here: the drawing itself, the paper textures and the marks on the paper (ice, ember, glow, stitches, gold flecks; only their fixed speckle positions are), the sound, and the in-flight bookkeeping of the web game's `spread` (a new fold waiting for flaps still in the air), which belongs to the view.

Not here yet (screens step): save migrations for versions older than 7, prizes, treats, paper and cloth unlocks, and the worlds, events, seasons and weekends tables (`Save.clean` accepts well-formed keys for them until then), mural, origami and collection data.
