"""FLYING DRAGON (painted, 3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=47)
for tt in np.arange(0.3, 33.0, 0.5): put(tt, step(0.8), 0.12)
for tt in np.arange(0.4, 35.5, 1.43): put(tt, whoosh(0.7, 80, 600), 0.24)           # heavy wing beats
for ta in (2.2, 8.0, 15.0, 25.5, 30.5): put(ta, roar(1.3, 120, int(ta), 0.6), 0.3)   # dragon roar
put(10.5, whoosh(0.6, 300, 4000), 0.4); put(10.6, fire(1.8, 3), 0.6); put(11.0, hit(0.6, 60), 0.4)
put(18.2, roar(1.0, 150, 4, 0.5), 0.3); put(19.3, whoosh(0.4, 200, 2500), 0.45); put(19.6, hit(0.6, 70), 0.6)
put(33.15, hit(0.3, 140), 0.35)
for i in range(14): put(33.3 + 0.07 * i, hit(0.08, 2200 + 300 * (i % 4)), 0.08)       # coins spill
put(33.6, roar(1.5, 90, 9, 0.6), 0.35); put(35.3, hit(0.9, 45), 0.6)
for tt in np.arange(36.0, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
