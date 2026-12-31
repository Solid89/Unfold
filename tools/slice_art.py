#!/usr/bin/env python3
"""Cut the pieces out of an art sheet (pieces on a white background) into transparent PNGs.

usage: slice_art.py SHEET.png OUTDIR PREFIX [--min-area N] [--pad N]

A pixel counts as background when it is nearly white and nearly neutral, so the cream paper
(which has a warm tint) stays opaque while the white backdrop and the soft grey shadows go.
Connected pieces are found on the result and each is written as PREFIX-NN.png, left to right,
top to bottom, along with PREFIX-contact.jpg to check them by eye.
"""
import sys, os, argparse
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

ap = argparse.ArgumentParser()
ap.add_argument('sheet'); ap.add_argument('out'); ap.add_argument('prefix')
ap.add_argument('--min-area', type=int, default=6000)
ap.add_argument('--pad', type=int, default=6)
ap.add_argument('--bright', type=int, default=190)
ap.add_argument('--tint', type=int, default=11)
ap.add_argument('--soft', type=int, default=150, help='shadow patches are at least this bright')
ap.add_argument('--soft-tint', type=int, default=None, help='how tinted a shadow patch may be (default: --tint)')
ap.add_argument('--smooth', type=float, default=3.5, help='and smoother than this (local std dev)')
ap.add_argument('--grow', type=int, default=9, help='join parts closer than this many px into one piece')
a = ap.parse_args()

im = Image.open(a.sheet).convert('RGB')
px = np.asarray(im).astype(np.int16)
mn, mx = px.min(2), px.max(2)
bg = (mn >= a.bright) & ((mx - mn) <= a.tint)
# only background connected to the sheet border counts, so pale areas inside a piece stay
lab, n = ndi.label(bg)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
fg = ~bg
fg = ndi.binary_opening(fg, iterations=1)
join = ndi.binary_dilation(fg, iterations=a.grow)
lab, n = ndi.label(join)
objs = ndi.find_objects(lab)
items = []
for i, sl in enumerate(objs, 1):
    area = int((fg[sl] & (lab[sl] == i)).sum())
    if area >= a.min_area:
        items.append((sl, i, area))
items.sort(key=lambda t: (round(t[0][0].start / 150), t[0][1].start))
os.makedirs(a.out, exist_ok=True)
H, W = fg.shape
outs = []
for k, (sl, i, area) in enumerate(items, 1):
    y0, y1 = max(0, sl[0].start - a.pad), min(H, sl[0].stop + a.pad)
    x0, x1 = max(0, sl[1].start - a.pad), min(W, sl[1].stop + a.pad)
    own = (lab[y0:y1, x0:x1] == i) & fg[y0:y1, x0:x1]
    own = ndi.binary_fill_holes(own)
    # a soft shadow under a piece is smooth, neutral and grey, so it differs from paper (grainy, tinted): drop such patches that touch the edge
    sub = px[y0:y1, x0:x1]; g = sub.mean(2).astype(np.float32)
    sd = np.sqrt(np.maximum(ndi.uniform_filter(g * g, 7) - ndi.uniform_filter(g, 7) ** 2, 0))
    soft = own & ((sub.max(2) - sub.min(2)) <= (a.soft_tint if a.soft_tint is not None else a.tint)) & (sub.min(2) >= a.soft) & (sd < a.smooth)
    soft = ndi.binary_opening(soft, iterations=2)
    sl_, sn = ndi.label(soft)
    if sn:
        rim = own & ~ndi.binary_erosion(own, iterations=3)
        for q in range(1, sn + 1):
            m_ = sl_ == q
            if m_.sum() >= 150 and (m_ & ndi.binary_dilation(rim, iterations=2)).any():
                own = own & ~ndi.binary_dilation(m_, iterations=2)
        own = ndi.binary_opening(own, iterations=1)
    alpha = Image.fromarray((own * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
    alpha = Image.fromarray(np.clip((np.asarray(alpha).astype(np.int32) - 40) * 255 // 175, 0, 255).astype(np.uint8))
    rgba = im.crop((x0, y0, x1, y1)).convert('RGBA'); rgba.putalpha(alpha)
    name = f'{a.prefix}-{k:02d}.png'
    rgba.save(os.path.join(a.out, name)); outs.append((name, rgba))
    print(name, rgba.size)
# contact sheet on a dark wood-ish colour so stray white edges show
if outs:
    cw = 260; cols = 6; rows = (len(outs) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cw, rows * cw), (92, 58, 38))
    for j, (name, r) in enumerate(outs):
        t = r.copy(); t.thumbnail((cw - 14, cw - 14))
        sheet.paste(t, ((j % cols) * cw + 7, (j // cols) * cw + 7), t)
    sheet.save(os.path.join(a.out, a.prefix + '-contact.jpg'), quality=82)
