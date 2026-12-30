"""Cuts Kelly's clean recreated pieces (crane, sheet, four tabs) out of one picture and sizes them for the game.

Source: assembly/art/src/clean-assets-1.png, one transparent picture with the six pieces on it. The pieces carry their own
corner fold, same-colour paper, north-light shadow and edge, so nothing is done to them in code: no darkening, no erasing.
They are only cut out and scaled to the sizes the border-image slices in skin.css / ds.css were made for.
Run:  python3 -I tools/slice_assets.py
"""
import numpy as np, os
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assembly/art/src/clean-assets-1.png')
OUT = [os.path.join(ROOT, 'assembly/art'), os.path.join(ROOT, 'game/art')]
WIDTH = {'crane': 547, 'sheet': 278, 'tab-cream': 483, 'tab-rose': 483, 'tab-sage': 483, 'tab-indigo': 483}  # output widths, as before
PAD = 6

def pieces(a):
    """name -> (x0, y0, x1, y1). Found as separate blobs; the sage and indigo tabs touch once grown, so they are split at the gap."""
    al = a[..., 3] > 20; lab, n = ndi.label(ndi.binary_dilation(al, iterations=6)); out = {}
    boxes = sorted([(sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndi.find_objects(lab)], key=lambda b: (b[1] > 600, b[0]))
    top, bottom = [b for b in boxes if b[1] < 600], [b for b in boxes if b[1] >= 600]
    out['crane'], out['sheet'] = top[0], top[1]
    cols = np.nonzero(al[640:780].any(0))[0]; gaps = np.nonzero(np.diff(cols) > 8)[0]  # empty gaps between the tabs
    starts = [cols[0]] + [cols[g + 1] for g in gaps]; ends = [cols[g] for g in gaps] + [cols[-1]]
    for name, s, e in zip(['tab-cream', 'tab-rose', 'tab-sage', 'tab-indigo'], starts, ends): out[name] = (s - PAD, bottom[0][1], e + PAD + 1, bottom[0][3])
    return out

if __name__ == '__main__':
    im = Image.open(SRC).convert('RGBA'); a = np.asarray(im)
    for name, (x0, y0, x1, y1) in pieces(a).items():
        c = im.crop((max(0, x0 - 0), max(0, y0), x1, y1))
        # colours under fully transparent pixels are grey: take them from the paper so scaling leaves no grey fringe
        arr = np.asarray(c).astype(np.float32); al = arr[..., 3] / 255
        idx = ndi.distance_transform_edt(al < 0.05, return_distances=False, return_indices=True)
        arr[..., :3] = arr[idx[0], idx[1], :3] * (al[..., None] < 0.05) + arr[..., :3] * (al[..., None] >= 0.05)
        c = Image.fromarray(arr.astype(np.uint8), 'RGBA'); w = WIDTH[name]; c = c.resize((w, round(c.height * w / c.width)), Image.LANCZOS)
        for d in OUT:
            if os.path.isdir(d) and (d.endswith('assembly/art') or os.path.exists(os.path.join(d, name + '.webp'))): c.save(os.path.join(d, name + '.webp'), 'WEBP', quality=92, method=6)
        print(name, (x0, y0, x1, y1), c.size)
