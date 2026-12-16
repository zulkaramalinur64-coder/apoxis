"""VAMPIRES (painted, 3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=71)
for tt in np.arange(0.3, 33.0, 0.5): put(tt, step(0.8), 0.12)
for tt in np.arange(0.5, 35.0, 0.9): put(tt, whoosh(0.4, 200, 1200), 0.12)            # cape flaps
for tt in (1.0, 6.0, 14.0, 22.0, 27.0): put(tt, hiss(1.0), 0.18)
for i in range(6): put(3.0 + 5.1 * i, flap(), 0.25)                                  # bats
put(9.8, whoosh(1.0, 150, 2500), 0.4); put(10.9, hiss(0.6), 0.4); put(11.0, hit(0.4, 80), 0.4)
put(16.2, moan(1.6, 110, 2), 0.3); put(18.9, whoosh(1.2, 400, 4000), 0.35)
for i in range(12): put(19.0 + 0.08 * i, flap(), 0.25)
put(19.6, hit(0.4, 70), 0.4)
put(30.6, moan(2.0, 90, 4), 0.3)
put(32.8, chime(660, 2.5), 0.3); put(33.0, chime(990, 2.5), 0.22)                     # sunrise
put(33.6, fire(2.4, 5), 0.5); put(33.8, roar(1.6, 160, 8, 0.4), 0.35)
for i in range(16): put(34.6 + 0.1 * i, flap(), 0.2)
for tt in np.arange(35.8, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
