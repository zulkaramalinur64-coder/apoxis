"""MEDUSA SFX (SFX only). usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
myth_base(seed=3)
# her presence: slithering scrape + hisses
for tt in np.arange(1.0, 33.0, 2.3): put(tt, scrape(1.6), 0.12, -0.2)
for tt in (0.6, 3.2, 9.6, 16.4, 22.0, 27.6, 31.2): put(tt, hiss(1.1), 0.25, 0.1)
put(3.6, roar(1.3, 120, 2, 0.4), 0.35)
# each victim: gaze zap + stone crackle
for k, e in enumerate(ELIM):
    put(e - 0.3, sine(1800, 3200, 0.3) * env(int(0.3 * SR), 0.01, 0.3, 2), 0.06)
    put(e, stone(k), 0.5, 0.25 * np.sin(k * 1.7))
# HERO sword swing
put(ELIM[5] - 0.5, whoosh(0.3, 800, 6000), 0.25)
# final: shield raise, gaze hits the shield, reflection, she turns to stone
put(33.3, whoosh(0.5, 300, 4000), 0.3)
put(33.35, sine(1500, 2600, 0.8) * env(int(0.8 * SR), 0.05, 0.8, 1), 0.08)
put(33.95, clank(2200), 0.35); put(33.95, chime(1320, 2.0), 0.3)
put(34.15, roar(1.6, 140, 5, 0.7), 0.4)
for k in range(5): put(34.2 + k * 0.18, stone(20 + k), 0.45, k * 0.2 - 0.4)
put(34.9, hit(1.0, 45), 0.6)
for tt in np.arange(35.3, 39.2, 0.3): put(tt, step(1.0), 0.3)
put(36.3, chime(880, 2.5), 0.2); put(36.35, chime(1320, 2.5), 0.15)
myth_write(sys.argv[2])
