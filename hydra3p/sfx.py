"""HYDRA (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=19)
for tt in np.arange(0.3, 33.0, 0.5): put(tt, squish(), 0.12)
for tt in (0.8, 4.6, 8.2, 14.4, 21.0, 25.4): [put(tt + k * 0.2, hiss(0.7), 0.18, (k - 1) * 0.4) for k in range(3)]
for tt in np.arange(1.0, 33.0, 6.0): put(tt, bandpass(bandnoise(int(2 * SR), 150, 600), 150, 600) * env(int(2 * SR), 0.8, 2, 1.5), 0.05)
for tt in (9.15, 9.45, 9.75): put(tt, whoosh(0.25, 800, 4000), 0.25); put(tt + 0.1, clank(1700), 0.2)
put(9.78, squish(), 0.5); put(9.95, roar(0.8, 140, 2, 0.5), 0.3); put(10.3, squish(), 0.3); put(10.4, squish(), 0.3)
put(10.8, hiss(0.8), 0.45); put(11.0, crunch(3), 0.5)
put(17.6, hit(0.15, 150), 0.2); put(17.9, hit(0.15, 150), 0.2); put(19.3, hiss(0.8), 0.45); put(19.6, crunch(5), 0.5)
put(27.6, roar(1.6, 90, 7, 0.7), 0.4); [put(27.8 + k * 0.15, hiss(0.6), 0.2) for k in range(4)]
put(33.0, whoosh(0.9, 200, 2500), 0.35)
put(34.4, fire(3.5, 4), 0.6); put(34.4, hit(0.9, 45), 0.6); put(34.5, roar(2.2, 70, 9, 0.9), 0.45)
for k in range(5): put(35.0 + k * 0.25, thud(), 0.2)
for tt in np.arange(35.3, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
