"""SPHINX (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=23)
for tt in np.arange(0.3, 33.0, 0.5): put(tt, step(0.8), 0.12)
for tt in np.arange(1.0, 39.0, 4.0): put(tt, bandpass(bandnoise(int(3 * SR), 300, 2500), 300, 2500) * env(int(3 * SR), 1.0, 2, 1.5), 0.05)
for ta in (8.6, 16.2, 22.6): put(ta, growl(0.9, 90, 1), 0.25); put(ta + 1.0, growl(0.7, 110, 2), 0.2)
for k in range(5): put(9.7 + k * 0.25, blip(600 + 90 * k, 0.06), 0.15)
put(10.55, whoosh(0.4, 300, 3000), 0.35); put(10.85, roar(0.9, 110, 3, 0.6), 0.45); put(11.0, crunch(3), 0.5)
put(17.6, hit(0.15, 150), 0.2); put(17.9, hit(0.15, 150), 0.2); put(19.2, whoosh(0.35, 400, 3500), 0.35); put(19.55, hit(0.5, 60), 0.55); put(19.7, growl(0.6, 100, 4), 0.25)
for tt in (27.6, 28.3): put(tt, tick(), 0.4); put(tt + 0.35, tick(), 0.3)
for tt in np.arange(29.4, 32.8, 0.5): put(tt, tick(), 0.25 + 0.1 * (tt - 29.4))
put(31.4, roar(1.3, 80, 6, 0.6), 0.35)
put(33.1, ping(), 0.4); put(33.7, stone(1), 0.6); put(34.0, stone(2), 0.5)
put(35.0, hit(1.0, 40), 0.6); [put(35.0 + k * 0.18, stone(k + 3), 0.35) for k in range(8)]; [put(35.3 + k * 0.3, thud(), 0.25) for k in range(5)]
for tt in np.arange(35.4, 39.2, 0.36): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
