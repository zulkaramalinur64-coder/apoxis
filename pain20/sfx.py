import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); from foley import *
def shower(t0, t1, n, a): [ting(t, g.uniform(3000, 5600), a * g.uniform(.4, 1), .06) for t in g.uniform(t0, t1, n)]
def chime(t, a): [ting(t + i * .09, f, a, .9) for i, f in enumerate((1568, 1976, 2349, 3136))]
def bed(t0, t1, f, a, w=.6): x = nz(t1 - t0, f, w); k = np.arange(len(x)) / R; put(t0, x * np.minimum(1, np.minimum(k / .3, (t1 - t0 - k) / .3)), a)
def fire(t0, t1, a): bed(t0, t1, 1500, a * .5); [hit(t, g.uniform(1800, 3800), .008, a * g.uniform(.5, 2)) for t in g.uniform(t0, t1, int(22 * (t1 - t0)))]
def rain(t0, t1, a): bed(t0, t1, 4200, a, .5)
bed(0, 8.55, 2100, .05, .35); [hit(t, 2600, .008, .07) for t in np.arange(.2, 8.5, .37)]
run(.1, 8.2, .31, .26); [hit(t, 3000, .015, .22) for t in np.arange(.15, 2.8, .23)]; rain(2.3, 5.6, .12); [hit(t, 2300, .10, .28) for t in (2.95, 4.1)]; fire(4.9, 8.4, .12)
squeak(5.2, .12, 900, 1200, .05); squeak(5.5, .12, 900, 1200, .05); [hit(t, 2700, .02, .2 + .3 * (t - 8)) for t in np.arange(8.05, 8.6, .09)]
hit(8.62, 1700, .12, .9); whoosh(8.6, .7, 2600, .4); shower(8.7, 9.6, 22, .14); hit(8.66, 2600, .05, .6); hit(9.08, 1500, .05, .5); [hit(9.3 + .13 * i, 2200, .02, .25 * .7 ** i) for i in range(4)]
run(9.0, 13.9, .18, .24, 1500); [ting(8.9 + i * .2, 2637 * (1 + .06 * (i % 5)), .10, .16) for i in range(24)]
run(9.8, 13.3, .30, .16); [hit(t, 3000, .015, .2) for t in np.arange(9.8, 11.4, .24)]; fire(10.9, 12.8, .12); rain(12.2, 14.4, .11); hit(12.5, 2300, .1, .3)
[hit(13.3 + .07 * i, 1500 + 90 * i, .03, .4) for i in range(9)]; whoosh(13.9, .7, 2200, .25); [creak(13.9 + .35 * i, .2, 500, 620, .05) for i in range(3)]
hit(14.6, 1700, .1, .7); whoosh(14.55, .9, 2900, .5); chime(14.62, .4); shower(14.7, 19.2, 70, .14); whoosh(15.0, .4, 1900, .25); hit(15.42, 1500, .06, .7); chime(16.6, .12)
save(sys.argv[1])
