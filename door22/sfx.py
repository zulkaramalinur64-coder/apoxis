# python3 door22/sfx.py out.wav
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); import foleykit, foley; from foleykit import *; foley.N = int(22.5 * R); foley.o = np.zeros(foley.N)
def bam(t, a=1): hit(t, 1000, .05, a); hit(t, 2300, .03, a * .6); hit(t + .07, 1200, .03, a * .5); creak(t + .02, .5, 520, 340, .22 * a); bed(t, t + .7, 900, .22 * a, .35); rocks(t + .1, .6, 10, .15 * a)
for b in (.4, 2.25, 4.5, 6.55): bam(b)
for b in (10.7, 12.2, 13.5): bam(b, .75)
[step(t, .3) for t in (.1, .3)]; [step(t, .28) for t in (.62, .75, 4.7)]; hit(4.92, 1400, .04, .5)
for a in (1.95, 3.0, 3.9, 9.8, 10.5, 11.3, 12.3, 13.1): whoosh(a - .22, .2, 2200, .15); hit(a, 2100, .02, .75); ting(a + .005, 2500, .10, .05); hit(a + .16, 2100, .015, .4)
run(2.95, 4.1, .36, .16); run(6.0, 6.5, .25, .16); run(6.75, 7.2, .3, .16); [hit(t, 3200, .004, .07) for t in np.arange(1.6, 7, .11)]
ting(7.4, 2600, .10, .06); [hit(8.3 + .08 * i, 2900, .008, .3) for i in range(3)]; creak(8.5, .5, 380, 620, .16); whoosh(8.55, .9, 2700, .5); chord(8.65, .26, (1568, 1976, 2349, 3136), 1.1); run(8.95, 9.6, .22, .3)
[ting(t, g.uniform(3000, 5200), .04, .07) for t in g.uniform(8.8, 10.2, 16)]; [hit(t, 3400 if i % 2 else 2800, .006, .16) for i, t in enumerate(np.arange(10.2, 15.2, .14))]
creak(14.7, .3, 420, 360, .06); hit(15.0, 1300, .03, .4)
def meow(t, a=.12, f=900): n = int(R * .5); k = np.arange(n) / n; F = f * (1 + .55 * np.sin(np.pi * k ** .7)) - 180 * k; ph = 2 * np.pi * np.cumsum(F) / R; put(t, (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * np.sin(np.pi * k) ** .7, a)
[hit(15.45 + .16 * i, 2600, .006, .25) for i in range(5)]; meow(15.95, .10, 1050)
whoosh(16.5, 1.0, 2800, .5); chord(16.75, .30, (1568, 1976, 2349, 3136), 1.2); meow(17.55, .14, 950); [ting(t, g.uniform(3000, 5600), .06, .06) for t in g.uniform(17, 22.2, 60)]
whoosh(18.3, .3, 1700, .3); [hit(18.7 + .07 * i, g.uniform(1300, 2300), .03, .6) for i in range(9)]; rocks(18.75, .6, 16, .25)
[hit(t, 3000, .006, .12) for t in np.arange(19, 19.7, .11)]; meow(19.9, .14, 1000); whoosh(20.7, .35, 2300, .25); hit(21.2, 1900, .03, .3); chord(21.25, .16, (1976, 2349, 3136), 1.1); meow(21.45, .07, 1150)
cuts([.62, 1.15, 5.4, 7.35, 11.5, 15.45, 17.5, 19.75]); save(sys.argv[1])
