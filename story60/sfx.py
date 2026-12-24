# python3 story60/sfx.py out.wav : clean foley only (rain, door, steps, ball, whistle, net, crowd). Nothing low, no hum, no music.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
import foley; SH = 2.2; D = 66 + SH; foley.N = int(D * R); foley.o = np.zeros(foley.N)
def crowd(t0, t1, a): bed(t0, t1, 2300, a * .5, .9); [hit(t, g.uniform(1800, 3800), .008, a * g.uniform(.5, 1.6)) for t in g.uniform(t0, t1, int(70 * (t1 - t0)))]
def kick(t, a=.9): hit(t, 1250, .024, a); hit(t, 2700, .009, a * .5); whoosh(t + .02, .3, 2700, a * .3)
def net(t, a=.5): bed(t, t + .32, 3600, a * .6, .7); [hit(t + .025 * i, 2900, .011, a * (.6 - .06 * i)) for i in range(8)]
def grass(t0, t1, w, a): [(hit(t, 2300, .03, a), hit(t + .02, 3600, .02, a * .4)) for t in (np.arange(int(t0 * w / np.pi) + 1, int(t1 * w / np.pi) + 1) * np.pi / w)]
def birds(t0, t1, n): [[ting(t + .07 * i, f * g.uniform(.97, 1.03), .035, .05) for i, f in enumerate((3900, 4500, 4100))] for t in g.uniform(t0, t1 - .3, n)]
def whistle(t, d, a): k = np.arange(int(R * d)) / R; put(t, np.sin(2 * np.pi * 2900 * k + 5 * np.sin(2 * np.pi * 34 * k)) * np.minimum(1, np.minimum(k / .015, (d - k) / .04)), a); bed(t, t + d, 4200, a * .3, .5)
def knock(t, a=1): hit(t, 1050, .035, a); hit(t, 2400, .012, a * .7); ting(t, 1760, a * .07, .12)
def sizzle(t0, t1, a): bed(t0, t1, 5200, a, .7); [hit(t, g.uniform(4200, 6500), .003, a * 1.6) for t in g.uniform(t0, t1, int(40 * (t1 - t0)))]
def latch(t): hit(t, 1900, .02, .55); hit(t + .05, 2600, .012, .4)
def rolls(t0, t1): [hit(t, g.uniform(2300, 3800), .012, .2) for t in np.arange(t0, t1, .06)]
# burger
rainfall(0, 8.2, .10); rainfall(8.2, 10.6, .05); rainfall(10.6, 12.5, .09); latch(.12); whoosh(.2, .4, 2600, .2); chord(.6, .16, (1568, 1976, 2637), .8); sizzle(.6, 3.6, .04); chord(2.5, .16, (1976, 2637, 3136), .8)
[ting(t, g.uniform(2200, 3600), .05, .06) for t in (4.0, 4.5, 5.1, 5.5)]; latch(5.85); chord(6.2, .22, (1568, 1976, 2349, 3136), 1.1)
[hit(8.88 + .03 * i, g.uniform(2000, 3800), .010, .5) for i in range(6)]; [hit(t, g.uniform(1900, 3000), .008, .22) for t in (9.2, 9.24, 9.5, 9.53, 9.8, 9.84, 10.1)]; chord(9.3, .10, (2349, 3136), .8)
strides(10.6, 11.6, 8, .45, .3, 1200); kick(11.95, .9); whoosh(12.1, .5, 2800, .35)
# pass
rolls(12.6, 13.4); bed(12.6, 36.5, 2700, .022, .9); birds(13.4, 17.7, 5); birds(33.5, 36.4, 3)
ting(14.15, 2637, .10, .2); ting(14.65, 1976, .12, .4); hit(17.12, 2200, .015, .5); hit(17.13, 1500, .02, .4)
kick(18.2); net(18.62); chord(18.7, .14, (1976, 2637), .5)
whoosh(19.7, .6, 2500, .25); hit(20.35, 1400, .025, .8); hit(20.35, 3000, .01, .4); net(20.75); chord(20.85, .14, (1976, 2637), .5)
whistle(21.65, .2, .14); whistle(21.93, .45, .16)
grass(22.5, 24.7, 9.4, .5); [hit(t, 1500, .012, .28) for t in np.arange(22.6, 24.7, .335)]; [whoosh(t, .35, 2600, .3) for t in (23.1, 24.0)]; [bed(t, t + .3, 3300, .12, .7) for t in (23.2, 24.1)]
grass(24.7, 25.2, 9, .45); hit(25.2, 1300, .025, .5); hit(25.23, 2600, .03, .3); hit(26.12, 1500, .015, .3); grass(27.3, 28.4, 9, .35)
[ting(28.5 + .42 * i, 1568, .05, .15) for i in range(2)]; ting(29.4, 2349, .12, .5); kick(30.4, .8); rolls(31.12, 31.8); grass(31.8, 32.2, 9, .4)
kick(32.35); net(32.75); chord(32.82, .20, (1976, 2349, 3136), .9)
# career
grass(36.5, 38.8, 9.2, .5); rainfall(37.65, 38.8, .10); grass(38.8, 40, 9.2, .4); [crowd(38.8 + .3 * i, 39.1 + .3 * i, .12 + .04 * i) for i in range(4)]; [hit(t, 1500, .012, .25) for t in np.arange(36.6, 40, .34)]
whoosh(40.45, .35, 2700, .35); crowd(40.62, 41.0, .12); kick(41.05, 1.1); hit(41.05, 3300, .03, .5); net(42.02, .9); crowd(42.1, 43.1, .36)
crowd(43.1, 43.9, .10); hit(43.15, 1500, .03, .5); whoosh(43.15, .9, 2400, .3); kick(44.1, 1.1); crowd(44.2, 47.5, .42); whoosh(45.2, .5, 2700, .3); hit(45.88, 1500, .03, .7); hit(45.9, 2800, .02, .4); crowd(45.85, 46.7, .5)
# the room with the awards
[(hit(47.7 + .55 * i, 1700, .02, .4), hit(47.72 + .55 * i, 2900, .01, .2)) for i in range(3)]; [ting(t, f, .06, .25) for t, f in ((48.6, 2637), (49.3, 3136), (50.0, 3520))]
chord(50.65, .18, (1976, 2637, 3136), 1); ting(51.4, 3520, .10, .4); chord(52.45, .18, (2093, 2637, 3520), 1); ting(53.2, 3136, .10, .4)
whoosh(54.15, .35, 2700, .22); chord(54.5, .16, (1568, 1976, 2637), 1.2)
[(hit(t, 1700, .015, .4), hit(t + .03, 2600, .01, .25), whoosh(t, .3, 2800, .15)) for t in (56.0, 58.4)]; chord(56.35, .16, (1568, 1976, 2349), 1.2); chord(58.75, .16, (1760, 2217, 2637), 1.2)
ting(61.4, 2637, .10, .4); chord(62.95, .24, (1568, 1976, 2349, 3136), 1.8); [ting(t, g.uniform(3000, 5200), .04, .06) for t in g.uniform(62.6, 65.4, 14)]
# tears between the times
[(chord(t, .13, (2349, 3136, 3951), .9), whoosh(t, .45, 3000, .22)) for t in (36.5, 37.7, 38.9, 40.62, 47.6)]
foley.o[:] = np.concatenate([np.zeros(int(SH * R)), foley.o])[:foley.N] if foley.o.ndim == 1 else foley.o
# the star with the burger
crowd(0, 1.9, .30); chord(.75, .14, (1976, 2637), .8); whoosh(1.35, .85, 2600, .35); sizzle(.2, 2.2, .04)
cuts([v + SH for v in (0, 2, 3.6, 5.8, 8.2, 10.6, 16, 17.7, 19.5, 22.5, 27.3, 30, 31.8, 33.5, 36.5, 43.1, 45.1, 47.6, 50.6, 52.4, 60.7, 62.4)]); save(sys.argv[1])
