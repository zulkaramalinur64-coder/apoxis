# python3 heart42/sfx.py out.wav : quiet foley, events follow TL in scene.js
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
def ecg(t0, t1, dt, a=.06): [beep(t, 1500, .07, a) for t in np.arange(t0, t1, dt)]
def hops(t0, t1, V, mx, off): # landings and take-offs over the spikes of the line
    p = None
    for t in np.arange(t0, t1, .01):
        q = ((t - t0) * V + off + mx) % 760 - 380; s = abs(q) < 235
        if p is not None and s != p: (whoosh(t, .25, 2100, .16) if s else step(t, .5)); 
        if p is not None and not s and int(t * 100) % 40 == 0: step(t, .28)
        p = s
hops(0, 2.1, 350 * .84 * 7.6 / np.pi * 1.28, 400, 40); ecg(.05, 2.1, .55); whoosh(1.5, .4, 1500, .16); whoosh(2.1, .7, 2000, .35); chord(2.2, .06)
strides(3, 5.2, 8.2, .36); strides(3, 5.2, 6.4, .14, 0, 800); [whoosh(t, .3, 1900, .12) for t in (3.4, 3.9, 4.5)]; bed(3, 5.2, 2200, .03, .9)
strides(5.2, 6, 7.6, .3); whoosh(5.4, .95, 1700, .4); beat(6.4, 9.2, 1.7, .5); [ting(t, g.uniform(2300, 3400), .05, .08) for t in np.arange(6.5, 9.2, .18)]; [hit(t, 2600, .006, .15) for t in np.arange(6.5, 9.2, .3)]
strides(9.2, 11.2, 8, .32); [ting(t, g.uniform(2600, 4600), .035, .07) for t in g.uniform(9.2, 11.1, 28)]
[(hit(11.3 + .42 * i, 1700, .014, .35), ting(11.32 + .42 * i, 1400 + 220 * i, .10, .35)) for i in range(4)]; beat(11.3, 13.8, 1.25, .25)
[(hit(13.8 + x, 1600, .02, .6), hit(13.81 + x, 3200, .01, .3)) for x in (.25, .6, .95, 1.3, 1.65)]; hit(15.76, 1300, .03, .4); beat(15.8, 16.4, 1.6, .4)
[step(t, .3) for t in (16.55, 16.95)]; ecg(16.45, 17, .45); [beep(17.05 + .09 * i, 1300, .04, .035) for i in range(14)]; whoosh(17.0, .4, 1500, .2); hit(17.42, 1200, .04, .7); rocks(17.44, .3, 7, .15)
bed(18.6, 21, 1800, .03, .4); [whoosh(t, .5, 1500, .06) for t in np.arange(18.6, 20.6, .6)]; whoosh(19.25, .3, 2400, .25); hit(19.45, 2500, .012, .5); [beep(19.5 + .16 * i, 1900, .06, .06) for i in range(3)]
beat(21, 24.4, 1.2, .5); [ting(21 + x, f, .13, .4) for x, f in ((.4, 1568), (.8, 1976), (1.2, 2349))]; hit(22.75, 1500, .03, .5); squeak(22.78, .25, 900, 620, .05)
hit(24.6, 2600, .012, .7); hit(24.66, 1700, .02, .4); bed(24.65, 25.6, 3000, .03, .5); ecg(24.9, 25.6, .5)
for i in range(6): t = 25.8 + (i + .6) / 6 * 1.9; whoosh(t - .15, .18, 3000, .16); ting(t, 2000 + 190 * i, .12, .2)
chord(27.75, .18, (1568, 1976, 2349, 3136), 1.1); beat(25.6, 28.2, 1, .3)
whoosh(28.75, .35, 2300, .25); hit(29.05, 2100, .02, .5); whoosh(29.5, .25, 2600, .2); hit(29.72, 2400, .015, .5)
[step(30.4 + x, .32) for x in (.55, 1.12, 1.62)]; chord(30.5, .06); beat(30.4, 32.4, 1.4, .14)
hops(32.4, 37.4, 350 * .74 * 8.2 / np.pi * 1.25, 440, 40); ecg(32.5, 37, .6, .04); [ting(33.4 + .08 * i, 1760 + 150 * i, .10, .15) for i in range(9)]; chord(34.6, .14, (1568, 1976, 2349, 3136), 1.1); chord(36.4, .12, (1976, 2349, 3136), 1); bed(34, 37.6, 2200, .04, .9)
whoosh(37.6, .8, 1700, .25); hit(38.45, 2300, .015, .5); ting(38.46, 2100, .10, .3); beat(38, 41.6, 1.2, .55); chord(39.1, .08)
cuts([1.5, 4.2, 7.6, 17.5, 19.4, 27.7]); save(sys.argv[1])
