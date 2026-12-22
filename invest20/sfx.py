import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); from foley import *
def shower(t0, t1, n, a): [ting(t, g.uniform(3000, 5600), a * g.uniform(.4, 1), .06) for t in g.uniform(t0, t1, n)]
def chime(t, a): [ting(t + i * .09, f, a, .9) for i, f in enumerate((1568, 1976, 2349, 3136))]
for i, c in enumerate((1.15, 4.35, 7.55, 10.75)):
    k = 1 - .13 * i; ting(c + .2, 2600, .20 * k, .1); [hit(c + .32 + .06 * j, 2200, .012, .22 * k) for j in range(5)]; hit(c + .72, 1600, .03, .35 * k); squeak(c + .85, .25, 700, 1100, .06 * k); [step(c + 1.35 + j * .4, .16 * k) for j in range(2)]
    if c < 11: hit(c + 1.98, 3000, .015, .8 * k)
def snow(t, a): put(t, nz(.16, 2600, .5) * np.exp(-np.arange(int(R * .16)) / R / .05), a)
snow(1.6, .3); snow(1.9, .3); [snow(t, .22) for t in np.arange(2.6, 11.6, .30)]; [whoosh(t, .3, 2200, .05) for t in np.arange(11.7, 12.4, .35)]; whoosh(12.5, .4, 2400, .25)
for i, t in enumerate(np.cumsum([12.95] + [.12] * 22)): hit(t, 1500 + 20 * i, .03, .10 + .02 * i); shower(t, t + .1, 1, .05 + .006 * i)
whoosh(13.4, 2.3, 1700, .35); hit(15.7, 1500, .10, .85); hit(15.74, 2500, .05, .5); [hit(16.05 + .09 * i, 2700 + 200 * i, .012, .2 + .04 * i) for i in range(9)]
hit(16.9, 1600, .12, .9); whoosh(16.88, .9, 2800, .5); shower(16.95, 19.4, 105, .20); chime(17.3, .22); chime(18.4, .10)
save(sys.argv[1])
