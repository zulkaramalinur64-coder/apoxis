import math, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 2560, 1440
SX0, SX1, SY0, SY1 = 507, 2053, 508, 931
F = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
fnt = lambda s: ImageFont.truetype(F, s)
RED = (255, 42, 61)
random.seed(7)
bg = Image.new('RGB', (W, H), (5, 5, 8))
# red glow behind character + soft glow left
glow = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(glow)
gd.ellipse((1450, 250, 2250, 1250), fill=150); gd.ellipse((300, 500, 1300, 1000), fill=40)
glow = glow.filter(ImageFilter.GaussianBlur(220))
bg.paste(Image.new('RGB', (W, H), (190, 20, 38)), (0, 0), glow)
# huge faint background words
tx = Image.new('L', (W, H), 0); td = ImageDraw.Draw(tx)
for i, y in enumerate(range(-40, H, 300)):
    td.text((-200 + (i % 2) * 300, y), 'NO DAYS OFF   NO DAYS OFF   NO DAYS OFF', font=fnt(230), fill=7)
bg.paste(Image.new('RGB', (W, H), (255, 255, 255)), (0, 0), tx)
# diagonal light streaks
st = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(st)
for i in range(7):
    x = 300 + i * 340
    sd.polygon([(x, 0), (x + 60, 0), (x - 500, H), (x - 560, H)], fill=18)
st = st.filter(ImageFilter.GaussianBlur(30))
bg.paste(Image.new('RGB', (W, H), RED), (0, 0), st)
# sparks
d = ImageDraw.Draw(bg)
for i in range(220):
    x, y, r = random.uniform(0, W), random.uniform(0, H), random.choice([1, 1, 2, 2, 3])
    c = (255, random.randint(60, 160), 70)
    d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(v * random.uniform(0.3, 0.9)) for v in c))
# character
ch = Image.open(sys.argv[1]).convert('RGBA')
bb = ch.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); ch = ch.crop(bb)
ch = ch.crop((0, 0, ch.width, int(ch.height * 0.97)))
th = 780; ch = ch.resize((int(ch.width * th / ch.height), th), Image.LANCZOS)
fade = Image.linear_gradient('L').resize((ch.width, 180)).point(lambda v: 255 - v)
a = ch.getchannel('A'); m = Image.new('L', ch.size, 255); m.paste(fade, (0, th - 180)); from PIL import ImageChops; ch.putalpha(ImageChops.multiply(a, m))
cx = 1880 - ch.width // 2; cy = 470
bg.paste(ch, (cx, cy), ch)
# text block
d = ImageDraw.Draw(bg)
def T(xy, s, size, col, sp=0, glowc=None):
    f = fnt(size)
    if glowc:
        gl = Image.new('L', (W, H), 0); ImageDraw.Draw(gl).text(xy, s, font=f, fill=200)
        gl = gl.filter(ImageFilter.GaussianBlur(18)); bg.paste(Image.new('RGB', (W, H), glowc), (0, 0), gl)
    ImageDraw.Draw(bg).text(xy, s, font=f, fill=col)
    return f.getbbox(s)
x0 = 560
T((x0, 520), 'DISCIPLINE > MOTIVATION', 52, (235, 235, 240))
T((x0 - 6, 585), 'EVERYONE QUITS.', 106, (255, 255, 255))
T((x0 - 6, 712), 'ONE STAYS.', 106, RED, glowc=(255, 30, 50))
# subscribe pill
f = fnt(40); s = 'SUBSCRIBE IF YOU WANT TO BE THE ONE'
bw = f.getlength(s) + 120; py = 860
d = ImageDraw.Draw(bg)
d.rounded_rectangle((x0, py, x0 + bw, py + 66), radius=33, fill=RED)
d.polygon([(x0 + 30, py + 18), (x0 + 30, py + 48), (x0 + 56, py + 33)], fill=(255, 255, 255))
d.text((x0 + 80, py + 10), s, font=f, fill=(255, 255, 255))
# vignette
vg = Image.new('L', (W, H), 0); ImageDraw.Draw(vg).rectangle((0, 0, W, H), fill=140)
ImageDraw.Draw(vg).ellipse((-300, -200, W + 300, H + 200), fill=0); vg = vg.filter(ImageFilter.GaussianBlur(200))
bg.paste(Image.new('RGB', (W, H), (0, 0, 0)), (0, 0), vg)
bg.save(sys.argv[2], quality=95)
# preview with safe area
pv = bg.copy(); ImageDraw.Draw(pv).rectangle((SX0, SY0, SX1, SY1), outline=(0, 255, 0), width=4); pv.resize((1280, 720)).save(sys.argv[3])
