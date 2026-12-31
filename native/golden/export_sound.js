// Writes the sound rules for the native port:
//   node native/golden/export_sound.js
//   native/UnfoldCore/Sources/UnfoldCore/Resources/sound.json   the music scenes (key, tempo, lead sound, small extra sound, drums), the recorded effects
//                                                               and their gains, the two loops and the crossfade time
//   native/golden/sound_golden.json                            the thinning of flap sounds, worked out by game/board.js
// The web game in ../../game is the specification; this only reads it.
const fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'game'), src = f => fs.readFileSync(G + '/' + f, 'utf8');
const Sound = new Function('window', 'document', 'Native', src('audio.js') + '\nreturn Sound')({}, { addEventListener() {}, hidden: false }, { feel() {} });
const names = Object.keys(Sound._test.SCENES);
const scenes = names.map(name => ({ name, ...Sound._test.SCENES[name] }));
const line = src('audio.js').split('\n').find(l => l.trim().startsWith('const REC = '));
const { REC, GAIN, LOOPS, FADE } = new Function(line.replace(/lastFx = \{\};.*$/, '').replace(/,\s*bufs = \{\},\s*$/, '').replace(/,\s*$/, ';') + '\nreturn { REC, GAIN, LOOPS, FADE };')();
const sound = { scenes, rec: REC, gain: GAIN, loops: LOOPS, fade: FADE };
const dir = path.join(__dirname, '..', 'UnfoldCore', 'Sources', 'UnfoldCore', 'Resources'); fs.writeFileSync(path.join(dir, 'sound.json'), JSON.stringify(sound));
// the thinning of flap sounds in board.js spread(): sorted, and a sound is dropped when it is within 90 ms of the last one kept
const b = src('board.js'), m = /last\.sort\(\(a, b\) => a - b\)\.filter\(\(t, i, a\) => \{[^}]*\}\)/.exec(b); if (!m) throw Error('flap thinning not found in board.js');
const thin = new Function('last', 'return ' + m[0] + ';');
let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const thinning = [[], [0], [0, 50], [0, 90], [0, 91], [100, 0, 190, 280, 281], [0, 60, 120, 180, 240, 300], [30, 30, 30]].map(a => ({ times: a, kept: thin(a.slice()) }));
for (let i = 0; i < 60; i++) { const a = Array.from({ length: 1 + (rnd() * 30 | 0) }, () => Math.round(rnd() * 1500 * 10) / 10); thinning.push({ times: a, kept: thin(a.slice()) }); }
fs.writeFileSync(path.join(__dirname, 'sound_golden.json'), JSON.stringify({ thinning }));
console.log(scenes.length, 'scenes;', Object.keys(REC).join(','), '; loops', LOOPS.join(','), 'fade', FADE, ';', thinning.length, 'thinning cases');
