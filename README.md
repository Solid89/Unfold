# Unfold

A paper-folding puzzle game: turn the whole board one color in as few moves as possible. Made for personal use. Inspired by KAMI 2, not affiliated with it or its makers.

**Current direction: folding paper.** Each move unfolds colored paper outward, flap by flap. When the board is one color, the sheet folds itself into an origami star.

![A paper flap opening on the board](video/folding/still.png)

## What's here

| Folder | Contents |
| --- | --- |
| `game/` | **Unfold, the playable game.** Installs to the home screen on Android and iPhone and plays offline |
| `ios/` | The iPhone and iPad app, with a guide for publishing it |
| `index.html` | Sends visitors of the web address on to the game |
| `video/folding/` | The 3D folding-paper scene (Blender, run from Python) |
| `mockups/screens/` | Seven phone screens: daily puzzle, monthly collection, limited-time event, collectables. Still in the earlier cloth style |
| `mockups/src/` | Scripts that generate the screens, plus the puzzle generator and solver |
| `archive/dye-concept/` | The dyed-cloth video scene, dropped in favor of folding |

The screens are written for a Claude Design canvas. They need its `support.js`, so they won't run if opened directly in a browser.

## Rebuild the screens

Needs Node. Run from `mockups/src/`:

```sh
node main.js && node play.js && node rest.js   # writes ../screens
node test.js                                   # plays both puzzles through to the end
node verify.js                                 # confirms neither can be solved in fewer than 5 moves
```

## Render the folding video

Needs Python 3.13 and ffmpeg. Run from `video/folding/`:

```sh
pip install -r ../requirements.txt
python papertex.py                       # bakes the paper textures
python paper.py 480 10 13,48,84 frames   # quick test: width, samples, frame numbers, output folder
python paper.py 900 14 0-150 frames      # all 150 frames; about 25 minutes on 4 CPU cores
ffmpeg -framerate 30 -i frames/%04d.png -c:v libx264 -crf 15 -pix_fmt yuv420p folding.mp4
```
