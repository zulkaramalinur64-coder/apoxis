"""CERBERUS (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=13)
for tt in np.arange(0.3, 33.0, 0.42): put(tt, paw(), 0.25)
for tt in (0.6, 5.2, 13.8, 22.0): [put(tt + k * 0.18, growl(0.8, 70 + 25 * k, int(tt) + k), 0.3) for k in range(3)]
for tt in np.arange(1.0, 33.0, 3.0): put(tt, bandpass(bandnoise(int(1.5 * SR), 200, 900), 200, 900) * env(int(1.5 * SR), 0.5, 1.5, 1.5), 0.05)   # river hum
put(10.75, growl(0.5, 120, 2), 0.5); put(11.0, hit(0.5, 60), 0.5); put(11.05, whoosh(0.6, 300, 3000), 0.35)
put(14.0, sine(900, 1400, 1.0) * env(int(1.0 * SR), 0.05, 1.0, 1), 0.06)   # scream-ish
put(17.85, thud(), 0.4); put(19.0, whoosh(0.6, 200, 2500), 0.35); put(19.6, hit(0.6, 50), 0.6); put(19.65, growl(1.0, 90, 4), 0.45)
put(27.6, roar(1.6, 75, 7, 0.8), 0.45)
MEL = [523, 659, 784, 659, 587, 523, 440, 523, 659, 523]
for i, f in enumerate(MEL): put(33.3 + i * 0.27, chime(f, 1.4), 0.22, 0.3 * np.sin(i))
for k in range(3): put(34.6 + k * 0.25, growl(0.6, 60 - 5 * k, 20 + k) * 0.6, 0.15)
put(35.3, thud(), 0.35)
for tt in np.arange(35.6, 39.2, 0.45): put(tt, step(0.8), 0.25)
myth_write(sys.argv[2])
