# node anim.js W H a-b | python3 animpost.py W H a-b out.mp4   (or f,f,f and a .jpg contact sheet)
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
w, h = int(sys.argv[1]), int(sys.argv[2]); a = sys.argv[3]; out = sys.argv[4]
fr = list(range(*map(int, a.split('-')))) if '-' in a else [int(x) for x in a.split(',')]
W, H, N = 1080, 1920, 240; Q = 4; rg = np.random.default_rng(7)
E = [(rg.uniform(40, 1040), rg.uniform(0, 1300), rg.uniform(60, 200), rg.uniform(1.2, 3), rg.uniform(0, 6)) for _ in range(120)]
yy, xx = np.mgrid[0:H // Q, 0:W // Q].astype(np.float32) * Q
vig = np.clip(1 - .5 * np.clip((np.hypot((xx - 540) / 760, (yy - 1000) / 1150) - .62) / .6, 0, 1), 0, 1) * (1 - .6 * np.clip((yy - 1640) / 280, 0, 1))
def small(A): return np.asarray(Image.fromarray((np.clip(A, 0, 1) * 255).astype('uint8')).resize((W // Q, H // Q), 4), np.float32) / 255
def bl(A, r): return np.asarray(Image.fromarray((np.clip(A, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r / Q)), np.float32) / 255
def up(A):
    if A.ndim == 2: return np.asarray(Image.fromarray(A).resize((W, H), 2))
    return np.dstack([up(A[..., i]) for i in range(3)])
ff = None if out.endswith('.jpg') else subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p {out}'.split(), stdin=subprocess.PIPE)
sheet = []; warm = np.array([1, .50, .10], np.float32); cx, cy = 540, 960
for f in fr:
    t = f / 30; raw = np.frombuffer(sys.stdin.buffer.read(w * h * 4), np.uint8).reshape(h, w, 4)[::-1]
    im = np.asarray(Image.fromarray(raw[..., :3].copy()).resize((W, H), 1), np.float32) / 255 - .012; m = np.asarray(Image.fromarray(raw[..., 3].copy()).resize((W, H), 1), np.float32) / 255
    mp = np.asarray(Image.fromarray(((raw[..., 3] > 200) * 255).astype('uint8')).resize((W, H), 1), np.float32) / 255; bg = np.clip(1 - m * 2, 0, 1)[..., None]
    ps = small(mp); s = ps.sum(); k = min(1, s / 3500)
    if s > 20: cx, cy = .7 * cx + .3 * (ps * xx).sum() / s, .7 * cy + .3 * (ps * yy).sum() / s
    an = np.arctan2(yy - cy, xx - cx) + t * .12; d = np.hypot(xx - cx, yy - cy)
    ray = sum(np.clip(np.cos(an * n + p), 0, 1) ** 5 * q for n, p, q in [(9, .4, .5), (14, 1.9, .4), (23, 4., .35), (5, 2.2, .3)]) * np.exp(-d / 430) * np.clip(d / 200, 0, 1)
    gl = (ray * .62 + .34 * np.exp(-(d / 420) ** 2)) * k + bl(ps, 34) * .75; im = im + bg * warm * up(gl)[..., None]
    lo = small(im * bg); sat = np.clip(lo.max(-1) - lo.min(-1) - .5, 0, 1)[..., None] * lo; im += up(bl(sat, 18)) * .8
    e = Image.new('RGB', (W, H)); D = ImageDraw.Draw(e)
    for x, y, v, r, p in E:
        Y = 1650 - (y + v * t) % 1300; X = x + 22 * np.sin(t * 1.7 + p); l = (.45 + .55 * np.sin(t * 5 + p) ** 2) * (.35 + .65 * k); D.line((X, Y, X + 5 * np.cos(t * 1.7 + p), Y - 4 * r), fill=tuple(int(c * l) for c in (255, 190, 80)), width=max(1, round(r)))
    e = np.asarray(e, np.float32) / 255; im += (e + 1.5 * up(bl(small(e), 8))) * bg
    im = im * (1 + mp[..., None] * np.array([.10, .04, 0], np.float32)) * up(vig.astype(np.float32))[..., None]; l = im.mean(-1, keepdims=True); im = l + (im - l) * 1.14; im = np.clip(im, 0, 1)
    if t > 7.6: im = im * (1 - (t - 7.6) / .37)
    im = (np.clip(im, 0, 1) * 255).astype('uint8')
    if ff: ff.stdin.write(im.tobytes())
    else: sheet.append(Image.fromarray(im).resize((360, 640), 1))
if ff: ff.stdin.close(); ff.wait()
else:
    o = Image.new('RGB', (360 * 5, 640 * ((len(sheet) + 4) // 5)))
    for i, z in enumerate(sheet): o.paste(z, (i % 5 * 360, i // 5 * 640))
    o.save(out, quality=90)
