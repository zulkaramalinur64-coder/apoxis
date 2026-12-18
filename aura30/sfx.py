"""AURA SFX (30 s). usage: python3 sfx.py music.wav|x out.wav   (x = SFX only)"""
import sys, os, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 30.0; r = np.random.default_rng(3)
CH = [[0, 1.0, 'IDLE', 1], [1.0, 3.0, 'IGNITE', 0.5], [3.0, 5.0, 'DRIB', 0.5], [5.0, 9.0, 'CROSS', 0.5], [9.0, 11.0, 'AROUND', 0.5], [11.0, 13.0, 'FAST', 0.25],
      [13.0, 15.0, 'CROSS', 0.5], [15.0, 17.0, 'FREEZE', 0.5], [17.0, 19.0, 'CROSS', 0.5], [19.0, 21.0, 'SPIN', 2], [21.0, 22.0, 'DRIB', 0.25], [22.0, 22.78, 'FAST', 0.125],
      [22.78, 23.0, 'HOLDUP', 1], [23.0, 27.0, 'CROSS', 0.5], [27.0, 30.0, 'FINAL', 1]]
def bounce(g=1.0):                      # basketball on asphalt: low thump + rubbery slap + short ring
    n = int(0.25 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * (95 + 60 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 28) + bandnoise(n, 800, 4000) * np.exp(-tt * 90) * 0.5 + np.sin(2 * np.pi * 410 * tt) * np.exp(-tt * 35) * 0.15
    return s * g
def fire(d):
    n = int(d * SR); tt = np.arange(n) / SR; return lowpass(bandnoise(n, 60, 2500), 1400) * np.minimum(1, tt / 0.05) * np.exp(-tt * 2.5)
def zap():
    n = int(0.18 * SR); tt = np.arange(n) / SR; return bandnoise(n, 2000, 9000) * np.exp(-tt * 30) * (0.5 + 0.5 * np.sign(np.sin(tt * 900)))
def squeak():
    n = int(0.12 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(1900 + 900 * np.sin(tt * 60)) / SR) * np.exp(-tt * 25) * np.minimum(1, tt / 0.01)
for t0, t1, mv, per in CH:
    k = 0
    while t0 + per * (k + 0.5) < t1 - 1e-6:
        th = t0 + per * (k + 0.5)
        if mv in ('DRIB', 'FAST', 'CROSS'): put(th, bounce(0.9 if mv != 'FAST' else 0.7), 0.6, -0.1 + 0.2 * r.random())
        if mv == 'CROSS': put(th - 0.1, whoosh(0.2, 600, 3500), 0.15, 0.3 if k % 2 else -0.3); put(t0 + per * (k + 0.9), squeak(), 0.1, r.random() - 0.5)
        if mv == 'AROUND': put(t0 + per * k, whoosh(0.45, 300, 2500), 0.18)
        k += 1
for i, d in enumerate([1.0, 1.5, 2.0]): put(d, fire(1.2), 0.5, [-0.5, 0, 0.5][i]); put(d, hit(0.4, 60), 0.35)
for k in range(4): put(15.0 + 0.5 * k, hit(0.3, 75), 0.55); put(15.0 + 0.5 * k, zap(), 0.2); put(15.0 + 0.5 * k, whoosh(0.15, 1500, 6000), 0.15)
for d in (19.0, 27.0):                  # ball spinning on the finger
    n = int(2.0 * SR); tt = np.arange(n) / SR; put(d, bandnoise(n, 1500, 5000) * (0.5 + 0.5 * np.sin(tt * 2 * np.pi * 14)) * np.minimum(1, tt / 0.3) * np.minimum(1, (2 - tt) / 0.5), 0.07)
m = int(1.75 * SR); tt = np.arange(m) / SR; put(21.0, lowpass(bandnoise(m, 80, 3000), 2000) * (tt / 1.75) ** 2, 0.35)        # aura charge
for d, g in ((5.0, 1.0), (23.0, 1.25)):
    put(d, hit(1.8, 38), 0.9 * g); put(d, fire(1.6), 0.6 * g); put(d, zap(), 0.3); put(d + 0.03, crunch(2), 0.25)
for b in np.arange(5.5, 19, 2.0): put(b, zap(), 0.08, r.random() - 0.5)
for b in np.arange(23.5, 29, 1.0): put(b, zap(), 0.1, r.random() - 0.5)
n = int(T * SR); fxm = fx[:n].copy()
if os.path.exists(sys.argv[1]):
    with wave.open(sys.argv[1]) as w: mus = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float64) / 32767
    mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n]; mix = mus * 0.8 + fxm * 0.6
else: mix = fxm * 0.85
i0 = int(29.0 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fxm).max()), 3))
