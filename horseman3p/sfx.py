"""HEADLESS HORSEMAN (painted, 3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=37)
for tt in np.arange(0.3, 35.0, 0.5): put(tt, step(0.8), 0.12)
for tt in np.arange(0.2, 37.5, 0.33): put(tt, thud(), 0.22); put(tt + 0.08, thud(), 0.14)   # gallop
for tt in np.arange(1.0, 39.0, 5.0): put(tt, bandpass(bandnoise(int(4 * SR), 300, 1600), 300, 1600) * env(int(4 * SR), 1.5, 2, 1.5), 0.05)  # wind
for ta in (2.0, 14.0, 26.0): put(ta, roar(1.4, 180, int(ta), 0.5), 0.2)   # horse scream
put(9.3, breath(1.2, 1), 0.3); put(10.3, whoosh(0.6, 300, 2500), 0.4); put(11.0, hit(0.7, 55), 0.55); put(11.0, fire(1.6, 3), 0.5)
put(18.7, hit(0.4, 90), 0.35); put(19.25, whoosh(0.4, 900, 6000), 0.45); put(19.6, clank(1900), 0.25); put(19.6, hit(0.4, 120), 0.4)
put(29.0, roar(1.2, 170, 5, 0.5), 0.25)
put(33.2, step(1.2), 0.4); [put(33.2 + k * 0.3, step(1.0), 0.35) for k in range(20)]
put(34.6, roar(1.8, 160, 7, 0.6), 0.4); put(35.6, whoosh(0.5, 300, 2500), 0.35); put(36.3, hit(0.8, 50), 0.5); put(36.3, fire(1.5, 9), 0.5)
myth_write(sys.argv[2])
