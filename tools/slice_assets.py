"""Cuts Kelly's clean recreated pieces to the sizes the game and the prototype pages use.

Sources: assembly/art/src/clean/*.webp (lossless copies of the transparent PNGs Kelly posted: crane, sheet, four tabs,
five tags, and a spare rose sheet). The pieces carry their own corner fold, same-colour paper, north-light shadow and
edge, so nothing is darkened, erased or lightened in code. They are only cropped to the paper and scaled to the sizes
the border-image slices in skin.css / ds.css were made for.
Each piece is also cut at up to twice that size as NAME@2x.webp (never larger than the picture itself), which the CSS
uses through image-set() on 2x screens such as the iPad, so the pieces are sharp there. Sizes in the game do not change.
Run:  python3 -I tools/slice_assets.py
"""
import numpy as np, os
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assembly/art/src/clean')
OUT = [os.path.join(ROOT, 'assembly/art'), os.path.join(ROOT, 'game/art')]
# name: (side, size): which side is fixed, and its output size in pixels
SIZE = {'crane': ('w', 547), 'sheet': ('w', 278), 'tab-cream': ('w', 483), 'tab-rose': ('w', 483), 'tab-sage': ('w', 483), 'tab-indigo': ('w', 483),
        'tag-cream': ('h', 512), 'tag-rose': ('h', 512), 'tag-sage': ('h', 512), 'tag-indigo': ('h', 512), 'tag-terracotta': ('h', 512)}
PAD = 6

if __name__ == '__main__':
    for name, (side, px) in SIZE.items():
        im = Image.open(os.path.join(SRC, name + '.webp')).convert('RGBA'); arr = np.asarray(im).astype(np.float32); al = arr[..., 3] / 255
        ys, xs = np.nonzero(al > 0.04); box = (max(0, xs.min() - PAD), max(0, ys.min() - PAD), min(im.width, xs.max() + 1 + PAD), min(im.height, ys.max() + 1 + PAD))
        # colours under fully transparent pixels are grey: borrow the nearest paper colour so scaling leaves no grey fringe
        idx = ndi.distance_transform_edt(al < 0.05, return_distances=False, return_indices=True)
        arr[..., :3] = np.where((al < 0.05)[..., None], arr[idx[0], idx[1], :3], arr[..., :3])
        c0 = Image.fromarray(arr.astype(np.uint8), 'RGBA').crop(box); c = c0
        c = c.resize((px, round(c.height * px / c.width)) if side == 'w' else (round(c.width * px / c.height), px), Image.LANCZOS)
        native = c0.height if side == 'h' else c0.width
        big = min(2 * px, native); c2 = c0.resize((big, round(c0.height * big / c0.width)) if side == 'w' else (round(c0.width * big / c0.height), big), Image.LANCZOS)
        for d in OUT:
            if not os.path.isdir(d): continue
            for fn, img in ((name + '.webp', c), (name + '@2x.webp', c2)):
                if d.endswith('assembly/art') or os.path.exists(os.path.join(d, name + '.webp')): img.save(os.path.join(d, fn), 'WEBP', quality=92, method=6)
        print(name, box, c.size, c2.size)
