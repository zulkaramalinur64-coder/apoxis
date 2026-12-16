"""MEDUSA (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=3)
for tt in np.arange(0.8, 33.0, 2.1): put(tt, scrape(1.5), 0.13, -0.3)
for tt in (0.5, 4.2, 8.6, 14.8, 22.5, 27.0, 30.9): put(tt, hiss(1.1), 0.25, -0.2)
put(3.5, roar(1.3, 120, 2, 0.4), 0.35)
for o in (11.0, 19.6):
    put(o - 0.35, sine(1800, 3200, 0.35) * env(int(0.35 * SR), 0.01, 0.35, 2), 0.07); put(o, stone(int(o)), 0.6)
put(18.4, hit(0.15, 150), 0.2); put(18.6, hit(0.15, 150), 0.2); put(18.8, hit(0.15, 150), 0.2)   # chest beats
put(33.3, whoosh(0.5, 300, 4000), 0.3)
put(33.35, sine(1500, 2600, 0.8) * env(int(0.8 * SR), 0.05, 0.8, 1), 0.08)
put(33.95, clank(2200), 0.35); put(33.95, chime(1320, 2.0), 0.3)
put(34.15, roar(1.6, 140, 5, 0.7), 0.4)
for k in range(5): put(34.2 + k * 0.18, stone(20 + k), 0.45, k * 0.2 - 0.4)
put(34.9, hit(1.0, 45), 0.6)
for tt in np.arange(35.3, 39.2, 0.3): put(tt, step(1.0), 0.3)
put(36.3, chime(880, 2.5), 0.2); put(36.35, chime(1320, 2.5), 0.15)
myth_write(sys.argv[2])
