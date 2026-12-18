"""THE WATER IS RISING SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; r = np.random.default_rng(5); NS = 25; STH = 0.4; GO, TOP = 1.0, 19.4
cl = lambda v, a=0, b=1: max(a, min(b, v)); ease = lambda t: (2*t*t if t < .5 else 1 - (-2*t+2)**2/2)
def yOf(s):
    if s <= 0: return 0
    i = int(s); fr = s - i; return STH * (i + ease(cl((fr - 0.35) / 0.3)))
def waterY(t): return -0.7 if t < 1.5 else min(-0.7 + 0.55 * (t - 1.5) - 0.5 * cl((t - 1.5) / 2.5), NS * STH - 1.15)
fameS = lambda t: 0 if t < GO else 2.4 * (min(t, 3.0) - GO)
def moneyS(t):
    if t < GO: return 0
    a = min(t, 7.0) - GO; return 1.25 * a - 0.04 * a * a
def caught(f):
    t = 1.5
    while t < 22:
        if waterY(t) > yOf(f(t)) + 0.25: return t
        t += 0.01
FC, MC = caught(fameS), caught(moneyS); print('caught', FC, MC)
n = int(T * SR); tt = np.arange(n) / SR
lvl = np.clip((tt - 1.0) / 3, 0, 1) * (1 - np.clip((tt - TOP) / 1.5, 0, 1) * 0.7)
put(0, lowpass(bandnoise(n, 60, 1200), 500) * lvl * (0.8 + 0.2 * np.sin(tt * 1.7)), 0.16)        # rushing water
put(0, lowpass(bandnoise(n, 30, 200), 90), 0.08)
put(1.4, whoosh(2.0, 200, 1500), 0.3); put(1.4, hit(1.2, 40), 0.5)                                   # flood breaks in
for k in range(30): put(2 + r.random() * 18, blip(900 + 900 * r.random(), 0.04), 0.05, r.random() - 0.5)    # drips
for t0 in np.arange(GO, 3.0, 0.2): put(t0, step(0.8), 0.12, 0.1)
for k in range(5): put(3.4 + 0.7 * k, shutter(), 0.3, 0.1)                                         # selfie clicks
for t0 in np.arange(GO, 7.0, 0.42): put(t0, step(1.2), 0.15, 0.25); put(t0 + 0.1, scrape(0.25), 0.06, 0.25)   # heavy bag drag
put(7.2, pant(1.5), 0.18, 0.25)
for c in (FC, MC): put(c, splash(), 0.6); put(c, hit(0.5, 55), 0.4); put(c + 0.15, moan(0.9, 120, int(c)), 0.15)
for k in range(6): put(MC + 0.1 + 0.08 * k, coin(), 0.12, 0.3)
tt0 = GO
while tt0 < TOP: put(tt0, step(0.9), 0.22, -0.2); tt0 += 0.73
put(9.0, breath(0.8, 1), 0.13); put(14.5, breath(0.9, 2), 0.13)
m = int(3.0 * SR); u = np.arange(m) / SR; put(TOP - 3.0, bandnoise(m, 200, 4000) * (u / 3.0) ** 2, 0.12)
put(TOP, hit(1.8, 42), 0.8); put(TOP, chime(392, 3.5), 0.25); put(TOP + 0.2, chime(784, 3.0), 0.15); put(TOP + 0.4, chime(1047, 2.5), 0.1)
mix = fx[:n] * 0.85; i0 = int(21.4 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
