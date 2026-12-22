# python3 sfx.py out.wav
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); from foley import *
def fire(t0, t1, a): [hit(t, g.uniform(2500, 5500), .006, a * g.uniform(.3, 1)) for t in g.uniform(t0, t1, int((t1 - t0) * 5))]
def sticky(t, a): x = nz(.16, 2400, .5); k = np.arange(len(x)) / len(x); put(t, x * (np.sin(2 * np.pi * 38 * k ** 1.6) > 0) * np.sin(np.pi * k), a)
def clang(t, a): [ting(t, f, a * w, d) for f, w, d in ((1180, 1, .5), (1730, .7, .4), (2690, .5, .3), (3950, .3, .2))]; hit(t, 2400, .02, a)
fire(0, 27, .05)
[hit(.1 + .11 * i, 4200, .012, .10) for i in range(14)]; [step(1.35 + i * .39, .25, 1500) for i in range(3)]
run(3.7, 4.6, .12, .22, 1900); [hit(4.77 + i * .11, 3300, .012, .3) for i in range(5)]; hit(5.15, 2500, .01, .4); hit(5.31, 1500, .035, .7); [hit(5.8 + i * .185, 1700, .015, .3) for i in range(7)]; squeak(6.2, .12, 1500, 1900, .07); squeak(6.42, .14, 1600, 1300, .06)
run(7.1, 7.9, np.pi / 12, .35); sticky(7.95, .45); [creak(8.15 + i * .24, .2, 620 + 40 * i, 760, .1) for i in range(3)]; run(8.35, 8.85, np.pi / 18, .28, 1500); [creak(9.0 + i * .33, .3, 560 + 60 * i, 760 + 70 * i, .16) for i in range(4)]; hit(10.35, 3000, .02, .7); whoosh(10.36, .4, 2300, .4); hit(10.82, 1500, .035, .6); hit(10.92, 1700, .03, .4)
creak(11.7, .5, 700, 640, .1); hit(12.72, 2800, .012, .4); whoosh(12.75, .22, 2600, .45); clang(12.97, .6); [ting(13.1 + i * .1, 2400, .07, .06) for i in range(6)]; 
[ting(14.7 + i * .42, 1244, .14, .8) for i in range(4)]
[step(15.05 + i * np.pi / 4.4 / 1.3, .20, 1300) for i in range(4)]; sticky(16.88, .4); [sticky(17.1 + .26 * i, .28) for i in range(3)]; [step(17.95 + .23 * i, .2, 1300) for i in range(2)]; [hit(18.7 + i * .12, 3600, .012, .28) for i in range(3)]
whoosh(19.05, .22, 2600, .5); clang(19.27, .75); hit(20.0, 3400, .008, .5); [step(20.1 + i * .349, .3, 1500) for i in range(5)]; whoosh(21.72, .25, 3000, .3); [ting(23.3 + i * .15, 2300, .05, .06) for i in range(4)]
def bells(t0, t1, a): [[ting(t + j * .01, f, a, .1) for j, f in enumerate((3900, 4700, 5600))] for t in np.arange(t0, t1, .25)]
bells(24.6, 27.2, .05); whoosh(24.7, .4, 2800, .12); bells(27.2, 29.3, .08); whoosh(27.2, 1.6, 2600, .18)
for i in range(6): h = 27.3 + i * .17 + .95; hit(h, 1500 + 90 * i, .03, .45); hit(h + .45, 1700, .02, .15)
hit(28.1, 2600, .03, .4); [ting(28.15 + .12 * i, f, .16, .6) for i, f in enumerate((1568, 1976, 2349, 3136))]
[step(28.3 + i * .37, .25, 1500) for i in range(4)]
save(sys.argv[1])
