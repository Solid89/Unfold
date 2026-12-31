#!/usr/bin/env python3
"""Builds assembly/sound/*.m4a from the CC0 originals listed in assembly/sound/LICENSES.md.
python3 -I tools/make_sound.py SRC_DIR OUT_DIR     SRC_DIR holds the unpacked downloads (see LICENSES.md for where each came from).
Per sound: trim silence at the start, level the peak, fade the end, encode AAC (plays on iPhone, unlike Ogg). Music: the end is crossfaded into the start so it loops with no seam."""
import subprocess, sys, os, numpy as np
SR = 44100
def load(p, ch=1):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    a = np.frombuffer(r.stdout, np.float32); return a.reshape(-1, ch) if ch > 1 else a
def save(a, p, kbps):
    ch = 1 if a.ndim == 1 else a.shape[1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'aac', '-b:a', f'{kbps}k', '-movflags', '+faststart', p], input=np.clip(a, -1, 1).astype(np.float32).tobytes(), check=True)
def prep(a, peak_db, fade_ms, max_s=None, start=0.0):
    a = a[int(start * SR):]; k = np.argmax(np.abs(a) > .01 * np.abs(a).max()); a = a[max(0, k - int(.005 * SR)):]
    if max_s: a = a[:int(max_s * SR)]
    n = int(fade_ms / 1000 * SR); a = a.copy(); a[-n:] *= np.linspace(1, 0, n) ** 2
    return a / max(1e-9, np.abs(a).max()) * 10 ** (peak_db / 20)
def mix(*parts):
    n = max(int(d * SR) + len(a) for a, d in parts); o = np.zeros(n, np.float32)
    for a, d in parts: o[int(d * SR):int(d * SR) + len(a)] += a
    return o
def loop(a, x):   # a: stereo; the last x seconds fade out over the first x seconds, which fade in: the end flows into the start
    n = int(x * SR); head, tail = a[:n], a[-n:]; f = np.linspace(0, 1, n)[:, None]; return np.concatenate([head * np.sqrt(f) + tail * np.sqrt(1 - f), a[n:-n]])
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True); P = lambda *s: os.path.join(src, *s)
paper = lambda n: P('paper', 'WAV', f'Paper {n}.wav')
save(prep(load(P('book', f'book_flip.7.ogg')), -3, 120), f'{out}/unfold.m4a', 64)
save(prep(load(paper('Sound - 1')), -3, 40), f'{out}/crease.m4a', 64)
save(prep(load(paper('Sound - 2')), -3, 40), f'{out}/crease-2.m4a', 64)
save(prep(load(paper('Ripped - 1')), -3, 60), f'{out}/seal-break.m4a', 64)
save(mix((prep(load(P('swish', 'swish-9.wav')), -4, 30), 0), (prep(load(P('bell', 'bell_ding1.wav')), -14, 500, max_s=1.1), .045)), f'{out}/petal.m4a', 64)
save(prep(load(P('swish', 'swish-2.wav')), -9, 25), f'{out}/tap.m4a', 48)
save(prep(load(P('swish', 'swish-1.wav')), -9, 25), f'{out}/tap-2.m4a', 48)
save(prep(load(P('bell', 'bell_ding2.wav')), -6, 700), f'{out}/chime.m4a', 64)
for name, f in [('loop-a', P('music', '003_Vaporware_2.mp3')), ('loop-b', P('music', 'hot_spring_town_1.ogg'))]:
    a = load(f, 2); a = a / np.abs(a).max() * 10 ** (-6 / 20); save(loop(a, 6.0), f'{out}/{name}.m4a', 80)
print(sorted(os.listdir(out)))
