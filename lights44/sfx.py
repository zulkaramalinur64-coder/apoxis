import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(44)
def buzz(t, d, a=.07): beep(t, 2400, d, a); crackle(t, t + d, 60, a * 2.4)
def ch(t, a=.12): chord(t, a, (1175, 1480, 1760, 2349), 1.5)
bed(0, 13.4, 3000, .008, .3); [buzz(t, .12) for t in (.55, 1.0, 1.35, 1.9, 2.05)]; hit(2.35, 3000, .02, .6); shatter(2.36, .3, 12); whoosh(2.6, 1.0, 2100, .16); [ting(2.9 + i * .3, f, .07, 1.2) for i, f in enumerate((1760, 1480, 1175))]
for a, w in ((4.6, 0), (6.5, 1), (8.4, 2)): [step(a + q, .22) for q in (.08, .34, .60)]; whoosh(a + .88, .25, 2600, .3); hit(a + 1.02, 1500, .03, .55); wrong(a + .78, .10); [step(a + q, .2) for q in (1.16, 1.36)]
[step(t, .18) for t in np.arange(10.2, 12.2, .32)]; [whoosh(t, .7, 1900 + 150 * i, .07) for i, t in enumerate((10.4, 11.2, 12.0, 12.7))]; [ting(t, 2637, .05, .8) for t in (12.4, 12.9)]
wind(13.4, 20, .02)
for i in range(40):
    X = i * 44; t = 13.4 + X / 118 + (1.9 if X > 354 else 0)
    if t < 20: step(t, .20); ting(t + .02, (1175, 1319, 1480, 1760, 1976)[i % 5], .09, .8)
hit(16.4, 1400, .03, .6); rocks(16.45, .4, 10, .2); hit(16.75, 1100, .03, .5); creak(17.7, .4, 520, 640, .06)
[step(t, .2) for t in np.arange(20.1, 22.0, .30)]; bed(20.4, 23.4, 4200, .012, .4); [ting(20.3 + i * .3, f, .07, 1.2) for i, f in enumerate((1175, 1480, 1760, 1976))]; clang(22.45, .22); creak(22.6, 1.0, 520, 800, .12); glowup(22.8, .36); whoosh(23.3, .8, 2600, .34)
[step(t, .14, 1800) for t in (24.2, 24.5, 24.8, 25.1, 25.4)]; [ting(24.3 + g.uniform(0, 5), g.uniform(2700, 4400), .035, .12) for _ in range(34)]; ch(24.8, .16); [(whoosh(t, .3, 2400, .1), step(t + .35, .16)) for t in (26.2, 26.93, 27.66)]; [ting(28.0 + i * .3, f, .07, 1) for i, f in enumerate((1760, 1480, 1319))]
[step(t, .2) for t in (29.95, 30.2, 30.45, 30.7)]; bed(29.9, 32, 3000, .008, .3); ting(31.35, 1760, .14, 1); ting(31.45, 2349, .12, 1); creak(32.2, .9, 520, 800, .12); glowup(32.5, .36); [clang(33.2 + .35 * i, .10) for i in range(3)]; [step(t, .13) for t in np.arange(33.4, 35.6, .11)]; claps(34.4, 38.2, 30, .08)
whoosh(35.3, .7, 2600, .34); ch(35.9, .2); [ting(36 + g.uniform(0, 2), g.uniform(2300, 3600), .05, .3) for _ in range(24)]; [step(t, .10) for t in np.arange(36, 38.1, .31)]
whoosh(38.1, .5, 2100, .2); [(hit(38.8 + .12 * i, 2600, .008, .30 * .88 ** i), ting(38.8 + .12 * i, 1976 + 90 * i, .05, .3)) for i in range(12)]; [ting(40 + i * .5, f, .07, 1.2) for i, f in enumerate((1175, 1319, 1480, 1760, 1976))]; whoosh(41.6, 1.6, 2100, .12); bed(38.8, 44, 3000, .008, .3)
cuts([4.6, 13.4, 20.0, 29.9]); save(sys.argv[1])
