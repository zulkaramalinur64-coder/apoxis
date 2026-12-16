"""VAMPIRES (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=17)
for tt in np.arange(0.5, 33.0, 2.6): put(tt, cricket(), 0.06, 0.5 * np.sin(tt))
for tt in (1.0, 7.5, 15.0, 22.5, 28.0): put(tt, hiss(1.0), 0.25)
for tt in np.arange(2.0, 33.0, 5.0): put(tt, flap(), 0.15); put(tt + 0.15, flap(), 0.12)
put(9.5, sine(300, 200, 1.2) * env(int(1.2 * SR), 0.2, 1.2, 1), 0.1)   # yawn
put(17.7, blip(1800, 0.06), 0.15); put(17.9, blip(1500, 0.06), 0.15)    # phone taps
for o in (11.0, 19.6): put(o - 0.1, hiss(0.6), 0.4); put(o, crunch(int(o)), 0.35)
put(27.6, hiss(1.4), 0.4)
for k in range(5): put(30.0 + k * 0.6, blip(1000, 0.08), 0.1)     # alarm ticks
put(32.85, ping(), 0.3); put(33.0, chime(1046, 2.5), 0.3); put(33.0, chime(1318, 2.5), 0.25); put(33.05, chime(1568, 3.0), 0.2)   # alarm / sunrise
put(33.6, fire(2.0, 3), 0.4); put(33.9, hiss(1.5), 0.35); put(34.2, fire(1.8, 5), 0.35)
for tt in np.arange(35.3, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
