"""THE LAST 10 SECONDS SFX only (24 s). Bright foley + crowd; nothing below ~250 Hz. usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 24.0; n = int(T * SR); T_X = 17.6; T_LAND = T_X + 0.62; T_VIC = 20.5; T_UP0 = 19.7
cl = lambda v, a=0, b=1: max(a, min(b, v)); lerp = lambda a, b, t: a + (b - a) * t; prog = lambda t, a, b: cl((t - a) / (b - a))
ease = lambda t: (2 * t * t if t < .5 else 1 - (-2 * t + 2) ** 2 / 2) if 0 < t < 1 else cl(t)
slowF = lambda t: 1 - 0.62 * prog(t, 12.9, 13.4) * (1 - prog(t, 18.6, 19.1))
vH = lambda t: (6.6 + 1.0 * prog(t, 13, 16)) * slowF(t)
vB = lambda t: lerp(6.7, 5.6, ease(prog(t, 10.6, 12.6))) * slowF(t) * (1 - prog(t, T_X + 0.6, T_X + 2.2))
vA = lambda t: lerp(6.4, 0, ease(prog(t, 3.8, 6.8)))
DT = 1 / 200
def steps(v, off, t_end):
    out = []; x = off; last = None
    for i in range(int(t_end / DT)):
        t = i * DT; x += v(t) * DT; k = int(np.floor((x + 200) / 1.7))
        if last is not None and k != last: out.append(t)
        last = k
    return out
hp = lambda x, f: x - lowpass(x, f)
def foot(seed, g=1.0):
    r = np.random.default_rng(seed); m = int(0.09 * SR); u = np.arange(m) / SR
    return (bandnoise(m, 600, 5000) * np.exp(-u * 70) + bandnoise(m, 3000, 9000) * np.exp(-u * 140) * 0.4) * g * (0.8 + 0.4 * r.random())
def puff(seed, dur=0.28):
    m = int(dur * SR); return bandpass(bandnoise(m, 500, 4000), 700, 3200) * np.sin(np.linspace(0, np.pi, m)) ** 2
def click():
    m = int(0.03 * SR); u = np.arange(m) / SR; return bandnoise(m, 2500, 10000) * np.exp(-u * 300)
def shutter2(): a = click(); return np.concatenate([a, np.zeros(int(0.05 * SR)), a * 0.7])
# ---- crowd bed: broadband chatter/roar, rising; muffled during slow-mo
m = n; u = np.arange(m) / SR; crowd = bandpass(bandnoise(m, 300, 5000), 400, 3500)
for j in range(6): crowd += bandpass(bandnoise(m, 600, 3000), 700 + j * 300, 900 + j * 300) * (0.5 + 0.5 * np.sin(u * (2.3 + j * 0.7) + j)) * 0.4
crowd /= np.abs(crowd).max()
lvl = np.array([0.45 + 0.35 * prog(t, 0, 12) for t in u[::441]]); lvl = np.interp(u, u[::441], lvl)
slow = np.interp(u, u[::441], np.array([1 - slowF(t) for t in u[::441]]) / 0.62)
muff = lowpass(crowd, 900); muff = hp(muff, 300)
bed = crowd * (1 - slow) + muff * slow * 1.2
roar = np.interp(u, u[::441], np.array([prog(t, T_X, T_X + 0.3) * (1 - prog(t, 22.5, 24)) for t in u[::441]]))
put(0, bed * lvl * (1 - roar) + crowd * roar * 1.3, 0.16)
# ---- footsteps for each runner
XH0 = -sum(vH(i * DT) * DT for i in range(int(T_X / DT))); XB0 = -0.55 - sum(vB(i * DT) * DT for i in range(int(T_X / DT)))
for j, t0 in enumerate(steps(vH, XH0, 17.2)): put(t0, foot(j, 1.0), 0.28 * (1.3 if t0 > 13 else 1), 0.25)
for j, t0 in enumerate(steps(vB, XB0 + 0.7, T_X + 2.0)): put(t0, foot(100 + j, 0.8), 0.18, -0.1)
for j, t0 in enumerate(steps(vA, XH0 - 0.4 + 1.3, 6.9)): put(t0, foot(200 + j, 0.7), 0.13, -0.4)
# ---- breathing (hero) — faster normal, slow & loud in slow-mo
t0 = 0.5
while t0 < 17.3:
    sm = 1 - slowF(t0); put(t0, puff(int(t0 * 10), 0.22 + 0.25 * sm), 0.1 + 0.2 * sm, 0.15); t0 += 0.45 + 0.6 * sm
# I'M DONE panting when he stops
for k in range(8): put(6.9 + k * 0.42, puff(300 + k, 0.3), 0.1, -0.4)
# ---- slow-mo entry: reverse whoosh swell
m = int(1.2 * SR); u2 = np.arange(m) / SR; put(11.8, bandnoise(m, 1500, 9000) * (u2 / 1.2) ** 3, 0.25)
put(12.95, whoosh(0.6, 800, 6000), 0.3)
# camera clicks from the stands near the end
rng2 = np.random.default_rng(5)
for k in range(26): tt = 14.5 + rng2.random() * 6.5; put(tt, shutter2(), 0.05 + 0.05 * rng2.random(), rng2.random() * 2 - 1)
# ---- the dive
put(T_X - 0.55, whoosh(0.7, 900, 7000), 0.45, 0.2)
m = int(0.12 * SR); u3 = np.arange(m) / SR; put(T_X, bandnoise(m, 1500, 9000) * np.exp(-u3 * 40), 0.5)   # tape snap
put(T_X, chime(1568, 1.2) * 0.4, 0.2)
m = int(0.6 * SR); u4 = np.arange(m) / SR; put(T_LAND, bandnoise(m, 700, 6000) * np.exp(-u4 * 6), 0.35, 0.2)   # slide on the track
for k in range(6): put(T_X + 0.1 + k * 0.08, shutter2(), 0.12, rng2.random() * 2 - 1)
# ---- victory
for j, f in enumerate([523, 659, 784, 1047, 1319]): put(T_VIC + 0.06 * j, chime(f, 2.5), 0.12)
m = int(3.0 * SR); u5 = np.arange(m) / SR; put(T_VIC + 0.1, bandpass(bandnoise(m, 3000, 10000), 4000, 9000) * np.exp(-u5 * 0.9) * (0.6 + 0.4 * np.sin(u5 * 23) ** 2), 0.05)
mix = fx[:n] * 0.85; mix = np.stack([hp(mix[:, 0], 220), hp(mix[:, 1], 220)], 1); i0 = int((T - 0.8) * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
