# python3 spark22/sfx.py out.wav   (clean foley: airy wind, fire crackle, puffs, chimes; times copied from scene.js)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); import foleykit, foley; from foleykit import *; foley.N = int(22.4 * R); foley.o = np.zeros(foley.N)
def fire(t0, t1, a, n=26): bed(t0, t1, 2600, a * .22, .9); [hit(t, g.uniform(2200, 5600), g.uniform(.002, .008), a * g.uniform(.3, 1.2)) for t in g.uniform(t0, t1, int(n * (t1 - t0)))]
def puff(t, a): hit(t, 2600, .05, a); hit(t + .02, 4200, .09, a * .4)
def blow(t, a, d=.7): whoosh(t - .14, d, 2100, a); whoosh(t - .05, d * 1.2, 3200, a * .5); hit(t, 3000, .05, a * .5)
# hook: wave of lights dying
fire(0, 2.3, .30); whoosh(.05, 1.9, 1900, .30); [puff(.36 + .10 * k + .05 * j, .16 + .02 * k) for k in range(13) for j in (0, 1)]; blow(1.95, .35)
# under the storm
bed(2.3, 4.4, 1900, .16, .8); fire(2.3, 4.4, .20); ting(2.6, 1976, .06, .5); ting(2.8, 2637, .06, .5); [hit(2.5 + .3 * i, 2400, .02, .12) for i in range(3)]
# the breath and the blow
whoosh(4.45, .72, 2600, .35); blow(5.16, .95, .9); whoosh(5.3, .6, 2900, .5)
# GIVE UP lets go
bed(5.8, 7.2, 1900, .12, .8); fire(5.8, 7.1, .22); puff(7.2, .7); [ting(7.25 + .14 * i, f, .06, .5) for i, f in enumerate((1568, 1319, 1047))]
# ONE MORE holds on
rainfall(8.0, 12.1, .10); fire(8.0, 11.95, .22)
for i, q in enumerate((8.25, 9.1, 9.95, 10.75, 11.45)): blow(q, .55 + .09 * i, .6); hit(q, 3400, .03, .4)
hit(8.45, 1700, .03, .4); hit(8.5, 1300, .02, .3); puff(12.02, .9)
# dark, laugh of the storm (airy), ember
[whoosh(12.36 + .13 * i, .11, 1500 + 160 * (i % 2), .30) for i in range(5)]; [ting(13.1 + .19 * i, 3136 + 90 * i, .035, .3) for i in range(3)]; whoosh(13.55, .42, 3000, .26); fire(13.55, 13.95, .5, 40)
# ignition
[ting(13.95 + .035 * i, 1319 * 2 ** (i / 12), .05, .2) for i in range(20)]; whoosh(14.0, .7, 2600, .4); chord(14.1, .20, (2349, 3136), .8); hit(14.75, 1500, .05, 1.0); hit(14.76, 3300, .12, .9); whoosh(14.75, .9, 2300, .8); chord(14.78, .30, (1568, 1976, 2349, 3136), 1.4); fire(14.75, 15.8, .8, 60)
# passing it on
whoosh(15.8, .4, 2500, .3); fire(15.8, 17.7, .35); chord(16.3, .32, (1976, 2349, 2960), 1.2); hit(16.3, 3000, .08, .5); whoosh(16.32, .6, 2700, .4); [ting(16.8 + .09 * i, 2093 * 2 ** (i / 6), .06, .3) for i in range(6)]
# the wave through the crowd, the storm tears apart
fire(17.7, 22.2, .5, 50); [ting(17.85 + .07 * i, 1319 * 2 ** ((0, 2, 4, 7, 9)[i % 5] / 12 + i // 5), .10, .35) for i in range(14)]; [puff(17.85 + .085 * i, .22) for i in range(13)]; whoosh(18.5, 1.0, 2200, .6); chord(18.9, .30, (1568, 1976, 2349, 3136), 1.6); [hit(t, g.uniform(1700, 3400), .01, .10) for t in g.uniform(18.8, 20.4, 90)]; bed(18.8, 20.6, 2300, .09, .9)
# question
whoosh(20.65, .35, 2500, .3); ting(20.95, 2637, .16, .8); ting(21.03, 3951, .08, .7); whoosh(21.7, .6, 2600, .35)
cuts([2.3, 4.4, 5.8, 8.0, 9.0, 9.85, 10.65, 11.35, 13.05, 15.75, 16.75, 17.7, 20.4]); save(sys.argv[1])
