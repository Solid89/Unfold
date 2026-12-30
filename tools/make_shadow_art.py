"""Turns the pale blob that the supplied crane picture has under it into a shadow.

The picture's ground shadow was painted pale (cream), so on the dark table it read as a white underside.
This finds that smooth pale patch under the bird and makes it a soft dark brown shadow instead. Nothing is
lightened. Reads the original from assembly/art/src/ (copied there once) and writes assembly/art/ and game/art/ copies.
Run:  python3 -I tools/make_shadow_art.py
"""
import numpy as np, os, shutil
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assembly/art/src/crane.webp')
OUT = [os.path.join(ROOT, 'assembly/art/crane.webp'), os.path.join(ROOT, 'game/art/crane.webp')]
def make():
    im = Image.open(SRC).convert('RGBA'); a = np.asarray(im).astype(np.float32); H, W, _ = a.shape; ys, xs = np.mgrid[0:H, 0:W]
    lum = a[..., :3].mean(2); mu = ndi.uniform_filter(lum, 5); sd = np.sqrt(np.maximum(ndi.uniform_filter(lum ** 2, 5) - mu ** 2, 0)); sat = a[..., :3].max(2) - a[..., :3].min(2)
    m = ndi.binary_opening((ys > 320) & (sd < 9) & (lum > 110) & (sat < 75) & (a[..., 3] > 20))
    lab, n = ndi.label(m); keep = np.zeros_like(m)
    for i in range(1, n + 1):
        c = lab == i
        if c.sum() > 500 and ys[c].mean() > 362 and xs[c].mean() < 400: keep |= c  # the two smooth patches under the bird, not the smooth bits of its own paper
    keep = ndi.binary_dilation(keep, iterations=5, mask=(ys > 362) & (sat < 90)) & (a[..., 3] > 20)
    # the dark semi-transparent rim of that painted shadow goes too (it is part of the same ground patch)
    rim = (ys > 345) & (a[..., 3] < 205) & (lum < 90) & (a[..., 3] > 0)
    rim = ndi.binary_dilation(keep, iterations=6) & rim | (keep & False)
    gone = keep | rim
    gone = ndi.binary_dilation(gone, iterations=1) & (ys > 345) & ((a[..., 3] < 205) | keep)
    out = a.copy(); out[gone, 3] = 0
    out[..., 3] = np.asarray(Image.fromarray(out[..., 3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32) * (a[..., 3] > 0)
    out[gone, 3] = 0
    # whatever ground bits are left that do not belong to the bird's own paper: keep only what is close to the solid bird
    solid = ndi.binary_opening((out[..., 3] > 200) & ~ndi.binary_dilation(gone, iterations=1), iterations=2)
    lab2, n2 = ndi.label(solid); sizes = ndi.sum(solid, lab2, range(1, n2 + 1)); bird = lab2 == (1 + int(np.argmax(sizes)))
    out[(ys > 345) & ~ndi.binary_dilation(bird, iterations=3), 3] = 0
    # pale smooth slivers hugging the bird's underside (the painted shadow's edge): clear them in the last few rows of each column
    pale = (ys > 340) & (lum > 115) & (sat < 50) & (out[..., 3] > 0)  # grey, not the bird's warm cream
    for x in range(W):
        col = np.nonzero(out[:, x, 3] > 0)[0]
        if not len(col): continue
        yb = col.max(); band = (ys[:, x] >= yb - 10) & pale[:, x]
        out[band, x, 3] = 0
    # and any small loose specks left floating
    lab3, n3 = ndi.label(out[..., 3] > 0); sz3 = ndi.sum(out[..., 3] > 0, lab3, range(1, n3 + 1))
    for j, z in enumerate(sz3):
        if z < 400: out[lab3 == j + 1, 3] = 0
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA'), int(keep.sum())
if __name__ == '__main__':
    if not os.path.exists(SRC): shutil.copy(os.path.join(ROOT, 'assembly/art/crane.webp'), SRC)
    r, k = make()
    for d in OUT:
        if os.path.isdir(os.path.dirname(d)) and (d.startswith(os.path.join(ROOT, 'assembly')) or os.path.exists(d)): r.save(d, 'WEBP', quality=92, method=6)
    print('crane shadow pixels', k)
