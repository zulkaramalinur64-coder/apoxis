# python3 year60/sfx.py out.wav   (clean foley; times copied from scene.js)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); import foleykit, foley; from foleykit import *; foley.N = int(60 * R); foley.o = np.zeros(foley.N)
def feet(t0, t1, w, a, base=0, f=1150): [step(base + k * np.pi / w, a, f * (1.14 if k % 2 else 1)) for k in range(int((t0 - base) * w / np.pi) + 1, int((t1 - base) * w / np.pi) + 1)]
def pant(t0, t1, d=.45, a=.09): [whoosh(t, .2, 2500 if i % 2 else 3100, a) for i, t in enumerate(np.arange(t0, t1, d))]
def clank(t, a): hit(t, 2200, .03, a); hit(t + .012, 3900, .05, a * .5); [ting(t, f, a * .10, .3) for f in (1480, 2210, 3170)]
def birds(t0, t1): [ting(t + .07 * j, 3100 + 260 * j + 90 * k, .028, .12) for k, t in enumerate(np.arange(t0, t1, .83)) for j in range(3)]
LIT = [7.2, 10.2, 14.4, 19.2, 24.7, 28.6, 35.0, 39.5, 47.6, 50.4]; S = [1319, 1480, 1661, 1760, 1976, 2217, 2489, 2637, 2960, 3322]
for i, t in enumerate(LIT): ting(t, S[i], .24, .9); ting(t + .05, S[i] * 1.5, .10, .7); hit(t, 4200, .03, .3)
# stairs hook (side view), granny jogs past
def land(U, t0, t1, a, sp=0, f=1150, st=.5):  # a step each time U(t) crosses a multiple of st
    T = np.arange(t0, t1, .002); n = np.floor(np.array([U(x) for x in T]) / st); [(step(T[i], a, f * (1.14 if int(n[i]) % 2 else 1)), sp and splash(T[i] + .02, sp)) for i in np.nonzero(np.diff(n) > 0)[0] + 1]
land(lambda t: 1.25 * t - .001, .01, 1.62, .9, st=1); pant(.2, 4.3); hit(1.8, 1700, .04, .5); hit(1.86, 2600, .02, .3); land(lambda t: .7 + 7.2 * (t - 1.95) ** 1.25, 1.95, 3.05, .5, 0, 1700, 1); whoosh(2.35, .6, 2300, .35); [ting(2.5 + .09 * i, f, .06, .3) for i, f in enumerate((2349, 2960))]
# mirror, headband
[ting(5.35 + .1 * i, 2349 * 2 ** (i / 6), .06, .5) for i in range(6)]; whoosh(5.3, .9, 2900, .25); whoosh(6.4, .3, 2400, .45); hit(6.78, 2600, .03, .7); hit(6.9, 3300, .02, .5)
# gym card: slide, pen, stamp
whoosh(8.0, .35, 2300, .4); [hit(t, g.uniform(3000, 4600), .018, .17) for t in np.arange(8.55, 9.35, .05)]; hit(9.76, 1500, .05, 1.0); hit(9.77, 3000, .04, .6)
# first weights
[(clank(t, .35), whoosh(t + .1, .5, 2300, .16)) for t in (11.05, 12.75)]; pant(13.3, 14.4, .28, .16); [hit(t, 2600, .01, .14) for t in np.arange(13.3, 14.3, .06)]; clank(14.42, .7)
# morning run
birds(15.6, 19.8); [(ting(15.62 + .13 * i, 2637, .08, .16)) for i in range(4)]; land(lambda t: .92 * (t - 15.5) + .52 * max(0, t - 17), 15.5, 20, .8); pant(17.4, 20, .3, .09)
# food
whoosh(20.95, .5, 2300, .6); [hit(21.1 + .06 * i, 2000 + 200 * i, .03, .35) for i in range(5)]; hit(21.75, 2700, .05, .7); ting(21.76, 2794, .12, .5); hit(21.85, 3500, .02, .5); ting(21.87, 3520, .08, .4); [hit(t, g.uniform(2400, 4200), .014, .28) for t in np.arange(23.1, 25.4, .19)]
# night
bed(25.5, 29.3, 2600, .035, .9); [whoosh(25.7 + 1.2 * i, .9, 1900 + 300 * (i % 2), .10) for i in range(3)]; [ting(25.7 + .32 * i, f, .045, .7) for i, f in enumerate((2637, 2349, 1976, 1760, 1976, 1760, 1568, 1760))]
# bad day
rainfall(29.3, 36.2, .09); [hit(t, 5200, .012, .20) for t in (31.03, 31.12, 31.3, 31.42, 31.6, 31.82)]; [ting(31.85 + .1 * i, f, .06, .4) for i, f in enumerate((1976, 1661))]; whoosh(31.75, .4, 2300, .4); hit(32.1, 2100, .04, .5); whoosh(32.2, .5, 2500, .3); land(lambda t: 1.42 * (t - 33.4) + .1, 33.4, 36.2, .8, .28)
# fast months
C9 = [36.2, 37.2, 38.1, 38.9, 39.8, 40.7, 41.5, 42.25, 43.0, 43.8]
for i, t in enumerate(C9[:-1]):
    whoosh(t - .06, .2, 2600, .4); hit(t, 2800, .02, .4)
    if i in (0, 6): clank(t + .02, .6); whoosh(t + .1, .35, 2300, .25)
    elif i == 1: whoosh(t + .12, .3, 2100, .25); whoosh(t + .5, .3, 2500, .25)
    elif i == 2: ting(t + .1, 2794, .10, .4); hit(t + .3, 3400, .02, .3)
    elif i in (3, 7): clank(t + .12, .7); whoosh(t + .15, .35, 2200, .35); clank(t + .5, .45)
    elif i == 4: hit(t + .28, 1800, .03, .6); whoosh(t + .28, .32, 2400, .5); hit(t + .62, 1500, .04, .9); hit(t + .63, 2700, .03, .5)
    elif i == 5: land(lambda x: 1 + 6.6 * (x - 40.7), 40.71, 41.5, .8, st=1)
    else: whoosh(t + .1, .3, 2300, .3); hit(t + .483, 2300, .025, .9); hit(t + .487, 3600, .02, .5)
# one run through four seasons, stairs, jump
land(lambda t: 1.5 * (t - 43.8) + .05 * (t - 43.8) ** 2, 43.8, 47.1, .8); [(whoosh(43.8 + .825 * i - .2, .4, 2600, .5), chord(43.8 + .825 * i, .12, (1568 * 2 ** (i / 6), 1976 * 2 ** (i / 6), 2349 * 2 ** (i / 6)), .8)) for i in (1, 2, 3)]; [ting(44.0 + .13 * i, 1319 * 2 ** (i / 14), .05, .3) for i in range(24)]; land(lambda t: 1 + 5.6 * (t - 47.1), 47.11, 47.72, .9, st=1); whoosh(47.7, .4, 2600, .8)
# roof
hit(48.0, 2600, .10, .7); chord(48.0, .28, (1319, 1661, 1976, 2637), 1.8); bed(48.0, 54.0, 2300, .04, .8); whoosh(50.0, .5, 2400, .25); hit(51.42, 1800, .03, .9); hit(51.43, 3200, .02, .5); chord(51.45, .14, (1976, 2489), .9); [ting(52.4 + .07 * i, 1976 * 2 ** ((0, 3, 7, 10)[i % 4] / 12 + i // 8), .06, .4) for i in range(15)]
# stairs again
pant(54.0, 55.6); land(lambda t: 1 + 5.9 * (t - 54), 54.01, 54.92, .7, st=1); whoosh(54.92, .2, 2500, .2); hit(55.3, 1900, .03, .5); ting(55.7, 1976, .08, .5); whoosh(57.2, .4, 2400, .4); ting(57.65, 2637, .16, 1.0); ting(57.72, 3322, .09, .9); whoosh(59.3, .6, 2700, .4)
cuts([4.4, 8, 11, 15.5, 20, 25.5, 29.3, 33.4, 54, 57.1]); save(sys.argv[1])
