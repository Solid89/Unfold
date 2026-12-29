# Unfold: the 15 achievements (draft for Kelly's approval, Dec 29, 2026)

Rules from the spec and Kelly's rulings: each achievement pays **one** payout, which is **a number of hints or one origami figure**. **No coins** anywhere. The reward pops up when it unlocks and waits on the Achievements screen until it is claimed. Nothing here needs a timer, an ad or a purchase, and none of it is needed to finish a puzzle.

Every progress count below can already be read from the saves the game keeps today (`stars`, `days`, `on`, `folds`), so no new tracking is needed to start. Nothing has been built; this is the list to approve or change.

| # | Shelf | Name | What you do | Reward |
|---|---|---|---|---|
| 1 | Discovery | First Fold | Solve your first puzzle | 2 hints |
| 2 | Discovery | Today's Paper | Solve a daily puzzle | 2 hints |
| 3 | Discovery | Spotless | Earn three stars on a puzzle | 2 hints |
| 4 | Patience | Seven Mornings | Solve 7 daily puzzles | 5 hints |
| 5 | Patience | Steady Hands | Solve the daily on its own day, 14 different days | 5 hints |
| 6 | Patience | A Whole Month | Solve 28 daily puzzles | Figure: Paper doll |
| 7 | Mastery | Ten Perfect | Three stars on 10 puzzles | 3 hints |
| 8 | Mastery | Fifty Perfect | Three stars on 50 puzzles | 5 hints |
| 9 | Mastery | Flawless | Three stars on 150 puzzles | Figure: Gilded crane |
| 10 | Folding | Warm Up | Finish 50 sheets (replays count) | 2 hints |
| 11 | Folding | Busy Hands | Finish 250 sheets | 5 hints |
| 12 | Folding | Folding Master | Finish 1,000 sheets | Figure: Paper lantern |
| 13 | Journey | Twenty-five Steps | Solve 25 puzzles | 3 hints |
| 14 | Journey | One Hundred | Solve 100 puzzles | 5 hints |
| 15 | Journey | The Whole Road | Solve all 300 puzzles | Figure: Torii gate |

**Totals:** 11 hint rewards worth 39 hints in all, and 4 figures. Eleven of the fifteen are within reach in the first weeks; the four figures are the long goals (a month of dailies, 150 perfect puzzles, 1,000 sheets, all 300).

## How each count is read (so nothing can be farmed)

- *Solved puzzles* (1, 13-15): puzzles of the 300 with at least one star. Replays do not add to it.
- *Three stars* (3, 7-9): distinct puzzles with three stars. Replaying one puzzle never counts twice.
- *Dailies* (2, 4, 6): distinct days with a solved daily, including replays of past days.
- *Steady Hands* (5): days on which that day's own daily was solved on that day (the same record the streak uses), so replaying old dailies does not count.
- *Sheets* (10-12): every finished puzzle, replays included. This is the one count that replays do raise, so its numbers are modest. Old drafts said 100, 1,000 and 5,000; the game counts finished puzzles rather than single folds, so 5,000 would be a grind, and 50, 250 and 1,000 are proposed instead.

## Points for Kelly to settle

1. **Hint amounts.** Hint packs sell at 10 for $0.99, 35 for $1.99 and 100 for $3.99, and "Tell us what you think" pays 3. The amounts above total 39 over the whole list. Too generous would undercut the packs; too stingy makes the reward feel empty. Change any number freely.
2. **Figures.** The game already gives figures for world stars, events and seven dailies (the crane). The four above are stand-ins from the supplied art set (Paper doll, Gilded crane, Paper lantern, Torii gate). They are meant to be figures nobody can get any other way. Names and which four are Kelly's call; the real figure art is still on the stand-in list.
3. **Hints do not exist as credits yet.** Today a hint costs one star. The credit system comes with the store step in the build order, so the claim flow and these payouts are built then, not before.
4. **Anything missing?** Not included because the game does not track them yet: hints used, puzzles solved without a hint, purchases, feedback sent. Each would need new counting. Easy to add if Kelly wants one.

After approval: the prototype page `assembly/achievements.html` (which still shows coins) is changed to match this list, and the same list goes into the native build.
