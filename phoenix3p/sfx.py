"""PHOENIX (painted, 3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=31)
for tt in np.arange(0.3, 28.0, 0.5): put(tt, step(0.8), 0.12)
for tt in np.arange(0.5, 39.0, 1.2): put(tt, whoosh(0.5, 150, 900), 0.16)          # wing beats
for tt in np.arange(1.0, 39.0, 3.0): put(tt, fire(3.0, int(tt)), 0.06)               # crackle bed
for ta in (3.0, 9.9, 18.6, 26.8): put(ta, roar(0.9, 420, int(ta), 0.35), 0.22)      # screech
put(10.4, whoosh(0.6, 300, 4000), 0.4); put(10.45, fire(1.8, 3), 0.55); put(11.0, hit(0.6, 60), 0.4)
put(19.0, whoosh(0.6, 300, 4000), 0.4); put(19.05, fire(1.6, 5), 0.55); put(19.6, hit(0.6, 60), 0.4)
put(27.4, whoosh(0.6, 400, 3000), 0.35); put(28.0, hit(0.8, 50), 0.6); put(28.0, fire(1.4, 7), 0.4)
put(31.4, breath(1.2, 2), 0.35); put(32.6, hit(0.3, 110), 0.25)
put(33.3, fire(1.8, 9), 0.5); put(33.3, whoosh(1.2, 200, 3000), 0.35); put(34.0, roar(1.4, 80, 9, 0.5), 0.3)
for tt in np.arange(35.2, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
