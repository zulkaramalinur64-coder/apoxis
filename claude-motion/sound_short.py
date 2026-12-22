"""Score + sound design for short.html (60 s, 120 BPM). Instruments come from sound.py.
Usage: python3 sound_short.py out.wav"""
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sound.py")).read()
exec(_src.split("# ================================================================ SCORE")[0].replace("DUR = 24.0", "DUR = 60.0"))
D = 50
nz = lambda d: rng.standard_normal(int(d * SR))

def glitch(d=.35):
    t = tt(d); x = np.sign(np.sin(2*np.pi*170*t))*.5 + nz(d)*.4
    return bp(np.round(x*6)/6, 300, 5000)*(np.floor(t*36) % 2 == 0)*np.exp(-t*5)*.6
def crash(d=1.6): return hp(nz(d), 5000)*np.exp(-tt(d)*3.2)
def servo(d, a, b):
    t = tt(d); f = a+(b-a)*np.sin(np.pi*t/d/2)
    ph = 2*np.pi*np.cumsum(f)/SR
    return lp(np.sign(np.sin(ph))*.4+np.sin(ph*2.01)*.3, 2200)*np.minimum(1, np.minimum(t, d-t)*40)
def slide(d, a, b):
    t = tt(d); return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR)*np.sin(np.pi*t/d)**.7
def bassn(m, d=.23):
    t = tt(d); f = mtof(m)
    return np.tanh((np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*env_adsr(len(t), .004, .07)*1.7)
def hit(t, g=1., d=2.):
    add("sfx", boom(d, 120, 34), t, .8*g, send=.25); add("sfx", crash(), t, .2*g, send=.4)
def wh(t, d=.4, g=.42):  # whoosh peaking exactly on the cut
    add("sfx", whoosh(d, True, 300, 8000), t-d, g, pan=-.2); add("sfx", whoosh(.35, False, 300, 6000), t, g*.5, pan=.3)
def tada(t, notes, g=.13):
    for i, m in enumerate(notes): add("music", bell(mtof(m), 2.4), t+i*.05, g, pan=-.5+i/len(notes), send=.6)

kicks = []
def groove(a, b, prog, level=1., hats=True, arp=False, claps=True):
    n = int(round((b-a)/.5))
    for k in range(n):
        t0 = a+k*.5; kicks.append(t0); add("drums", kick(), t0, .72*level)
        if claps and k % 2: add("drums", clap(), t0, .36*level, send=.15)
    if hats:
        for k in range(n*4): add("drums", hat(open_=(k % 4 == 2)), a+k*.125, (.15 if k % 2 == 0 else .08)*level, pan=.3)
    pat = [0, 0, 12, 0, 0, 10, 12, 7]
    for k in range(n*2):
        t0 = a+k*.25; ch = prog[int((t0-a)//2) % len(prog)]
        add("music", bassn(ch[0]-24+(pat[k % 8])), t0, .27*level)
    for k in range(int(np.ceil((b-a)/2))):
        t0 = a+2*k; d = min(2., b-t0); ch = prog[k % len(prog)]
        add("music", pad(ch, d, a=.03, r=min(.3, d/3), fc=2200), t0, .27*level, send=.25)
        for s in (0, .375, .75, 1.25, 1.5):
            if s < d:
                for j, m in enumerate(ch): add("music", pluck(mtof(m+12), .35, 2.5), t0+s, .055*level, pan=-.4+.25*j, send=.3)
        if arp:
            for i in range(int(d/.125)): add("music", pluck(mtof(ch[i % 4]+24), .3, 2), t0+i*.125, .06*level, pan=.6*np.sin(i), send=.45)
Dm, Bb, F, C, Gm, A = [50,53,57,60], [46,50,53,57], [53,57,60,64], [48,52,55,62], [43,50,53,58], [45,49,52,55]

# 0-4 hook
hit(.08, 1.1); add("sfx", glitch(), .02, .4); add("drums", kick(.6, 170, 40, 1.3), .08, .7)
add("music", pad([38,45,50], 1.9, a=.02, r=.2, fc=900), 0, .45, send=.3)
for k in range(6): add("drums", kick(.2, 90, 45, .7), .9+k*.14, .2+.06*k)
add("sfx", riser(1.1, 200, 2200), .64, .4); add("sfx", glitch(.3), 1.4, .3)
add("sfx", bp(nz(.35), 3000, 9000)*np.exp(-tt(.35)*14), 1.52, .6, send=.4)  # blade
hit(1.75, 1.1); kicks.append(1.75)
for t0, p in ((1.95, -.5), (2.17, .5)): add("sfx", whoosh(.3, False, 400, 6000), t0-.1, .35, pan=p); add("sfx", thud(), t0+.18, .8, pan=p*.6)
tada(2.2, [62,69,74,77]); groove(2, 4, [Dm], .75, claps=False)
# 4-10 table
wh(4); hit(4, .6, 1.2); groove(4, 9.5, [Bb, C, Dm], .8)
for i in range(10):
    t0 = 5+i*.25; add("sfx", tick(1900+i*130, .06), t0, .5, pan=-.2); add("music", pluck(mtof([62,65,67,69,72,74,77,79,81,86][i]), .35, 3), t0, .17, send=.35)
add("sfx", thud(), 7.45, .9); tada(7.45, [74,81,86]); add("sfx", slide(.5, 500, 180), 8.0, .12, send=.4)
add("sfx", riser(1.1, 200, 1900), 8.9, .4); add("sfx", reverse_cymbal(.8), 9.2, .5)
# 10-18 code
wh(10); hit(10, .8); groove(10, 17.75, [Dm, Bb, F, C], 1.)
def rise_bar(t0, d, a, b, g=.13, pan=0):
    add("sfx", slide(d, a, b), t0, g, pan=pan, send=.2)
    for k in range(int(d/.05)): add("sfx", tick(1400+k*90, .03), t0+k*.05, .2, pan=pan)
rise_bar(11.2, .6, 180, 900, .18, -.5); hit(11.8, .8); tada(11.8, [77,81,86,89])
rise_bar(13.5, .5, 180, 600); add("sfx", thud(), 14, .7); rise_bar(14.4, .5, 180, 540, pan=.5); add("sfx", thud(), 14.9, .7, pan=.4)
add("sfx", whoosh(.25, True, 900, 8000), 15.3, .35); add("sfx", pop(1300, 600), 15.55, .5)
# 18-24 terminal
wh(18); groove(18, 24, [Gm, Dm, A], .85)
add("sfx", typing(.75, 22), 18.3, 1.1, pan=-.2); add("sfx", thud(.2), 19.1, .6)
for t0, v in ((19.4, 1.), (20.6, .7), (21.3, .7)):
    for k in range(18): add("sfx", tick(1000+k*70, .025), t0+(k/18)**2*.75, .26*v, pan=-.4+k/22)
    add("sfx", pop(900, 500), t0+.75, .35*v)
tada(20.1, [79,86], .12)
# 24-27.3 robot
wh(24); groove(24, 27, [Bb, C], .85)
add("sfx", servo(1., 130, 330), 24.6, .16, pan=-.4, send=.1); add("sfx", servo(.4, 330, 210), 25.62, .16, pan=-.2); add("sfx", servo(.7, 210, 400), 26.2, .11, pan=-.4)
hit(26.05, .8, 1.2); add("sfx", bell(311, 1.2), 26.05, .35, send=.3); tada(26.12, [77,82,86])
# 27.3-31 science: thin, suspended
wh(27.3); add("music", pad([45,52,57,59], 3.7, a=.1, r=.4, fc=1600), 27.3, .45, send=.5)
for k in range(28): add("music", pluck(mtof([69,71,76,81][k % 4]), .3, 1.5), 27.4+k*.125, .09, pan=.7*np.sin(k), send=.6)
for k in range(7): add("drums", kick(.3, 100, 45, .7), 27.5+k*.5, .4)
rise_bar(27.5, .9, 250, 1000, .12); add("sfx", whoosh(.75, True, 200, 9000), 28.95, .5); add("sfx", pop(1500, 900), 29.65, .55, send=.4)
add("sfx", riser(1.0, 250, 2200), 30, .4); add("sfx", reverse_cymbal(.7), 30.3, .5)
# 31-40 sonnet: brighter key
hit(31, .9); groove(31, 39.75, [F, C, Bb, C], 1., arp=True)
add("sfx", thud(), 31.3, .7); add("sfx", pop(700, 300, .15), 32.6, .7)
add("sfx", bp(nz(.4), 3500, 11000)*np.exp(-tt(.4)*12), 33.42, .75, send=.4); hit(33.55, .9, 1.4); tada(33.6, [77,81,84,89])
wh(35, .35)
for j in range(2):
    t0 = 35.1+j*1.5
    for i, dt in enumerate((0, .12, .35)): add("sfx", slide(.45, 200+90*i, 500+200*i), t0+dt, .09, pan=-.3+.3*i); add("sfx", thud(.2), t0+dt+.3, .35)
    tada(t0+.65, [77,84,89] if j == 0 else [79,84,91], .12)
add("sfx", reverse_cymbal(.5), 39.45, .4)
# 40-48 the loss: everything drops out
t = tt(.5); add("music", lp(saw(150*np.exp(-t*4)+20, t), 900)*np.exp(-t*3), 39.75, .3)
for k in range(5): add("drums", kick(.5, 85, 40, .7), 40.3+k*.3-(.02*k*k), .3+.07*k)
add("music", pad([38,39,45], 5.6, a=.8, r=.2, fc=420), 40.2, .5, send=.4)
add("sfx", glitch(.4), 41.2, .22); add("sfx", bp(nz(.45), 700, 6000)*np.linspace(1, 0, int(.45*SR))*(.6+.4*np.sin(2*np.pi*45*tt(.45))), 41.68, .5, send=.3)
hit(41.7, .6); rise_bar(43.1, .7, 150, 420, .14, -.4); add("sfx", thud(), 43.8, .8)
for t0 in (44.3, 44.8): add("drums", kick(.5, 85, 40, .7), t0, .5)
add("sfx", riser(.85, 180, 2600), 44.9, .55); rise_bar(45.2, .5, 200, 1100, .14, .4)
hit(45.75, 1.25, 2.6); add("sfx", glitch(.4), 45.77, .35); add("music", pad([38,41,44,50], 1.9, a=.01, r=.7, fc=1800), 45.75, .5, send=.4)
add("sfx", slide(.7, 420, 70), 45.9, .25, pan=-.4); add("sfx", reverse_cymbal(.8), 47.2, .5); add("sfx", riser(.7, 200, 1500), 47.3, .3)
# 48-54 price
wh(48); hit(48, .7); groove(48, 53.75, [Bb, C, F], .95, arp=True)
for k in range(26): add("sfx", tick(2300+(k % 5)*160, .03), 48.4+(1-(1-k/26)**.45)*1.5, .28, pan=.5*np.sin(k))
add("sfx", bell(1760, 1.4), 49.95, .28, send=.5); add("sfx", bell(2217, 1.4), 50.03, .24, send=.5)
add("sfx", whoosh(.25, True, 200, 3000), 50.65, .5); hit(50.9, 1., 1.3); add("sfx", thud(), 50.9, 1.)
# 54-60 outro, resolves to D major
wh(54); hit(54.05, .8); groove(54, 57, [Gm, A], .8)
add("sfx", pop(900, 400), 55.02, .5); add("sfx", riser(.9, 200, 2200), 56.1, .4)
Dj = [50,54,57,61]; hit(57, 1.); groove(57, 59, [Dj], 1., arp=True)
for i in range(3): add("sfx", whoosh(.25, False, 500, 6000), 57.12+i*.16, .3, pan=(-.5, .5)[i % 2]); add("sfx", thud(.2), 57.4+i*.16, .6)
for k in range(5): add("sfx", pop(800+150*(k % 3), 500), 58+k*.25, .3, pan=-.3+.3*(k % 3))
add("music", pad(Dj, .95, a=.01, r=.4, fc=2600), 59, .4, send=.4); tada(59, [74,78,81,86,90], .12); kicks.append(59); add("drums", kick(), 59, .8)
add("sfx", whoosh(.5, True, 200, 7000), 59.5, .45)

ir = make_ir(1.8)
verb = np.vstack([hp(signal.fftconvolve(bus["verb"][c], ir[c])[:N], 250) for c in range(2)])
duck = np.ones(N)
for t0 in kicks:
    i = int(t0*SR); q = 1-.6*np.exp(-np.arange(int(.35*SR))/SR*10); n = min(len(q), N-i); duck[i:i+n] = np.minimum(duck[i:i+n], q[:n])
m = bus["music"]*duck*1.15+bus["drums"]*.8+bus["sfx"]*.85+verb*.42*(.5+.5*duck)
m = np.vstack([hp(c, 32) for c in m])
m = m-.35*np.vstack([lp(c, 75) for c in m])  # tame sub for phone speakers
m = np.tanh(m*1.05)
e = int(.12*SR); m[:, -e:] *= np.linspace(1, 0, e)
m *= .89/np.abs(m).max()
wavfile.write(sys.argv[1], SR, (m.T*32767).astype(np.int16))
for a in range(0, 60, 4): print(a, round(20*np.log10(np.sqrt((m[:, a*SR:(a+4)*SR]**2).mean())), 1), end=" | ")
