# foley of six52, times copied from scene.js: python3 six52/sfx.py OUT.wav
import sys; sys.path[:0] = ['comic', 'stage3d', '../comic', '../stage3d']
from shortkit import *
init(52.5)
S1, S2, S3, S4, S5, S6, N, H, L, G, U, D, RR, E = 2.4, 6, 9.6, 12.5, 15.3, 18.1, 21.4, 24, 35.7, 38.4, 39.3, 41.3, 43, 47.75
def till(t, a=.2): [ting(t + d, f, a, .5) for d, f in ((0, 2093), (.07, 2794), (.07, 3520))]; hit(t, 2600, .012, a)
def give(t): whoosh(t, .4, 2700, .14); chord(t + .48, .10, (1568, 1976, 2637), .7)
rainfall(0, S1, .035); rocks(.05, 1.6, 14, .14); creak(.3, .3, 700, 860, .06); [step(1.45 + i * .11, .10, 1300 + 90 * (i % 4)) for i in range(8)]; whoosh(2.0, .5, 2900, .4)
wrong(S1 + .12, .10); [step(S1 + t, .12) for t in (.55, .8, 1.05, 1.28)]; ting(S1 + 1.98, 2093, .2, .5); beep(S1 + 2.0, 1568, .07, .08); beep(S1 + 2.1, 2093, .12, .08); give(S1 + 2.1)
beep(S2 + .12, 980, .12, .05); beep(S2 + .24, 1240, .2, .06); [hit(S2 + t, 1500, .018, .28) for t in (.15, .4, .65, .9)]; whoosh(S2 + 1.4, .35, 2600, .16); beep(S2 + 1.85, 1180, .16, .05); give(S2 + 2.5)
rainfall(S3, S4, .10); [splash(S3 + t, .09) for t in (.1, .35, .58)]; whoosh(S3 + .8, .3, 2400, .15); give(S3 + 1.35); [splash(S3 + t, .08) for t in np.arange(1.8, 2.8, .24)]
[creak(S4 + t, .22, 620, 780, .08) for t in (.1, .4)]; [step(S4 + t, .14) for t in np.arange(.8, 2.4, .21)]; bed(S4 + .75, S5, 1500, .05, .3); give(S4 + 1.7)
[step(S5 + t, .15, 1200) for t in np.arange(.1, 1.6, .26)]; [hit(S5 + t, 1900, .012, .12) for t in np.arange(.2, 1.6, .26)]; give(S5 + 1.75)
rocks(S6, 1.0, 14, .2); creak(S6 + .4, .3, 700, 900, .07); whoosh(S6 + 1.0, .7, 2300, .22); [step(S6 + t, .14, 1300) for t in (1.75, 2.0)]; give(S6 + 2.1)
rainfall(N, U + 2, .085); [splash(N + t, .08) for t in np.arange(.12, 1.45, .3)]; crackle(N + 1.3, 23.32, 60, .16); rocks(N + 1.35, .6, 10, .3); hit(23.3, 2600, .06, .7); shatter(23.34, .45, 14); rocks(23.4, 1.0, 34, .5); whoosh(23.36, .6, 2300, .35)
clang(H + .02, .35); rocks(H, .7, 12, .3)
P = [25.2, 27, 28.7, 30.4, 31.9, 33.6]
for i, p in enumerate(P):
    whoosh(p - .06, .18, 2800, .08)
    if i == 3: whoosh(p, .9, 1800, .4); splash(p + .33, .35); beep(p + .15, 880, .16, .07); beep(p + .38, 880, .2, .07); continue
    [splash(p + t, .08) for t in (.05, .2)]; hit(p + .3, 2400, .01, .2); [splash(t, .075) for t in np.arange(p + 1.1, p + 1.65, .22)]
[hit(P[0] + t, 2600, .012, .18) for t in (.6, .8)]; beep(P[1] + .5, 1150, .2, .035); hit(P[4] + .35, 1500, .02, .3); shatter(33.38, .15, 5)
[thump2(t, .22) for t in np.arange(P[5] + 1.0, L + 1.3, .62)]
for i, t in enumerate((.3, .55, .78, .98)): creak(L + 1.35 + t - .12, .12, 760 + 60 * i, 900 + 60 * i, .09); hit(L + 1.35 + t, 2000, .016, .4)
whoosh(L + 2.35, .35, 2200, .3); shatter(38.1, .12, 4)
hit(G, 1500, .04, 1.0); hit(G + .01, 3000, .03, .6); glowup(G + .04, .5); [thump2(t, .2) for t in np.arange(G + .4, D, .8)]
whoosh(U + .3, 1.1, 2200, .28); rocks(U + .4, .9, 14, .22); [step(U + t, .16, 1300) for t in (1.4, 1.62)]
[ting(D + t, f, .05, .6) for t, f in ((.1, 1175), (.9, 1568), (1.1, 1976))]
for i in range(5): t = RR + i * .95; whoosh(t - .08, .28, 2900, .28); hit(t, 3000, .015, .5); chord(t + .05, .10, [(1175, 1480), (1319, 1661), (1480, 1865), (1568, 1976), (1760, 2349)][i], .8)
glowup(E, .4); hit(E + .42, 2200, .022, 1.0); claps(E + .42, E + .5, 60, .3); [ting(E + .85 + i * .16, f, .09, .6) for i, f in enumerate((1175, 1319, 1568, 1760, 1976, 2349))]; chord(E + 2.3, .11, (1568, 1976, 2349, 3136), 1.6); whoosh(52.1, .38, 2700, .22)
cuts([S2, S3, S4, S5, S6, N, H, L, U, D]); save(sys.argv[1])
