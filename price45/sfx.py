import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(45)
def till(t, a=.2): [ting(t + d, f, a, .5) for d, f in ((0, 2093), (.07, 2794), (.07, 3520))]; hit(t, 2600, .012, a)
def crowdstep(t0, t1, a, n=26): [step(t, a * g.uniform(.3, 1), g.uniform(900, 1700)) for t in g.uniform(t0, t1, int(n * (t1 - t0)))]
def spin(t0, t1, a=.05): [hit(t, 2700, .004, a) for t in np.arange(t0, t1, .042)]
clang(.14, .4); till(.2, .16); whoosh(.6, .42, 1700, .1); spin(.7, 1.34); clang(1.36, .4); till(1.42, .16); whoosh(1.66, .42, 1700, .1); spin(1.7, 2.6, .07); clang(2.62, .5); wrong(2.7, .22)
crowdstep(3.5, 24.3, .055); whoosh(3.5, 1.5, 1800, .14); [step(5.45 + i * .21, .14) for i in range(14)]; hit(5.85, 1300, .03, .4); step(6.1, .25); rocks(6.1, .25, 5, .1); whoosh(6.3, .35, 2000, .1); whoosh(6.95, .35, 2000, .1)
till(8.1, .13); whoosh(8.35, .2, 2300, .16); clang(8.55, .55); wrong(8.62, .2)
for t in np.arange(9.95, 11.9, .46): step(t, .2)
[creak(t, .3, 620, 460, .05) for t in (10.3, 11.2)]
for h in (13.0, 13.45, 13.9, 14.35): whoosh(h - .2, .2, 2200, .12); clang(h, .5); crackle(h, h + .25, 40, .08)
for a in (11.95, 14.45, 17.85): whoosh(a, .32, 3000, .22); wrong(a + .32, .26)
[step(t, .14) for t in np.arange(15.15, 15.9, .26)]; step(16.4, .1); chord(16.75, .10, (1568, 1976, 2349), .8)
rainfall(18.5, 28.6, .022); [ting(18.8 + i * .9, f, .06, 1.1) for i, f in enumerate((1319, 1175, 1047, 988))]
[step(t, .10, 1500) for t in np.arange(22.75, 23.6, .2)]; ting(24.05, 1568, .1, .8); whoosh(24.55, .5, 2200, .2); hit(25.05, 1900, .02, .3); chord(25.15, .18, (1568, 1976, 2637), 1.2)
step(27.7, .12); crackle(28.2, 28.78, 60, .12); [creak(28.2 + i * .2, .2, 700, 900, .08) for i in range(3)]; hit(28.8, 2800, .05, .9); shatter(28.82, .3, 12); whoosh(28.75, .5, 2700, .35)
clang(30.5, .8); [hit(30.6 + i * .09, 1900, .02, .3) for i in range(8)]; whoosh(30.5, .9, 1700, .25); till(30.95, .3)
bed(31.2, 35.1, 2600, .10, .4); whoosh(31.05, .35, 2600, .4); [step(t, .22) for t in np.arange(32.7, 35.0, .27)]; spin(32.4, 34.7, .10); [beep(32.4 + i * .1, 620 + 38 * i, .07, .06) for i in range(24)]
for t in (34.68, 34.8, 34.9, 35.0): beep(t, 1900, .05, .12); shatter(t, .2, 5)
shatter(35.1, .8, 34); till(35.15, .34); glowup(35.2, .35); [ting(35.3 + i * .16, f, .10, .9) for i, f in enumerate((1175, 1397, 1568, 1976, 2349))]
whoosh(36.6, .55, 2400, .4); slam(37.1, 1.0); shatter(37.12, .7, 50); glowup(37.15, .5); whoosh(37.2, 2.2, 2100, .35); rocks(37.4, 2.6, 60, .22); coins(37.6, 3.0, 50, .07); claps(38.0, 43.8, 60, .055)
[step(t, .12) for t in np.arange(41.3, 43.8, .52)]; chord(41.4, .14, (1568, 1976, 2349, 3136), 1.4); whoosh(43.85, .6, 2300, .35); ting(44.5, 2093, .2, .7); whoosh(44.6, .38, 2700, .2)
cuts([5.4, 7.4, 9.9, 12.6, 15.1, 18.5, 20.7, 24.3, 26.7, 32.4, 34.2, 41.2]); save(sys.argv[1])
