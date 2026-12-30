# clean foley for eve45 (times copied from SH / CAP in main.js): clock ticks, soft air, taps, chimes, airy fireworks. No creak, crackle, claps, rasp or bass.
import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(46)
P = [1175, 1319, 1480, 1760, 1976, 2349, 2637, 2960, 3520]
air = lambda t, a=.10, d=.34, f=3000: whoosh(max(0, t), d, f, a)
tick = lambda t, a=.10, f=3200: hit(t, f, .006, a)
tap = lambda t, a=.25: (hit(t, 1500, .018, a), hit(t + .003, 2900, .010, a * .5))
for t in [2.4, 4.6, 6.6, 9, 11, 13.2, 20, 23.2, 26.2, 28.6, 31.4, 37.4, 40, 42.2]: air(t - .14, .08)
for s in range(0, 35): last = s >= 25; tick(s + .001, .16 if last else .10, 3400 if s % 2 else 2700); last and ting(s, 1760 if s < 32 else 2349, .05 if s < 32 else .14, .30)
for i in range(4): tap(.25 + i * .83 * .5, .12)                                    # limping steps
[ting(2.8 + .19 * i, P[8 - i % 5], .028, .5) for i in range(8)]                     # dust leaves the hand
[tap(4.72 + .62 * i, .30) for i in range(3)]                                        # knocks on the 2027 door
tap(7.55, .30); tap(7.62, .24); [tap(7.75 + .14 * i, .10) for i in range(3)]        # shoes
[tick(9.3 + .157 * i, .16, 2400) for i in range(7)]; ting(10.45, 1976, .10, .5); ting(10.6, 2637, .10, .6)
tap(11.95, .22); air(12.2, .14, .35, 3600); tap(12.75, .28)                         # phone, drawer
tap(13.92, .34); tap(14.0, .22); [ting(14.1 + .15 * i, P[6 - i], .035, .5) for i in range(6)]
for t, f in ((15.2, 1319), (16.8, 1175), (18.4, 1976)): tick(t + .02, .26, 2600); ting(t + .06, f, .09, 1.1)
chord(18.5, .10, (1480, 1760, 2349), 1.2)
[air(20.2 + .21 * i, .045 + .02 * (i % 3), .12, 5200) for i in range(12)]           # pencil
air(24.0, .10, .6, 3600); ting(24.4, 1760, .07, .9)
chord(26.4, .16, (1175, 1760, 2349, 2960), 2.0); air(26.3, .18, 1.0, 3400)          # the door opens
[tap(26.9 + .64 * i, .12) for i in range(3)]
tick(28.96, .2, 2200); tick(30.16, .2, 2600)
air(31.6, .10, .9, 3400); tap(33.2, .16); ting(33.25, 2637, .12, .9)
chord(35, .34, (1175, 1480, 1760, 2349, 2960), 2.6); air(34.9, .22, 1.1, 3600); [ting(35.1 + .07 * i, P[i % 9], .05, .7) for i in range(16)]
rnd = np.random.RandomState(4)
for t in np.arange(35.5, 45.4, .52): t = t + .2 * rnd.rand(); air(t - .3, .05, .28, 4200); hit(t, 1900 + 900 * rnd.rand(), .05, .10); air(t, .09, .7, 5200); ting(t + .05, P[rnd.randint(4, 9)], .025, .8)
[ting(36.1 + .09 * i, P[i % 9], .04, .5) for i in range(9)]                         # dust flies into his chest
[ting(37.7 + .5 * i, f, .06, 1.2) for i, f in enumerate((1480, 1760, 1976, 2349))]
chord(40.8, .14, (1480, 1760, 2349), 1.6)
[tap(42.45 + .323 * i, .20 * (1 - i * .07)) for i in range(10)]                     # running out
chord(43.0, .12, (1175, 1760, 2349, 2960), 2.4)
save(sys.argv[1])
