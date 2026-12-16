"""THE OTHER ROAD SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
r = np.random.default_rng(7)
n = int(40 * SR); put(0, lowpass(bandnoise(n, 30, 400), 160), 0.05)
# crowd march (many feet), louder when the crowd is on screen
for tt in np.arange(0.05, 40, 0.07):
    near = 1.0 if tt < 8.3 or 16.5 < tt < 19.6 else (0.35 if tt < 27.4 else (0.15 if tt < 33 else 0.0))
    if r.random() < 0.8: put(tt + 0.02 * r.random(), step(0.5 + 0.4 * r.random()), 0.16 * near, r.random() * 1.2 - 0.6)
# the two heroes: own footsteps on gravel
for tt in np.arange(8.0, 30.8, 0.36):
    if (13 < tt < 15) or (24 < tt < 26): continue
    put(tt, crunch(int(tt * 3) % 7), 0.12)
# they get up and RUN to the top
for tt in np.arange(33.45, 35.8, 0.19): put(tt, crunch(int(tt * 7) % 7), 0.2, -0.2 if int(tt * 5) % 2 else 0.2)
put(33.3, breath(1.0, 5), 0.3); put(34.6, breath(0.9, 6), 0.25)
for tt in (8.4, 9.0, 9.6, 10.2): put(tt, laugh(150 + 30 * (tt % 1), 3, 0.17, int(tt)), 0.14, 0.4)
put(13.0, hit(0.5, 70), 0.6); put(13.0, crunch(2), 0.4); put(14.3, breath(1.2, 1), 0.3)
# rain + thunder
n = int(16 * SR); rain = bandnoise(n, 800, 9000) * 0.6; rain *= np.minimum(1, np.minimum(np.arange(n) / SR, (n - np.arange(n)) / SR) / 1.0)
put(17.0, rain, 0.22)
for e in (20.2, 25.1, 29.0, 31.6): put(e, hit(1.6, 32), 0.7); put(e + 0.15, lowpass(bandnoise(int(2.5 * SR), 20, 300), 120) * np.exp(-np.arange(int(2.5 * SR)) / SR * 1.6), 0.6)
put(24.0, hit(0.5, 65), 0.6); put(24.0, crunch(4), 0.4); put(25.2, breath(1.4, 3), 0.3)
# low point heartbeat + riser
for tt in np.arange(30.9, 32.7, 0.6): put(tt, hit(0.3, 48), 0.45); put(tt + 0.2, hit(0.3, 48), 0.3)
n = int(2.0 * SR); put(30.78, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.15)
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 6000), 0.3)
# reveal of the other world at the top
put(35.65, whoosh(1.4, 300, 5000), 0.35); put(35.8, hit(1.2, 40), 0.5)
for k, (tt, f) in enumerate([(35.8, 523), (35.95, 659), (36.1, 784), (36.3, 1047), (36.6, 1319), (37.8, 784), (38.0, 1047), (38.2, 1568)]): put(tt, chime(f, 3.0), 0.2, 0.3 * ((-1) ** k))
n = int(4.2 * SR); put(35.8, bandnoise(n, 300, 3000) * np.minimum(1, np.arange(n) / SR) * np.exp(-np.arange(n) / SR * 0.3), 0.06)
for k in range(10):
    tt = 36.2 + 0.33 * k + 0.1 * r.random(); put(tt, chime(2400 + 600 * r.random(), 0.25), 0.07, r.random() * 1.2 - 0.6)
myth_write(sys.argv[2])
