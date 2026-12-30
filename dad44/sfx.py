import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(44)
def climb(t0, t1, p0, v, top=.26, low=.15, base=0):  # a step pops up, then the foot lands on it; the lower one walks in between
    j = int(np.floor(p0)) + 1
    while True:
        t = t0 + (j - .5 - p0) / v
        if t > t1 - .02: break
        if t > t0 + .01: step(t, top, 1700); ting(t + .01, (1175, 1319, 1480, 1760, 1976, 1760, 1480, 1319)[(j + base) % 8], .055, .35); whoosh(max(0, t - .2), .2, 2500, .07)
        if t + .5 / v < t1 and low: step(t + .5 / v, low, 1100); hit(t + .62 / v, 1500, .02, low * .8)
        j += 1
climb(0, 3.4, 100.4, 2.35, .3, 0); wind(0, 3.2, .02); [ting(1.12 + i * .09, f, .07, .4) for i, f in enumerate((1760, 2093, 2637))]
whoosh(3.0, .9, 2300, .4); whoosh(3.15, .6, 3200, .2); hit(3.75, 1300, .04, .4); climb(3.8, 7, 100.4 + 2.35 * 3.8, 2.35); [creak(t, .25, 560, 680, .05) for t in (4.4, 5.9)]; ting(5.25, 1480, .10, 1.2)
climb(7, 11.4, 200, 2.35, base=2); glowup(8.45, .2); [crackle(t, t + .16, 60, .10) for t in (9.4, 10.35)]; [ting(9.47 + i * .09, f, .07, .4) for i, f in enumerate((1976, 2349, 2960))]
rainfall(11.4, 15.8, .06); climb(11.4, 15.8, 300, 2.35, .2, .18, 4); [(crackle(t, t + .5, 70, .32), hit(t, 2600, .05, .7), rocks(t + .1, .8, 16, .18)) for t in (11.9, 14.4)]; whoosh(12.75, .3, 2200, .34); hit(12.95, 1600, .02, .45)
climb(15.8, 20.2, 400, 2.0, .24, .24, 1); claps(15.8, 17.0, 14, .06); glowup(15.95, .22); [ting(17.02 + i * .1, f, .07, .4) for i, f in enumerate((1760, 2093, 1760, 2637))]; [creak(t, .3, 620, 500, .11) for t in (18.4, 19.0, 19.6)]
step(20.35, .2); creak(20.6, .35, 640, 460, .12); hit(21.1, 1100, .04, .5); rocks(21.12, .3, 8, .16); ting(21.35, 1175, .12, 1.0); wrong(21.7, .12); whoosh(21.75, .8, 1900, .42); [ting(21.9 + i * .1, f, .06, .4) for i, f in enumerate((2349, 2093, 1760, 1480))]
slam(22.58, .8); shatter(22.75, .22, 10); [creak(t, .4, 560, 640, .06) for t in (23.2, 24.2)]; step(23.6, .2); ting(23.4, 1480, .10, 1.4)
[(hit(25.05 + i * .42, 1700, .02, .22), ting(25.07 + i * .42, f, .15, 1.4)) for i, f in enumerate((2349, 1976, 1760, 1480, 1319, 1175))]; whoosh(25.0, 2.6, 1900, .08)
step(28.6, .2); step(28.85, .2); whoosh(29.1, .4, 1900, .18); thump2(29.6, .2); thump2(30.2, .2); chord(29.5, .15, (1175, 1480, 1760, 2349), 1.4)
glowup(30.8, .4); climb(30.8, 36, 700.5, 1.7, .24, .15, 3); [ting(33.9 + i * .16, f, .09, 1.0) for i, f in enumerate((1480, 1760, 1976, 2349, 2960))]
climb(36, 44, 100.4 - 18.8, 2.35, .28, .15); [ting(36.42 + i * .09, f, .07, .4) for i, f in enumerate((1760, 2093, 2637))]; chord(38.7, .12, (1175, 1480, 1760), 1.6); whoosh(41.5, 1.0, 2500, .32); wind(41.6, 44, .02)
cuts([7.0, 15.8]); save(sys.argv[1])
