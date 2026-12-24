# python3 door42/sfx.py out.wav : clean foley only (knocks, steps, ball, net, crowd, chimes). Nothing low, no hum.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
def crowd(t0, t1, a): # clapping + airy cheer, bright only
    bed(t0, t1, 2300, a * .5, .9); n = int(70 * (t1 - t0)); [hit(t, g.uniform(1800, 3800), .008, a * g.uniform(.5, 1.6)) for t in g.uniform(t0, t1, n)]
def knock(t, a=1): hit(t, 1050, .035, a); hit(t, 2400, .012, a * .7); ting(t, 1760, a * .07, .12); ting(t + .003, 2590, a * .05, .1)
def kick(t, a=.8): hit(t, 1250, .022, a); hit(t, 2700, .008, a * .5)
def sizzle(t0, t1, a): bed(t0, t1, 5200, a, .7); [hit(t, g.uniform(4200, 6500), .003, a * 1.6) for t in g.uniform(t0, t1, int(40 * (t1 - t0)))]
# hook: roar, then silence for the knocks
crowd(0, .72, .30); [knock(t, .8) for t in (.75, 1.0, 1.25)]; [knock(1.6 + t, 1) for t in (.25, .5, .75)]; whoosh(2.55, .22, 2700, .22)
rainfall(2.7, 7.4, .10); [knock(2.7 + t, .7) for t in (.2, .45, .7)]; [knock(3.7 + t, .35) for t in (.02, .28)]
[ting(t, g.uniform(2200, 3600), .05, .06) for t in (4.6, 5.2, 5.9, 6.5, 7.0)]
# far from home: planks, sea
bed(7.4, 10, 2600, .05, .8); [bed(t, t + .9, 3100, .06, .8) for t in (7.6, 8.8)]; strides(7.4, 10, 5.2, .5, 0, 1300)
# hungry: ball rolls in, turns into a burger
[hit(t, 1700, .01, .2) for t in (10.15, 10.32, 10.46)]; whoosh(10.5, .3, 2500, .25); chord(10.72, .16, (1976, 2637, 3136), .5); sizzle(10.8, 12.4, .05)
# the door opens
rainfall(12.5, 14.5, .07); hit(12.62, 1900, .02, .6); ting(12.63, 2300, .1, .1); creak(12.7, .45, 640, 860, .10); chord(12.95, .20, (1568, 1976, 2349, 3136), 1.0); step(13.6, .3); step(13.9, .3)
sizzle(14.5, 15.8, .05); ting(14.9, 2637, .14, .3); ting(15.0, 3520, .10, .3)
whoosh(15.8, .5, 2700, .22); chord(16.35, .22, (1568, 1976, 2637, 3136), 1.1); [ting(t, g.uniform(3000, 5200), .05, .06) for t in g.uniform(16.4, 17.3, 14)]
[(whoosh(17.4 + a, .2, 2600, .2), ting(17.62 + a, f, .15, .3)) for a, f in ((0, 1976), (.15, 2349), (.3, 2637))]
# bite
[hit(20.05 + .03 * i, g.uniform(2000, 3800), .010, .5) for i in range(6)]; [hit(t, g.uniform(1900, 3000), .008, .22) for t in (20.35, 20.38, 20.62, 20.65, 20.9, 20.94, 21.15)]
# run: steps get firmer, ball taps, crowd fades in
strides(21.4, 25, 8.0, .55, 0, 1200); [kick(k * np.pi / 8 + .12, .22) for k in range(int(21.4 * 8 / np.pi) + 1, int(24.8 * 8 / np.pi), 2)]
for i in range(6): crowd(22.6 + .4 * i, 23.0 + .4 * i, .04 + .035 * i)
whoosh(23.25, .5, 2700, .3)
# leap: crowd holds its breath, header, net
hit(25.05, 1500, .03, .7); whoosh(25.05, 1.0, 2400, .35); [ting(25.4 + .16 * i, 1568 + 130 * i, .05, .14) for i in range(7)]; whoosh(26.25, .25, 3000, .3)
kick(26.5, 1); hit(26.5, 3200, .03, .5); whoosh(26.55, .7, 2700, .4); bed(27.42, 27.85, 3600, .35, .7); [hit(27.42 + .03 * i, 2900, .012, .35 - .03 * i) for i in range(9)]
crowd(27.5, 29.0, .42); [whoosh(t, .25, 3000, .12) for t in (27.7, 28.2, 28.6)]
# trophies, interview
[ting(29.05 + .13 * i, f, .11, .35) for i, f in enumerate((1976, 2349, 2637, 3136, 3520, 3951))]; chord(30.2, .15, (1568, 1976, 2349), .8); sizzle(30.2, 31.5, .03)
[hit(t, 3600, .006, .5) for t in (31.65, 31.9, 32.6, 33.3, 33.9)]; [hit(t + .05, 2900, .01, .25) for t in (31.65, 31.9, 32.6, 33.3, 33.9)]; whoosh(32.0, .3, 2600, .2); ting(32.2, 2637, .14, .4)
# the door in the stadium
hit(34.72, 1900, .02, .6); creak(34.8, .45, 640, 860, .10); chord(34.95, .28, (1568, 1976, 2349, 3136), 1.2); crowd(35.0, 37.0, .30); strides(35.2, 36.3, 7, .3, 0, 1300)
crowd(37.0, 39.2, .24); chord(37.25, .22, (1976, 2349, 3136), 1.1); [ting(t, g.uniform(3000, 5400), .05, .06) for t in g.uniform(37.3, 39.1, 22)]
crowd(39.2, 41.9, .10); whoosh(39.5, .2, 2800, .25); chord(39.65, .24, (1568, 1976, 2349, 3136), 1.4)
cuts([1.6, 5.7, 7.4, 10, 14.5, 19.3, 21.4, 29, 31.6, 34.2]); save(sys.argv[1])
