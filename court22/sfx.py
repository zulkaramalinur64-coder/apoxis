"""NIGHT COURT SFX (23 s, 140 BPM grid). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 23.0; r = np.random.default_rng(4); BEAT = 60 / 140; T0 = 0.192; Bk = lambda k: T0 + k * BEAT; D1, D2 = Bk(8), Bk(48)
CH = [[-1, 4, 'IDLE', 1], [4, 8, 'DRIB', 2], [8, 16, 'DRIB', 1], [16, 24, 'CROSS', 1], [24, 28, 'AROUND', 1], [28, 32, 'FAST', 0.5], [32, 36, 'CROSS', 1], [36, 40, 'FREEZE', 1], [40, 47, 'SPIN', 7], [47, 48, 'LOAD', 1]]
def bounce(g=1.0):
    n = int(0.25 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (95 + 60 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 28) + bandnoise(n, 800, 4000) * np.exp(-tt * 90) * 0.5 + np.sin(2 * np.pi * 410 * tt) * np.exp(-tt * 35) * 0.15) * g
def fire(d):
    n = int(d * SR); tt = np.arange(n) / SR; return lowpass(bandnoise(n, 60, 2500), 1400) * np.minimum(1, tt / 0.05) * np.exp(-tt * 2.5)
def zap():
    n = int(0.18 * SR); tt = np.arange(n) / SR; return bandnoise(n, 2000, 9000) * np.exp(-tt * 30) * (0.5 + 0.5 * np.sign(np.sin(tt * 900)))
def squeak():
    n = int(0.12 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(1900 + 900 * np.sin(tt * 60)) / SR) * np.exp(-tt * 25) * np.minimum(1, tt / 0.01)
put(0, lowpass(bandnoise(int(T * SR), 40, 400), 200), 0.05)                         # city hum
for k0, k1, mv, per in CH:
    n = 0
    while k0 + per * (n + 0.5) < k1 - 1e-6:
        th = Bk(k0 + per * (n + 0.5))
        if mv in ('DRIB', 'FAST', 'CROSS'): put(th, bounce(0.9 if mv != 'FAST' else 0.7), 0.6, -0.1 + 0.2 * r.random())
        if mv == 'CROSS': put(th - 0.08, whoosh(0.18, 600, 3500), 0.15, 0.3 if n % 2 else -0.3); put(Bk(k0 + per * (n + 1)), squeak(), 0.08, r.random() - 0.5)
        if mv == 'AROUND': put(Bk(k0 + per * n), whoosh(0.4, 300, 2500), 0.18)
        if mv == 'FREEZE': put(Bk(k0 + per * n), hit(0.3, 75), 0.55); put(Bk(k0 + per * n), zap(), 0.2)
        n += 1
n = int(3.0 * SR); tt = np.arange(n) / SR; put(Bk(40), bandnoise(n, 1500, 5000) * (0.5 + 0.5 * np.sin(tt * 2 * np.pi * 14)) * np.minimum(1, tt / 0.3) * np.minimum(1, (3 - tt) / 0.5), 0.07)
m = int(1.6 * SR); tt = np.arange(m) / SR; put(D2 - 1.6, lowpass(bandnoise(m, 80, 3000), 2000) * (tt / 1.6) ** 2, 0.35)
for d, g in ((D1, 1.0), (D2, 1.25)): put(d, hit(1.8, 38), 0.9 * g); put(d, fire(1.6), 0.6 * g); put(d, zap(), 0.3); put(d + 0.03, crunch(2), 0.25)
put(D2 + 0.13, bounce(1.4), 0.9); put(D2 + 0.15, whoosh(0.7, 2500, 400), 0.25); put(D2 + 0.93, bounce(0.5), 0.3); put(D2 + 0.95, chime(1175, 1.5), 0.15)
for b in np.arange(D1 + 0.86, Bk(40), BEAT * 4): put(b, zap(), 0.07, r.random() - 0.5)
n = int(T * SR); mix = fx[:n] * 0.85; i0 = int(22.4 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
