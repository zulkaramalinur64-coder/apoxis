# python3 hell42/sfx.py out.wav : quiet foley, events follow TL in scene.js
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../comic'); from foleykit import *
rainfall(0, 5.4, .10)
for i in range(4): t = .95 * i; (creak(t + .02, .3, 330, 520, .16), whoosh(t, .25, 1700, .2), rocks(t + .05, .4, 9, .18), ting(t + .2, 1180, .05, .5)) if t < 2.9 else None
for i, x in enumerate((.25, .95, 1.65)): bell(3 + x, .34); [hit(3 + x + .2 + .03 * j, 1700, .012, .3) for j in range(3)]; [step(3.05 + x + .3 * j, .14) for j in range(3) if x + .3 * j < 2.2]
water(5.4, 8.15, .16); strides(5.4, 8.1, 8.4, .2, 1.4); [ting(t, g.uniform(900, 1600), .025, .03) for t in g.uniform(5.4, 9, 24)]; whoosh(7.8, .28, 1500, .4); metal(8.08, 1); hit(8.1, 1200, .06, .8); creak(8.25, .3, 700, 500, .05); water(8.2, 9, .10)
beat(9, 10.8, 1.25, .25); [(hit(9 + x, 1500, .03, .4), hit(9.05 + x, 2300, .03, .25)) for x in (.1, .72, 1.34)]; [ting(t, g.uniform(800, 1700), .05, .04) for t in g.uniform(9.1, 10.7, 26)]
strides(10.8, 13.4, 6.8, .24, 1.1, 900); rocks(10.9, 2.4, 26, .10); [hit(t, 3600, .008, .25) for t in np.arange(11, 13.3, .92)]; whoosh(13.1, .28, 1500, .4); metal(13.38, 1); hit(13.4, 1200, .06, .8)
for i in range(3): t = 14.2 + .6 * i + .12; hit(t, 1500, .03, .6); hit(t + .01, 3800, .010, .5); rocks(t + .02, .2, 5, .2)
whoosh(16, .7, 1500, .25); bell(16.65, .10); [ting(16.7 + .25 * i, 1760 + 300 * i, .10, .4) for i in range(3)]; bed(16, 19, 1500, .025, .6); [hit(t, 3400, .004, .07) for t in np.arange(16.8, 18.9, .07)]
creak(19.1, .5, 420, 360, .06); beat(19, 21.3, 1.7, .25); [hit(t, 3000, .004, .08) for t in np.arange(20.1, 21.1, .05)]; whoosh(20.8, .5, 2600, .12); chord(20.9, .07); hit(21.4, 1500, .03, .8); hit(21.42, 2700, .02, .4); chord(21.5, .12)
bed(22.3, 23.8, 2600, .02, .8); whoosh(22.5, .22, 2600, .3); hit(22.62, 2800, .012, .4)
bed(23.8, 29, 2600, .10, .9); [whoosh(t, .7, 2200, .10) for t in np.arange(23.8, 28.2, .8)]; strides(23.8, 29, 8.4, .36, 0, 1700); [ting(t, g.uniform(3000, 4600), .04, .08) for t in g.uniform(24, 29, 12)]; chord(23.9, .08)
for x, a in ((.35, .6), (.85, .75), (1.3, .95)): whoosh(28.8 + x, .2, 1700, .3); metal(29 + x, a)
whoosh(30.4, .3, 2000, .4); metal(30.65, 1); hit(30.65, 1200, .08, .9); rocks(30.67, 1.2, 50, .3); chord(30.75, .18, (1568, 1976, 2349, 3136), 1.1); strides(30.8, 32.4, 8, .3)
[hit(t, 3600, .006, .4) for t in (32.5, 32.65, 32.8, 32.95, 33.05, 33.12)]; creak(32.5, .6, 600, 420, .1); snap(33.15); whoosh(33.2, .55, 1500, .3); bell(33.78, .30, 980); hit(33.78, 1200, .08, .9); rocks(33.8, .7, 20, .3)
bed(34.4, 38, 2200, .06, .8); [whoosh(t, .4, 1500, .07) for t in np.arange(34.5, 37.6, .6)]; chord(34.45, .16, (1568, 1976, 2349, 3136), 1.2); chord(36, .06, (2349, 3136), .8)
creak(38.2, .6, 420, 360, .07); creak(39.7, .6, 360, 430, .07); hit(39.32, 2600, .008, .4); bell(39.8, .22); creak(41, .5, 420, 360, .05)
cuts([1.05, 1.95, 6.4, 7.3, 11.7, 17.8, 25, 26, 27, 35.7]); save(sys.argv[1])
