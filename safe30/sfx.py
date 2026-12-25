import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(29)
ting(.02, 2349, .16, .5); clang(1.0, .12)
for h, a in ((2.65, .55), (3.35, .6), (4.05, .7)): whoosh(h - .26, .26, 2400, .16); clang(h, a); rocks(h + .03, .3, 6, .1)
[ting(4.1 + i * .16, 2600 + 300 * i, .07, .1) for i in range(3)]; slam(4.62, .22)
for i in range(4): step(4.45 + i * .26, .12)
[step(t, .12) for t in np.arange(5.3, 6.1, .2)]; key4(6.2, .075, .11); wrong(6.55, .13); key4(7.0, .075, .11); wrong(7.3, .13)
[step(t, .11) for t in np.arange(8.0, 8.8, .24)]; [step(t, .12) for t in np.arange(8.9, 9.5, .22)]
for t in (9.62, 10.22, 10.72, 11.07): key4(t, .035, .10); wrong(t + .14, .08)
for i, t in enumerate(np.arange(11.25, 18.0, 1 / 15)): hit(t, 2600 + 900 * ((i * 7) % 5) / 5, .004, .05 + .05 * (t - 11) / 7)
[beep(t, 700 + 90 * i, .04, .03) for i, t in enumerate(np.arange(11.4, 18, .55))]; claps(12.1, 13.2, 16, .03)
wrong(18.0, .2); [step(t, .10) for t in np.arange(19.6, 21.4, .36)]; ting(20.78, 1976, .15, .9); ting(21.0, 2637, .10, .9)
[step(t, .15) for t in np.arange(22.08, 22.75, .15)]; key4(22.8, .1, .17); ting(23.32, 2349, .22, .5); ting(23.42, 3136, .22, .7); [hit(23.36 + i * .05, 2400, .006, .12) for i in range(7)]; clang(23.7, .22)
glowup(23.75, .42); coins(23.8, 1.4, 34, .10); [step(t, .12) for t in np.arange(24.1, 25, .17)]; [step(t, .12) for t in np.arange(25.45, 26.3, .24)]; key4(26.4, .09, .14); wrong(26.75, .15); whoosh(28.0, .95, 2600, .22)
cuts([1.0, 5.25, 8.8, 14.6, 16.2, 19.35, 22.1]); save(sys.argv[1])
