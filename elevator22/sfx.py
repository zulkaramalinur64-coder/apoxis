"""THE ELEVATOR SFX only (22 s). usage: python3 sfx.py silence.wav out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; r = np.random.default_rng(5)
SNAP, CRASH = 9.0, 10.1
put(0, lowpass(bandnoise(int(T * SR), 30, 250), 110), 0.06)                      # building hum
put(1.25, chime(1047, 1.2), 0.25); put(1.4, chime(1319, 1.2), 0.2)               # elevator ding
m = int(4.2 * SR); tt = np.arange(m) / SR; put(1.4, np.sin(2 * np.pi * (90 + 40 * np.minimum(1, tt / 2)) * tt) * 0.4 * np.minimum(1, tt / 0.3) * np.minimum(1, (4.2 - tt) / 0.4), 0.25)
put(1.4, bandnoise(m, 300, 2500) * np.minimum(1, tt / 0.5) * np.minimum(1, (4.2 - tt) / 0.4), 0.05)
put(5.5, chime(1319, 1.0), 0.2)
# muzak while LUCK brags
for k, f in enumerate([523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047]):
    put(5.7 + 0.25 * k, tone(f, 0.24, (1, 0.4, 0.15)) * env(int(0.24 * SR), 0.01, 0.2, 3), 0.08)
for tt0 in (8.45, 8.62, 8.8): put(tt0, clank(900 + 300 * r.random()), 0.25); put(tt0, scrape(0.3), 0.15)
put(8.5, hit(0.3, 90), 0.4)
put(SNAP, clank(2200), 0.6); put(SNAP, whoosh(0.3, 2000, 9000)[::-1], 0.3); put(SNAP, hit(0.25, 300), 0.4)
m = int(1.1 * SR); tt = np.arange(m) / SR; put(SNAP, bandnoise(m, 2500, 9000) * 0.5 * (0.6 + 0.4 * np.sin(tt * 90)), 0.18)    # brake screech
put(SNAP + 0.05, whoosh(1.05, 200, 3000), 0.4)
put(CRASH, hit(1.6, 40), 1.0); put(CRASH, crunch(3), 0.7); put(CRASH + 0.02, crunch(5), 0.5); put(CRASH, stone(2), 0.5)
for k in range(6): put(CRASH + 0.05 + 0.06 * k, clank(1500 + 900 * r.random()), 0.18, r.random() - 0.5)
for k in range(10): put(CRASH + 0.1 + 0.05 * k, tick(), 0.4, r.random() - 0.5)          # glass
# TALENT: fast steps, panting, phone
for tt0 in np.arange(0.3, 6.6, 0.15): put(tt0, step(1.0), 0.2, 0.2)
put(6.7, pant(1.5), 0.25)
for tt0 in (8.2, 9.8, 11.3, 13.5, 15.4, 17.8): put(tt0, ping(), 0.12, 0.3)
# DISCIPLINE: steady steps the whole way
tt0 = 0.1
while tt0 < 20.9: put(tt0, step(0.9), 0.22, -0.1); tt0 += 0.42
put(12.3, breath(0.8, 1), 0.15)
# roof: spotlight boom + wind
put(19.9, hit(1.8, 42), 0.75); put(19.9, chime(392, 3.5), 0.25); put(20.1, chime(784, 3.0), 0.15)
m = int(2.1 * SR); put(19.9, lowpass(bandnoise(m, 100, 1200), 600) * np.minimum(1, np.arange(m) / SR / 0.6), 0.12)
n = int(T * SR); mix = fx[:n] * 0.85; i0 = int(21.4 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
