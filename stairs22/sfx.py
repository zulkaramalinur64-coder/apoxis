"""THE BROKEN STAIRS SFX only (22 s). usage: python3 sfx.py silence.wav out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; r = np.random.default_rng(7)
DASH = [1.3, 2.9, 4.5, 7.5]; CRACK, FALL, B0, BS = 7.9, 8.3, 10.0, 0.85
put(0, lowpass(bandnoise(int(T * SR), 30, 300), 120), 0.07)                      # void drone
def zap(): m = int(0.35 * SR); tt = np.arange(m) / SR; f = 400 + 3000 * tt / 0.35; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * 0.6 + bandnoise(m, 3000, 9000) * np.exp(-tt * 20) * 0.4
for d in DASH: put(d, zap(), 0.35, 0.4); put(d + 0.15, chime(1760, 0.5), 0.12, 0.4)
# MOTIVATION: fire roar + hops, then power-down
m = int(5.2 * SR); tt = np.arange(m) / SR; put(1.0, lowpass(bandnoise(m, 80, 2000), 900) * (0.5 + 0.5 * np.sin(tt * 13) ** 2) * np.minimum(1, (5.2 - tt) / 1.5), 0.18, -0.1)
for k in range(6): put(1.0 + 0.6 * k, whoosh(0.35, 300, 3000), 0.22, -0.1); put(1.55 + 0.6 * k, step(1.2), 0.25, -0.1)
m = int(1.0 * SR); tt = np.arange(m) / SR; put(5.6, np.sin(2 * np.pi * np.cumsum(900 * np.exp(-tt * 3)) / SR) * np.exp(-tt * 2) * 0.5, 0.25)
for k in range(4): put(5.1 + 0.25 * k, tick(), 0.25)                         # low battery beeps
put(6.3, pant(1.5), 0.2, -0.1)
# TALENT: cocky, crack, crumble, fall
put(CRACK, crunch(2), 0.45, 0.3); put(CRACK + 0.15, stone(1), 0.3, 0.3); put(CRACK + 0.25, crunch(3), 0.3, 0.3)
put(FALL, hit(0.8, 55), 0.7); put(FALL, crunch(4), 0.6); put(FALL + 0.05, stone(2), 0.5); put(FALL + 0.1, whoosh(1.4, 3000, 200), 0.4, 0.3)
for k in range(8): put(FALL + 0.1 + 0.07 * k, stone(1), 0.15, r.random() - 0.5)
# DISCIPLINE: steady steps + building
tt0 = 1.0
while tt0 < 9.6: put(tt0, step(0.9), 0.22, -0.2); tt0 += 0.43
notes = [523, 587, 659, 784, 880]
for k in range(5):
    t0 = B0 + BS * k; put(t0 + 0.1, scrape(0.2), 0.12); put(t0 + 0.45, hit(0.35, 70), 0.55); put(t0 + 0.45, stone(1), 0.3); put(t0 + 0.47, chime(notes[k], 1.0), 0.2)
    put(t0 + 0.75, step(1.0), 0.22)
tt0 = 14.3
while tt0 < 19.9: put(tt0, step(0.9), 0.22, -0.2); tt0 += 0.42
put(17.0, breath(0.8, 1), 0.15)
put(19.4, hit(1.8, 42), 0.8); put(19.4, chime(392, 3.5), 0.25); put(19.6, chime(784, 3.0), 0.15); put(19.8, chime(1047, 2.5), 0.1)
n = int(T * SR); mix = fx[:n] * 0.85; i0 = int(21.4 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
