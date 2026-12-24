# python3 rocks23/sfx.py out.wav   (clean foley only: stone clacks, whooshes, crowd, chimes; times copied from scene.js)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); import foleykit, foley; from foleykit import *; foley.N = 23 * R; foley.o = np.zeros(foley.N)
T = [1.72, 2.9, 4.0, 5.0, 5.9, 6.7, 7.8, 8.8, 9.7, 10.6, 11.9]; T2 = [15.72, 16.12, 16.52]
def clack(t, a, f=1500): hit(t, f, .016, a); hit(t + .004, f * 1.9, .010, a * .6); hit(t + .03, f * 1.3, .008, a * .25)
def crowd(t0, t1, a): bed(t0, t1, 2200, a * .5, .9); [hit(t, g.uniform(1700, 3600), .008, a * g.uniform(.4, 1.4)) for t in g.uniform(t0, t1, int(50 * (t1 - t0)))]
def left(t): return 2.9 < t < 4.3 or 6.65 < t < 7.8 or 11.25 < t < 12.7
# hook: slow rock, then the catch
whoosh(.05, 1.15, 2300, .30); [ting(.25 + .3 * i, 2637 + 120 * i, .03, .4) for i in range(3)]; clack(1.2, 1.0, 1300); hit(1.2, 3000, .05, .6); whoosh(1.22, .5, 2800, .3); whoosh(1.42, .2, 2400, .3); clack(1.62, .7)
crowd(1.7, 13.5, .10)
for i, e in enumerate(T):
    for j in range(i + 1):
        if not i: continue
        L = T[i - 1] + .34 + (e - T[i - 1] - .34) * (j + 1) / (i + 1); k = .35 if left(L) else 1
        hit(L - .24, 2600, .012, .42 * k); whoosh(L - .3, .16, 2700, .16 * k); clack(L, .40 * k, 1300 + 40 * i)
    ting(e, 1319 * 2 ** (i / 12), .10 * (.5 if left(e) else 1), .3)
    if i in (3, 6, 9): whoosh(e, .42, 2300, .34); step(e + .46, .45, 1500)
    else: step(e + .25, .3, 1500)
for q in range(39):
    t = 1.75 + q * .268; k = 1 if left(t) else .3
    if t > 12.1: break
    if q % 4 == 0: clack(t, .7 * k, 1700); ting(t, 2093, .08 * k, .12)
    elif q % 4 == 1: hit(t, 1600, .03, .6 * k); rocks(t, .2, 7, .35 * k)
    else: hit(t, 1900, .014, .45 * k)
    clack(t + .34, .30 * k, 1200)
# catapult
creak(11.3, .7, 420, 620, .14); [hit(11.4 + .07 * i, 2600, .006, .3) for i in range(9)]; hit(12.2, 1400, .04, .9); whoosh(12.15, .6, 1900, .5); hit(12.72, 1200, .07, 1.0); hit(12.73, 2700, .05, .6); rocks(12.75, .9, 40, .5)
creak(13.0, .4, 440, 660, .14); [hit(13.05 + .06 * i, 2600, .006, .3) for i in range(6)]; hit(13.55, 1400, .04, .9); whoosh(13.5, .8, 1900, .5)
whoosh(14.08, .5, 2400, .45); [ting(14.3 + .13 * i, 1568 + 160 * i, .05, .2) for i in range(4)]; whoosh(14.6, .28, 3000, .5)
hit(14.86, 1300, .08, 1.2); hit(14.87, 3200, .09, .9); chord(14.88, .12, (2349, 3136), .7); rocks(14.95, .5, 40, .5)
for q, (i, e) in enumerate(zip((11, 12, 13), T2)):
    a = T2[q - 1] if q else 15.3
    for j in range(i + 1): clack(a + (e - a) * (j + 1) / (i + 1), .36, 1400 + 25 * j + 100 * q)
    ting(e, 1319 * 2 ** ((11 + q) / 12), .16, .3); step(e + .2, .4, 1500)
whoosh(16.75, .45, 2600, .4)
# crown and gold wave
chord(17.22, .36, (1568, 1976, 2349, 3136), 1.6); hit(17.22, 3000, .10, .6); whoosh(17.25, 1.1, 2700, .5); [ting(17.3 + .022 * i, 1800 + 60 * i, .05, .10) for i in range(40)]
[hit(18.5 + .05 * i, 1500, .02, .3) for i in range(9)]; rocks(18.1, .5, 14, .3); [ting(t, g.uniform(3000, 5600), .05, .06) for t in g.uniform(17.6, 21, 60)]
[(whoosh(17.7 + .42 * i, .2, 3000, .06), [hit(17.8 + .42 * i + .05 * j, 3600, .01, .10) for j in range(5)]) for i in range(5)]
whoosh(19.42, .3, 2600, .25); [whoosh(19.6 + .45 * i, .3, 2100, .12) for i in range(3)]; squeak(19.9, .12, 900, 1100, .05); squeak(20.2, .12, 1000, 820, .05)
whoosh(20.95, 1.2, 2300, .3); clack(22.2, .9, 1500); ting(22.2, 2637, .22, .7); ting(22.28, 3951, .10, .6)
cuts([2.9, 3.9, 4.3, 6.65, 7.25, 7.8, 10.3, 11.25, 13.05, 17.7, 20.85]); save(sys.argv[1])
