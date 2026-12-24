# python3 pass42/sfx.py out.wav : clean foley only (grass steps, ball, whistle, net, crowd, birds). Nothing low, no hum.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
import foley; D = 40.5; foley.N = int(D * R); foley.o = np.zeros(foley.N)
def crowd(t0, t1, a): bed(t0, t1, 2300, a * .5, .9); [hit(t, g.uniform(1800, 3800), .008, a * g.uniform(.5, 1.6)) for t in g.uniform(t0, t1, int(70 * (t1 - t0)))]
def kick(t, a=.9): hit(t, 1250, .024, a); hit(t, 2700, .009, a * .5); whoosh(t + .02, .3, 2700, a * .3)
def net(t, a=.5): bed(t, t + .32, 3600, a * .6, .7); [hit(t + .025 * i, 2900, .011, a * (.6 - .06 * i)) for i in range(8)]
def grass(t0, t1, w, a): [(hit(t, 2300, .03, a), hit(t + .02, 3600, .02, a * .4)) for t in (np.arange(int(t0 * w / np.pi) + 1, int(t1 * w / np.pi) + 1) * np.pi / w)]
def birds(t0, t1, n): [[ting(t + .07 * i, f * g.uniform(.97, 1.03), .035, .05) for i, f in enumerate((3900, 4500, 4100))] for t in g.uniform(t0, t1 - .3, n)]
def whistle(t, d, a): k = np.arange(int(R * d)) / R; put(t, np.sin(2 * np.pi * 2900 * k + 5 * np.sin(2 * np.pi * 34 * k)) * np.minimum(1, np.minimum(k / .015, (d - k) / .04)), a); bed(t, t + d, 4200, a * .3, .5)
wind = lambda a, b: bed(a, b, 2700, .022, .9)
wind(0, 28.9); wind(34.1, 40.4); birds(3.8, 10, 5); birds(26, 28.8, 3); birds(34.2, 40, 6)
grass(0, 1.25, 9, .45); [hit(t, 1500, .012, .25) for t in (.3, .7, 1.05)]; hit(1.27, 1300, .025, .5); hit(1.3, 2600, .03, .3)          # stops the ball
hit(2.52, 1500, .015, .3); ting(3.9, 2349, .08, .5); whoosh(5.3, .4, 2600, .25)
[ting(t, 2637, .10, .2) for t in (6.15,)]; ting(6.9, 1976, .12, .4); hit(9.32, 2200, .015, .5); hit(9.33, 1500, .02, .4)                 # finger up, fists meet
kick(10.7); net(11.12); chord(11.2, .14, (1976, 2637), .5)
whoosh(12.4, .6, 2500, .25); hit(13.05, 1400, .025, .8); hit(13.05, 3000, .01, .4); whoosh(13.08, .3, 2700, .3); net(13.45); chord(13.55, .14, (1976, 2637), .5)
whistle(14.55, .22, .14); whistle(14.85, .5, .16)
grass(15.6, 18, 9.4, .5); [hit(t, 1500, .012, .28) for t in np.arange(15.7, 18, .335)]; [whoosh(t, .35, 2600, .3) for t in (16.2, 17.1)]; [bed(t, t + .3, 3300, .12, .7) for t in (16.3, 17.2)]
grass(18, 18.5, 9, .45); hit(18.5, 1300, .025, .45); grass(19, 20.3, 9, .35); [ting(20.4 + .42 * i, 1568, .05, .15) for i in range(3)]; ting(21.3, 2349, .12, .5)
kick(22.3, .8); [hit(t, g.uniform(2300, 3800), .012, .22) for t in np.arange(23.12, 24.1, .06)]; grass(24.1, 24.5, 9, .4)
kick(24.65); net(25.05); chord(25.12, .20, (1976, 2349, 3136), .9)
grass(28.9, 29.4, 9, .4); whoosh(29.35, .35, 2700, .35); crowd(29.52, 29.9, .12); kick(29.95, 1.1); hit(29.95, 3300, .03, .5)
net(30.92, .9); [crowd(30.95 + .15 * i, 31.1 + .15 * i, .12 + .05 * i) for i in range(6)]; crowd(31.85, 34.1, .42); hit(32.45, 1500, .03, .6)
[whoosh(t, .25, 3000, .10) for t in (32.6, 33.2, 33.7)]
kick(35.45, .55); [hit(t, 2600, .01, .12) for t in np.arange(35.6, 36.3, .09)]
grass(36.4, 36.8, 9, .4); kick(37.0); net(37.4); chord(37.5, .24, (1568, 1976, 2349, 3136), 1.2)
hit(38.0, 1700, .015, .3); whoosh(38.15, .2, 2800, .25); chord(38.3, .24, (1568, 1976, 2349, 3136), 1.4)
cuts([2.5, 8.2, 10.2, 12.2, 15.6, 19, 21.9, 24.1, 25.9, 32.1, 34.1, 36.4]); save(sys.argv[1])
