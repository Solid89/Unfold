# Difficulty check, puzzles 1 to 300

Measured by `node tools/check_difficulty.js [from] [to] [trials]` (raw numbers for all 300 are in `difficulty.jsonl`, one line per puzzle). Index is not hardness, so each puzzle was solved exactly and also played by a random tapper (random area, random paint, 1000 tries each).

Measures: `par` (fewest moves, re-solved here), `nodes` (how much the exact solver had to search, a rough measure of how hard the answer is to *find*), `paints`, `areas`, and `p1`, the chance that a random tapper finishes within par plus one move (still two stars), which is how easily a puzzle is stumbled through.

## Result

- **All 300 solve exactly and every stored par is right** (0 mismatches, 0 inexact, 0 unsolved).
- **Stumbling is only a problem where it is meant to be.** Random tapping reaches two stars on 13% of levels 1 to 10 (the tutorial), 1% of 11 to 20, and essentially never from 21 on (6 puzzles at 5% or more, all in the first 20).
- **Hardness does climb.** Median solver effort: levels 1 to 10 = 2, 11 to 50 = 36, 51 to 100 = 600, 101 to 200 = 1,900, 201 to 300 = 4,100.
- **Par flattens, though.** Average par is 2.2, then 4.0 (11 to 50), 5.4 (51 to 100), 5.8 (101 to 200), 6.3 (201 to 300). Only 59 puzzles have par 7 and one has 8, so the last 200 levels feel alike in length.

## What looks wrong for its position

- **Steps that are easier than the step five before them** (by solver effort): steps 14, 20 and 26 (levels 131 to 140, 191 to 200, 251 to 260). Levels 41 to 50 are also unusually light (median 5) for introducing five colours.
- **Individual puzzles far too easy for where they sit** (par 4 after level 60, or very little to search): 61, 62, 67, 101, 111 (par 4); 111, 129, 133, 220 and 298 need almost no searching for their position.

## After the swap (Kelly's ruling, 29 December 2026)

Nine puzzles were swapped for harder ones of the same lesson (`node tools/swap_hard.js N...` finds them: same papers, passes the lesson's own rule, at least one move more, at least 1.5 times the search, and unlike every other level). The tail was left as it is, and steps 14, 20 and 26 stay as breathers.

| Level | Par before | Par after | Solver effort before | after |
|---|---|---|---|---|
| 61 | 4 | 5 | 608 | 13,894 |
| 62 | 4 | 5 | 33 | 1,478 |
| 67 | 4 | 5 | 94 | 2,875 |
| 101 | 4 | 5 | 445 | 673 |
| 111 | 4 | 6 | 6 | 3,273 |
| 129 | 6 | 7 | 8 | 4,648 |
| 133 | 5 | 7 | 13 | 10,136 |
| 220 | 7 | 8 | 7 | 1,747 |
| 298 | 7 | 8 | 11 | 20,609 |

Re-run: all 300 still solve exactly with correct pars; no puzzle after level 60 has par 4 or less; none after level 100 needs under 30 nodes; random tapping still never reaches two stars after level 20. `check_ladder`, `check_extra` (566 puzzles, all different), `check_rules`, `check_daily` and `play_test` pass. Median effort is now 1,000 (51 to 100), 2,400 (101 to 200), 4,200 (201 to 300). Par 4 puzzles dropped from 28 to 23; par 8 puzzles went from 1 to 3.

Swaps were made in place, so a swapped level keeps its number but may now be harder than the levels after it in its step.

## Still light, not on the list

Level 66 (par 5, 46 nodes) and level 192 (par 5, 45 nodes) are the lightest left for their place. Levels 41 to 50 are also light for introducing five colours. Not changed.
