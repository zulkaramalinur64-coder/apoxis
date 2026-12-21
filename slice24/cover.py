# usage: python3 cover.py still_2160x3840.jpg out.jpg
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
def shade(y0, y1, a0, a1):
    g = Image.new('L', (1, y1 - y0)); [g.putpixel((0, i), int(255 * (a0 + (a1 - a0) * i / (y1 - y0 - 1)))) for i in range(y1 - y0)]
    im.paste(Image.new('RGB', (W, y1 - y0), (0, 0, 0)), (0, y0), g.resize((W, y1 - y0)))
shade(0, 760, 0.9, 0.0)
def txt(s, cx, y, size, fill, stroke=10, glow=None, rot=0):
    f = ImageFont.truetype(F, size); w = f.getlength(s)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    if glow:
        g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(g).text((cx - w / 2, y), s, font=f, fill=glow, stroke_width=stroke + 6, stroke_fill=glow); g = g.filter(ImageFilter.GaussianBlur(22)); im.paste(g, (0, 0), g)
    d.text((cx - w / 2, y), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))
    if rot: lay = lay.rotate(rot, center=(cx, y + size / 2), resample=Image.BICUBIC)
    im.paste(lay, (0, 0), lay)
txt('WHO GETS THE', 540, 300, 96, (255, 255, 255))
txt('LAST SLICE?', 540, 410, 150, (255, 42, 61), 12, glow=(255, 30, 50, 200))
txt('VS', 520, 880, 110, (255, 214, 60), 10, glow=(255, 190, 40, 180), rot=-8)
# red circle around the sneaky dog + arrow
d = ImageDraw.Draw(im); cx, cy, r = 850, 1465, 215
for k in range(3): d.ellipse((cx - r - k * 2, cy - r - k * 2, cx + r + k * 2, cy + r + k * 2), outline=(255, 42, 61), width=12)
ax, ay = 900, 1170
d.line([(1000, 1000), (ax, ay)], fill=(255, 42, 61), width=16); d.polygon([(ax - 40, ay - 30), (ax + 25, ay - 55), (ax - 8, ay + 22)], fill=(255, 42, 61))
txt('??', 980, 920, 80, (255, 255, 255), 8)
im = im.filter(ImageFilter.UnsharpMask(1.2, 50, 2)); im.save(sys.argv[2], quality=95)
