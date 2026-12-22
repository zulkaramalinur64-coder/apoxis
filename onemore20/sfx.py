import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); from foley import *
def shower(t0, t1, n, a): [ting(t, g.uniform(3000, 5600), a * g.uniform(.4, 1), .06) for t in g.uniform(t0, t1, n)]
def chime(t, a): [ting(t + i * .09, f, a, .9) for i, f in enumerate((1568, 1976, 2349, 3136))]
def sm(t, a, b): k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k)
def clink(t, a): ting(t, 2300, a * .5, .07); ting(t, 3650, a * .3, .05); hit(t, 1900, .02, a); [hit(t + .06 + .05 * i, 2800, .008, a * .16) for i in range(3)]
t = .35
while t < 8.45: clink(t, .42); clink(t + .13, .36); t += .56 + (.25 - .56) * sm(t, .5, 5)
whoosh(8.8, .5, 1800, .08); hit(9.58, 1700, .04, .5); ting(9.6, 1500, .2, .2); run(10.5, 14.0, .47, .22); [whoosh(9.2 + i * .75, .4, 2400, .05) for i in range(3)]
step(11.3, .25); whoosh(12.2, .4, 2200, .18); clink(12.95, .9); [hit(13.05 + .08 * i, 2600 + 300 * i, .012, .2 + .05 * i) for i in range(8)]
hit(13.75, 1500, .12, .9); hit(13.8, 2600, .08, .6); whoosh(13.7, .9, 2600, .5); shower(13.8, 16.5, 95, .20); shower(16.5, 19.3, 34, .09); chime(14.9, .20); run(15.0, 16.4, .17, .2); chime(17.2, .10)
save(sys.argv[1])
