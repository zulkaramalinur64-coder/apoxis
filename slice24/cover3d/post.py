# python3 post.py color.png id.png anton.woff out.jpg — glow, light rays, embers, grade and title for the 3D cover
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H = 1080, 1920; rg = np.random.default_rng(7)
im = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((W, H), 1), np.float32) / 255
ids = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((W, H), 1), np.float32) / 255
piz, obj = ids[..., 0], np.maximum(ids[..., 1], ids[..., 0])
def blur(a, r):
    k = max(1, int(r // 6)); s = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).resize((W // k, H // k), 2)
    return np.asarray(s.filter(ImageFilter.GaussianBlur(r / k)).resize((W, H), 3), np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); cx, cy = 540, 960
bgm = (1 - obj)[..., None]
ang = np.arctan2(yy - cy, xx - cx); d = np.hypot(xx - cx, yy - cy)
ray = sum(np.clip(np.cos(ang * n + p), 0, 1) ** 5 * a for n, p, a in [(9, .4, .5), (14, 1.9, .4), (23, 4., .35), (5, 2.2, .3)])
ray = ray * np.exp(-d / 430) * np.clip(d / 200, 0, 1)
warm = np.array([1, .50, .10], np.float32)
im = np.clip((im - .015) * 1.0, 0, 1)
im += bgm * warm * (ray * .62 + .34 * np.exp(-(d / 420) ** 2))[..., None]
im += bgm * warm * (blur(piz, 34) * .75)[..., None] + warm * (blur(piz, 110) * .04)[..., None]
hi = np.clip(im - .72, 0, 1) * piz[..., None]; im += np.dstack([blur(hi[..., i], 16) for i in range(3)]) * .25
sat = np.clip(im.max(-1) - im.min(-1) - .5, 0, 1)[..., None] * im * bgm; im += np.dstack([blur(sat[..., i], 18) for i in range(3)]) * .8
# embers
e = np.zeros((H, W, 3), np.float32); eb = Image.new('RGB', (W, H)); ef = Image.new('RGB', (W, H)); a, b = ImageDraw.Draw(eb), ImageDraw.Draw(ef)
for i in range(230):
    x, y = rg.normal(540, 330), rg.uniform(560, 1700); r = rg.choice([1.2, 1.8, 2.6, 3.8], p=[.4, .35, .18, .07]); l = rg.uniform(.4, 1)
    dx, dy = (x - cx) * .012, (y - cy) * .012 - 3; c = tuple(int(v * l) for v in (255, 190, 80)); q = b if i % 14 == 0 else a
    q.line((x, y, x + dx * r * .8, y + dy * r * .8), fill=c, width=max(1, round(r)))
E, F = [np.asarray(z, np.float32) / 255 for z in (eb, ef)]
g = lambda A: A + 1.6 * np.dstack([blur(A[..., i], 7) for i in range(3)])
im = im * (1 + piz[..., None] * np.array([.10, .04, 0])) + g(E) * bgm + g(F)
im *= (1 - .5 * np.clip((np.hypot((xx - 540) / 760, (yy - 1000) / 1150) - .62) / .6, 0, 1))[..., None]
im *= (1 - .6 * np.clip((yy - 1640) / 280, 0, 1))[..., None]
im *= (1 - .55 * np.clip((640 - yy) / 260, 0, 1) * (1 - obj))[..., None]
l = im.mean(-1, keepdims=True); im = np.clip(l + (im - l) * 1.14, 0, 1); im = im + .10 * (im * im * (3 - 2 * im) - im)
pic = Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8'))
# title: condensed heavy slanted caps, extruded, like the channel's best thumbnails
def title(pic, txt, cyc, h, c1, c2, gl, maxw):
    f = ImageFont.truetype(sys.argv[3], 400); bb = f.getbbox(txt); w0, h0 = bb[2] - bb[0], bb[3] - bb[1]
    m = Image.new('L', (w0 + 40, h0 + 40)); ImageDraw.Draw(m).text((20 - bb[0], 20 - bb[1]), txt, font=f, fill=255)
    sl = .20; m = m.transform((int(m.width + sl * m.height), m.height), Image.AFFINE, (1, sl, -sl * m.height, 0, 1, 0), 3)
    k = h / h0; w = min(maxw, m.width * k); m = m.resize((int(w), int(m.height * k)), 1)
    M = Image.new('L', (W, H)); M.paste(m, ((W - m.width) // 2, int(cyc - m.height / 2)))
    fat = M.filter(ImageFilter.MaxFilter(15)); ext = Image.new('L', (W, H))
    for i in range(0, 13): ext.paste(255, (i // 2, i), fat)
    A = np.asarray(pic, np.float32) / 255; mm = np.asarray(M, np.float32)[..., None] / 255; x = np.asarray(ext, np.float32)[..., None] / 255
    A = A + np.array(gl, np.float32) * blur(x[..., 0], 34)[..., None] * .55
    A = A * (1 - x) + np.array([.008, .02, .035]) * x
    t = np.clip((yy - (cyc - h / 2)) / h, 0, 1)[..., None]; col = np.array(c1) * (1 - t) + np.array(c2) * t
    ins = np.asarray(M.filter(ImageFilter.MinFilter(7)), np.float32)[..., None] / 255
    up = np.clip(mm - np.roll(ins, 3, 0), 0, 1); col = col + up * .35 * (1 - t)
    return Image.fromarray((np.clip(A * (1 - mm) + col * mm, 0, 1) * 255).astype('uint8'))
pic = title(pic, 'WHO GETS THE', 312, 104, (1, 1, 1), (.80, .88, .94), (.1, .2, .25), 640)
pic = title(pic, 'LAST SLICE?', 520, 236, (.45, 1, 1), (.0, .66, .86), (.0, .55, .75), 960)
pic.filter(ImageFilter.UnsharpMask(2, 45, 2)).save(sys.argv[4], quality=95, subsampling=0)
