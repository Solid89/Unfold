# Golden files for the native ports

The web game in `../../game` is the specification. These files are what it computes today; a native port (Swift now, Kotlin later) has to reproduce them exactly. Nothing in `game/` or `ios/` depends on this folder.

| File | What it holds |
|---|---|
| `levels.json` | The 300 main puzzles. Per puzzle: `src` (the picture text the board is built from), `par` (fewest moves), `pack` (the board packed to text: `raw:<diagonals in hex>:<starting colours>`), `paints`, `start` (colours of the 240 triangles), `graph` (the connected areas: representative triangle `t`, colour index `c`, neighbour bit mask `adj`), `solution` (the exact solver's moves `{t, c}`), `states` (a short hash of the colours after each solution move), `hintWalk` (what the hint button would say, move after move, until the sheet is one colour) and `hintWalkKey` (hash of the final colours). |
| `daily.json` | Every daily puzzle from 2026-12-01 on (762 days): `date`, `seed` (days since 1970), `weekday`, `tries` (which attempt of the seeded generator worked), `par`, `src`, `pack`. |
| `meta.json` | Board size (10 x 12 squares, 240 triangles), counts, the eight daily colour palettes and the weekday themes. |

## What a port must pass

1. **Build**: from each `src`, build the board; `pack`, `paints`, `start` and `graph` must match.
2. **Play**: replaying `solution` must give colours whose hash equals each entry of `states`, and end on one colour.
3. **Solve**: the port's solver must find the same number of moves as `par` (it need not find the same moves, but must be exact).
4. **Hint**: `hintWalk` must match move for move (the hint is deterministic: exact search with a budget of 50,000 nodes).
5. **Daily**: from `seed` and `tries`, the seeded generator must give `src` and `pack` for all 762 days. The generator uses 32-bit integer arithmetic written for JavaScript (`Math.imul`, shifts, `>>> 0`); this is the part most likely to drift.

The hash of colours is the first 12 hex characters of SHA-1 over the colours joined by commas, for example `P,P,N,...`.

## Making them again

`node native/golden/export_golden.js` (optionally with an output folder). It stops with an error if any stored par differs from the solver, or any hint walk fails to finish. Two runs give identical files. After any change to `game/engine.js`, the puzzles or `days.js`, run it again and look at the diff: a changed golden file means the rules changed, which every port has to follow.
