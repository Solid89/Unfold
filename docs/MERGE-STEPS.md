# Merging `assembly` into `main`: checks done and the exact steps (for Kelly to approve)

**Done: merged on Dec 31, 2026 as `ba7097b` on `main`** (second parent `assembly` at `6618a08`), after Kelly approved. The Pages deploy and `ios.yml` both succeeded. Undo: `git revert -m 1 ba7097b`. What follows is the plan as it was prepared on `assembly` at `3355ba2`; the checks were re-run on the merged result before pushing.

## Checks run on `assembly` today

| Check | Result |
|---|---|
| Full browser test suite (`game/tools/play_test.js`, about 2.5 minutes) | everything passed |
| Puzzle ladder (`check_ladder.js`) | 330 puzzles right; lesson steps match |
| Rules compared with the independent checker (`check_rules.js`) | 466 random boards compared, 0 mismatches |
| Offline file list (`make_sw.js --check`) | up to date, 113 files |
| Sound player check (`assembly/sound/player_test.js`) | all checks pass |
| UnfoldCore Swift tests (GitHub Actions, Linux) | last run at `d26200d`: success, 78 tests, 0 failures; `native/` has not changed since |
| Trial merge into `main` (`git merge-tree`) | **clean, no conflicts** |
| Solver proof of all 50 launch pars | done earlier, all proven by two independent solvers (`game/tools/QA_LAUNCH.md`) |

## What the merge brings

`main` has **one** commit that `assembly` lacks: `076b2c1` (`.claude/settings.json`, 10 lines, Dec 29, allows git add/commit/push for Claude sessions). `assembly` is about 100 commits ahead (about 300 files). **`ios/` has no changes**; nothing in `ios/` or `.github/workflows/ios.yml` is touched. The web game (`game/`), the design pages (`assembly/`), the Swift core (`native/`), golden files, docs and tools are what move.

## Before the merge (Kelly or Alfred)

1. **Alfred should know first.** The iOS app packs `game/` at every build, so after the merge the next iOS build shows the new look. Alfred re-runs the macOS build (`ios.yml`, which also triggers on pushes to `main` that touch `game/**`; a macOS runner was unavailable on Dec 29, so it has **never** completed). Expect that run to start when the merge lands.
2. **Decide the open items** in `ASSEMBLY-REVIEW.md` (the listing line about coins is already fixed).
3. **Pages deploys from `main`**: the merge will change the public web address https://solid89.github.io/Unfold/game/ . The repository is public, so people could see the new game. If Kelly wants to look first, she can use the private game artifact, which already shows the finished look.

## The steps (when Kelly approves)

```
git fetch origin
git checkout main
git pull --ff-only origin main          # pull before pushing, both sides
git merge --no-ff origin/assembly -m "Merge the assembly: new look, sounds, achievements, hints, Swift core"
node game/tools/make_sw.js --check      # must say up to date
node game/tools/check_ladder.js && node game/tools/check_rules.js
node game/tools/play_test.js            # about 2.5 minutes, must end "everything passed"
git push origin main
```

Then: watch the GitHub Pages deploy finish, open the live address on a phone, and tell Alfred in #unfold. Keep `assembly` until Kelly says it can go.

## If something is wrong afterwards

`git revert -m 1 <merge commit>` on `main` undoes the whole merge in one commit without rewriting history; `assembly` stays untouched, so nothing is lost. No App Store build is made by the merge.

## Not covered by any check

A real iPhone or iPad, real audio on a device, StoreKit, iCloud, Game Center, notifications, and the iOS build itself.
