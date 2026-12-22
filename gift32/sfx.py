# python3 sfx.py out.wav
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); from foley import *
def snow(t, a=.3): put(t, nz(.16, 2600, .5) * np.exp(-np.arange(int(R * .16)) / R / .05) * (.4 + .6 * abs(nz(.16, 260, .4)) / 2), a); hit(t + .05, 3600, .02, a * .5)
def snows(t0, t1, dt, a=.3): [snow(t, a * (1 - .15 * (i % 2))) for i, t in enumerate(np.arange(t0, t1, dt))]
def wind(t0, t1, a):  # airy blizzard hiss with slow gusts, no low end
    n = int(R * (t1 - t0)); k = np.arange(n) / R; x = nz(t1 - t0, 1500, .45) / 3.5; e = (.45 + .55 * np.sin(k * 1.3 + 1.2 * np.sin(k * .7)) ** 2) * np.minimum(1, np.minimum(k / .4, (k[-1] - k) / .4)); i = int(t0 * R); o[i:i + n] += x * e * a
wind(0, 8, .06); wind(8, 11.6, .15); wind(11.4, 15.2, .10); wind(15, 18.9, .15); wind(18.8, 21.8, .08)
whoosh(0, .65, 2200, .4); hit(.62, 1700, .06, .7); hit(.70, 2900, .04, .4); [ting(.72 + .09 * i, 2600 + 300 * i, .14 / (1 + i * .4), .1) for i in range(5)]; snow(1.05, .55)
snows(2.15, 2.5, .2); [ting(2.45 + .16 * i, 3400, .05, .06) for i in range(4)]; ting(3.3, 1750, .25, .5); ting(3.42, 2620, .18, .5); snow(3.85, .3); snows(4.4, 4.9, .25)
snows(5.5, 8, np.pi / 9, .3); snows(8.05, 11.4, np.pi / 8.5, .34)
snows(11.45, 12.0, .3, .3); squeak(12.02, .25, 1500, 900, .10); snow(12.42, .55); whoosh(12.0, .9, 2600, .3); [snow(12.35 + i * .18, .25) for i in range(3)]; whoosh(12.45, .5, 1900, .3); snow(12.95, .6); creak(13.3, .5, 620, 700, .10); [snow(14.1 + .3 * i, .2) for i in range(3)]
snows(15.1, 15.9, np.pi / 5, .3); snow(16.3, .4); snow(16.8, .6); ting(17.45, 1300, .12, .7); snow(17.8, .4); whoosh(17.75, .6, 2300, .3); snow(18.4, .45)
snows(18.85, 21.6, np.pi / 14, .34); snows(21.65, 22.3, np.pi / 11, .3)
[hit(22.41 + i * .224, 1500, .022, .7) for i in range(3)]; creak(22.92, .4, 480, 640, .22); run(23.2, 23.85, np.pi / 14, .25, 1500); [step(24.85 + .35 * i, .2, 1500) for i in range(2)]
whoosh(25.6, .4, 2600, .12); hit(26.6, 2400, .015, .25); creak(27.45, .25, 800, 1000, .08); [ting(27.6 + .11 * i, f, .22, .7) for i, f in enumerate((1568, 1976, 2349, 3136))]
snow(29.5, .3); [ting(29.7 + .28 * i, f, .16, 1.) for i, f in enumerate((1568, 2349, 1976, 3136, 2349, 3520))]
save(sys.argv[1])
