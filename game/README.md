# Unfold

The playable game. Plain HTML, CSS and JavaScript with no build step. To run it here: `python3 -m http.server` in this folder, then open the address it prints.

| File | What it does |
| --- | --- |
| `levels.js` | Worlds, puzzle pictures and seasonal events. Add a puzzle by adding a line |
| `pars.js` | Fewest moves per puzzle. Generated: run `node tools/check.js --write` after changing a picture |
| `engine.js` | Board, exact solver, hints and the daily puzzle generator |
| `board.js` | Paper drawing and folding |
| `audio.js` | Lo-fi music and paper sounds, generated live |
| `warn.js` | The caution sign that crumples before a reset |
| `app.js`, `leave()` | The slide from one screen to the next, and back |
| `native.js` | The bridge to the iPhone and iPad app in `../ios`. Does nothing in a browser |
| `names.js` | The names of the worlds, each made of its own material |
| `letters.js` | Their outlines, from `tools/make_names.py` |
| `papers.js` | Patterned papers |
| `mural.js` | The monthly murals: 24 moving scenes in two sets; three-star days get gold edges |
| `fold.js` | The rules of folding, and the short text that describes a shape |
| `ladder.js` | The first 100 levels, ten per lesson, and a demonstration of each. Made by `tools/make_ladder.js`, checked by `tools/check_ladder.js` |
| `lessons.js` | The ten strategies in words. `tools/rules.js` tests that each one is true of its puzzles |
| `shapes.js` | 700 folded shapes, one per level, bonus puzzle and day. Made by `tools/make_shapes.js` |
| `napkin.js` | Plays a fold on the board |
| `days.js` | Daily puzzles worked out ahead. Run `tools/make_days.js` after changing the daily rules |
| `maker.js` | The puzzle maker |
| `figures.js` | Origami collectables |
| `app.js`, `style.css` | Screens, progress, stars |
| `tools/` | Checks for the puzzles and dailies, and the texture baker |

Stars: 3 for the fewest moves, 2 for one or two extra, 1 for finishing. Using hints costs one star for that try.

Special papers: in `levels.js`, `$` is gold leaf (never changes) and `~` is tracing paper (copies the color unfolded beside it).

Checks: `check.js` proves every minimum, `check_rules.js` compares the solver with brute force, `check_daily.js` solves a year of dailies, and `play_test.js` plays the game in a browser.

Every level folds into its own shape (`check_shapes.js` proves none repeat), and finished napkins are kept in the drawer under Collection.

The front page leads with the next of 100 levels, easy to hard. Every tenth level opens with a new strategy, shown on a small sheet that solves itself. The worlds and events are bonus collections.

Seventeen bonus worlds of six puzzles each. Four have a paper of their own, written in `levels.js` like this: `C* k 5,6 2` is coral under ice, `Y!` is mustard ember, `? 5,6` hides the color of the piece at that point (glow paper), and `& 2,3 8,9` stitches two pieces together. `tools/check_rules.js` compares the solver with brute force for each kind, and `tools/check_waves.js` taps rapidly through every level.

**Levels and events.** 300 levels in thirty steps of ten: the first 100 teach ten strategies (`ladder.js`), 101 to 150 mix the special papers (`extra.js`), and 151 to 300 are about fifteen harder ideas (`more.js`). `tools/make_more.js` only lets a sheet in if the idea of its step is true of it, and `tools/check_ladder.js` proves it again. Every weekend has three puzzles about one paper, and each of the four seasons has seven: three pictures that return and four that are new each year, made up to the end of 2028. `tools/make_extra.js` builds these and `tools/check_extra.js` proves them.

**Sayings** (`sayings.js`). The headline and line on the win card, a set for each number of stars. Add more anywhere in a list; keep the number of headlines from dividing by 5 and of lines by 7, so all come up before one repeats.

**Stars** (`stars.js`). On the win card, blank stars are tapped one after the other and unfold into gold. A lost star crumples into a ball, drops, bounces on a button (the middle star on the left one, the last star on the right one) and rolls off the screen. The new origami unit or mural piece waits its turn.

**On the home screen, without internet.** The game is a web app that installs from the browser on Android and iPhone (`manifest.webmanifest`, `icons/`). `sw.js` keeps the whole game, about 1.8 MB, on the phone. After any change, run `node tools/make_sw.js` last, or players keep the old version. A new version is fetched whole before it takes over, and never touches progress.

**Progress** is saved on the device after every solved puzzle, with a second copy, and an unfinished puzzle is kept after every move. Settings has Back up and Restore: a backup is text to copy or save as a file, and restoring adds it to what is there. On iPhone the icon has its own save, separate from Safari's, so move progress over with a backup. Deleting the icon there deletes its save.

**iPhone and iPad.** One game for both, added to the home screen from Safari. On an iPad the pages use the whole width, and with the device on its side the papers and buttons stand beside the board (end of `style.css`). It turns with the device, in the middle of a puzzle too.

**Reset.** Settings, Reset progress. The button has to be held for two seconds. The old save is put aside in `unfold-before` and Settings offers to undo the reset. `S.era` counts resets, so that an older copy on another device can't bring the old progress back.

**Pace.** A world opens every 22 stars, about eight wins. Its first three pictures open with it, the others together with the next three worlds. Save version 7 keeps open whatever was open before. Long and short origami take turns, and after all 17 the same models come back in gold. Save version 5 keeps open whatever was open under the older rules.

**Festivals.** Four small ones fill the gaps between the seasons (`FESTS` in `levels.js`): 6 to 15 February, 1 to 10 May, 4 to 13 August, 30 October to 8 November. They bring the same three pictures each year.

**Rewards.** Each world has a figure folded from one sheet (9 stars) and a modular model of 8 to 30 units, 332 units in all (`kusudama.js`). Every puzzle won for the first time adds one unit to the blueprint in work (it rises to the middle, soaks into color, and lands with a flash of gold), in the order of `ORDER` in `app.js`. The last unit makes them assemble, and the finished model moves. A drag turns it freely, two fingers zoom, a tap makes it hurry. Units are counted from the wins in the save, so nothing extra is stored; `S.whole` holds models finished under older rules. 

**Treats.** Papers and cloths are one kind of treat (`TREATS` in `app.js`). The first comes with the fifth win, the rest about ten new wins apart (`GAPS`), and never on a win that finishes an origami or opens a world. Weekends, seasons and festivals have goals of their own, which start the wait again. Save version 6 keeps whatever the older rules had given.

**Lettering.** The world names use letter shapes from fonts under open licenses (SIL OFL or Apache 2.0) in github.com/google/fonts: Bungee, Chicle, Cinzel Decorative, Lobster, Ranchers, Limelight, Chango, Sniglet, Righteous, Sancreek, Bowlby One, Titan One, Oleo Script, Black Ops One, Pacifico, Uncial Antiqua and Luckiest Guy, in the order of the worlds.
