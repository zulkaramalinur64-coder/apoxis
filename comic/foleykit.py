# foley helpers for the 42 s comic/ videos (numpy only, no music, nothing low). from foleykit import *
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); import foley; foley.N = 42 * foley.R; foley.o = foley.np.zeros(foley.N)
from foley import *
def bed(t0, t1, f, a, w=.6): x = nz(t1 - t0, f, w); k = np.arange(len(x)) / R; put(t0, x * np.minimum(1, np.minimum(k / .12, (t1 - t0 - k) / .12)), a)
def beep(t, f, d, a): k = np.arange(int(R * d)) / R; put(t, np.sin(2 * np.pi * f * k) * np.minimum(1, np.minimum(k / .004, (d - k) / .01)), a)
def rainfall(t0, t1, a): bed(t0, t1, 4200, a, .8); [hit(t, g.uniform(2500, 5200), .004, a * .8) for t in g.uniform(t0, t1, int(34 * (t1 - t0)))]
def splash(t, a): hit(t, 1900, .09, a); hit(t + .05, 3300, .07, a * .5)
def strides(t0, t1, w, a, wet=0, f=1100): [(step(k * np.pi / w, a, f * (1.15 if k % 2 else 1)), wet and splash(k * np.pi / w + .02, a * wet)) for k in range(int(t0 * w / np.pi) + 1, int(t1 * w / np.pi) + 1)]
def rocks(t0, d, n, a): [hit(t, g.uniform(900, 2600), g.uniform(.008, .03), a * g.uniform(.4, 1)) for t in t0 + d * g.uniform(0, 1, n) ** 1.6]
def chord(t, a, F=(1568, 1976, 2349), d=.7): [ting(t + .08 * i, f, a, d) for i, f in enumerate(F)]
def bell(t, a, f=1180): [put(t, sum(np.sin(2 * np.pi * f * m * (1 + .0012 * j) * np.arange(int(R * 2.2)) / R) * np.exp(-np.arange(int(R * 2.2)) / R / (.7 / m ** .6)) * w for m, w in [(1, 1), (1.19, .5), (1.5, .4), (2, .6), (2.74, .3), (4.1, .15)]), a / 2) for j in range(2)]; hit(t, 3400, .008, a * .5)
def beat(t0, t1, w, a): [(hit(k / w, 700, .022, a), hit(k / w + .22 / w, 900, .016, a * .6)) for k in range(int(np.ceil(t0 * w)), int(t1 * w) + 1) if k / w < t1 - .05]
def metal(t, a): hit(t, 1500, .035, a); hit(t, 3200, .05, a * .6); [ting(t + .01, f, a * .16, .16) for f in (820, 1330, 2210)]
def snap(t): hit(t, 3000, .012, .8); hit(t + .01, 1600, .02, .4); whoosh(t + .02, .3, 2600, .2)
def cuts(T): [whoosh(t - .1, .2, 2800, .10) for t in T]
