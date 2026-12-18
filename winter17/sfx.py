"""WINTER ARC SFX (17.4 s, 140 BPM grid). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 17.4; r = np.random.default_rng(7); BEAT = 60 / 140; T0 = 0.192; Bk = lambda k: T0 + k * BEAT; D1 = Bk(8); CHG = Bk(36); D2 = CHG + 0.93
def snowstep(g=1.0):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    return (bandnoise(n, 900, 6000) * np.exp(-tt * 30) * (0.6 + 0.4 * (r.random(n) > 0.7)) + np.sin(2 * np.pi * 85 * tt) * np.exp(-tt * 40) * 0.6) * g
def wind(d):
    n = int(d * SR); tt = np.arange(n) / SR; return bandpass(bandnoise(n, 200, 3000), 300, 1500) * (0.6 + 0.4 * np.sin(tt * 1.3) * np.sin(tt * 0.7 + 1))
def exhale(g=1.0):
    n = int(0.35 * SR); tt = np.arange(n) / SR; return bandpass(bandnoise(n, 400, 5000), 700, 3500) * np.minimum(1, tt / 0.03) * np.exp(-tt * 9) * g
def steam(d):
    n = int(d * SR); tt = np.arange(n) / SR; return bandnoise(n, 3000, 11000) * np.minimum(1, tt / 0.08) * np.exp(-tt * 1.6)
put(0, wind(T), 0.12)
for k in range(0, 8, 2): put(Bk(k) + 0.1, exhale(0.8), 0.25)                       # breath vapor in the cold
for k in range(8, 16): put(Bk(k), snowstep(1.0), 0.55, 0.25 if k % 2 else -0.25)     # running on snow
for k in range(8, 16, 2): put(Bk(k) + 0.05, exhale(), 0.18)
for k in range(16, 24): put(Bk(k + 0.45), thud(), 0.35); put(Bk(k + 0.45), snowstep(0.7), 0.3); put(Bk(k + 0.5), exhale(1.2), 0.3)   # push-ups
put(Bk(24), clank(1500), 0.35)
for n in range(4): kt = Bk(24 + 2 * n + 0.8); put(kt, exhale(1.3), 0.35); put(Bk(24 + 2 * n), whoosh(0.5, 300, 1800), 0.12); put(kt, clank(1700), 0.08)   # pull-ups
for n in range(8): p = Bk(32 + n * 0.5 + 0.17); put(p - 0.1, whoosh(0.15, 800, 5000), 0.3, 0.3 if n % 2 else -0.3); put(p, hit(0.25, 110), 0.4)   # shadowbox
m = int(0.93 * SR); tt = np.arange(m) / SR; put(CHG, lowpass(bandnoise(m, 80, 3000), 2000) * (tt / 0.93) ** 2, 0.4); put(CHG, roar(0.95, 90, 3, 0.4), 0.25)
for d, g in ((D1, 1.0), (D2, 1.3)): put(d, hit(1.8, 38), 0.9 * g); put(d, fire(1.6), 0.55 * g); put(d + 0.03, crunch(2), 0.25)
put(D2, steam(2.5), 0.35); put(D2 + 0.02, chime(1175, 1.5), 0.15); put(D2, whoosh(1.0, 3000, 300), 0.3)
n = int(T * SR); mix = fx[:n] * 0.85; i0 = int(16.9 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
