"""THE LAST SLICE — SFX only (26 s). Crisp foley, cartoon accents, nothing below ~250 Hz. usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 26.0; n = int(T * SR)
cl = lambda v, a=0, b=1: max(a, min(b, v)); lerp = lambda a, b, t: a + (b - a) * t
def lk(K, t):
    if t <= K[0][0]: return K[0][1]
    for i in range(1, len(K)):
        if t <= K[i][0]: return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))
    return K[-1][1]
T_GO, T_BAN, T_SLIP, T_SLID, T_UP, T_BRK, T_OUCH, T_HOP1, T_TOP, T_DIVE, T_BONK, T_FLOOR = 2.6, 3.6, 4.4, 5.4, 6.1, 8.0, 8.8, 10.4, 16.5, 16.9, 17.6, 18.25
T_SNATCH, T_GULP, T_DOOR, T_POINT = 17.45, 20.9, 22.6, 23.9
KB = [[0, 0], [T_GO, 0], [T_SLIP, 4.6], [T_SLID, 1.8], [T_UP, 1.8], [7.7, 5.6], [8.3, 5.6], [11.0, 12.4], [12.8, 16.4], [T_TOP, 28]]
KL = [[0, 0], [T_GO, 0], [3.3, 1.6], [3.9, 1.6], [6.0, 6.4], [T_OUCH, 12.4], [T_HOP1, 12.9], [11.0, 14.0], [12.8, 16.4], [T_TOP, 28]]
hp = lambda x, f: x - lowpass(x, f)
def foot(seed, g=1.0):
    r = np.random.default_rng(seed); m = int(0.08 * SR); u = np.arange(m) / SR
    return (bandnoise(m, 700, 5000) * np.exp(-u * 80) + bandnoise(m, 3000, 9000) * np.exp(-u * 150) * 0.4) * g * (0.8 + 0.4 * r.random())
def crossings(K, t0, t1, skip=()):
    out = []; last = None; t = t0
    while t < t1:
        s = lk(K, t); k = int(np.floor(s))
        if last is not None and k > last and not any(a <= t < b for a, b in skip): out.append((t, k))
        last = k if last is None else max(last, k); t += 0.005
    return out
def burst(dur, lo, hi, dec): m = int(dur * SR); u = np.arange(m) / SR; return bandnoise(m, lo, hi) * np.exp(-u * dec)
def squeak(f0, f1, dur): s = sine(f0, f1, dur); return s * np.sin(np.linspace(0, np.pi, len(s))) ** 0.5
def yelp(f0=1100, dur=0.35):
    m = int(dur * SR); u = np.arange(m) / SR; f = f0 * (1 + 0.25 * np.exp(-u * 12)) * (1 - 0.3 * u / dur) * (1 + 0.04 * np.sin(2 * np.pi * 9 * u))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(k * ph) / k for k in range(1, 5)); return bandpass(y, 600, 5000) * env(m, 0.01, dur, 2.5)
def bonk():
    m = int(0.5 * SR); u = np.arange(m) / SR
    y = np.sin(2 * np.pi * 1180 * u) * np.exp(-u * 22) + 0.6 * np.sin(2 * np.pi * 1770 * u) * np.exp(-u * 30) + 0.4 * np.sin(2 * np.pi * 620 * u * (1 - 0.3 * u)) * np.exp(-u * 14)
    return y + bandnoise(m, 1500, 8000) * np.exp(-u * 120) * 0.6
def chomp(): return burst(0.09, 1500, 7000, 45)
def gulp():
    m = int(0.32 * SR); u = np.arange(m) / SR; f = 900 - 500 * (u / 0.32); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u / 0.32) ** 1.5
    return bandpass(y + 0.3 * bandnoise(m, 800, 3000) * np.sin(np.pi * u / 0.32), 350, 4000)
def creak(dur=0.7):
    m = int(dur * SR); u = np.arange(m) / SR; f = 1000 + 400 * np.sin(2 * np.pi * 1.3 * u) + 150 * np.sin(2 * np.pi * 23 * u)
    y = 2 * ((np.cumsum(f) / SR) % 1) - 1; return bandpass(y, 700, 4000) * np.sin(np.pi * u / dur) ** 0.6 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * u) ** 2)
def sparkle(seed, dur=0.5):
    r = np.random.default_rng(seed); out = np.zeros(int(dur * SR))
    for k in range(5): c = chime(2400 + 1600 * r.random(), 0.3) * 0.3; o = int(r.random() * (dur - 0.3) * SR); out[o:o + len(c)] += c
    return out
# ---- ONLY footsteps (user request): brothers on their stairs, landing run, hops, mom, light dog paws
for j, (t0, k) in enumerate(crossings(KB, T_GO, T_TOP, skip=[(T_SLIP, T_UP + 0.05), (7.7, 8.3)])): put(t0, foot(j, 1.0), 0.3, -0.25)
for j, (t0, k) in enumerate(crossings(KL, T_GO, T_TOP, skip=[(3.3, 3.9), (T_OUCH, T_HOP1)])): put(t0, foot(500 + j, 0.8), 0.26, 0.25)
for k in range(int((T_DIVE - T_TOP) / 0.1)): put(T_TOP + k * 0.1, foot(900 + k), 0.28)
t0 = T_OUCH + 0.25
while t0 < T_HOP1: put(t0, foot(int(t0 * 100), 0.7), 0.22, 0.2); t0 += 0.35
for k in range(4): put(2.7 + k * 0.26, foot(800 + k, 0.8), 0.18, -0.5)
for k in range(4): put(T_DOOR + 0.35 + k * 0.24, foot(700 + k, 0.9), 0.26, 0.4)
t0 = 1.0
while t0 < 16.0: put(t0, burst(0.025, 3000, 9000, 200), 0.05, 0.6); t0 += 0.25
mix = fx[:n] * 0.85; mix = np.stack([hp(mix[:, 0], 220), hp(mix[:, 1], 220)], 1); i0 = int((T - 0.8) * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
