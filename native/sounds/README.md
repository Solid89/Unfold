# Stand-in sounds (native app)

Seven short effects that the web game makes live while it runs (so it has no sound file for them): `tick`, `crumple`, `bounce`, `boop`, `no`, `undo`, `hint`.
The iPhone app plays files, so `make_standins.py` writes the web game's own recipes (`fx` in `game/audio.js`: filtered noise bursts and sine tones, same pitches,
times and envelopes) to `.m4a` files here. Run `python3 -I native/sounds/make_standins.py` (needs numpy, scipy and ffmpeg); a fixed random seed makes the files the same each run.

| file | what it is | length | peak |
|---|---|---|---|
| tick | a tiny paper tick, band-passed noise about 3 kHz (maker and mural cues) | 0.07 s | -9 dB |
| crumple | nine quick noise bursts (the reset warning) | 0.44 s | -3 dB |
| bounce | a soft low thump with a little click (the paper dropping on the cloth) | 0.09 s | -3 dB |
| boop | two sine notes, E and its fifth up (a tap on the home picture) | 0.74 s | -6 dB |
| no | a short low noise thump (a locked thing, a move that cannot be made) | 0.09 s | -9 dB |
| undo | band-passed noise gliding down (taking a move back) | 0.21 s | -9 dB |
| hint | two sine notes a fifth apart (a hint) | 0.74 s | -6 dB |

Made by us from our own recipes, so no one else's sound and no licence applies. They are **stand-ins**: real recordings can replace any of them by keeping its file name.
The web game plays the live-made sounds as before; the web side uses nothing in this folder. `UnfoldCore` (`SoundRules.standIns`) names these files.
Not heard by a person yet: checked only by level and pitch after decoding, so Kelly's ears are the real test.
