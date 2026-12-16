"""CYCLOPS (painted, 3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=53)
for tt in np.arange(0.3, 33.0, 0.5): put(tt, step(0.8), 0.12)
for tt in np.arange(0.2, 34.2, 0.75): put(tt, thud(), 0.3)                            # giant footsteps
for ta in (2.0, 7.0, 15.2, 24.5): put(ta, roar(1.4, 70, int(ta), 0.7), 0.3)
put(10.2, whoosh(0.8, 120, 1500), 0.4); put(10.5, roar(0.9, 90, 3, 0.7), 0.3); put(11.0, hit(0.8, 45), 0.8); put(11.0, crunch(1), 0.4)
put(17.6, roar(1.0, 80, 4, 0.6), 0.35); put(19.4, hit(0.3, 120), 0.4); put(19.6, whoosh(0.8, 200, 2000), 0.3)
put(27.6, whoosh(0.7, 120, 1500), 0.4); put(28.25, hit(0.8, 45), 0.7); put(28.25, crunch(2), 0.3)
put(30.6, roar(2.0, 65, 7, 0.8), 0.35)
put(33.3, whoosh(0.7, 120, 1500), 0.4); put(33.95, hit(0.8, 45), 0.7); put(34.4, roar(1.0, 110, 9, 0.5), 0.3)
put(35.35, hit(1.4, 35), 1.0); put(35.35, crunch(5), 0.5); put(35.4, whoosh(1.5, 80, 800), 0.3)
for tt in np.arange(36.0, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
