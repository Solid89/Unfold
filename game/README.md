# Unfold

The playable game. Plain HTML, CSS and JavaScript with no build step. To run it here: `python3 -m http.server` in this folder, then open the address it prints.

| File | What it does |
| --- | --- |
| `levels.js` | Worlds, puzzle pictures and seasonal events. Add a puzzle by adding a line |
| `pars.js` | Fewest moves per puzzle. Generated: run `node tools/check.js --write` after changing a picture |
| `engine.js` | Board, exact solver, hints and the daily puzzle generator |
| `board.js` | Paper drawing and folding |
| `audio.js` | Lo-fi music and paper sounds, generated live |
| `figures.js` | Origami collectables |
| `app.js`, `style.css` | Screens, progress, stars |
| `tools/` | Checks for the puzzles and dailies, and the texture baker |

Stars: 3 for the fewest moves, 2 for one or two extra, 1 for finishing. Using hints costs one star for that try.
