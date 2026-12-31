# Stand-in sounds for the seven effects the web game makes live (tick, crumple, bounce, boop, no, undo, hint).
# Run: python3 -I native/sounds/make_standins.py     (needs numpy, scipy and ffmpeg)
# Each is made from the recipe in game/audio.js (`fx`): filtered noise bursts and sine tones with the same pitches, times and envelopes, drawn with
# a fixed random seed so a rerun gives the same files. Nothing here comes from anyone else's recording, so there is no licence to follow.
# They are STAND-INS: the web game's own synthesis, written to files so the app has something to play. Real recordings can replace them by name.
import subprocess, sys, tempfile, os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
rng = np.random.default_rng(20261230)
out = os.path.dirname(os.path.abspath(__file__))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def env(n, peak, a, d):
    """WebAudio's env(): 0.0001 up to peak over `a`, then exponentially back to 0.0001 over `d`."""
    t = np.arange(n) / SR; e = np.full(n, 1e-4)
    up = t < a; e[up] = 1e-4 + (peak - 1e-4) * t[up] / a
    dn = (t >= a) & (t < a + d); e[dn] = peak * (1e-4 / peak) ** ((t[dn] - a) / d)
    e[t >= a + d] = 0
    return e

def noise(n): return rng.uniform(-1, 1, n)
def band(x, kind, f, q):
    f = np.broadcast_to(np.asarray(f, dtype=float), x.shape)
    if kind == 'lowpass': return sosfilt(butter(2, float(f[0]) / (SR / 2), 'low', output='sos'), x)
    if kind == 'highpass': return sosfilt(butter(2, float(f[0]) / (SR / 2), 'high', output='sos'), x)
    lo, hi = float(f[0]) * (1 - .5 / max(q, .5) / 2), float(f[0]) * (1 + .5 / max(q, .5) / 2)
    return sosfilt(butter(2, [max(lo, 20) / (SR / 2), min(hi, SR / 2 * .95) / (SR / 2)], 'band', output='sos'), x)
def hiss(buf, t, kind, f, q, peak, a, d):
    n = int((a + d) * SR) + 64; x = band(noise(n), kind, f, q) * env(n, peak, a, d); i = int(t * SR); buf[i:i + n] += x[:len(buf) - i]
def tone(buf, t, f, peak, a, d):
    n = int((a + d) * SR) + 64; x = np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, peak, a, d); i = int(t * SR); buf[i:i + n] += x[:len(buf) - i]

def tick():
    b = np.zeros(int(.2 * SR)); hiss(b, 0, 'bandpass', 3000, 1.2, .07, .003, .035); return b
def crumple():
    b = np.zeros(int(.8 * SR))
    for i in range(9): hiss(b, i * .045 + rng.uniform(0, .03), 'bandpass', rng.uniform(1800, 5600), 1.4, rng.uniform(.07, .16), .004, rng.uniform(.035, .065))
    return b
def bounce():
    b = np.zeros(int(.3 * SR)); hiss(b, 0, 'lowpass', 520, .5, .3, .002, .06); hiss(b, 0, 'bandpass', 2600, 1.2, .09, .002, .03); return b
def boop():
    b = np.zeros(int(1.0 * SR)); tone(b, 0, hz(76), .16, .004, .5); tone(b, .1, hz(76 + 7), .1, .004, .6); hiss(b, .02, 'bandpass', 2400, .9, .1, .012, .07); return b
def no():
    b = np.zeros(int(.3 * SR)); hiss(b, 0, 'lowpass', 300, .6, .3, .002, .07); return b
def undo():
    b = np.zeros(int(.5 * SR)); n = int(.17 * SR) + 64
    sweep = np.exp(np.linspace(np.log(3600), np.log(1100), n)); x = noise(n); y = np.zeros(n)
    for k in range(0, n, 256):   # a band-pass that glides down, in short pieces
        f = sweep[min(k, n - 1)]; y[k:k + 256] = band(x[max(0, k - 256):k + 256], 'bandpass', f, 1)[-len(y[k:k + 256]):]
    y *= env(n, .18, .03, .14); b[:n] += y; return b
def hint():
    b = np.zeros(int(1.0 * SR)); [tone(b, i * .11, hz(m), .14, .005, .6) for i, m in enumerate([76, 83])]; return b

# peaks in dB: taps are quiet (-9), the rest like the recorded effects (-3), the two little tunes in between (-6)
PEAK = {'tick': -9, 'crumple': -3, 'bounce': -3, 'boop': -6, 'no': -9, 'undo': -9, 'hint': -6}
for name, make in [('tick', tick), ('crumple', crumple), ('bounce', bounce), ('boop', boop), ('no', no), ('undo', undo), ('hint', hint)]:
    x = make(); m = np.abs(x).max(); x = x / m * 10 ** (PEAK[name] / 20)
    last = np.nonzero(np.abs(x) > 1e-4)[0]; x = x[:last[-1] + int(.02 * SR)] if len(last) else x   # drop the silent tail
    x[-int(.01 * SR):] *= np.linspace(1, 0, int(.01 * SR))                                          # a short fade on the end, as the recordings have
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, name + '.wav'); wavfile.write(w, SR, (x * 32767).astype(np.int16))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-c:a', 'aac', '-b:a', '96k', os.path.join(out, name + '.m4a')], check=True)
    print(name, round(len(x) / SR, 3), 's', PEAK[name], 'dB')
