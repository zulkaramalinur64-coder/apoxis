"""DRAGON (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=7)
for tt in np.arange(0.3, 33.0, 0.62): put(tt, hit(0.3, 40), 0.22)          # heavy dragon steps
for tt in (0.6, 6.2, 14.0, 22.4): put(tt, roar(1.5, 70, int(tt), 0.7), 0.35)
for tt in np.arange(1.0, 33.0, 1.7): put(tt, flap(), 0.12)
put(9.6, coin(), 0.25); put(9.75, coin(), 0.2)
for a, b in ((10.55, 11.8), (19.05, 20.3)): put(a, fire(b - a + 0.6, int(a)), 0.55); put(a - 0.5, roar(0.6, 110, 3, 0.4), 0.3)
put(17.45, clank(1900), 0.3)                                                  # sword drawn
put(27.6, roar(1.8, 60, 9, 0.8), 0.45)
put(33.0, whoosh(0.7, 200, 3000), 0.35)
put(34.55, coin(), 0.4); put(34.65, coin(), 0.35); put(34.8, chime(1320, 1.5), 0.2)
for k in range(8): put(34.6 + k * 0.07, blip(2000 + 300 * k, 0.05), 0.08)
put(35.2, roar(2.0, 90, 11, 0.4), 0.3)
for tt in np.arange(35.3, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
