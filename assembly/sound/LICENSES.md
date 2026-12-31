# Sound sources and licences

Every file in this folder is made from a sound the maker released under **CC0 1.0** (public domain dedication, no attribution needed). Each was fetched on **29 December 2026** from the item's own OpenGameArt.org page, where the page's "License(s)" field reads CC0 (checked on each page, not assumed). Nothing here is a recording of Kelly's own, nothing is from a mirror or a search result, and nothing comes from a non-CC0 or "credit required" item. A completion-chime on the same site (OGA-BY 3.0) was looked at and **not used**.

| Our file | Made from | Maker | Page | SHA-256 of the original download |
|---|---|---|---|---|
| unfold.m4a | book_flip.7.ogg | starninjas | https://opengameart.org/content/10-book-page-flips | 0ff49c3677ea0e64544aeda3a0aa2ce71ee5d42b266da9e54421252a5ca5f20f (zip) |
| crease.m4a, crease-2.m4a | Paper Sound - 1, - 2 | luckius | https://opengameart.org/content/various-paper-sound-effects | aa1889414310c7cfdd8dc291c19d4e4fc21ec987e9238b0d961fb72449c263a4 (zip) |
| seal-break.m4a | Paper Ripped - 1 | luckius | same page | same zip |
| tap.m4a, tap-2.m4a | swish-2, swish-1 | artisticdude | https://opengameart.org/content/swishes-sound-pack | 7980215241b739a787dcf26f660ce510bb237900968789395a86911619795693 (zip) |
| petal.m4a | swish-9 with a quiet bell_ding1 | artisticdude, pwl | swishes page and https://opengameart.org/content/bell-dingschimes | 8ce40f49cd211125303df59db0da4fe911e8b2f34d3847011b15137c6b5850de (bell_ding1.wav) |
| chime.m4a | bell_ding2.wav | pwl | https://opengameart.org/content/bell-dingschimes | e4a764a1e0a6284f5a5ec80caf3d44c76d3ff8db17ddab8b42abb6b143e83529 |
| loop-a.m4a | 003_Vaporware_2.mp3 ("Vaporware", calm piano and pads) | The Cynic Project (cynicmusic) | https://opengameart.org/content/calm-piano-1-vaporware | 1697fa1b7ed6f3fe1eca4daa4f9d1a2eb3db8fe40a0f3c283529ab47e57b5b38 |
| loop-b.m4a | hot_spring_town_1.ogg ("Hot Springs Town") | Kistol | https://opengameart.org/content/hot-springs-town | 2a38145b9f898aab620ff6b70e2ceb7604fe01e3eeee1a2e34f885796d654869 |

## What was changed
Made by `tools/make_sound.py`: silence trimmed from the start, level set (effects peak at -3 dB, taps at -9 dB, the bell in the petal sound at -14 dB), a short fade on the end, and encoding to AAC (.m4a), because iPhones do not play Ogg. The two music files have their last 6 seconds crossfaded into their first 6 so each loops without a seam (they are 6 seconds shorter than the originals). Changing CC0 work is allowed.

## Credit
CC0 needs none. Optional, and kind: list the makers (starninjas, luckius, artisticdude, pwl, The Cynic Project, Kistol) in Settings > Credits.

## Still open (do not ship until each is answered)
1. **Kelly's ruling (29 Dec 2026): keep both loops and rotate between them.** `player.js` starts on a random loop, crossfades to the other near its end and back, and varies the effects (two creases, two taps, slight pitch change). Files were chosen by name, description and measurements, not by ear; neither loop is verified to sound like koto, and loop-a is piano and pads.
2. **OpenGameArt is the uploader's own CC0 claim.** The site cannot prove an uploader made the sound. The risk is small and normal, but it is the rights check's to accept or not.
3. **Gold seal breaking** is a paper rip, not a seal or glass crack. Replace if it does not feel right.
4. **Loop seam on a real iPhone** is not tested: AAC adds a little silence at a file's start and end, which can leave a tiny gap on some players.
5. **Not wired into the game.** The game (`game/audio.js`) still makes all its sound live; these files are for the sound board and the later integration.
