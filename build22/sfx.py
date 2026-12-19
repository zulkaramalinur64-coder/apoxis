"""SCROLLING vs BUILDING SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; n = int(T * SR); T_ROOF, T_LIGHT, T_DEAD = 15.4, 17.0, 16.4; WL, RR = -0.4, 0.4
put(0, lowpass(bandnoise(n, 30, 300), 110), 0.06)
def ph(t):
    a, b = 1.2, 4.0
    if t < 0.8: return 0
    p = a * (t - 0.8); p += (b - a) * (0 if t < 3 else (t - 3) ** 2 / 16 if t < 11 else 4 + (t - 11)); return p
ts = np.arange(0.8, 17, 0.002); P = np.array([ph(x) for x in ts]); cnt = 0
for i in range(1, len(ts)):
    if np.floor(P[i]) > np.floor(P[i - 1]) and cnt < 39:
        cnt += 1; t0 = ts[i]; put(t0, clank(700 + 60 * (cnt % 5)), 0.16, RR); put(t0, thud(), 0.1, RR); put(t0 - 0.25, scrape(0.15), 0.04, RR)
# scroller: swipes + notification blips, then phone dies
rng2 = np.random.default_rng(3)
for t0 in np.arange(1.0, T_DEAD, 0.45): put(t0 + rng2.uniform(0, 0.1), whoosh(0.12, 2500, 5000), 0.03, WL)
for t0 in np.sort(rng2.uniform(1.5, T_DEAD - 0.5, 26)): put(t0, blip(1400 + 400 * rng2.integers(0, 3), 0.07), 0.06, WL)
m = int(0.8 * SR); u = np.arange(m) / SR; put(T_DEAD - 0.05, np.sin(2 * np.pi * np.cumsum(700 * np.exp(-u * 3)) / SR) * np.exp(-u * 2.5), 0.2, WL)
put(T_DEAD + 0.6, breath(0.5, 2), 0.1, WL)
# roof + lights
put(T_ROOF, whoosh(0.4, 3000, 400), 0.2, RR); put(T_ROOF + 0.3, hit(0.9, 55), 0.55, RR)
m = int(3 * SR); u = np.arange(m) / SR; put(T_LIGHT - 3, bandnoise(m, 300, 6000) * (u / 3) ** 3, 0.1)
put(T_LIGHT, hit(2.0, 42), 0.85); put(T_LIGHT, tick(), 0.3, RR)
for j, f in enumerate([523, 659, 784, 1047, 1319]): put(T_LIGHT + 0.08 * j, chime(f, 3.0), 0.16)
m = int(4.5 * SR); u = np.arange(m) / SR; put(T_LIGHT + 0.1, np.sin(2 * np.pi * 110 * u) * 0.5 * np.minimum(1, u * 3) * np.exp(-u * 0.4), 0.06, RR)
mix = fx[:n] * 0.85; i0 = int(21.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
