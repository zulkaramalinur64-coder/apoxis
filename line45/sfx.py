import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(45)
def crowdstep(t, a=.16, n=9): [step(t + q, a * g.uniform(.4, 1), g.uniform(950, 1700)) for q in g.uniform(0, .22, n)]
def queue(t0, t1, p, a=.16):  # the whole line makes one step
    t = t0
    while t < t1: crowdstep(t + .06, a); hit(t + .02, 2500, .008, a * .8); t += p
def scratch(t, d, a=.16): bed(t, t + d, 3600, a, .06); hit(t, 4200, .008, a)
queue(.5, 3.4, 1.05, .18); beep(.62, 900, .05, .04); ting(.7, 1568, .06, .3); whoosh(1.95, .3, 2200, .12); beep(2.28, 700, .07, .05)
whoosh(3.4, 1.3, 1900, .22); queue(3.5, 6.9, .85, .22); wind(3.6, 6.9, .05); [ting(4.0 + i * .3, f, .05, .8) for i, f in enumerate((1175, 1397, 1568, 1976))]
[scratch(7.95 + i * .088, .07, .15 + .04 * (i % 3)) for i in range(12)]; ting(9.05, 2349, .16, .7); whoosh(9.28, .25, 2400, .14); hit(9.42, 1300, .03, .25); [step(t, .2) for t in (9.75, 9.95, 10.12)]
for a, b, n in ((10.3, 13.7, 2), (13.7, 17.1, 3), (17.1, 20.5, 4)):
    ting(a, 1568, .16, .9); hit(a, 2600, .015, .25); queue(a + .02, b, .85, .17); whoosh(a - .2, .35, 2300, .18)
[ting(10.6 + i * .17, f, .045, .4) for i, f in enumerate((1568, 1976, 2349, 2637, 2349, 1976, 2349, 3136))]; whoosh(11.6, .4, 2100, .1); hit(12.42, 1300, .03, .4); wrong(12.46, .14); step(12.6, .25); wind(10.4, 12.3, .03)
rainfall(13.7, 17.1, .03); crackle(13.8, 16.0, 16, .06); [ting(13.95 + i * .15, f, .06, .35) for i, f in enumerate((1175, 1480, 1760, 1480, 1175, 1480, 1976, 1760, 1480, 1175, 1480, 1760))]; whoosh(15.0, .3, 2100, .1)
wind(17.1, 21.9, .07); [ting(17.6 + i * .5, f, .05, .9) for i, f in enumerate((1976, 1760, 1568, 1319, 1175))]
crowdstep(20.8, .2); creak(20.95, .35, 700, 560, .06); whoosh(21.3, .3, 2300, .12); whoosh(21.95, .55, 3000, .35); crackle(22.0, 22.5, 60, .10); hit(22.55, 2400, .03, .5); chord(22.56, .16, (1175, 1397, 1661), 1.3); thump2(23.25, .3); thump2(23.75, .36); thump2(24.2, .42)
whoosh(24.75, .4, 2200, .2); step(25.05, .3); step(25.35, .3); slam(25.68, .45); [step(t, .26) for t in np.arange(25.75, 28.7, .30)]; [(whoosh(t - .05, .22, g.uniform(1500, 2300), .16), wrong(t, .08)) for t in (25.75, 26.2, 26.95, 27.4, 27.9)]; claps(25.8, 28.6, 14, .06); [step(t, .10, g.uniform(900, 1700)) for t in g.uniform(25.6, 28.7, 60)]; wind(25.5, 28.7, .05)
[(step(t, .24, 1500), rocks(t, .18, 3, .06)) for t in np.arange(28.85, 31.0, .27)]; wind(28.7, 31.4, .09); [ting(29 + i * .4, f, .05 + .012 * i, 1) for i, f in enumerate((1175, 1319, 1568, 1760, 1976))]; whoosh(31.0, .6, 2500, .45)
glowup(31.6, .5); slam(31.6, .6); chord(31.62, .22, (1175, 1397, 1760, 2349), 2.2); wind(32, 35.8, .05); [step(t, .05, g.uniform(1000, 1800)) for t in g.uniform(32, 35.8, 120)]; [ting(32.4 + i * .28, f, .05, .5) for i, f in enumerate((1760, 1568, 1397, 1175) * 3)]
whoosh(35.75, .5, 2500, .3); [(step(t, .2, 1500), ting(t, f, .10, .5)) for t, f in zip(np.arange(36.0, 39.9, .27), (1175, 1397, 1568, 1760, 1976, 2349, 1976, 2349, 2637, 2349, 2637, 3136, 2637, 3136, 3520))]; glowup(37.65, .32); wind(37.6, 39.8, .04); claps(37.2, 39.5, 10, .07)
whoosh(39.75, .35, 2200, .22); [ting(39.95 + i * .11, f, .06, .5) for i, f in enumerate((1568, 1760, 1976, 2349))]; whoosh(40.35, .3, 2000, .08); glowup(41.1, .35); [step(t, .26) for t in (41.45, 41.75, 42.05, 42.35)]
whoosh(42.5, .5, 2300, .28); [ting(42.65 + i * .15, f, .11, .8) for i, f in enumerate((1568, 1760, 1976, 2349, 2637, 3136, 3520, 3136))]; [step(t, .06, g.uniform(1000, 1800)) for t in g.uniform(42.6, 44.4, 50)]; whoosh(44.1, .9, 2500, .45)
cuts([2.0, 9.3, 12.3, 16.0, 19.2, 23.2, 26.7]); save(sys.argv[1])
