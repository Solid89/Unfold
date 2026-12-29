# Unfold: the 15 achievements (approved Dec 29, 2026) and four draft additions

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
| 12 | Folding | Folding Master | Finish 1,000 sheets | Figure: Paper fan |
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


---

## Update after Kelly's rulings (Dec 29, 2026)

**Approved:** the list above, the hint amounts (39 in all), and display-only payouts until the store step.

**Figure check.** Compared with every figure the game already gives (world figures, event figures, the seven-dailies crane, the kusudama units):
- Paper doll: not in the game. Kept.
- Gilded crane: not in the game under that name. Kept, but it is a crane, and the game already gives a plain Crane at seven dailies. Kelly may prefer a different shape so the two are not confused.
- Torii gate: not in the game. Kept.
- **Paper lantern: duplicate.** The game already has a "Paper lantern" figure (from the Lantern Festival event). **Swapped for Paper fan** (not in the game; the fan art exists among the supplied art). Achievement 12, Folding Master.

The prototype page `assembly/achievements.html` now shows hints and figures only (no coins) with the approved rewards.

## Draft additions: hints-used achievements (for Kelly's approval before locking)

A new sixth shelf, **Resolve**, below Journey. Four achievements, one payout each, hints or a figure, no coins.

| # | Name | What you do | Reward |
|---|---|---|---|
| 16 | A Little Help | Use a hint for the first time | 1 hint |
| 17 | Own Way | Solve 25 puzzles without using a hint on them | 3 hints |
| 18 | Sure Hands | Solve 100 puzzles without using a hint on them | 5 hints |
| 19 | Unaided | Earn three stars on 50 puzzles without using a hint on them | Figure: Paper kite (not in the game; stand-in name) |

**New counting needed** (approved in principle; two new lists in the save, both empty for everyone today):
- `hinted`: the main puzzles on which a hint was ever used (set of puzzle numbers).
- `unaided`: the main puzzles that have been solved in a play where no hint was pressed (set of puzzle numbers); `unaidedStars`: the same, only counting those finished with three stars.
- A hint press marks that play as aided, even if the player then undoes the move. Spending a hint is what counts, not following its advice.

**Why replaying cannot farm them:** every count is the size of a set of puzzle numbers, so a puzzle counts once however often it is replayed. A puzzle first solved with a hint can still join `unaided` later by a clean replay (it is then truly solved without help), but it adds one, once. Dailies, free play and your own puzzles are left out, so the counts can only grow by solving the 300 main puzzles. Achievement 16 is one-time by nature.

**Points for Kelly:**
1. **Is rewarding hints for *not* using hints fine?** It pays players who need the hint least, and the reward itself is a hint; the figure at the top is the real prize. Alternative: make 17 and 18 pay figures or drop one.
2. **Is 16 wanted?** It teaches that the hint button is there (hints are never required), but pays a hint for using one. Easy to drop.
3. **Counts 25 / 100 / 50.** Taken against the 300 puzzles, and puzzles 1 to 50 are free, so every count is reachable without buying a pack. Change freely.
4. **Old saves.** Nobody has real saves yet (pre-launch), so everyone starts these at zero. If saves from testing exist they simply start counting from now.
5. **Total after the additions:** 19 achievements; hints in all 39 + 1 + 3 + 5 = 48; figures 5.
