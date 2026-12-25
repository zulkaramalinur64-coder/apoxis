# more clean foley for the short stage stories: from shortkit import *; init(seconds)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import foleykit, foley; from foleykit import *
def init(sec): foley.N = int(sec * R); foley.o = np.zeros(foley.N)
def crackle(t0, t1, n, a): [hit(t, g.uniform(2200, 5200), .004, a * g.uniform(.3, 1)) for t in g.uniform(t0, t1, int(n * (t1 - t0)))]
def claps(t0, t1, n, a): [hit(t, g.uniform(1400, 2600), .009, a * g.uniform(.3, 1)) for t in g.uniform(t0, t1, int(n * (t1 - t0)))]
def key4(t, dt=.09, a=.10): [(hit(t + i * dt, 3200, .005, a * 1.4), beep(t + i * dt, 1400, .05, a * .5)) for i in range(4)]
def wrong(t, a=.12): beep(t, 760, .09, a); beep(t + .12, 640, .13, a)
def clang(t, a=.6): hit(t, 1700, .05, a); hit(t, 3600, .03, a * .6); [ting(t + .003, f, a * .22, .4) for f in (930, 1490, 2370, 3310)]
def slam(t, a=.8): hit(t, 1200, .03, a); hit(t + .004, 2400, .02, a * .6); rocks(t + .02, .3, 8, .22 * a)
def shatter(t, a=.6, n=26): hit(t, 3000, .03, a); [ting(t + .5 * q * q, g.uniform(2300, 5600), a * .16 * (1 - q * .7), .10) for q in np.linspace(0, 1, n)]; rocks(t, .5, 12, .3 * a)
def glowup(t, a=.3): whoosh(t - .1, 1.0, 2500, a); chord(t, a * .8, (1175, 1568, 1976, 2349, 3136), 1.5); [ting(t + g.uniform(0, 1.4), g.uniform(2600, 5000), .05 * a / .3, .09) for _ in range(26)]
def thump2(t, a=.3): hit(t, 620, .022, a); hit(t + .17, 760, .018, a * .7)  # soft heart, kept above 400 Hz
def wind(t0, t1, a): bed(t0, t1, 1700, a, .35); [whoosh(t, 1.3, g.uniform(1500, 2300), a * 1.3) for t in np.arange(t0, t1 - 1.2, .9)]
