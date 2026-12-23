"""Turns the paper height maps from video/folding/papertex.py into small lit grey tiles for the game.
usage: python bake_textures.py path/to/paper.npz ../tex"""
import sys
import numpy as np
from PIL import Image
T = np.load(sys.argv[1])
GAIN = dict(cotton=5, laid=5, linen=5, washi=6, back=4, cloth=6)
for k, g in GAIN.items():
    h, t = T[k + '_h'].astype(float), T[k + '_t'].astype(float)
    n = h.shape[0] // 2                       # 2048 -> 1024 -> saved at 512, still tileable
    h = h.reshape(n, 2, n, 2).mean((1, 3)); t = t.reshape(n, 2, n, 2).mean((1, 3))
    lit = (h - np.roll(h, (1, 1), (0, 1)))    # window light from the upper left
    v = lit * g; v = v / max(v.std(), 1e-6) * (.075 if k == 'cloth' else .05)
    v = .90 + v + t * .7
    im = Image.fromarray((np.clip(v, .45, 1) * 255).astype(np.uint8)).resize((512, 512), Image.BOX)
    im.save(f'{sys.argv[2]}/{k}.jpg', quality=82)
    print(k, round(v.mean(), 3), round(v.std(), 3))
