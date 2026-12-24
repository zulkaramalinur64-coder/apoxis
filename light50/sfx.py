# python3 light50/sfx.py out.wav : clean foley only (rain, wind hiss, steps, crackle, chimes, splashes), nothing low
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); import foleykit, foley; from foleykit import *; foley.N = int(49.5 * R); foley.o = np.zeros(foley.N)
def crack(t, a=1): hit(t, 2600, .012, .5 * a); [hit(t + .03 + .5 * q * q, g.uniform(1300, 3000), g.uniform(.01, .03), .5 * a * (1 - q)) for q in np.linspace(0, 1, 16)]; bed(t + .03, t + 1.0, 1300, .16 * a, .5)
def crackle(t0, t1, n, a): [hit(t, g.uniform(2200, 5200), .004, a * g.uniform(.3, 1)) for t in g.uniform(t0, t1, int(n * (t1 - t0)))]
def flare(t, a=.5): whoosh(t - .05, .55, 2100, a); crackle(t, t + .6, 40, .3 * a); chord(t + .06, .20 * a, (1568, 1976, 2349), .8)
def claps(t0, t1, n, a): [hit(t, g.uniform(1400, 2600), .009, a * g.uniform(.3, 1)) for t in g.uniform(t0, t1, int(n * (t1 - t0)))]
def pops(t): whoosh(t - .35, .35, 2900, .10); hit(t, 2300, .03, .28); crackle(t + .05, t + .8, 40, .14)
def bub(t0, t1, n, a): [squeak(t, .06, f, f * 1.5, a * g.uniform(.4, 1)) for t, f in zip(g.uniform(t0, t1, n), g.uniform(700, 1500, n))]
def wind(t0, t1, a): bed(t0, t1, 1700, a, .35); [whoosh(t, 1.3, g.uniform(1500, 2300), a * 1.3) for t in np.arange(t0, t1 - 1.2, .9)]
def brushy(t0, t1): [whoosh(t, .16, 3600, .07) for t in np.arange(t0, t1, .35)]
rainfall(0, 6.6, .085); wind(0, 6.4, .06); run(0, .98, .267, .34); crack(.45, .7); [splash(t, .2) for t in (.25, .8, 1.5, 2.3, 3.3, 3.9)]
hit(1.0, 1600, .03, .6); whoosh(1.0, .8, 2500, .3); ting(1.12, 2093, .10, .5); hit(1.95, 1300, .04, .7); rocks(1.97, .4, 8, .2); ting(2.05, 2637, .14, .5); crack(2.6, .4); run(2.95, 4.35, .24, .32); crackle(2, 5.4, 9, .07)
whoosh(4.6, .3, 2500, .15); hit(5.44, 1900, .02, .4); hit(5.6, 1300, .025, .6); flare(5.62, .7); chord(6.0, .22, (1568, 1976, 2349, 3136), 1.2); whoosh(5.95, .9, 2700, .3)
crackle(5.7, 10.2, 13, .08); water(7.6, 10.2, .05); [squeak(t, .09, 1900, 1500, .05) for t in (8.0, 8.12, 8.26)]; hit(8.8, 2100, .012, .2); whoosh(9.2, .3, 2300, .2); hit(9.62, 1500, .03, .5); hit(9.82, 1700, .02, .25)
for y, n in ((10.2, 26), (14.2, 40), (18.0, 60)): whoosh(y - .2, .4, 2700, .28); hit(y, 1800, .03, .5); chord(y + .03, .15, (1976, 2349, 3136), .8); claps(y + .1, y + 1.5, n, .11)
crackle(11.75, 12.9, 13, .10); ting(11.97, 2349, .11, .25); ting(12.1, 2794, .09, .25); brushy(12.95, 14.1); squeak(13.1, .12, 900, 700, .05); crackle(15.7, 16.7, 8, .08); ting(15.87, 2093, .09, .25); ting(16.0, 2349, .07, .25); brushy(16.75, 17.95); squeak(16.9, .12, 900, 700, .05)
[pops(t) for t in (18.25, 18.7, 19.2, 19.75, 20.2)]; claps(19.7, 20.95, 70, .13); water(19.7, 22.4, .07); crackle(20.95, 22.3, 4, .06); ting(21.2, 1568, .05, .5)
wind(22.7, 27.7, .11); rainfall(23.2, 27.75, .11); water(22.6, 27.8, .16); [crack(t, 1) for t in (23.7, 25.1, 26.1, 27.45)]; [splash(t, .5) for t in (24.3, 25.2, 26.2)]; [creak(t, .4, 420, 560, .07) for t in (23.9, 25.4, 26.7)]; whoosh(26.5, 1.1, 1700, .55)
[hit(27.55 + .05 * i, g.uniform(1100, 2400), .035, .8 - .06 * i) for i in range(10)]; splash(27.6, 1); splash(27.75, .7)
bed(28, 30.2, 900, .035, .4); bub(28, 30.1, 26, .06); ting(29.2, 1175, .05, .9); crackle(30.2, 31.3, 4, .08); ting(30.45, 1760, .08, .4); [squeak(30.9 + .1 * i, .09, 1200 + 90 * i, 1300 + 90 * i, .035) for i in range(4)]
flare(31.35, .9); rainfall(31.4, 32.3, .08); wind(31.35, 32.35, .06); bed(32.35, 34.2, 900, .035, .4); bub(32.35, 34.1, 30, .06); chord(32.5, .14, (1175, 1568, 1976), 1.2); whoosh(33.2, .9, 1500, .2)
splash(34.2, .8); splash(34.4, .4); rainfall(34.2, 41.7, .085); wind(34.2, 41.7, .055); crack(35.0, .6); [hit(t, 1500, .03, .22) for t in (34.5, 34.85, 35.2, 35.5)]; run(35.6, 36.7, .33, .28); crack(36.4, .6); [hit(t, g.uniform(1700, 2600), .03, .16) for t in g.uniform(25.5, 41, 0)]
[ting(t, g.uniform(1500, 2400), .05, .12) for t in np.arange(35.2, 41.5, .47)]; crackle(37, 38.2, 4, .07); ting(37.4, 1319, .06, .6)
for i, t in enumerate((38.35, 39.15, 39.95)): whoosh(t - .25, .25, 2400, .25); hit(t, 1500, .03, .7); rocks(t, .25, 6, .25); flare(t + .03, .55 + .15 * i)
crack(40.6, .5); crackle(38.4, 41.6, 22, .10); whoosh(40.7, 1.0, 2600, .30); [ting(40.8 + .13 * i, 1175 * 2 ** (i / 6), .05, .2) for i in range(7)]
whoosh(41.72, 1.6, 2500, .7); hit(41.76, 2000, .06, .8); chord(41.78, .34, (1175, 1568, 1976, 2349, 3136), 1.6); [ting(t, g.uniform(2400, 5000), .08, .10) for t in 41.8 + 1.7 * g.uniform(0, 1, 46) ** 1.4]; claps(42.8, 44.6, 60, .10); water(42.6, 47.5, .05); crackle(42, 47.5, 14, .09)
chord(45.1, .15, (1568, 1976, 2349), 1.2); whoosh(47.25, .5, 2300, .2); rainfall(47.6, 49.5, .085); wind(47.6, 49.5, .06); run(47.68, 49.45, .267, .34); splash(48.1, .2); splash(48.9, .2)
cuts([2.95, 7.65, 8.75, 11.75, 12.9, 15.7, 16.7, 19.7, 20.95, 24.7, 30.2, 37.1, 44.5]); save(sys.argv[1])
