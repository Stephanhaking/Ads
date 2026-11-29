"""Pre-render the film's textures ONCE (no live feTurbulence at render time).
paint.jpg  - painterly value blotches + paper tooth, used at 6-10 % soft-light on large background surfaces
grain.png  - fine monochrome grain for backgrounds only
cloud_*.png - soft brushy cloud sprites (RGBA)
Deterministic (fixed seeds)."""
import os, random
from PIL import Image, ImageFilter, ImageDraw
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets')
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(11)

def noise(w, h, lo, hi):
    im = Image.new('L', (w, h)); im.putdata([rnd.randint(lo, hi) for _ in range(w * h)]); return im

# painterly: three octaves of blurred value noise + directional brush streaks
base = Image.new('L', (512, 512), 128)
for cells, blur, wgt in ((10, 18, 0.5), (32, 6, 0.3), (128, 1.2, 0.2)):
    o = noise(cells, cells, 60, 196).resize((512, 512), Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur))
    base = Image.blend(base, o, wgt)
d = ImageDraw.Draw(base)
for _ in range(260):
    x, y, l = rnd.randint(0, 511), rnd.randint(0, 511), rnd.randint(20, 70)
    d.line([(x, y), (x + l, y + rnd.randint(-6, 6))], fill=rnd.randint(105, 150), width=rnd.randint(2, 5))
base = base.filter(ImageFilter.GaussianBlur(1.2))
base.convert('RGB').save(os.path.join(OUT, 'paint.jpg'), quality=82)

g = noise(256, 256, 98, 158)
g.convert('RGB').save(os.path.join(OUT, 'grain.png'))

# clouds: overlapping soft ellipses, lit top-left (cream) with a warm-grey underside
for k in range(3):
    W, H = 900, 360
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh = Image.new('L', (W, H), 0); li = Image.new('L', (W, H), 0)
    ds, dl = ImageDraw.Draw(sh), ImageDraw.Draw(li)
    for _ in range(14):
        cx, cy, r = rnd.randint(170, 730), rnd.randint(150, 230), rnd.randint(70, 140)
        ds.ellipse([cx - r * 1.3, cy - r * 0.8, cx + r * 1.3, cy + r * 0.8], fill=255)
        dl.ellipse([cx - r * 1.2 - 14, cy - r * 0.8 - 22, cx + r * 1.0, cy + r * 0.45], fill=255)
    sh = sh.filter(ImageFilter.GaussianBlur(16)); li = li.filter(ImageFilter.GaussianBlur(12))
    shade = Image.new('RGBA', (W, H), (214, 196, 186, 255)); shade.putalpha(sh.point(lambda v: int(v * 0.85)))
    lit = Image.new('RGBA', (W, H), (255, 249, 238, 255)); lit.putalpha(Image.composite(li, Image.new('L', (W, H), 0), sh).point(lambda v: int(v * 0.95)))
    im = Image.alpha_composite(shade, lit)
    im.save(os.path.join(OUT, f'cloud_{k}.png'))
print('textures written to', os.path.abspath(OUT))
