import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); from foley import *
def shower(t0, t1, n, a): [ting(t, g.uniform(3000, 5600), a * g.uniform(.4, 1), .06) for t in g.uniform(t0, t1, n)]
def chime(t, a): [ting(t + i * .09, f, a, .9) for i, f in enumerate((1568, 1976, 2349, 3136))]
def bed(t0, t1, f, a, w=.6): x = nz(t1 - t0, f, w); k = np.arange(len(x)) / R; put(t0, x * np.minimum(1, np.minimum(k / .3, (t1 - t0 - k) / .3)), a)
def sm(t, a, b): k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k)
def ticks(t0, t1, dt, a): [hit(t, 3400 if i % 2 else 2800, .006, a) for i, t in enumerate(np.arange(t0, t1, dt))]
B = []; t = .75
while t < 14.2: B.append(t); t += .72 + (.42 - .72) * sm(t, 0, 9)
for i, b in enumerate(B + [14.72]): ting(b, 1900 + 28 * i, .16, .12); hit(b, 2300, .02, .34); whoosh(b + .1, .22, 2600, .05)
ticks(.1, 9, .5, .10); ticks(9, 12.2, .33, .13); ticks(12.2, 14.6, .2, .2); ticks(14.6, 15, .1, .3)
bed(.2, 12.9, 5200, .03, .3); [ting(t, 2637, .05, .08) for t in np.arange(1.1, 12.5, 1.55)]; [ting(t + .09, 3520, .05, .08) for t in np.arange(1.1, 12.5, 1.55)]
squeak(4.8, .1, 900, 1150, .05); squeak(5.05, .1, 900, 1150, .05); squeak(5.3, .1, 900, 1150, .05); hit(7.7, 2600, .02, .2)
for q in (2.4, 3.8, 4.5, 5.1, 6.4, 8, 9.2, 10, 10.6, 11.4, 12.4): whoosh(q, .6, 1900, .12); hit(q + .55, 1600, .04, .25)
whoosh(12.95, .3, 2400, .2); [hit(13.77 + .1 * i, 2400, .02, .4 * .5 ** i) for i in range(3)]; run(13.7, 14.1, .13, .3); hit(14.3, 2100, .02, .3)
hit(15.0, 3800, .06, .8); shower(15.0, 15.5, 16, .2); bed(15.05, 16.05, 3800, .22, .5); hit(15.7, 1700, .04, .4)
whoosh(15.95, .9, 2900, .5); chime(16.0, .45); shower(16.1, 19.2, 60, .13); chime(16.6, .25); [(whoosh(16.7 + .42 * i, .2, 3000, .1), [hit(16.72 + .42 * i + .05 * j, 3600, .01, .15) for j in range(5)]) for i in range(7)]; ting(17.95, 2637, .3, .15); ting(18.05, 3520, .3, .2)
save(sys.argv[1])
