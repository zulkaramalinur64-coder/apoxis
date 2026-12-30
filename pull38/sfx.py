# foley for pull38 (times copied from SH / CAP in main.js)
import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(38)
bed(0, 38, 2100, .010, .4)
CUTS = [1.5, 2.7, 4.1, 5.1, 6.4, 8.8, 10.4, 11.7, 13, 14.3, 15.6, 17.2, 18.5, 20.5, 22, 23.3, 25, 26.4, 27.8, 29.1, 30.1, 34.4]
for t in CUTS: whoosh(max(0, t - .10), .22, 2600, .10)
# straining: bar creaks and rattles
for a, b in [(0, 1.5), (1.5, 2.7), (2.7, 4.1), (17.2, 18.5), (22, 23.2)]:
    creak(a + .1, .5, 900, 1250, .16); [ting(t, g.uniform(1900, 2600), .03, .06) for t in np.arange(a, b, .11)]
creak(4.3, .5, 900, 1250, .2); [hit(4.4 + .11 * i, 2600, .01, .10) for i in range(4)]; whoosh(4.9, .3, 2400, .3)
hit(5.38, 1000, .04, .55); claps(5.38, 5.6, 40, .16); [ting(5.55 + .16 * i, 2300 + 330 * i, .07, .22) for i in range(4)]
# scan
whoosh(6.6, 1.0, 3600, .22); [beep(6.7 + .1 * i, 1500 + 60 * i, .03, .05) for i in range(8)]; [ting(t, 2400, .13, .12) for t in (7.35, 7.55, 7.75)]
# fibres tear / knit
crackle(8.85, 10.0, 26, .30); [hit(8.9 + .13 * i, 2000 + 90 * i, .012, .16) for i in range(8)]
[ting(10.6 + .4 * i, 1568, .03, .5) for i in range(3)]; [ting(11.75 + .09 * i, 1175 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i] / 12), .07, .4) for i in range(12)]
# chalk
whoosh(13.35, .32, 4600, .30); crackle(13.35, 13.72, 60, .16); hit(13.74, 3000, .008, .2)
[hit(14.4 + .3 * i, 3400, .004, .22) for i in range(4)]; creak(14.5, .5, 900, 1250, .10)
creak(15.8, .5, 900, 1250, .16); creak(16.5, .5, 900, 1250, .16); [beep(15.8 + .25 * i, 1700 - 110 * i, .06, .05) for i in range(5)]
rainfall(18.5, 23.25, .10); wrong(18.75, .10); ting(19.65, 1976, .10, .7)
[ting(20.6 + .11 * i, 1500 + 70 * i, .05, .12) for i in range(12)]; whoosh(20.5, .9, 3200, .16)
# riser and the first one
[ting(22.0 + .1 * i, 1100 * 2 ** (i / 12), .045, .10) for i in range(12)]
glowup(23.32, .42); claps(23.5, 24.8, 34, .16); crackle(23.35, 23.7, 50, .16)
def reps(t0, n0, f, t1, a):
    k = 0
    while True:
        s = t0 + k / f
        if s >= t1: break
        whoosh(max(0, s + .05), .22, 2400, .12); q = s + .45 / f
        if q < t1: ting(q, 1318 * 2 ** (min(k, 9) / 12), a, .16); hit(q, 2500, .008, a)
        k += 1
reps(25, 3, 1.45, 26.4, .13); reps(26.4 - .1 / 1.5, 9, 1.5, 27.8, .13); reps(27.8, 16, 2.2, 29.1, .13)
hit(29.5, 1500, .03, .45); ting(29.5, 1760, .10, .5)
reps(30.1, 21, 1.8, 32.6, .20)
hit(32.7, 2800, .02, .5); chord(32.75, .34, (1175, 1480, 1760, 2349), 1.4); [hit(32.78 + .035 * i, 3600, .003, .15) for i in range(17)]
reps(34.4, 0, 1.1, 38, .10); creak(34.7, .5, 900, 1250, .10); creak(36.2, .5, 900, 1250, .10); glowup(35.95, .16)
[beep(t, 2300, .05, .04) for t in (1.2, 1.32, 24.2, 24.32, 36.9, 37.02)]
save(sys.argv[1])
