# python3 mile70/sfx.py out.wav : quiet foley, events follow TL in scene.js
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
def clack(t0, t1, dt, a): [(hit(t, 2300, .008, a), ting(t, g.uniform(1900, 2600), a * .12, .04)) for t in np.arange(t0, t1, dt)]
strides(0, 3, 8.2, .4); clack(.05, 3, np.pi / 8.2 / 1.25 / 1.0, .28)
for t in (.75, 2.5): hit(t, 2200, .02, .5); creak(t - .2, .22, 520, 700, .08); whoosh(t - .15, .25, 2400, .22)
whoosh(2.85, .3, 2200, .3); bed(3, 5.2, 2200, .05, .9); strides(3, 5.2, 7, .32); chord(3.05, .06)
strides(5.2, 9.4, 8, .32); [ting(5.2 + .7 * i, 1760 + 130 * i, .09, .2) for i in range(6)]; creak(7.6, .3, 500, 620, .05); creak(8.7, .3, 560, 700, .06)
creak(9.65, .3, 480, 640, .10); hit(9.9, 2600, .008, .4); hit(9.94, 2600, .008, .3); whoosh(10.0, .25, 2000, .2); metal(10.22, .6)
for i in range(4): t = 11.4 + .62 * i + .279; (hit(t, 1300, .05, .9), hit(t, 3000, .04, .5), rocks(t + .02, .3, 8, .2), whoosh(t - .2, .22, 1700, .2)) if t < 13.55 else None
[hit(t, 4200, .006, .35) for t in (12.35, 12.42, 12.98, 13.05)]
whoosh(13.6, .3, 1700, .3); metal(13.88, .8); creak(13.95, .4, 420, 560, .1); [whoosh(14.4 + .15 * i, .25, 2300, .22) for i in range(2)]; hit(14.75, 2400, .02, .5); strides(13.7, 16.4, 8, .08, 0, 1900); whoosh(15.5, .5, 1500, .08)
whoosh(16.75, .4, 1500, .25); chord(16.95, .13, (1175, 1480, 1760, 2349), 1); whoosh(17.6, .45, 1400, .2); [ting(18.2 + .28 * i, 2349 - 120 * i, .05, .4) for i in range(4)]
strides(19.4, 20.6, 8, .10, 0, 1900); whoosh(20.55, .22, 2600, .35); hit(20.66, 2800, .015, .6); chord(20.7, .10)
chord(21.45, .12, (1568, 1976, 2349, 3136), 1); whoosh(22.2, .4, 1800, .2); hit(22.62, 1700, .02, .45)
[creak(23.4 + x, .3, 380 + 60 * i, 600 + 60 * i, .12) for i, x in enumerate((.1, .5, 1.2, 1.85))]; [snap(23.4 + x) for x in (.85, 1.55, 2.2)]; metal(25.65, .5)
[step(26.4 + (x if x < 1.2 else x), .38) for x in np.concatenate([np.linspace(.2, 1.2, 3), np.arange(1.55, 5.95, np.pi / 8.6)])]; clack(26.4, 29.9, .2, .22); [metal(27.2 + .24 * i, .22) for i in range(10)]; rocks(27.3, 3, 26, .16); [ting(26.4 + 6 / 7 * i, 1568 + 160 * i, .11, .25) for i in range(7)]
strides(32.4, 35.6, 7.6, .32); bed(32.4, 37.4, 1900, .07, .8); whoosh(33.15, .3, 2000, .35); hit(33.4, 2600, .02, .7); chord(33.42, .18, (1568, 1976, 2349, 3136), 1.1); chord(34.5, .08, (2349, 3136), .8); [ting(t, g.uniform(3000, 5000), .02, .06) for t in g.uniform(33.5, 37, 30)]
bed(37.4, 42, 2600, .025, .9); [ting(t, g.uniform(3400, 4300), .025, .05) for t in (37.9, 38.1, 38.5)]; creak(38.8, .3, 480, 660, .11); hit(38.95, 2600, .008, .4); metal(39.4, .55); creak(40.4, .4, 560, 480, .05)
cuts([1.15, 14.8, 24.2, 24.9, 25.55, 27.7, 29.4, 30.6, 38.8]); save(sys.argv[1])
