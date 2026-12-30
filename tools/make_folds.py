"""One fold language for the paper sheet and the paper tabs.

Reads the supplied pictures from assembly/art/src/ (never changed) and writes the ones the game and the
prototype pages use. Every piece gets the same fold: the top-right corner turned in over the paper.
 - the corner that was cut off is transparent,
 - the flap is that corner's mirror image across the crease, so it lies on the paper like a real fold,
 - the flap is the SAME paper as the top side (no different back): same colour and grain, shaded only by light,
 - one light from the north (top of the picture): the flap turns up out of the crease, so it is a little darker
   at the crease and a little lighter at its free corner, which has turned toward the light,
 - a thin crease line, a thin edge on the flap, and a soft shadow that falls straight down (south) from the flap,
 - the pale strip along the bottom edge becomes a shadow (darker), so nothing reads as a white underside.
Nothing is lightened: no white overlay anywhere.
Run:  python3 -I tools/make_folds.py
"""
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
import os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC, OUT = os.path.join(ROOT, 'assembly/art/src'), [os.path.join(ROOT, 'assembly/art'), os.path.join(ROOT, 'game/art')]
# name: (flap size in pixels, x where clean paper is taken from the quiet top edge)
ART = {'sheet': (84, 20), 'tab-cream': (60, 120), 'tab-rose': (60, 120), 'tab-sage': (60, 120), 'tab-indigo': (60, 120)}
SS = 4  # masks are drawn four times larger for smooth edges

def tri_mask(size, pts):
    m = Image.new('L', (size[0] * SS, size[1] * SS), 0)
    ImageDraw.Draw(m).polygon([(x * SS, y * SS) for x, y in pts], fill=255)
    return m.resize(size, Image.LANCZOS)

def make(name, c, px):
    im = Image.open(os.path.join(SRC, name + '.webp')).convert('RGBA'); W, H = im.size
    a = np.asarray(im).astype(np.float32)
    ys0, xs0 = np.nonzero(a[..., 3] > 128); x0, x1, y0 = xs0.min(), xs0.max() + 1, ys0.min()
    cw, ch = c + 24, c + 72  # the old fold sat inside this box
    # 1. clean both top corners to plain paper taken from the quiet top edge of the same picture
    patch = a[y0 - 8:y0 - 8 + ch, px:px + cw].copy()
    for side in (('r',) if name == 'sheet' else ('l', 'r')):  # the sheet has no fold on its left
        xs = x0 if side == 'l' else x1 - cw
        h, w = patch.shape[:2]
        blend = np.ones((h, w, 1), np.float32); e = 8
        ramp = np.linspace(0, 1, e, dtype=np.float32)
        if side == 'l': blend[:, w - e:, 0] = (1 - ramp)[None, :]
        else: blend[:, :e, 0] = ramp[None, :]
        blend[h - e:, :, 0] *= (1 - ramp)[:, None]
        a[y0 - 8:y0 - 8 + h, xs:xs + w] = a[y0 - 8:y0 - 8 + h, xs:xs + w] * (1 - blend) + patch * blend
    paper = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    # 2. cut the corner off: triangle A B C at the paper's top-right
    A, B, C, B2 = (x1 - c, y0), (x1, y0), (x1, y0 + c), (x1 - c, y0 + c)
    cut = tri_mask((W, H), [(A[0] - 8, A[1] - 8), (B[0] + 8, B[1] - 8), (C[0] + 8, C[1] + 8)])  # reaches past the deckled edge
    alpha = np.asarray(paper.getchannel('A')).astype(np.float32) * (1 - np.asarray(cut).astype(np.float32) / 255)
    base = np.asarray(paper).astype(np.float32); base[..., 3] = alpha
    # 3. shadow of the flap on the paper: the flap's shape, moved straight down (light from the north) and blurred
    flap = tri_mask((W, H), [A, C, B2])
    sh = Image.new('L', (W, H), 0); sh.paste(flap, (0, max(2, c // 16)))  # light from the north: the shadow falls straight down
    sh = np.asarray(sh.filter(ImageFilter.GaussianBlur(max(2, c / 16)))).astype(np.float32) / 255
    k = 1 - 0.55 * sh[..., None] * (alpha[..., None] / 255)
    base[..., :3] *= k
    # 4. the flap: the same paper, shaded only by how much light its angle gets
    back = base.copy()
    src = np.asarray(paper).astype(np.float32)[y0 + 16:y0 + 16 + c + 1, px:px + c + 1]  # clean paper grain from below the deckled top edge (no pale fringe on the flap)
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    # distance from the crease line AC, measured into the flap (0 at the crease, 1 at the free corner)
    d = np.clip(((x1 - c) + (ys - y0) - xs) / c, 0, 1)
    shade = (0.88 + 0.16 * d)[..., None]  # 0.88 at the crease (turning away from the light) up to 1.04 at the free corner (turned toward it)
    tex = np.zeros((H, W, 3), np.float32)
    tex[y0:y0 + c + 1, x1 - c:x1 + 1] = src[::-1, ::-1][..., :3]  # the paper's own grain, turned over: same colour as the top
    flap_rgb = np.clip(tex * shade, 0, 255)
    fm = np.asarray(flap).astype(np.float32) / 255
    # thin darker edge on the two free edges of the flap
    inner = np.asarray(flap.filter(ImageFilter.MinFilter(3))).astype(np.float32) / 255
    rim = (fm - inner)[..., None]
    flap_rgb = flap_rgb * (1 - 0.35 * rim)
    out = base.copy()
    out[..., :3] = base[..., :3] * (1 - fm[..., None]) + flap_rgb * fm[..., None]
    out[..., 3] = np.maximum(alpha, fm * 255)
    # 5. the crease: a thin line along AC, darker, and a softer darker band on the paper side
    line = Image.new('L', (W * SS, H * SS), 0)
    ImageDraw.Draw(line).line([(A[0] * SS, A[1] * SS), (C[0] * SS, C[1] * SS)], fill=255, width=max(2, int(c / 28 * SS)))
    line = np.asarray(line.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    out[..., :3] *= (1 - 0.45 * line[..., None])
    # 6. the pale strip along the bottom edge of the supplied picture read as a white underside: make it a shadow
    #    (darker, never lighter). The last few rows of every column darken toward a soft brown, and the half-transparent pale fringe below becomes that brown.
    sh_rgb = np.array([34, 17, 9], np.float32)
    from scipy import ndimage as ndi
    ybs = np.array([(np.nonzero(out[:, x, 3] > 200)[0].max() if (out[:, x, 3] > 200).any() else -1) for x in range(W)], np.float32)
    ybs = np.round(ndi.uniform_filter1d(ndi.median_filter(ybs, 9, mode='nearest'), 5, mode='nearest')).astype(int)  # smooth, so the shadow has no stair steps
    for x in range(W):
        yb = ybs[x]
        if yb < 0: continue
        for k in range(8):
            y = yb - k; w = 0.8 * (1 - k / 8) ** 1.5
            out[y, x, :3] = out[y, x, :3] * (1 - w) + sh_rgb * w
        for y in range(yb + 1, min(H, yb + 12)):
            if out[y, x, 3] > 0: out[y, x, :3] = sh_rgb
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA')

if __name__ == '__main__':
    for name, (c, px) in ART.items():
        r = make(name, c, px)
        for d in OUT:
            if os.path.isdir(d) and (d.endswith('assembly/art') or os.path.exists(os.path.join(d, name + '.webp'))):
                r.save(os.path.join(d, name + '.webp'), 'WEBP', quality=92, method=6)
        print(name, r.size)
