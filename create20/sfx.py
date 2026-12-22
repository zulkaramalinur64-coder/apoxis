import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); from foley import *
def shower(t0, t1, n, a): [ting(t, g.uniform(3000, 5600), a * g.uniform(.4, 1), .06) for t in g.uniform(t0, t1, n)]
def chime(t, a): [ting(t + i * .09, f, a, .9) for i, f in enumerate((1568, 1976, 2349, 3136))]
def draw(t, d, a):
    n = max(3, int(d / .13))
    for i in range(n): x = nz(d / n * .9, 3600 + 500 * (i % 2), .35); put(t + i * d / n, x * np.sin(np.pi * np.linspace(0, 1, len(x))), a)
def tear(): x = nz(.14, 4200, .5); return x * np.linspace(1, .2, len(x))
TR = [.25, 1.9, 3.3, 4.55, 5.7, 6.75, 7.7, 8.55, 9.3, 9.95, 10.55]
for a, b in zip(TR, TR[1:]): d = b - a; draw(a, d * .6, .16); put(a + d * .7, tear(), .38); whoosh(a + d * .78, .22, 2600, .10); hit(b, 3000, .015, .14)
for i in range(5): c = .2 + 2.3 * i; draw(c, 1.4, .09); ting(c + 1.45, 2349 - 190 * i, .16 * (1 - .14 * i), .5 - .08 * i)
draw(12.15, 1.75, .2); [ting(12.2 + .22 * i, 1568 * 2 ** (i / 12 * 1.7), .06 + .008 * i, .4) for i in range(8)]
chime(14.0, .2); whoosh(14.3, 1.2, 2800, .3); hit(15.5, 2600, .1, .5); whoosh(15.45, 1.0, 3000, .5); chime(15.52, .4); [ting(15.7 + i * .075, float(f), .12, .5) for i, f in enumerate(g.choice([1568, 1760, 2093, 2349, 2637, 3136, 3520], 34))]; [hit(16.4 + .13 * i, 2400, .02, .2) for i in range(5)]
save(sys.argv[1])
