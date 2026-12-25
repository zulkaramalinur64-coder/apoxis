import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(28)
wind(0, 9.5, .018); wind(9.5, 17, .045); wind(17, 19.7, .018)
beat = 1 / 1.15
[thump2(t, .13) for t in np.arange(.02, 2.0, beat)]
for h, a in ((2.55, .5), (3.2, .55), (3.85, .8)): whoosh(h - .22, .22, 2500, .16); shatter(h, a, 10 if h < 3.8 else 40)
chord(3.9, .12, (1865, 1397, 1109), .8); ting(4.05, 1480, .1, .4); [step(t, .09, 1200) for t in (4.45, 4.7)]
[step(t, .10, 1500) for t in np.arange(5.7, 7.2, .29)]; [ting(5.65 + i * .19, 1568 + 60 * i, .05, .08) for i in range(10)]; crackle(7.7, 8.9, 30, .06)
[step(t, .13, 1500) for t in np.arange(8.98, 10.2, .15)]
[thump2(t, .16 * (1 - .5 * (t - 10) / 7)) for t in np.arange(10, 17.1, beat)]; crackle(11, 17, 14, .05); [creak(t, .4, 620, 460, .06) for t in (12.6, 14.4, 16.0)]
thump2(18.95, .3); shatter(18.97, .16, 6); thump2(19.35, .36); shatter(19.37, .22, 8)
shatter(19.72, .8, 46); glowup(19.76, .42); ting(20.4, 2349, .2, 1.0); [thump2(t, .18) for t in np.arange(20.45, 22, beat)]
[step(t, .11, 1500) for t in np.arange(21.98, 23.2, .27)]; step(23.5, .1, 1300); glowup(23.95, .3); [thump2(t, .18) for t in np.arange(24.4, 27.8, beat)]; [ting(25 + i * .33, f, .05, .5) for i, f in enumerate((1175, 1568, 1976, 2349, 1976, 2637))]; whoosh(27.05, .9, 2500, .2)
cuts([.9, 1.9, 5.4, 8.7, 13.0, 19.7, 24.4]); save(sys.argv[1])
