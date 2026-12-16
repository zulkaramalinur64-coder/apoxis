"""MINOTAUR (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
panel_base([11.0, 19.6, 99], seed=11)
for tt in np.arange(0.4, 33.0, 0.55): put(tt, hit(0.25, 55), 0.18)          # hooves on stone
for tt in (0.8, 7.0, 15.0, 23.0): put(tt, roar(1.3, 95, int(tt), 0.6), 0.3)
for tt in np.arange(2.0, 33.0, 4.5): put(tt, crackle(1.5, int(tt)), 0.05)   # torches
put(9.6, thud(), 0.4)                                                         # panic hits dead end
put(10.9, whoosh(0.5, 200, 2500), 0.35); put(11.0, hit(0.5, 60), 0.55)
put(11.6, roar(1.4, 85, 3, 0.7), 0.35)
put(17.6, scrape(0.6), 0.2); put(19.15, whoosh(0.6, 2000, 300), 0.3); put(19.75, thud(), 0.45)
put(19.5, roar(1.6, 90, 5, 0.6), 0.35)
put(27.6, roar(1.4, 80, 7, 0.8), 0.45)
put(33.0, whoosh(0.8, 200, 2500), 0.3); put(33.9, scrape(0.5), 0.25)
put(35.35, hit(1.2, 40), 0.75); put(35.35, crunch(4), 0.6); put(35.4, stone(9), 0.5)
for k in range(4): put(35.7 + k * 0.35, ping(), 0.1)
for tt in np.arange(35.3, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
