# node anim.js W H R | python3 post.py W H R meta.json anton.woff out.mp4|sheet.jpg
import sys, json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
w, h, a = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; MT = json.load(open(sys.argv[4])); AN = sys.argv[5]; out = sys.argv[6]
fr = list(range(*map(int, a.split('-')))) if '-' in a else [int(x) for x in a.split(',')]
W, H, Q = 1080, 1920, 4; rg = np.random.default_rng(7)
E = [(rg.uniform(-420, 420), rg.uniform(0, 1100), rg.uniform(50, 170), rg.uniform(1.2, 3), rg.uniform(0, 6)) for _ in range(90)]
yy, xx = np.mgrid[0:H // Q, 0:W // Q].astype(np.float32) * Q
vig = 1 - .55 * np.clip((np.hypot((xx - 540) / 800, (yy - 960) / 1200) - .6) / .6, 0, 1)
F = lambda s: ImageFont.truetype(AN, max(8, int(s)))
def small(A): return np.asarray(Image.fromarray((np.clip(A, 0, 1) * 255).astype('uint8')).resize((W // Q, H // Q), 4), np.float32) / 255
def bl(A, r): return np.asarray(Image.fromarray((np.clip(A, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r / Q)), np.float32) / 255
def up(A):
    if A.ndim == 2: return np.asarray(Image.fromarray(A.astype(np.float32)).resize((W, H), 2))
    return np.dstack([up(A[..., i]) for i in range(3)])
def txt(im, s, x, y, size, col, rot=0, alpha=1, stroke=None):
    f = F(size); st = stroke if stroke is not None else max(3, int(size * .09)); b = f.getbbox(s, stroke_width=st); m = 30; T = Image.new('RGBA', (int(b[2] - b[0]) + 2 * m, int(b[3] - b[1]) + 2 * m))
    d = ImageDraw.Draw(T); d.text((m - b[0], m - b[1] + st * .8), s, font=f, fill=(0, 0, 0, 255), stroke_width=st, stroke_fill=(0, 0, 0, 255)); d.text((m - b[0], m - b[1]), s, font=f, fill=tuple(col) + (255,), stroke_width=st, stroke_fill=(8, 8, 14, 255))
    if rot: T = T.rotate(rot, expand=True, resample=3)
    if alpha < 1: T.putalpha(T.getchannel('A').point(lambda v: int(v * alpha)))
    x = min(max(x, T.width / 2 - 10), W - T.width / 2 + 10); im.paste(T, (int(x - T.width / 2), int(y - T.height / 2)), T)
ff = None if out.endswith('.jpg') else subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p {out}'.split(), stdin=subprocess.PIPE)
sheet = []; warm = np.array([1, .52, .12], np.float32)
for f in fr:
    t = f / 30; M = MT[f]; raw = np.frombuffer(sys.stdin.buffer.read(w * h * 4), np.uint8).reshape(h, w, 4)[::-1]; al = raw[..., 3]
    R = lambda A: np.asarray(Image.fromarray(A).resize((W, H), 1), np.float32) / 255
    im = R(raw[..., :3].copy()); gm = R(((al > 230) * 255).astype('uint8')); lm = R(((al > 170) & (al < 215)).astype('uint8') * 255); ch = R(((al > 100) & (al < 150)).astype('uint8') * 255); bg = np.clip(1 - ch - gm, 0, 1)[..., None]
    cx, cy, sc = M['g']; k = M['k']; op = M['open']; g = small(gm); u = max(sc, 60) / 270
    if k > 0:
        an = np.arctan2(yy - cy, xx - cx) + t * .10; d = np.hypot(xx - cx, yy - cy) / u
        ray = sum(np.clip(np.cos(an * n + p), 0, 1) ** 5 * q for n, p, q in [(9, .4, .5), (14, 1.9, .4), (23, 4., .35), (5, 2.2, .3)]) * np.exp(-d / (330 + 250 * op)) * np.clip(d / 180, 0, 1)
        im = im + (bg * .9 + .10) * warm * up((ray * (.30 + .75 * op) + (.20 + .45 * op) * np.exp(-(d / 380) ** 2)) * k + bl(g, 40 * u) * .45 * k)[..., None]
        im += warm * up(bl(g, 120) * .10 * k + bl(g * op, 70) * .5)[..., None]
    lo = small(im * lm[..., None]); im += up(bl(lo, 14)) * 1.1 + up(bl(lo, 40)) * .8
    e = Image.new('RGB', (W, H)); D = ImageDraw.Draw(e)
    if k > 0:
        for x, y, v, r, p in E:
            Y = cy + 150 * u - ((y + v * t) % 1100) * u; X = cx + (x + 22 * np.sin(t * 1.7 + p)) * u; l = (.45 + .55 * np.sin(t * 5 + p) ** 2) * min(1, k); D.line((X, Y, X + 4 * np.cos(t * 1.7 + p), Y - 4 * r), fill=tuple(int(c * l) for c in (255, 190, 80)), width=max(1, round(r)))
        e = np.asarray(e, np.float32) / 255; im += (e + 1.4 * up(bl(small(e), 8))) * bg
    if M['red']: im = im + np.array([.30, .0, .0]) * up(np.clip((np.hypot((xx - 540) / 620, (yy - 960) / 1000) - .55), 0, 1) * (.7 + .3 * np.sin(t * 22)))[..., None]
    im = im * up(vig)[..., None]; l = im.mean(-1, keepdims=True); im = np.clip(l + (im - l) * 1.12, 0, 1); im = im + .10 * (im * im * (3 - 2 * im) - im); im = im + (1 - im) * M['flash'] * np.array([1, .9, .65]) * .8
    P = Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8'))
    if M.get('rain'):
        L = Image.new('RGBA', (W, H)); D = ImageDraw.Draw(L); q = np.random.default_rng(1)
        for i in range(160):
            x0, y0, v, s = q.uniform(-200, W + 200), q.uniform(0, H), q.uniform(1500, 2600), q.uniform(.5, 1.4); y = (y0 + v * t) % (H + 200) - 100; x = x0 - (y) * .16; D.line((x, y, x - 14 * s, y + 80 * s), fill=(170, 205, 255, int(110 * M['rain'] * s / 1.4)), width=2)
        P.paste(L, (0, 0), L)
    if M.get('snow'):
        L = Image.new('RGBA', (W, H), (238, 245, 255, 0)); D = ImageDraw.Draw(L); q = np.random.default_rng(3); wd = M.get('wind', .3); n = int(260 * M['snow'])
        for i in range(n):
            x0, y0, z, p = q.uniform(0, W + 400), q.uniform(0, H), q.uniform(.35, 1.6) ** 1.6, q.uniform(0, 6); y = (y0 + (150 + 380 * wd) * z * t) % (H + 60) - 30; x = (x0 - 1500 * wd * z * t + 26 * np.sin(t * 1.4 + p) * z) % (W + 400) - 200; r = 2.3 * z + 1.2; k = 26 * wd * z; D.line((x, y, x + k, y - k * .35), fill=(235, 243, 255, int(min(1, .45 + .3 * z) * 215)), width=max(2, round(r * 2))); D.ellipse((x - r, y - r, x + r, y + r), fill=(240, 246, 255, int(min(1, .45 + .3 * z) * 225)))
        L = L.filter(ImageFilter.GaussianBlur(1.1)); P.paste(L, (0, 0), L)
    if M.get('conf') is not None:
        D = ImageDraw.Draw(P); q = np.random.default_rng(2); c = M['conf']
        for i in range(170):
            sd = 1 if i % 2 else -1; x0, vx, vy, p, col = 540 - sd * 580, sd * q.uniform(120, 1050), q.uniform(-2300, -900), q.uniform(0, 6), [(255, 205, 60), (60, 225, 245), (255, 70, 110), (120, 255, 120), (190, 120, 255)][i % 5]
            x = x0 + vx * (1 - np.exp(-c * 1.4)) / 1.4; y = 1450 + vy * (1 - np.exp(-c * 1.6)) / 1.0 + 260 * c * c; w2, h2 = 11 * abs(np.cos(c * 7 + p)) + 3, 17; r = c * 5 + p; dx, dy = np.cos(r), np.sin(r); D.polygon([(x + dx * w2 - dy * h2, y + dy * w2 + dx * h2), (x - dx * w2 - dy * h2, y - dy * w2 + dx * h2), (x - dx * w2 + dy * h2, y - dy * w2 - dx * h2), (x + dx * w2 + dy * h2, y + dy * w2 - dx * h2)], fill=col)
    if M.get('dark'): P = P.point(lambda v, k=1 - M['dark']: int(v * k))
    for o in M['ov']:
        if o['k'] == 'z': txt(P, 'Z', o['x'], o['y'], o['s'], (170, 215, 255), -12, max(0, o['a']), max(1, int(o['s'] * .07)))
        elif o['k'] == 'sign': txt(P, o['tx'], o['x'], o['y'], o['s'], o['c'], o.get('r', 0), o.get('a', 1), max(1, int(o['s'] * .07)))
        elif o['k'] == 'pop': txt(P, o['tx'], o['x'], o['y'], o['s'], o['c'], o['r'], o['a'])
        else:
            f1 = F(o.get('fs', 104) * o['s']); b = f1.getbbox(o['tx']); bw, bh = b[2] - b[0] + 90, b[3] - b[1] + 70; x, y = min(max(o['x'], bw / 2 + 30), W - bw / 2 - 30), max(o.get('ymin', 440), o['y'] - bh / 2); D = ImageDraw.Draw(P); tx = min(max(o['x'], x - bw / 2 + 80), x + bw / 2 - 80); tip = [(tx - 40, y + bh / 2 - 8), (tx + 40, y + bh / 2 - 8), (tx + 5, y + bh / 2 + 62)]
            D.rounded_rectangle((x - bw / 2 - 8, y - bh / 2 - 8, x + bw / 2 + 8, y + bh / 2 + 8), 44, fill=(8, 8, 14)); D.polygon([(tip[0][0] - 12, tip[0][1]), (tip[1][0] + 12, tip[1][1]), (tip[2][0], tip[2][1] + 18)], fill=(8, 8, 14)); D.rounded_rectangle((x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2), 38, fill=(255, 255, 255)); D.polygon(tip, fill=(255, 255, 255)); D.text((x - (b[0] + b[2]) / 2, y - (b[1] + b[3]) / 2), o['tx'], font=f1, fill=(225, 25, 60))
    if ff: ff.stdin.write(P.tobytes())
    elif 'cover' in out: P.save(out, quality=97)
    else: sheet.append(P.resize((360, 640), 1))
if ff: ff.stdin.close(); ff.wait()
elif 'cover' not in out:
    o = Image.new('RGB', (360 * 5, 640 * ((len(sheet) + 4) // 5)))
    for i, z in enumerate(sheet): o.paste(z, (i % 5 * 360, i // 5 * 640))
    o.save(out, quality=88)
