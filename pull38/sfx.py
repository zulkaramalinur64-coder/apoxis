# clean foley for pull38 (times copied from SH / CAP in main.js): only air, soft taps, chimes, rain. No creak, crackle or claps: the user hears them as fart sounds.
import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(38)
P = [1175, 1319, 1480, 1760, 1976, 2349, 2637, 2960, 3520]
air = lambda t, a=.10, d=.34, f=3000: whoosh(max(0, t), d, f, a)
tick = lambda t, a=.10: hit(t, 3200, .006, a)
tap = lambda t, a=.25: (hit(t, 1500, .018, a), hit(t + .003, 2900, .010, a * .5))
for t in [1.5, 2.7, 4.1, 5.1, 6.4, 8.8, 10.4, 11.7, 13, 14.3, 15.6, 17.2, 18.5, 20.5, 22, 23.3, 25, 26.4, 27.8, 29.1, 30.1, 34.4]: air(t - .14, .09)
tap(.06, .22); ting(.1, 1760, .05, .5)
air(2.85, .10, .7); air(4.85, .22, .4); tap(5.38, .42); ting(5.42, 1319, .08, .7)
air(6.6, .20, 1.1, 3800); [ting(t, f, .09, .30) for t, f in ((7.35, 1760), (7.55, 1976), (7.75, 2349))]
[ting(8.95 + .2 * i, P[5 - i], .05, .35) for i in range(6)]                     # fibres part: falling notes
[ting(10.6 + .42 * i, 1568, .035, .7) for i in range(3)]                         # sleep
[ting(11.8 + .12 * i, P[i], .06, .5) for i in range(9)]                          # they knit: rising notes
air(13.35, .22, .36, 4600); tap(13.72, .16)                                      # one chalk stroke
[tick(14.4 + .3 * i, .12) for i in range(4)]                                     # hang timer
[ting(15.8 + .3 * i, P[4 - i], .045, .35) for i in range(5)]                     # going down
air(17.3, .10, .8)
bed(18.5, 23.25, 4200, .055, .8); ting(18.75, 1319, .07, .8); ting(19.65, 1976, .09, .9)
[ting(20.7 + .16 * i, P[i % 6], .045, .30) for i in range(8)]                    # brain signal
[ting(22.0 + .16 * i, P[i], .05, .25) for i in range(8)]                         # riser
chord(23.32, .30, (1175, 1480, 1760, 2349, 2960), 1.5); air(23.2, .20, .9)
def reps(t0, f, t1, a):
    k = 0
    while t0 + k / f < t1:
        s = t0 + k / f; q = s + .45 / f; air(s + .04, .08, .26, 2700)
        if q < t1: ting(q, P[min(k, 8)], a, .28)
        k += 1
reps(25, 1.45, 26.4, .09); reps(26.4 - .1 / 1.5, 1.5, 27.8, .09); reps(27.8, 2.2, 29.1, .09)
tap(29.5, .35); ting(29.5, 1760, .08, .6)
reps(30.1, 1.8, 32.6, .12)
tap(32.7, .35); chord(32.75, .28, (1175, 1480, 1760, 2349), 1.5)
reps(34.4, 1.1, 38, .07); chord(35.95, .14, (1480, 1760, 2349), 1.2)
save(sys.argv[1])
