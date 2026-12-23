# python3 rope22/sfx.py out.wav
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); import foleykit, foley; from foleykit import *; foley.N = 22 * R; foley.o = np.zeros(foley.N)
i = 0
while (i + .3) / 1.35 < 15.6:
    t = (i + .3) / 1.35
    if not 9.95 < t < 11.4: creak(t, .3, 360 + 12 * i, 520 + 14 * i, .11); step(t + .05, .28); step(t + .36, .34); hit(t + .1, 1800, .05, .14)
    if t < 7.2: creak(t + .06, .26, 460, 600, .06); step(t + .42, .2)
    i += 1
rainfall(3.1, 6.3, .11); [(hit(t, 2400, .08, .35), bed(t, t + 1.1, 800, .22, .5)) for t in (3.7, 5.3)]
ting(6.95, 3136, .16, .3); ting(7.05, 3951, .14, .3); hit(7.42, 1700, .03, .5); whoosh(7.45, .3, 1900, .2); run(7.7, 8.4, .25, .2); hit(8.6, 1500, .04, .4)
bed(8.7, 13.1, 2400, .10, .8); [whoosh(t, .8, 2100, .10) for t in np.arange(8.8, 12.6, .9)]; [hit(t, 3300, .01, .10) for t in np.arange(8.9, 10.1, .2)]
[squeak(t, .09, 900, 1150, .05) for t in (9.5, 9.7, 9.9, 11.75, 11.95, 12.15, 12.35)]; hit(10.1, 1300, .04, .8); whoosh(9.95, .2, 1900, .25); creak(10.15, .5, 640, 380, .10); chord(11.0, .10, (1568, 1976), .8)
[ting(13.2 + .2 * i, 1568 + 110 * i, .05 + .008 * i, .15) for i in range(12)]; creak(14.9, .6, 420, 760, .2); hit(15.6, 1400, .04, .8); chord(15.62, .14, (1976, 2349), .6)
whoosh(16.0, .5, 1800, .35); whoosh(16.25, 1.0, 2900, .5); chord(16.3, .34, (1568, 1976, 2349, 3136), 1.3); [ting(t, g.uniform(3000, 5600), .07, .06) for t in g.uniform(16.4, 21.7, 80)]
[hit(16.6 + .05 * i, 3000, .008, .16) for i in range(10)]; rocks(18.0, 1.2, 60, .45); hit(18.05, 1300, .05, .6); hit(18.7, 1200, .05, .6); hit(19.2, 1500, .03, .35); ting(19.7, 1319, .12, .4)
[(whoosh(17.6 + .45 * i, .2, 3000, .08), [hit(17.72 + .45 * i + .05 * j, 3600, .01, .13) for j in range(5)]) for i in range(9)]; whoosh(20.0, .25, 2400, .3); chord(20.2, .24, (1568, 1976, 2349, 3136), 1.2)
cuts([1.5, 4.3, 7.0, 10.2, 13.6, 16.95, 19.0]); save(sys.argv[1])
