"""Turns the grey textures into see-through shade: black that is as strong as the texture is dark. Laid over a colour this gives exactly what
multiplying would, without background-blend-mode, which loses the colour of large papers on some graphics. The page uses these; the canvases use the .jpg. Needs Pillow."""
import glob, os
from PIL import Image, ImageChops
for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex', '*.jpg')):
    if 'back' in f: continue   # only used on canvases
    g = ImageChops.invert(Image.open(f).convert('L')); o = Image.new('RGBA', g.size, (0, 0, 0, 0)); o.putalpha(g); o.save(f[:-4] + '.webp', quality=1, alpha_quality=60, method=6)
