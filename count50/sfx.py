# clean foley for count50 (54 s): python3 sfx.py out.wav
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
import foley; D = 54; foley.N = int(D * R); foley.o = np.zeros(foley.N)
def crowd(t0, t1, a): bed(t0, t1, 2300, a * .5, .9); [hit(t, g.uniform(1800, 3800), .008, a * g.uniform(.5, 1.6)) for t in g.uniform(t0, t1, int(70 * (t1 - t0)))]
def tear(t): chord(t, .13, (2349, 3136, 3951), .9); whoosh(t, .45, 3000, .24)
def pop(t, f=1568, a=.2): ting(t, f, a, .28); hit(t, 2600, .008, .3)
def clatter(t0, t1, n, a): [(hit(t, g.uniform(1700, 3400), .009, a * g.uniform(.5, 1)), ting(t, g.uniform(1500, 3200), a * .06, .05)) for t in g.uniform(t0, t1, n)]
def clock(t0, t1, dt=.5, a=.22): [hit(t, 2900 if i % 2 else 2300, .006, a) for i, t in enumerate(np.arange(t0, t1, dt))]
def clap(t0, t1, dt=.35, a=.5): [(hit(t, 1500, .014, a), hit(t + .004, 2500, .01, a * .6)) for t in np.arange(t0, t1, dt)]
crowd(0, 2.0, .34); whoosh(.05, .5, 2600, .3); [tear(t) for t in (1.7, 4.6, 11.0, 12.2, 43.8, 48.0)]
[pop(t, f) for t, f in ((1.75, 1568), (2.45, 1760), (3.35, 1976))]; clock(2.0, 4.6)
[step(t, .12, 1500) for t in (5.2, 5.9)]; bed(4.7, 9.8, 2600, .02, .9); [ting(t, 1976, .05, .5) for t in (6.7, 8.5)]
[(hit(t, 1500, .012, .3), whoosh(t, .3, 2800, .14)) for t in (9.9, 11.3, 12.5)]; whoosh(13.7, .6, 2700, .22); hit(14.32, 1700, .02, .9); hit(14.35, 2900, .01, .5); ting(14.42, 2637, .2, .3); ting(14.6, 2637, .14, .3)
[(pop(t, f, .28), hit(t + .75, 1900, .015, .5)) for t, f in ((15.75, 1568), (16.45, 1976), (17.1, 2349))]
clatter(18.2, 21.4, 120, .5); [ting(t, 1400 + 60 * i, .07, .08) for i, t in enumerate(np.arange(18.2, 21.4, .1))]; clock(18.2, 21.4, .16, .2)
[(step(t, .45, 1500), clatter(t, t + .16, 5, .4)) for t in np.arange(21.5, 24.4, .34)]; bed(21.4, 24.4, 3000, .07, .8); clock(21.4, 24.4, .25, .16)
clock(24.4, 26.2, .6, .3); [ting(24.5 + .5 * i, 1568 - 90 * i, .1, .3) for i in range(3)]; whoosh(25.95, .35, 2700, .5); splash(26.28, 1.0); splash(26.36, .6); [ting(t, g.uniform(2200, 3600), .05, .06) for t in g.uniform(26.4, 27.5, 9)]; clatter(26.9, 27.6, 22, .4)
clock(27.6, 30.0, .4, .34); [ting(t, 2960, .06, .06) for t in np.arange(28.2, 29.7, .2)]; whoosh(29.7, .4, 2800, .4)
[pop(t, f, .24) for t, f in ((30.65, 1568), (31.35, 1760), (32.25, 1976))]; clock(30.6, 32.9, .5, .3); [ting(33.0 + .15 * i, 2349 + 60 * i, .03 + .012 * i, .2) for i in range(5)]
chord(33.9, .34, (1568, 1976, 2349, 3136), 1.8); hit(33.9, 1600, .05, .9); hit(33.9, 3300, .06, .6); clatter(33.95, 36.4, 130, .7); whoosh(33.9, 1.0, 2700, .4)
hit(36.75, 1500, .02, .5); hit(36.78, 2400, .02, .3); bed(36.6, 39, 3400, .025, .8); pop(38.3, 2349, .26)
[pop(t, f, .22) for t, f in ((39.05, 2349), (39.7, 2637), (40.15, 2960))]; [hit(t, g.uniform(1600, 2800), .009, .32) for t in 40.4 + 2.6 * g.uniform(0, 1, 90) ** .7]
[crowd(40.6 + .4 * i, 41.05 + .4 * i, .06 + .05 * i) for i in range(8)]; [ting(t, 1500 + 70 * i, .05, .08) for i, t in enumerate(np.arange(40.5, 43.2, .1))]; chord(43.1, .2, (1976, 2349, 3136), 1.2)
crowd(43.8, 48.1, .44); [ting(t, 1568 + 80 * i, .06, .08) for i, t in enumerate(np.arange(44.0, 45.8, .09))]; chord(45.8, .3, (1568, 1976, 2349, 3136), 1.8); [ting(t, g.uniform(3000, 5200), .04, .06) for t in g.uniform(45.8, 48, 14)]
clap(48.3, 51.3); chord(51.5, .18, (1568, 1976, 2637), 1.6)
cuts([4.6, 7.4, 9.8, 13.6, 15.4, 18.2, 21.4, 24.4, 27.6, 30.6, 36.6, 39.0, 50.6]); save(sys.argv[1])
