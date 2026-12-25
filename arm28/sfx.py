import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(28)
def strain(t0, t1, a=.05): [creak(t, .3, 640, 480, a) for t in np.arange(t0, t1 - .2, .42)]; crackle(t0, t1, 9, a * .8)
def grip(t): hit(t, 1500, .014, .26); hit(t + .03, 900, .012, .16)
grip(.03); strain(.1, 1.9); whoosh(1.85, .35, 2300, .16); slam(2.2, .7); ting(2.35, 1319, .10, .5); ting(2.5, 1047, .10, .6); step(2.85, .1)
grip(3.7); strain(3.8, 4.5, .04); whoosh(4.6, .3, 2300, .16); slam(4.9, .6); step(5.2, .1); claps(5.3, 6.7, 24, .04); [ting(5.35 + i * .1, f, .10, .3) for i, f in enumerate((1568, 1976, 2349))]
for t in np.arange(6.98, 9.4, 2 * np.pi / 7.5): clang(t, .16); whoosh(t + .2, .4, 1900, .05)
ting(8.15, 2637, .12, .7)
for a, b, d, m in ((9.4, 10.35, 2, 0), (10.35, 11.25, 7, 0), (11.25, 12.05, 21, 0), (12.05, 12.8, 45, 0), (12.8, 13.5, 70, 0), (13.5, 15.1, 99, 0)): grip(a + .02); strain(a + .1, b - .3, .06); whoosh(b - .48, .26, 2300, .15); slam(b - .22, .62); beep(b - .14, 700, .1, .06)
step(15.5, .1); claps(15.6, 17, 12, .03); step(17.1, .1); grip(17.5); ting(17.55, 1976, .14, .8)
strain(18.5, 20.1, .06); strain(20.1, 21.9, .09); [step(t, .10) for i in range(6) for t in np.arange(20.12 + i * .11, 20.5 + i * .11, .13)]; [grip(20.55 + i * .11) for i in range(6)]
[beep(20.9 + i * .1, 740 + 60 * i, .09, .045) for i in range(11)]; whoosh(21.6, .42, 2500, .28); slam(22.0, .95); glowup(22.02, .45); claps(22.1, 23.7, 70, .06); [step(t, .08) for t in np.arange(22.4, 23.6, .2)]
grip(23.75); whoosh(24.35, .26, 2400, .18); slam(24.6, .75); [ting(24.95 + i * .22, 1760 + 300 * i, .10, .25) for i in range(3)]; clang(25.02, .12)
[ting(25.25 + i * .12, f, .09, .6) for i, f in enumerate((1976, 1568, 1319))]; [step(t, .1) for t in np.arange(25.4, 26.2, .24)]; grip(26.42); strain(26.6, 27.7); whoosh(27.0, .95, 2500, .16)
cuts([.95, 3.6, 6.8, 9.4, 15.15, 18.5, 23.7, 25.2]); save(sys.argv[1])
