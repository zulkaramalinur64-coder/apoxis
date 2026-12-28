import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(48)
def climb(t0, t1, d=.29, a=.24): [(step(t, a, 1400), step(t + .03, a * .4, 2200)) for t in np.arange(t0 + .05, t1, d)]
def letter(t, i): hit(t, 2600, .012, .3); chord(t, .17, [f * 2 ** (i / 12) for f in (1175, 1480, 1760, 2349)], 1.3); [ting(t + .05 + .05 * j, 2349 * 2 ** ((i + j) / 12), .06, .3) for j in range(4)]
def buzz(t, d=.4): [hit(q, 1500, .004, .10) for q in np.arange(t, t + d, .02)]
rainfall(0, 9.6, .035); crackle(.02, .5, 60, .16); shatter(.5, .55, 22); whoosh(.45, .4, 2700, .25); [ting(.6 + i * .16, f, .09, .9) for i, f in enumerate((1976, 1760, 1480, 1175))]; [step(t, .2 - .02 * i) for i, t in enumerate(np.arange(1.6, 4.0, .38))]
ting(4.1, 1319, .10, .8); whoosh(5.2, .25, 2200, .15); hit(6.6, 2200, .012, .5); beep(6.62, 1100, .06, .10); [hit(6.78 + i * .06, 3000, .006, .16) for i in range(8)]; whoosh(7.45, .3, 2300, .16); letter(7.9, 0)
climb(8.6, 9.7); rainfall(9.6, 12, .018); creak(10.0, .3, 620, 500, .06); creak(10.7, .3, 560, 700, .07); [step(t, .2) for t in (11.0, 11.25, 11.5)]; whoosh(11.65, .5, 2600, .3); glowup(11.9, .22); letter(12.5, 1)
climb(13.15, 14.1); [(clang(t, .3), whoosh(t, .3, 1800, .16)) for t in (14.6, 15.5, 16.4)]; [clang(t, .5) for t in (15.35, 16.25)]; whoosh(16.72, .3, 2300, .25); letter(17.0, 3)
climb(17.75, 18.7); [step(t, .2) for t in np.arange(18.75, 19.8, .3)]; claps(18.8, 20.6, 7, .09); [step(t, .2) for t in (19.95, 20.2, 20.45)]; hit(20.8, 1300, .03, .3); [ting(19 + i * .3, f, .05, .6) for i, f in enumerate((1175, 1480, 1760, 1976, 1760, 2349))]; letter(21.5, 5)
climb(22.5, 23.5); [step(t, .18) for t in (23.6, 23.85, 24.1)]; [ting(23.7 + i * .2, f, .05, .5) for i, f in enumerate((1976, 1760, 1661, 1480))]; whoosh(24.75, .3, 2200, .2); thump2(24.95, .35); hit(25.5, 2800, .05, .9); shatter(25.5, .8, 34); whoosh(25.45, .5, 2500, .3)
rainfall(24.8, 32.8, .035); [(hit(26.3 + i * .27, 1200, .03, .4), rocks(26.3 + i * .27, .2, 5, .12)) for i in range(6)]; slam(27.75, .45); [ting(28.4 + i * .4, f, .07, 1) for i, f in enumerate((1175, 1319, 1480))]; creak(29.15, .3, 600, 700, .05); step(30.3, .25); step(30.55, .25); ting(28.5, 2349, .10, 1.3)
[step(t, .3, 1500) for t in np.arange(31.35, 33.5, .17)]; whoosh(31.2, 2.2, 2200, .22); [letter(t, i) for t, i in ((32.0, 1), (32.5, 3), (33.0, 5))]
[step(t, .18) for t in (33.6, 33.9, 34.2)]; [beep(t, f, .12, .05) for t, f in ((34.35, 1300), (34.5, 1500), (35.1, 1400), (35.2, 1650), (36.0, 1500), (36.1, 1800))]; whoosh(35.3, .4, 2100, .12); letter(36.3, 7)
whoosh(37.2, .3, 2300, .2); claps(37.4, 40.9, 9, .08); letter(39.0, 9); glowup(39.6, .5); chord(39.6, .24, (1175, 1480, 1760, 2349, 2960), 2.0); shatter(39.62, .25, 14)
buzz(41.1); buzz(41.95); buzz(42.6); ting(41.96, 1976, .14, .5); ting(42.08, 2637, .14, .6); whoosh(41.7, .25, 2300, .14); whoosh(43.6, .25, 2300, .14); whoosh(44.45, .35, 2200, .14); hit(44.85, 1900, .012, .3); climb(45.1, 47.8); [ting(45.2 + i * .2, f, .08, .9) for i, f in enumerate((1175, 1480, 1760, 1976, 2349, 2960, 3520, 2960, 3520))]; whoosh(47.2, .75, 2500, .3)
cuts([4.0, 40.95]); save(sys.argv[1])
