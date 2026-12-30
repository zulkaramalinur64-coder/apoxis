import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(44)
def ping(t, a=.16): ting(t, 2093, a, .5); ting(t + .09, 2794, a, .6)
def ch(t, a=.14): chord(t, a, (1175, 1480, 1760, 2349), 1.5)
def suck(a, b, dt=.13, v=.035): [ting(t, 2400 + 900 * ((i * 7) % 5) / 5, v, .16) for i, t in enumerate(np.arange(a, b, dt))]
ping(.04); whoosh(.12, .4, 2600, .12); suck(.7, 9.0); bed(.7, 9.0, 3600, .010, .4); whoosh(1.1, 1.9, 2200, .22); [ting(2.5 + i * .2, f, .08, .9) for i, f in enumerate((1480, 1760, 2349))]
whoosh(6.45, .5, 2700, .3); hit(6.6, 2600, .02, .3); [beep(6.7 + i * .09, 1700 + 40 * i, .04, .035) for i in range(20)]
for i in range(26): t = 9.5 + 2.8 * ((i * .618) % 1); wrong(t, .035) if i % 3 == 0 else hit(t, 1500 + 60 * (i % 7), .02, .16); step(t + .06, .10)
suck(9, 11.6, .2, .025); [beep(t, 1480, .09, .10) for t in (12.4, 12.7, 13.0)]
ping(13.95); ping(15.45); [beep(t, 1480, .05, .04) for t in (14.6, 16.4, 17.2)]; whoosh(15.9, .35, 2300, .12)
hit(18.4, 1700, .02, .45); ting(18.41, 2900, .08, .3); ping(18.85, .10); [step(t, .22) for t in np.arange(18.75, 20.5, .29)]; creak(20.7, .3, 620, 520, .08); clang(21.0, .08)
def ped(t): return 0 if t < 21.4 else 2.4 * (t - 21.4) + .3 * np.sin(t * 2.4) if t < 24 else 6.24 + 7 * (t - 24) + .75 * (t - 24) ** 2
last = 0
for t in np.arange(21.4, 29.55, .01):
    k = int(ped(t) / (np.pi / 2))
    if k > last: last = k; hit(t, 2600 + 300 * (k % 2), .008, .22 if t < 24 else .15); (creak(t, .2, 560, 640, .05) if t < 24 else None)
for i in range(4): t = 21.6 + 2.4 * (i + 1) / 4.99; ting(t, (1175, 1319, 1480, 1760)[i], .16, 1.0)
bed(24, 29.6, 4200, .012, .5); whoosh(23.9, .5, 2600, .24)
for i in range(18): u = (i + 1) / 18; t = 24 + 5.3 * u ** (1 / 1.5); ting(t, 1175 * 2 ** (i / 18), .09, .5)
ch(29.35, .2); whoosh(29.45, .4, 2500, .22); [step(t, .2) for t in (29.9, 30.2, 30.5, 30.8)]; whoosh(31.05, .4, 2700, .2); glowup(31.2, .24); ting(31.5, 2349, .2, 1.2); step(31.7, .18); step(31.95, .18)
whoosh(33.1, 1.8, 2300, .26); [(ting(33.3 + 1.9 * i / 24, 1480 + 50 * i, .05, .4), step(33.32 + 1.9 * i / 24, .10)) for i in range(24)]; claps(34.0, 39.2, 34, .08)
[beep(t, 1480, .07, .08) for t in (36.2, 36.5, 36.8, 37.0, 37.2, 37.35, 37.45)]; hit(37.6, 1800, .05, .5); shatter(37.62, .22, 10); ch(37.8, .22); [ting(38 + g.uniform(0, 1.2), g.uniform(2300, 3600), .05, .3) for _ in range(18)]
whoosh(39.25, .5, 2300, .22); [ting(40 + i * .5, f, .06, 1.2) for i, f in enumerate((1175, 1319, 1480, 1760, 1976))]; whoosh(41.7, 1.9, 2100, .12); ping(43.45)
cuts([4.6, 9.0, 13.4, 18.0]); save(sys.argv[1])
