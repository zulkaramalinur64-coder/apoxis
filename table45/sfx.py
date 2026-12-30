import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(45)
def clink(t, a=.3): [ting(t + d, f, a * k, 1.1) for d, f, k in ((0, 2794, 1), (.006, 3729, .7), (.012, 4699, .4))]; hit(t, 4200, .006, a)
def hsh(i): v = np.sin(i * 127.1 + 3.7) * 43758.5; return v - np.floor(v)
LV = []
for n in range(99):
    h = hsh(n * 3 + 1); q = 0 if n % 5 < 2 else 1 if n % 5 < 4 else 2; LV.append(6.1 + 2.2 * h if q == 0 else 10.9 + 2.0 * h if q == 1 else 15.9 + 1.3 * h)
clink(.18, .4); whoosh(.55, 1.7, 2300, .26); claps(.4, 4.3, 26, .07); [clink(t, .07) for t in np.arange(.7, 4.2, .37)]; [ting(1.85 + i * .1, f, .08, .8) for i, f in enumerate((1480, 1760, 2349))]; hit(2.75, 2200, .01, .16)
hit(4.45, 1500, .03, .4); [ting(4.6 + i * .3, f, .08, 1.3) for i, f in enumerate((1760, 1480, 1175))]; hit(5.2, 1300, .03, .3)
for i, t in enumerate(sorted(LV)): a = .10 if t < 15 else .16; step(t, a); step(t + .22, a * .7); (creak(t, .16, 640, 560, .035) if i % 4 == 0 else None); hit(t + .02, 1500 + 40 * (i % 9), .012, .13)
hit(6.2, 2200, .01, .16); hit(9.25, 1500, .03, .4); [ting(9.4 + i * .3, f, .08, 1.3) for i, f in enumerate((1568, 1319, 1175))]; crackle(9.6, 13.4, 5, .05); hit(11.0, 2200, .01, .16)
hit(13.85, 1500, .03, .4); [ting(14.4 + i * .2, f, .10, 1) for i, f in enumerate((1175, 1480))]; whoosh(17.0, .5, 2000, .10); wrong(17.5, .10)
wind(18.4, 24.2, .022); whoosh(19.7, 2.8, 1900, .24); [ting(19.8 + .32 * i, 1976 - 60 * i, .045, .9) for i in range(8)]; hit(21.3, 3200, .01, .2); crackle(21.3, 21.6, 40, .12); chord(22.4, .12, (1175, 1480, 1760), 1.6); [ting(22.9 + i * .2, f, .08, 1) for i, f in enumerate((1760, 2349))]
[step(t, .22) for t in np.arange(24.5, 26.0, .27)]; crackle(24.4, 29.5, 5, .035); hit(26.2, 2200, .01, .14); step(27.7, .2); step(28.0, .2); hit(27.95, 2200, .01, .14); chord(28.0, .16, (1175, 1480, 1760, 2349), 1.6)
for t, f in ((29.6, 1480), (31.6, 1760), (33.5, 2093)): whoosh(t - .12, .45, 2600, .3); hit(t, 2600, .02, .3); ting(t + .06, f, .14, 1.4); ting(t + .12, f * 1.26, .10, 1.4)
whoosh(35.3, .5, 2500, .24); glowup(35.5, .2); crackle(35.6, 42, 5, .03); [ting(36 + i * .55, f, .055, 1.1) for i, f in enumerate((1175, 1480, 1760, 1976, 1760, 1480, 1760, 2349, 1976, 1760, 1480))]; creak(42.3, .3, 620, 540, .06); step(42.5, .2); step(42.75, .2); whoosh(43.2, 1.4, 2200, .16); clink(44.72, .4)
cuts([4.4, 9.2, 13.8, 18.4]); save(sys.argv[1])
