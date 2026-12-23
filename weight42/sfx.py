# python3 weight42/sfx.py out.wav : quiet foley for weight42 (no music); events follow draw() in scene.js
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../stage3d'); import foley; foley.N = 60 * foley.R; foley.o = foley.np.zeros(foley.N); _p = foley.put; OF = [0]
foley.put = lambda t, x, a: _p(t + OF[0], x, a)  # OF shifts the old 42 s cut to its place in the 60 s timeline
from foley import *
def bed(t0, t1, f, a, w=.6): x = nz(t1 - t0, f, w); k = np.arange(len(x)) / R; put(t0, x * np.minimum(1, np.minimum(k / .12, (t1 - t0 - k) / .12)), a)
def beep(t, f, d, a): k = np.arange(int(R * d)) / R; put(t, np.sin(2 * np.pi * f * k) * np.minimum(1, np.minimum(k / .004, (d - k) / .01)), a)
def rainfall(t0, t1, a): bed(t0, t1, 4200, a, .8); [hit(t, g.uniform(2500, 5200), .004, a * .8) for t in g.uniform(t0, t1, int(34 * (t1 - t0)))]
def jog(t0, t1, w, a, f=1200): [step(k * np.pi / w, a, f * (1.2 if k % 2 else 1)) for k in range(int(t0 * w / np.pi) + 1, int(t1 * w / np.pi) + 1)]
def ticks(t0, t1, n, a): [hit(t, 3200, .005, a) for t in np.linspace(t0, t1, n)]
def splash(t, a): hit(t, 1900, .09, a); hit(t + .05, 3300, .07, a * .5)
def glass(t, a): hit(t, 3000, .03, a); [ting(t + .02 * i, g.uniform(2600, 5600), a * .3, .08) for i in range(7)]
def pool(t0, t1): bed(t0, t1, 900, .10, .7); [splash(k * np.pi / 4.6, .30) for k in range(int(t0 * 4.6 / np.pi) + 1, int(t1 * 4.6 / np.pi) + 1)]; [ting(t, g.uniform(900, 1700), .03, .03) for t in g.uniform(t0, t1, int(10 * (t1 - t0)))]
def bike(t0, t1, w): bed(t0, t1, 1500, .10, .3); [hit(t, 2400, .006, .14) for t in np.arange(t0, t1, np.pi / w / 2)]; [whoosh(t, .3, 1400, .10) for t in np.arange(t0, t1 - .3, 2 * np.pi / w)]
def dial(t0, t1, n): [hit(t, 2700 + 300 * (i % 2), .006, .2) for i, t in enumerate(np.linspace(t0, t1, n) ** 1)]
def thunder(t, a): x = nz(1.6, 700, .8); k = np.arange(len(x)) / R; put(t, x * np.exp(-k * 2.6) * (.6 + .4 * np.sin(k * 31) ** 2), a); hit(t, 2600, .06, a * .8)
def rocks(t0, d, n, a): [hit(t, g.uniform(900, 2600), g.uniform(.008, .03), a * g.uniform(.4, 1)) for t in t0 + d * g.uniform(0, 1, n) ** 1.6]
dial(.05, 1.45, 30); whoosh(.7, .8, 2200, .2); glass(1.5, .75); [ting(1.52 + .06 * i, 1200, .08 * .7 ** i, .1) for i in range(5)]
bed(3, 6, 3000, .03, .9); [hit(t, 4200, .004, .10 * g.uniform(.4, 1)) for t in g.uniform(3.1, 6, 90)]; [step(t, .22, 900) for t in (3.3, 4.2, 5.1)]; hit(3.05, 3000, .008, .3); squeak(4.6, .12, 900, 1050, .03); [ting(t, 2200, .03, .1) for t in (3.6, 4.9, 5.5)]
rainfall(6, 10.5, .10); [beep(t, 2400, .03, .02) for t in np.arange(6.1, 7.1, .13)]; thunder(7.15, .65); thunder(7.5, .35); [ting(7.2 + .09 * i, f, .10, .8) for i, f in enumerate((1568, 1976, 2349))]; whoosh(9.5, .5, 2600, .14); ting(9.75, 2637, .08, .5)
whoosh(10.62, .3, 1800, .25); hit(10.85, 1500, .03, .85); hit(10.86, 3400, .015, .4); whoosh(11.05, .3, 1700, .12)
def strides(t0, t1, w, a, wet=1): [(step(k * np.pi / w, a, 1100), wet and splash(k * np.pi / w + .02, a * .55)) for k in range(int(t0 * w / np.pi) + 1, int(t1 * w / np.pi) + 1)]
OF[0] = 5
rainfall(13, 16, .12); strides(13, 16, 6.2, .36); dial(16.02, 16.6, 12)
def poolA(t0, t1): bed(t0, t1, 1500, .09, .8); [splash(k * np.pi / 5, .34) for k in range(int(t0 * 5 / np.pi) + 1, int(t1 * 5 / np.pi) + 1)]; [hit(t, 1700, .02, .08) for t in np.arange(t0, t1, .12)]
poolA(17, 19.5); dial(19.52, 20.1, 12); bike(20.5, 23, 9); [hit(t, 2800, .006, .2) for t in np.arange(23.1, 24, .1)]
hit(24.1, 1700, .03, .25); creak(24.12, .35, 420, 620, .06); bed(24.2, 28.1, 700, .06, .3); [hit(t, 2600, .006, .05) for t in np.arange(26.2, 27.2, .085)]; whoosh(27.1, .35, 2000, .10); [ting(27.2 + .08 * i, f, .06, .5) for i, f in enumerate((1568, 1976))]; whoosh(27.9, .3, 2100, .35); hit(28.19, 1300, .035, .95); glass(28.21, .30); [hit(28.3 + .05 * i, 3000, .006, .3 * .75 ** i) for i in range(9)]
OF[0] = 14
strides(29.5, 30, 8, .36); rainfall(29.5, 30, .1); dial(30, 30.45, 9); poolA(30.5, 31); dial(31, 31.45, 9); bike(31.5, 32, 13); [hit(t, 3600, .012, .22) for t in np.linspace(32.02, 32.47, 9)]; strides(32.5, 33, 8.6, .36, 0); dial(33, 33.45, 9); [whoosh(t - .12, .24, 2600, .16) for t in np.arange(29.5, 33.9, .5)]
[hit(33.5 + x, 2700, .008, .3) for x in (.3, .55, .85, 1.15)]; [ting(35.0 + .08 * i, f, .16, .7) for i, f in enumerate((1568, 1976, 2349, 3136))]; whoosh(36.17, .3, 1800, .25); hit(36.45, 1500, .03, .85); hit(36.46, 3400, .015, .4); whoosh(36.7, .3, 1700, .12)
OF[0] = 17
for x, a in ((.45, .5), (.95, .6), (1.35, .75)): hit(37.3 + x, 1200, .05, a); rocks(37.32 + x, .4, 9, .2)
whoosh(38.6, .45, 2200, .3); hit(39.0, 1100, .08, 1); hit(39.0, 3000, .05, .7); rocks(39.02, 1.3, 60, .35); [ting(39.45 + .08 * i, f, .16, 1.1) for i, f in enumerate((1568, 1976, 2349, 3136))]; [step(k * np.pi / 7.6, .30, 1300) for k in range(96, 103)]; bed(39.2, 42.9, 2200, .04, .8)
OF[0] = 0
bed(13, 18, 900, .02, .4)
for v in (.55, 1.15, 1.7, 2.2, 2.65):
    t = 13 + v; hit(t, 1900, .02, .75); hit(t + .03, 3400, .010, .35); [beep(t + .10 + .13 * i, 480, .08, .05) for i in range(2)]; whoosh(t + .1, .16, 3200, .16)
[ting(16.25 + .09 * i, f, .11, .7) for i, f in enumerate((1568, 1976, 2349))]
[(step(34.5 + ((k + .5) * np.pi / 1 - .4 - np.pi / 2) / 6.8, .42, 1000 + 200 * (k % 2))) for k in range(1, 7)]; bed(34.5, 37.5, 2600, .03, .8)
for v in (.45, 1.3, 2.15): t = 37.5 + v; creak(t - .26, .28, 330, 520, .10); hit(t, 2300, .015, .7); ting(t + .01, 2700, .10, .15)
[ting(39.75 + .08 * i, f, .10, .6) for i, f in enumerate((1976, 2349))]
for i in range(4): t = 40.5 + .375 + .75 * i; whoosh(t - .2, .3, 1500, .10); hit(t, 1700, .014, .16); whoosh(t + .08, .28, 2300, .14)
[ting(t, 3400, .025, .05) for t in g.uniform(40.6, 43.4, 9)]; bed(40.5, 43.5, 2600, .02, .8)
creak(51.35, .5, 520, 440, .07); ting(51.4, 2300, .10, .3); whoosh(52.3, .4, 2000, .15); [ting(53.0 + .08 * i, f, .11, .8) for i, f in enumerate((1568, 1976, 2349))]
save(sys.argv[1])
