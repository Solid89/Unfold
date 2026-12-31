# Game Center registry for Unfold

Approved by Kelly on Dec 31, 2026 (3 leaderboards, 19 achievements, none hidden, points totalling 1000). Ids use Alfred's `com.gettribune` scheme. **Nothing is created in App Store Connect yet**; Alfred and Kelvin create these once the images land. Still owed: a 1024x1024 image for each achievement (and each leaderboard if Apple asks). Notification types: local reminders only, no push. The ids, titles and goals are exactly those in `native/UnfoldCore` (`GameCenter.swift`, `Achievements.swift`); `GameCenterTests.testTheApprovedRegistry` checks the ids. Hint and figure rewards stay in the game and are not mentioned in Game Center text.

## Leaderboards (higher is better; nothing is shown at 0)

| Id | Title | Score |
|---|---|---|
| `com.gettribune.unfold.lb.total_stars` | Total stars | every star from the 300 puzzles and the daily puzzles |
| `com.gettribune.unfold.lb.longest_daily_streak` | Longest daily streak | most days in a row with the daily folded on its own day (one missed day in seven is forgiven) |
| `com.gettribune.unfold.lb.perfect_puzzles` | Perfect puzzles | puzzles folded with three stars, of the 300 |

## Achievements (id is `com.gettribune.unfold.ach.<id>`)

| Id | Title | Points | Before it is earned | When it is earned |
|---|---|---:|---|---|
| `first-fold` | First Fold | 10 | Solve your first puzzle. | You solved your first puzzle. |
| `todays-paper` | Today’s Paper | 10 | Solve a daily puzzle. | You solved a daily puzzle. |
| `spotless` | Spotless | 15 | Earn three stars on a puzzle. | You earned three stars on a puzzle. |
| `seven-mornings` | Seven Mornings | 25 | Solve 7 daily puzzles. | You solved 7 daily puzzles. |
| `steady-hands` | Steady Hands | 50 | Solve the daily on its own day, on 14 different days. | You solved the daily on its own day, on 14 different days. |
| `a-whole-month` | A Whole Month | 80 | Solve 28 daily puzzles. | You solved 28 daily puzzles. |
| `ten-perfect` | Ten Perfect | 30 | Three stars on 10 puzzles. | You earned three stars on 10 puzzles. |
| `fifty-perfect` | Fifty Perfect | 60 | Three stars on 50 puzzles. | You earned three stars on 50 puzzles. |
| `flawless` | Flawless | 100 | Three stars on 150 puzzles. | You earned three stars on 150 puzzles. |
| `warm-up` | Warm Up | 20 | Finish 50 sheets. Replays count. | You finished 50 sheets. |
| `busy-hands` | Busy Hands | 50 | Finish 250 sheets. | You finished 250 sheets. |
| `folding-master` | Folding Master | 90 | Finish 1,000 sheets. | You finished 1,000 sheets. |
| `twenty-five-steps` | Twenty-five Steps | 25 | Solve 25 puzzles. | You solved 25 puzzles. |
| `one-hundred` | One Hundred | 60 | Solve 100 puzzles. | You solved 100 puzzles. |
| `the-whole-road` | The Whole Road | 100 | Solve all 300 puzzles. | You solved all 300 puzzles. |
| `a-little-help` | A Little Help | 15 | Use a hint for the first time. | You used a hint for the first time. |
| `own-way` | Own Way | 70 | Solve 25 puzzles without using a hint on them. | You solved 25 puzzles without using a hint on them. |
| `sure-hands` | Sure Hands | 90 | Solve 100 puzzles without using a hint on them. | You solved 100 puzzles without using a hint on them. |
| `unaided` | Unaided | 100 | Three stars on 50 puzzles without using a hint on them. | You earned three stars on 50 puzzles without using a hint on them. |

Points by shelf: Discovery 35, Patience 155, Mastery 190, Folding 160, Journey 185, Resolve 275. Total 1000.
