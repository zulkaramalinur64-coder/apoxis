# clean foley for speed64 (62 s): python3 sfx.py out.wav
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
import foley; D = 62; foley.N = int(D * R); foley.o = np.zeros(foley.N)
def crowd(t0, t1, a): bed(t0, t1, 2300, a * .5, .9); [hit(t, g.uniform(1800, 3800), .008, a * g.uniform(.5, 1.6)) for t in g.uniform(t0, t1, int(70 * (t1 - t0)))]
def tear(t): chord(t, .13, (2349, 3136, 3951), .9); whoosh(t, .45, 3000, .24)
def pop(t, f=1568, a=.2): ting(t, f, a, .28); hit(t, 2600, .008, .3)
def keysnd(t0, t1): [hit(t, g.uniform(2400, 3900), .006, .3) for t in np.arange(t0, t1, .085) + g.uniform(0, .03, len(np.arange(t0, t1, .085)))]
def cams(t0, t1, n, a=.3): [(hit(t, 3400, .006, a), hit(t + .05, 2700, .006, a * .7)) for t in g.uniform(t0, t1, n)]
def run(t0, t1, dt, a=.4, f=1400): [step(t, a, f * (1.12 if i % 2 else 1)) for i, t in enumerate(np.arange(t0, t1, dt))]
def boing(t, a=.12): [ting(t + .05 * i, f, a, .1) for i, f in enumerate((1318, 1760))]
crowd(0, 1.45, .4); cams(0, 1.5, 9); run(.05, .75, .26); hit(.93, 1500, .03, .6); whoosh(.95, .5, 2800, .5); [ting(1.5 + .3 * i, 2637 + 200 * i, .05, .5) for i in range(4)]
[tear(t) for t in (2.7, 10.5, 13.1, 29.1, 39.2, 43.8, 46.6, 49.6, 54.6)]
keysnd(2.9, 5.25); bed(2.8, 5.3, 2800, .02, .9)
[pop(t, f, .24) for t, f in ((5.45, 1568), (5.52, 1976))]; whoosh(6.05, .35, 2600, .35); [hit(t, 2500, .01, .2) for t in np.arange(6.1, 7.7, .08)]; boing(7.8)
whoosh(8.2, .7, 2600, .2); hit(8.95, 1700, .03, .25); [ting(9.1 + .25 * i, f, .06, .6) for i, f in enumerate((1568, 1976, 2349))]
[pop(10.6 + .06 * i, 1400 + 90 * i, .13) for i in range(10)]; whoosh(11.25, .35, 2600, .35); [hit(t, 2500, .01, .2) for t in np.arange(11.3, 12.9, .08)]
[pop(13.45 + 2.2 * (i / 90) ** .55, 1300 + 22 * i, .07) for i in range(90)]; crowd(14.0, 17.1, .22); chord(16.3, .3, (1568, 1976, 2349, 3136), 1.8)
[hit(t, 2300, .012, .25) for t in np.arange(17.2, 18.3, .1)]; [ting(17.4 + .12 * i, 2349 - 90 * i, .08, .1) for i in range(8)]; metal(18.35, .8); hit(18.36, 1600, .05, .8); whoosh(18.36, .5, 2700, .25); bed(18.6, 21.3, 4000, .012, .8); [hit(t, 2700, .006, .16) for t in np.arange(18.9, 21.2, .6)]
hit(21.62, 2600, .012, .4); [pop(t, f, .2) for t, f in ((22.1, 1568), (22.4, 1976))]; [pop(t, g.uniform(1500, 2900), .05) for t in g.uniform(22.65, 23.4, 30)]
rainfall(23.5, 29.1, .06); [(step(t, .35, 1400), splash(t + .02, .15)) for t in np.arange(23.55, 24.7, .28)]; whoosh(25.0, .3, 2800, .35); ting(25.3, 1318, .14, .3); ting(25.5, 1108, .14, .4)
[(step(t, .35, 1400), splash(t + .02, .2)) for t in np.arange(26.95, 28.15, .26)]; whoosh(27.0, 1.5, 3200, .3); splash(28.3, .4)
crowd(29.1, 30.2, .14); cams(29.2, 33.2, 16); chord(30.25, .34, (1568, 1976, 2349, 3136), 1.8); crowd(30.25, 33.3, .4); [hit(t, 1600, .025, .6) for t in (30.85, 31.0)]; hit(31.1, 2000, .02, .3)
[ting(33.4 + .3 * i, 3300, .04 + .008 * i, .25) for i in range(8)]; whoosh(33.8, 1.0, 3400, .2); whoosh(35.4, .5, 2800, .25)
[beep(36.1 + 1.1 / 1.1 * i * .909, 1568, .09, .10) for i in range(4)]; [ting(t, 2960, .04, .05) for t in np.arange(36.3, 39.1, .909)]
whoosh(39.6, .5, 2800, .3); chord(40.1, .2, (1568, 1976, 2637), 1.4)
run(41.2, 43.8, .24); run(43.8, 46.6, .24); run(46.6, 49.6, .24); [step(t, .22, 2000) for t in np.arange(46.65, 49.6, .11)]; crowd(41.3, 46.6, .24); cams(41.3, 46.6, 22); bed(46.6, 49.6, 3000, .05, .8); [whoosh(t, .3, 2900, .18) for t in (41.4, 44.0, 46.8)]
[ting(49.65 + .1 * i, 2637 + 60 * i, .05, .3) for i in range(4)]; whoosh(50.0, .55, 2800, .55); hit(50.55, 1500, .04, 1.); hit(50.56, 2900, .06, .6); splash(50.6, .3)
crowd(50.6, 54.6, .5); cams(50.6, 54.5, 24); [ting(t, 1500 + 70 * i, .06, .08) for i, t in enumerate(np.arange(50.7, 52.2, .08))]; chord(52.25, .32, (1568, 1976, 2349, 3136), 1.9)
whoosh(54.75, .3, 2600, .2); [hit(t, 2500, .01, .14) for t in np.arange(54.9, 57.3, .09)]; [boing(t, .07) for t in (55.1, 55.9, 56.7)]
[boing(t, .07) for t in (57.8, 58.6)]; chord(58.5, .2, (1568, 1976, 2637), 1.6); [pop(t, 1976, .08) for t in (59.6, 60.4)]
cuts([5.3, 8.1, 17.1, 21.3, 23.5, 24.7, 26.9, 29.75, 33.3, 36.0, 42.2, 44.8, 47.6, 57.6]); save(sys.argv[1])
