# Solver QA on the launch slice (puzzles 1 to 50 and the daily puzzles)

Run with `node tools/qa_launch.js [from] [to]`. For each of the 50 free puzzles:

1. **Par is the true fewest.** A plain search of every sequence of taps (own code, not the solver, states de-duplicated) finds no shorter finish and finds one at par.
2. **Solver replay.** The solver's moves replay to a finished sheet, and no sheet starts finished.
3. **Hint is always a best move.** After 0 to 4 wrong taps (6 random starts per puzzle), following hints finishes in exactly as many moves as the solver says are left.
4. **No dead ends.** After wrong taps the solver still finds a finish.

## Result (29 December 2026, on `assembly`)

- Replay: all 50 pass. Hints: 300 of 300 walks optimal. Dead ends: 0.
- **Pars proven by the independent plain search: 42 of 50.** Levels 39, 40, 44, 46, 47, 48, 49 and 50 are **not** independently proven: with five or more colours the plain search of every sequence needs more memory than this machine has (it ran at 13 GB and was stopped). For those eight the par rests on the exact solver alone, which also re-solved every one of them with the stored par and passed the hint walks. A cheaper independent proof (a second solver with a different method) would close this.
- **Daily puzzles:** `check_daily.js` solves every daily puzzle for the next year: 366 days solved, 366 different boards, pars match the stored table. 
- Also passing: `check_ladder` (330 sheets and lessons), `check_extra` (566 puzzles, all different), `check_rules`, `play_test` (including offline).

## Not covered

Real players, the in-app unlock order and star thresholds (app logic, not the solver), and iPhone behaviour.
