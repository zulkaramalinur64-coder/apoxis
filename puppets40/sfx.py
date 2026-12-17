"""PUPPETS SFX only. usage: python3 sfx.py silence.wav out.wav"""
import sys; sys.path.insert(0, '../myth-common')
from sfxlib import *
r = np.random.default_rng(11)
PINGS = [0.6, 1.6, 2.6, 3.4, 4.2] + [round(5.0 + 0.5 * k, 2) for k in range(16)] + list(range(14, 31)) + [30.9, 31.5, 31.9, 32.2, 32.45, 32.62, 32.74] + [33.5 + k for k in range(7)]
n = int(40 * SR); put(0, lowpass(bandnoise(n, 30, 300), 120), 0.05)   # city hum
def buzz(dur=0.35, f=150):
    m = int(dur * SR); tt = np.arange(m) / SR; return np.sign(np.sin(2 * np.pi * f * tt)) * 0.3 * lowpass(np.ones(m), 50) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * tt))) * env(m, 0.005, dur * 0.8, 2)
def clatter(g=1.0):   # wooden puppet joints rattling
    out = np.zeros(int(0.35 * SR))
    for k in range(9):
        o = int(r.random() * 0.25 * SR); c = tick() * (0.6 + 0.6 * r.random()); out[o:o + len(c)] += c
    return out * g
for i, e in enumerate(PINGS):
    low = 30.8 <= e < 33
    put(e, ping(), 0.28 if e < 13 or low else 0.16, 0.25 * np.sin(i))
    if not low: put(e + 0.03, clatter(), 0.22 if e < 13 else 0.12, r.random() - 0.5)
put(5.0, hit(1.0, 48), 0.7); put(5.0, buzz(0.6), 0.25)
# heroes look up, cut the strings
put(10.0, whoosh(0.8, 300, 2000), 0.08)
for tt, pn in ((13.3, -0.2), (13.7, 0.2)):
    put(tt - 0.05, whoosh(0.25, 1500, 9000)[::-1], 0.25, pn); put(tt, hit(0.2, 400), 0.4, pn); put(tt, tick(), 0.8, pn)
    put(tt + 0.02, sine(1800, 300, 0.4) * env(int(0.4 * SR), 0.002, 0.35, 3), 0.12, pn)
for tt in (14.35, 14.75): put(tt, thud(), 0.6); put(tt, hit(0.4, 60), 0.5)
put(16.2, breath(1.2, 2), 0.3)
# wobbly first steps, fall again, steadier walking
for tt in np.arange(18.3, 19.2, 0.45): put(tt, step(0.8), 0.25)
put(19.45, hit(0.4, 70), 0.45); put(19.6, breath(1.0, 4), 0.3)
tt = 20.8
while tt < 30.8:
    put(tt, step(0.9), 0.24, -0.15 if int(tt * 3) % 2 else 0.15); tt += 0.55 if tt < 24 else 0.42
for tt in (26.0, 28.0): put(tt, whoosh(0.6, 500, 6000), 0.3); put(tt + 0.6, hit(0.25, 300), 0.35); put(tt + 0.6, whoosh(0.4, 2000, 8000)[::-1], 0.2)
# low point: phone begs, heartbeat, buzz
for tt in np.arange(30.85, 32.7, 0.6): put(tt, hit(0.3, 48), 0.45); put(tt + 0.2, hit(0.3, 48), 0.3)
for tt in (31.0, 31.9, 32.5): put(tt, buzz(0.4), 0.18)
m = int(2.0 * SR); put(30.78, bandnoise(m, 200, 6000) * np.linspace(0, 1, m) ** 2, 0.15)
# drop: strings burn, they walk on
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 800, 9000), 0.3)
for k in range(5): put(33.02 + 0.05 * k, tick(), 0.5, r.random() - 0.5)
tt = 33.35
while tt < 40: put(tt, step(1.0), 0.28, -0.15 if int(tt * 3) % 2 else 0.15); tt += 0.4
put(36.2, chime(784, 3.0), 0.18); put(36.4, chime(1047, 3.0), 0.14)
myth_write(sys.argv[2])
