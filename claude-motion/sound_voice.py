"""Score + sound design for short_voice.html, mixed under assets/voice.flac (60 s, 120 BPM). Instruments come from sound.py.
Usage: python3 sound_voice.py out.wav"""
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

# speech blocks: source start, source end, placement (cuts sit on the beat grid)
VO = [(0,6.1,0),(6.28,12.98,6.05),(13.28,21.45,13.05),(21.7,26.8,21.2),(27.07,30.4,26.2),(30.5,34.25,29.53),(34.48,40.8,33.6),(40.95,48.9,40.45),(49.06,54.25,48.55),(54.43,57.72,53.6),(57.82,60.33,56.95)]
# 0-6 hook
hit(.08, 1.); add("sfx", glitch(), .02, .35)
groove(0, 3, [Dm], .5, hats=False, claps=False)
add("sfx", riser(1.4, 200, 2200), 1.8, .35); add("sfx", reverse_cymbal(.9), 2.3, .45)
for i in range(3): add("sfx", pop(700+200*i, 400), 1.85+.1*i, .5); add("sfx", whoosh(.25, False, 500, 6000), 1.75+.1*i, .25)
add("sfx", bp(nz(.35), 3000, 9000)*np.exp(-tt(.35)*14), 3.0, .6, send=.4); hit(3.25, 1.); kicks.append(3.25)
add("sfx", whoosh(.3, False, 400, 6000), 3.2, .35, pan=-.5); add("sfx", thud(), 3.55, .8, pan=-.3)
add("sfx", whoosh(.3, False, 400, 6000), 4.4, .4, pan=.5); add("sfx", thud(), 4.72, 1., pan=.3); tada(4.72, [69,74,77,81])
groove(3.5, 6, [Dm], .8)
# 6-13 table
wh(6); hit(6, .6, 1.2); groove(6, 12.5, [Bb, C, Dm], .8)
for i in range(10):
    t0 = 7+i*.1944; add("sfx", tick(1900+i*130, .06), t0, .5, pan=-.2); add("music", pluck(mtof([62,65,67,69,72,74,77,79,81,86][i]), .35, 3), t0, .17, send=.35)
add("sfx", thud(), 8.95, .9); tada(8.95, [74,81,86])
for k in (11., 11.35): add("sfx", thud(.2), k+.1, .8); add("sfx", pop(420, 200, .15), k+.1, .5)
add("sfx", riser(1.2, 200, 1900), 11.8, .4); add("sfx", reverse_cymbal(.8), 12.2, .5)
# 13-21 code
wh(13); hit(13, .8); groove(13, 20.75, [Dm, Bb, F, C], 1.)
add("sfx", typing(2.4, 20), 13.2, .7)
def rise_bar(t0, d, a, b, g=.13, pan=0):
    add("sfx", slide(d, a, b), t0, g, pan=pan, send=.2)
    for k in range(int(d/.05)): add("sfx", tick(1400+k*90, .03), t0+k*.05, .2, pan=pan)
add("sfx", whoosh(.4, True, 300, 6000), 15.7, .35)
rise_bar(16.15, .6, 180, 900, .18, -.5); hit(16.75, .8); tada(16.75, [77,81,86,89])
rise_bar(18.6, .5, 180, 600); add("sfx", thud(), 19.1, .7); add("sfx", pop(1300, 600), 19.35, .5)
rise_bar(19.95, .5, 180, 540, pan=.5); add("sfx", thud(), 20.45, .7, pan=.4)
# 21-26 terminal
wh(21); groove(21, 26, [Gm, Dm, A], .85); add("sfx", typing(1.1, 18), 21.4, 1., pan=-.2); add("sfx", thud(.2), 22.6, .6)
for t0, v in ((22.95, 1.), (24.3, .7), (24.9, .7)):
    for k in range(18): add("sfx", tick(1000+k*70, .025), t0+(k/18)**2*.75, .26*v, pan=-.4+k/22)
    add("sfx", pop(900, 500), t0+.75, .35*v)
tada(23.65, [79,86], .12)
# 26-29.5 robot
wh(26); groove(26, 29.5, [Bb, C], .85)
add("sfx", servo(.83, 130, 330), 26.5, .16, pan=-.4, send=.1); add("sfx", servo(.35, 330, 210), 27.34, .16, pan=-.2); add("sfx", servo(.8, 210, 400), 27.92, .1, pan=-.4)
hit(27.7, .8, 1.2); add("sfx", bell(311, 1.2), 27.7, .35, send=.3); tada(27.77, [77,82,86])
# 29.5-33.5 science
wh(29.5); add("music", pad([45,52,57,59], 4., a=.1, r=.4, fc=1600), 29.5, .45, send=.5)
for k in range(31): add("music", pluck(mtof([69,71,76,81][k % 4]), .3, 1.5), 29.5+k*.125, .09, pan=.7*np.sin(k), send=.6)
for k in range(8): add("drums", kick(.3, 100, 45, .7), 29.5+k*.5, .4)
rise_bar(29.75, 1., 250, 1000, .12); add("sfx", whoosh(.85, True, 200, 9000), 31.35, .5); add("sfx", pop(1500, 900), 32.05, .55, send=.4)
add("sfx", riser(1., 250, 2200), 32.5, .4); add("sfx", reverse_cymbal(.7), 32.8, .5)
# 33.5-40 sonnet
hit(33.5, .9); groove(33.5, 39.5, [F, C, Bb], 1., arp=True)
add("sfx", thud(), 33.75, .7); add("sfx", pop(700, 300, .15), 34.65, .7)
add("sfx", bp(nz(.4), 3500, 11000)*np.exp(-tt(.4)*12), 35.28, .75, send=.4); hit(35.4, .9, 1.4); tada(35.45, [77,81,84,89]); wh(36.5, .35)
for j in range(2):
    t0 = 36.6+j*1.5
    for i, dt in enumerate((0, .12, .35)): add("sfx", slide(.45, 200+90*i, 500+200*i), t0+dt, .09, pan=-.3+.3*i); add("sfx", thud(.2), t0+dt+.3, .35)
    tada(t0+.65, [77,84,89] if j == 0 else [79,84,91], .12)
# 40-48.5 loss
t = tt(.5); add("music", lp(saw(150*np.exp(-t*4)+20, t), 900)*np.exp(-t*3), 39.55, .3)
for k in range(4): add("drums", kick(.5, 85, 40, .7), 40.25+k*.42, .35+.08*k)
add("music", pad([38,39,45], 6.9, a=.8, r=.2, fc=420), 40.3, .5, send=.4)
add("sfx", glitch(.4), 41.4, .22); add("sfx", bp(nz(.45), 700, 6000)*np.linspace(1, 0, int(.45*SR))*(.6+.4*np.sin(2*np.pi*45*tt(.45))), 41.98, .5, send=.3)
hit(42, .7); rise_bar(44.2, .7, 150, 420, .14, -.4); add("sfx", thud(), 44.95, .8)
for t0 in (43., 43.5, 45.5, 46.): add("drums", kick(.5, 85, 40, .7), t0, .4)
add("sfx", riser(1., 180, 2600), 46.25, .5); rise_bar(46.7, .5, 200, 1100, .14, .4)
hit(47.25, 1.25, 2.4); add("sfx", glitch(.4), 47.27, .35); add("music", pad([38,41,44,50], 1.2, a=.01, r=.4, fc=1800), 47.25, .5, send=.4)
add("sfx", slide(.7, 420, 70), 47.4, .25, pan=-.4); add("sfx", reverse_cymbal(.7), 47.8, .5)
# 48.5-53.5 price
wh(48.5); hit(48.5, .7); groove(48.5, 53.5, [Bb, C, F], .95, arp=True)
for k in range(18): add("sfx", tick(2300+(k % 5)*160, .03), 48.65+(1-(1-k/18)**.45)*.9, .26, pan=.5*np.sin(k))
add("sfx", whoosh(.2, True, 200, 3000), 49.5, .5); hit(49.7, 1., 1.3); add("sfx", thud(), 49.7, 1.); add("sfx", whoosh(.3, True, 300, 5000), 50.05, .35)
for t0, f in ((50.9, 1760), (53.05, 2217)): add("sfx", bell(f, 1.4), t0, .3, send=.5); add("sfx", pop(1000, 500), t0-.6, .35)
# 53.5-60 outro
wh(53.5); hit(53.55, .8); groove(53.5, 56.5, [Gm, A], .8); add("sfx", pop(900, 400), 55.68, .6); add("sfx", thud(), 55.7, .6); add("sfx", riser(.9, 200, 2200), 56.1, .4)
Dj = [50,54,57,61]; hit(57, 1.); groove(57, 59, [Dj], 1., arp=True)
for i in range(3): add("sfx", whoosh(.25, False, 500, 6000), 57.12+i*.16, .3, pan=(-.5, .5)[i % 2]); add("sfx", thud(.2), 57.4+i*.16, .6)
add("music", pad(Dj, .95, a=.01, r=.4, fc=2600), 59, .4, send=.4); tada(59, [74,78,81,86,90], .12); kicks.append(59); add("drums", kick(), 59, .8)
add("sfx", whoosh(.5, True, 200, 7000), 59.5, .45)

import subprocess
raw = subprocess.check_output(["ffmpeg","-v","error","-i",os.path.join(os.path.dirname(os.path.abspath(__file__)),"assets/voice.flac"),"-af",
  "highpass=f=85,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3800:t=q:w=1:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,deesser","-ac","1","-ar",str(SR),"-f","f32le","-"])
v0 = np.frombuffer(raw, np.float32).astype(float); vo = np.zeros(N)
for a, b, p in VO:
    x = v0[int(a*SR):int(b*SR)].copy(); f = int(.02*SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(p*SR); n = min(len(x), N-i); vo[i:i+n] += x[:n]
vo *= .62/np.percentile(np.abs(vo), 99.7)
lev = np.sqrt(np.maximum(0, signal.sosfiltfilt(signal.butter(1, 5, fs=SR, output="sos"), vo**2)))
talk = np.clip(lev/.06, 0, 1); talk = np.clip(signal.sosfiltfilt(signal.butter(1, 3, fs=SR, output="sos"), talk), 0, 1)
ir = make_ir(1.8)
verb = np.vstack([hp(signal.fftconvolve(bus["verb"][c], ir[c])[:N], 250) for c in range(2)])
duck = np.ones(N)
for t0 in kicks:
    i = int(t0*SR); q = 1-.6*np.exp(-np.arange(int(.35*SR))/SR*10); n = min(len(q), N-i); duck[i:i+n] = np.minimum(duck[i:i+n], q[:n])
mus = bus["music"]*duck*1.15*(1-.62*talk)+bus["drums"]*.8*(1-.5*talk)+bus["sfx"]*.85*(1-.45*talk)+verb*.42*(.5+.5*duck)*(1-.6*talk)
mus = np.vstack([hp(c, 32) for c in mus]); mus -= .35*np.vstack([lp(c, 75) for c in mus]); 
mus = np.tanh(mus*1.05)*.46
db = lambda x, w: 20*np.log10(np.sqrt((x[..., w]**2).mean()))
w = talk > .8; print("voice %.1f dB, bed under voice %.1f dB, bed in gaps %.1f dB" % (db(vo, w), db(mus, w), db(mus, talk < .2)))
m = np.tanh((mus+vo)*1.15)
e = int(.12*SR); m[:, -e:] *= np.linspace(1, 0, e); m *= .89/np.abs(m).max()
wavfile.write(sys.argv[1], SR, (m.T*32767).astype(np.int16))
