"""WINTER ARC 30 s SFX (transformation; drops at 5 s and 23 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 30.0; r = np.random.default_rng(9); D1, D2 = 5.0, 23.0
def snowstep(g=1.0):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    return (bandnoise(n, 900, 6000) * np.exp(-tt * 30) * (0.6 + 0.4 * (r.random(n) > 0.7)) + np.sin(2 * np.pi * 85 * tt) * np.exp(-tt * 40) * 0.6) * g
def wind(d, lo=300, hi=1500):
    n = int(d * SR); tt = np.arange(n) / SR; return bandpass(bandnoise(n, 150, 4000), lo, hi) * (0.6 + 0.4 * np.sin(tt * 1.3) * np.sin(tt * 0.7 + 1))
def exhale(g=1.0, d=0.35):
    n = int(d * SR); tt = np.arange(n) / SR; return bandpass(bandnoise(n, 400, 5000), 700, 3500) * np.minimum(1, tt / 0.03) * np.exp(-tt * 3 / d) * g
def chatter(d):
    n = int(d * SR); tt = np.arange(n) / SR; y = np.zeros(n)
    for c in np.arange(0, d, 0.045): i = int(c * SR); m = min(n - i, int(0.012 * SR)); y[i:i + m] += bandnoise(m, 2500, 7000) * np.exp(-np.arange(m) / SR * 400)
    return y
def steam(d):
    n = int(d * SR); tt = np.arange(n) / SR; return bandnoise(n, 3000, 11000) * np.minimum(1, tt / 0.08) * np.exp(-tt * 0.8)
def beat(g=1.0):
    n = int(0.3 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 18) * g
put(0, wind(T), 0.14)
put(0.1, chatter(2.0), 0.08); put(0.3, exhale(0.8, 0.6), 0.22); put(1.3, exhale(0.8, 0.6), 0.22)
for k in (2.65, 3.65): put(k, exhale(1.0, 0.5), 0.3); put(k - 0.05, snowstep(0.5), 0.25)
put(4.7, thud(), 0.5); put(4.72, crunch(1), 0.35); put(4.8, exhale(1.2, 0.8), 0.25)
for c in (2.2, 7, 9, 11, 13, 15, 17, 19): put(c - 0.12, whoosh(0.25, 500, 4000), 0.16)
def page():
    n = int(0.25 * SR); tt = np.arange(n) / SR; return bandpass(bandnoise(n, 1500, 9000), 2000, 7000) * np.sin(np.pi * tt / 0.25) ** 2
for k in np.arange(5, 7, 1 / 2.9): put(k, snowstep(1.0), 0.5, r.random() - 0.5)
for k in np.arange(5, 7, 0.7): put(k, exhale(0.8), 0.15)
for k in np.arange(7, 9 - 1e-6, 0.9): put(k + 0.4, exhale(1.2), 0.3); put(k + 0.85, clank(1300), 0.08)   # bench
put(9.4, page(), 0.35); put(10.4, page(), 0.3)                                                          # reading
for k in np.arange(11, 13 - 1e-6, 1.0): put(k + 0.45, exhale(1.3, 0.45), 0.32); put(k + 0.95, clank(1100), 0.07)   # squat
put(13, clank(1500), 0.3)
for k in np.arange(13, 15 - 1e-6, 0.8): put(k + 0.36, exhale(1.2), 0.3); put(k, whoosh(0.35, 300, 1500), 0.08)   # pull-ups
for k in np.arange(15, 17 - 1e-6, 0.8): put(k + 0.36, exhale(1.0, 0.3), 0.28)   # curls
for k in np.arange(17, 19 - 1e-6, 1 / 2.6): put(k + 0.2, whoosh(0.18, 1500, 6000), 0.18); put(k + 0.38, snowstep(0.6), 0.3)   # jump rope
put(19, wind(4.0, 200, 2500), 0.55); put(19.4, exhale(1.0, 1.0), 0.2)
for k in np.arange(21.0, 22.8, 0.5): put(k, beat(1.0), 0.5); put(k + 0.18, beat(0.6), 0.4)
m = int(1.3 * SR); tt = np.arange(m) / SR; put(21.48, lowpass(bandnoise(m, 80, 3000), 2000) * (tt / 1.3) ** 2, 0.45); put(22.0, roar(0.75, 85, 3, 0.4), 0.25)
for d, g in ((D1, 0.8), (D2, 1.3)): put(d, hit(1.8, 38), 0.9 * g); put(d, fire(1.6), 0.45 * g); put(d + 0.03, crunch(2), 0.25)
put(D2, steam(5.5), 0.3); put(D2 + 0.02, chime(1175, 1.8), 0.15); put(D2, whoosh(1.0, 3000, 300), 0.3)
for k in np.arange(24, 29, 1.0): put(k, exhale(0.9, 0.7), 0.18)
n = int(T * SR); mix = fx[:n] * 0.85
for a, b in ((4.78, 5.0), (22.78, 23.0)): mix[int(a * SR):int(b * SR)] *= 0.2
i0 = int(29.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
