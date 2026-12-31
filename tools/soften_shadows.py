#!/usr/bin/env python3
"""Turn the beige drop shadow left under a cut-out into a real soft shadow.

The art sheets show each object on white with a warm grey shadow. After cutting, that patch is
a pale beige blob, which reads as a whitish overlay on a dark table. Here every such patch that
touches the outside edge becomes dark brown with transparency that follows how dark it was,
so it lies on any background as a shadow.

usage: soften_shadows.py [--enclosed] [--max-lum N] FILE.webp [FILE.webp ...]   (rewrites the files; --max-lum 238 by default,
raise it for objects whose shadow is lighter; --enclosed also takes patches shut inside the shape, such as
between a butterfly's wings)
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

args = sys.argv[1:]; MAXLUM = 238; ANY = False
if args and args[0] == '--enclosed': ANY = True; args = args[1:]
if args and args[0] == '--max-lum': MAXLUM = int(args[1]); args = args[2:]
for path in args:
    im = Image.open(path).convert('RGBA'); a = np.asarray(im).astype(np.int32)
    sub = a[..., :3]; mx, mn = sub.max(2), sub.min(2); lum = sub.mean(2).astype(np.float32); tint = mx - mn
    sd = np.sqrt(np.maximum(ndi.uniform_filter(lum * lum, 7) - ndi.uniform_filter(lum, 7) ** 2, 0))
    opaque = a[..., 3] > 40
    cand = opaque & (lum > 178) & (lum < MAXLUM) & (tint >= (0 if MAXLUM >= 250 else 8)) & (tint <= 46) & (sd < 11)
    cand = ndi.binary_opening(cand, iterations=1)
    lab, n = ndi.label(cand)
    outside = ndi.binary_dilation(~opaque, iterations=4)
    shadow = np.zeros_like(cand)
    for q in range(1, n + 1):
        m = lab == q
        if m.sum() >= 120 and (ANY or (m & outside).any()):
            shadow |= m
    shadow = ndi.binary_dilation(shadow, iterations=1) & opaque & (lum > 170)
    soft = np.clip((MAXLUM + 2 - lum) * 2.4, 0, 190)
    soft = ndi.gaussian_filter(soft * shadow, 1.2)
    out = a.copy().astype(np.float32)
    s = ndi.gaussian_filter(shadow.astype(np.float32), 1.2)
    for c, v in enumerate((38, 20, 10)):
        out[..., c] = np.where(shadow, v, out[..., c])
    out[..., 3] = np.where(shadow, np.minimum(out[..., 3], soft * 1.0), out[..., 3])
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(path, 'WEBP', quality=90, method=6)
    print(path, 'shadow px', int(shadow.sum()))
