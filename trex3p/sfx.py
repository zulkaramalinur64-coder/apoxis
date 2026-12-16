"""T-REX (painted, 3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=61)
for tt in np.arange(0.3, 33.0, 0.5): put(tt, step(0.8), 0.12)
for tt in np.arange(0.1, 34.4, 0.6): put(tt, thud(), 0.28)                             # heavy footfalls
for ta in (1.5, 6.5, 14.8, 24.0, 29.0): put(ta, roar(1.6, 60, int(ta), 0.8), 0.32)
for i in range(4): put(9.6 + 0.3 * i, shutter(), 0.3)                                 # phone camera
put(10.3, roar(0.7, 140, 3, 0.6), 0.3); put(10.95, crunch(1), 0.6); put(10.95, hit(0.3, 90), 0.4)
put(18.3, roar(1.0, 70, 4, 0.7), 0.3); put(19.6, hit(1.0, 38), 0.9)
put(31.6, whoosh(0.6, 300, 2500), 0.25)
put(34.4, hit(1.0, 40), 0.9); put(34.4, stone(3), 0.6); put(34.9, roar(2.5, 75, 9, 0.8), 0.4)
for tt in np.arange(35.6, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
