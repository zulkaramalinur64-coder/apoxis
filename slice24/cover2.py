# Cover in the style of the channel's best performer (PATIENCE): one glowing hero object in the centre,
# both characters big around it, one huge italic gradient word on top.
# usage: python3 cover2.py still_2160x3840.jpg out.jpg
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

src, out = sys.argv[1], sys.argv[2]
W, H = 1080, 1920
im = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)

# warm glow behind the slice + darker edges
glow = Image.new('L', (W, H), 0)
ImageDraw.Draw(glow).ellipse((260, 560, 820, 1180), fill=255)
glow = glow.filter(ImageFilter.GaussianBlur(120))
im = ImageChops.screen(im, Image.composite(Image.new('RGB', (W, H), (255, 170, 60)), Image.new('RGB', (W, H), 0), glow.point(lambda v: v * 0.55)))
vig = Image.new('L', (W, H), 0)
ImageDraw.Draw(vig).ellipse((-250, 150, W + 250, H + 100), fill=255)
vig = vig.filter(ImageFilter.GaussianBlur(220))
im = Image.composite(im, Image.new('RGB', (W, H), 0), vig.point(lambda v: 70 + v * 185 // 255))
top = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(top)
for y in range(0, 620):
    d.line((0, y, W, y), fill=int(200 * (1 - y / 620)))
im = Image.composite(Image.new('RGB', (W, H), 0), im, top)

F = '/usr/share/fonts/opentype/inter/InterDisplay-BlackItalic.otf'


def word(img, text, cy, size, c1, c2, outline=14, glowc=(255, 150, 40), maxw=1000):
    f = ImageFont.truetype(F, size)
    while ImageDraw.Draw(img).textlength(text, font=f) > maxw:
        size -= 4
        f = ImageFont.truetype(F, size)
    tw = ImageDraw.Draw(img).textlength(text, font=f)
    x = (W - tw) / 2
    bb = ImageDraw.Draw(img).textbbox((x, 0), text, font=f)
    y = cy - (bb[1] + bb[3]) / 2
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).text((x, y), text, font=f, fill=255)
    mo = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mo).text((x, y), text, font=f, fill=255, stroke_width=outline, stroke_fill=255)
    g = mo.filter(ImageFilter.GaussianBlur(28))
    img = ImageChops.screen(img, Image.composite(Image.new('RGB', (W, H), glowc), Image.new('RGB', (W, H), 0), g))
    sh = mo.filter(ImageFilter.GaussianBlur(6))
    img.paste((0, 0, 0), (6, 10), sh)
    img.paste((20, 12, 8), (0, 0), mo)
    grad = Image.new('RGB', (W, H))
    gd = ImageDraw.Draw(grad)
    y0, y1 = bb[1] + y - bb[1], y + (bb[3] - bb[1]) + (bb[1])
    for yy in range(H):
        t = min(1, max(0, (yy - (y + bb[1])) / max(1, bb[3] - bb[1])))
        gd.line((0, yy, W, yy), fill=tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
    img.paste(grad, (0, 0), m)
    # glossy highlight on the upper half
    hi = Image.new('L', (W, H), 0)
    hd = ImageDraw.Draw(hi)
    hd.rectangle((0, 0, W, int(y + bb[1] + (bb[3] - bb[1]) * 0.42)), fill=90)
    img.paste((255, 255, 255), (0, 0), ImageChops.multiply(hi, m))
    return img


im = word(im, 'WHO GETS THE', 300, 92, (255, 255, 255), (215, 225, 240), outline=10, glowc=(60, 60, 80))
im = word(im, 'LAST SLICE?', 450, 190, (255, 236, 120), (255, 120, 30), outline=16)
im = im.filter(ImageFilter.UnsharpMask(2, 60, 2))
im.save(out, quality=95)
