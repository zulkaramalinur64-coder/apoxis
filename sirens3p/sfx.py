"""SIRENS (3 panels) SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
rng = np.random.default_rng(5)
panel_base([11.6, 19.6, 99], seed=5)

def wave(dur=2.4):   # soft surf wash
    n = int(dur * SR); return lowpass(bandnoise(n, 150, 2500), 1800) * env(n, 0.45, dur, 1.6)

def song(f, dur=1.6):   # breathy siren vowel with vibrato
    n = int(dur * SR); tt = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * tt))) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    return (x + 0.08 * bandnoise(n, 800, 4000)) * env(n, 0.3, dur, 1.4)

def shriek(dur=0.9):
    n = int(dur * SR); return (0.6 * sine(1400, 2400, dur) + 0.5 * bandnoise(n, 1500, 5000)) * env(n, 0.03, dur, 2)

for tt in np.arange(0.2, 39.0, 2.0): put(tt, wave(2.6), 0.16, rng.uniform(-0.5, 0.5))
MEL = [523, 587, 659, 587, 523, 440, 494, 523]
for a, b in ((7.7, 11.4), (15.9, 19.0), (23.5, 27.4)):
    k = 0
    for tt in np.arange(a, b, 0.45):
        put(tt, song(MEL[k % len(MEL)] * (0.5 if k % 3 == 2 else 1.0), 0.9), 0.09, 0.4 * np.sin(k)); k += 1
for o in (11.6, 19.6):
    put(o - 0.3, splash(), 0.45); put(o + 0.1, hit(0.6, 55), 0.35)
put(27.6, shriek(1.1), 0.22, -0.3); put(28.4, shriek(0.9), 0.2, 0.3)
put(29.0, shriek(1.0), 0.18, -0.2)
put(33.3, whoosh(0.6, 300, 4000), 0.3)
put(33.4, shriek(1.4), 0.25, -0.4); put(33.9, shriek(1.4), 0.25, 0.4)
put(35.0, splash(), 0.6, -0.3); put(35.4, splash(), 0.6, 0.3); put(35.1, hit(0.8, 45), 0.5)
for tt in np.arange(35.3, 39.2, 0.3): put(tt, step(1.0), 0.3)
myth_write(sys.argv[2])
