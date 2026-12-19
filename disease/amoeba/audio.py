# Музыка и эффекты для «Амёбы» по cues.json (из ep_dance.js)
import json, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 44100
c = json.load(open('cues.json'))
DUR = c['dur']; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N); rs = np.random.default_rng(3)
tt = lambda d: np.arange(int(SR * d)) / SR
noise = lambda d: rs.standard_normal(int(SR * d))
def filt(x, k, f): return sosfilt(butter(2, f, btype=k, fs=SR, output='sos'), x)
def add(sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    sig = sig[:N - i]; L[i:i + len(sig)] += sig * g * (1 - pan * .5); R[i:i + len(sig)] += sig * g * (1 + pan * .5)

def whoosh(d=0.45):
    n = noise(d); x = tt(d); out = np.zeros_like(n)
    for j in range(10):
        a, b = int(j / 10 * len(n)), int((j + 1) / 10 * len(n)); f = 500 + 3500 * (j / 10)
        out[a:b] = filt(n, 'bandpass', [f * .6, f * 1.4])[a:b]
    return out * np.sin(np.pi * x / d) ** 2 * .55
def impact():
    x = tt(.8); return (np.sin(2 * np.pi * (45 + 90 * np.exp(-x / .04)) * x) * np.exp(-x / .25) * .9 + filt(noise(.8), 'lowpass', 1800) * np.exp(-x / .08) * .3)
def pop():
    x = tt(.12); f = 600 + 1000 * np.exp(-x / .02); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .04) * .6
def tick():
    x = tt(.03); return np.sin(2 * np.pi * 3000 * x) * np.exp(-x / .005) * .4
def error():
    x = tt(.45); s = np.sign(np.sin(2 * np.pi * 140 * x)) * .25 + np.sign(np.sin(2 * np.pi * 147 * x)) * .25
    return filt(s, 'lowpass', 1500) * np.minimum(1, (.45 - x) / .05)
def bell(f, d=1.2):
    x = tt(d); return sum(np.sin(2 * np.pi * f * m * x) * a for m, a in [(1, 1), (2.01, .4), (3.02, .2)]) * np.exp(-x / .35) * .3
def win():
    out = np.zeros(int(SR * 1.8))
    for k, f in enumerate([659.25, 783.99, 987.77, 1318.5]): b = bell(f, 1.4); s = int(k * .07 * SR); out[s:s + len(b)] += b
    sp = filt(noise(1.2), 'highpass', 7000) * np.exp(-tt(1.2) / .3) * .12; out[:len(sp)] += sp
    return out
def stampfx():
    x = tt(.6); return impact()[:len(x)] * .8 + filt(noise(.6), 'bandpass', [200, 2000]) * np.exp(-x / .05) * .5
def glitch():
    d = .4; x = tt(d); s = np.sign(np.sin(2 * np.pi * (200 + 1800 * rs.random()) * x)) * (rs.random(len(x)) > .5)
    return filt(s.astype(float), 'bandpass', [400, 6000]) * .25 * np.sin(np.pi * x / d)
def riser(d):
    x = tt(d); return filt(noise(d), 'highpass', 2000) * (x / d) ** 2 * .2 + np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * x / d)) / SR) * (x / d) ** 2 * .1



midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def music():
    out = np.zeros(N); x = np.arange(N) / SR
    # дрон и тёмный пэд (ре-минор), медленное «дыхание»
    lfo = .6 + .4 * np.sin(2 * np.pi * x / 7)
    out += (np.sin(2 * np.pi * midi(26) * x) + .6 * np.sin(2 * np.pi * midi(33) * x)) * .09 * lfo
    pad = np.zeros(N)
    for m in [50, 53, 57, 62]:
        f = midi(m); pad += (2 * ((x * f * 1.002) % 1) - 1) + (2 * ((x * f * .998) % 1) - 1)
    out += filt(pad, 'lowpass', 700) * .018 * lfo
    # редкие колокольчики-ноты
    notes = [74, 69, 72, 65, 74, 77, 76, 69]
    t = 2.0; k = 0
    while t < DUR - 1:
        b = bell(midi(notes[k % len(notes)]), 2.5) * .5; i = int(t * SR); out[i:i + len(b)] += b[:N - i]; t += 1.6; k += 1
    # пульс (низкий удар) каждые 0.8 с, громче во второй половине
    kick = (lambda xx: np.sin(2 * np.pi * (45 + 60 * np.exp(-xx / .03)) * xx) * np.exp(-xx / .2))(tt(.5))
    t = 4.6; 
    while t < DUR - 1:
        i = int(t * SR); out[i:i + len(kick)] += kick[:N - i] * .35 * (.5 + .5 * t / DUR); t += .8
    return out
m = music()
x = np.arange(N) / SR
g = np.ones(N) * .7; g[x < .2] = 0; g = np.convolve(g, np.ones(4410) / 4410, 'same')
add(m * g, 0, .8)
def crack():
    d = .25; xx = tt(d); return filt(noise(d), 'bandpass', [1500, 6000]) * np.exp(-xx / .015) * .9 + np.sin(2 * np.pi * 180 * xx) * np.exp(-xx / .03) * .4
def beep():
    xx = tt(.12); return np.sin(2 * np.pi * 1000 * xx) * np.minimum(1, (.12 - xx) / .02) * .18
def gasp():
    d = .9; xx = tt(d); return filt(noise(d), 'bandpass', [500, 3000]) * np.sin(np.pi * xx / d) ** 2 * .35
def heart():
    out = np.zeros(int(SR * .5)); h = (lambda xx: np.sin(2 * np.pi * 50 * xx) * np.exp(-xx / .06))(tt(.2)); out[:len(h)] += h; out[int(.18 * SR):int(.18 * SR) + len(h)] += h * .7; return out * .6
for i, t0 in enumerate(c['trans']):
    typ = c['types'][i % len(c['types'])]
    add(whoosh(.5), t0 - .15, .8, (-1) ** i * .3)
    if typ == 'glitch': add(glitch(), t0, .9)
    if typ in ('slab', 'push'): add(impact(), t0 + .25, .35)
for t0 in c['pops']: add(pop(), t0, .45, rs.uniform(-.3, .3))
for t0 in c['whoosh']: add(whoosh(.35), t0 - .1, .5)
for t0 in c['errors']: add(error(), t0, .4)
for t0 in c['stamps']: add(stampfx(), t0, .85)
for t0 in c['wins']: add(win(), t0, .6)
for t0 in c['ticks']: add(tick(), t0, .7, rs.uniform(-.2, .2))
for t0 in c['thuds']: add(impact(), t0, .55)
for t0 in c['cracks']: add(crack(), t0, .8, rs.uniform(-.3, .3))
for t0 in c['beeps']: add(beep(), t0, .8)
for t0 in c['gasp']: add(gasp(), t0, .9)
def splashfx():
    d = 1.0; xx = tt(d); out = filt(noise(d), 'lowpass', 3500) * np.exp(-xx / .18) * .7 + filt(noise(d), 'highpass', 4000) * np.exp(-xx / .35) * .25
    out[:int(.12 * SR)] += impact()[:int(.12 * SR)] * .4
    return out
def bubblefx():
    out = np.zeros(int(SR * 1.4))
    for k in range(12):
        x = tt(.08); f = 500 + rs.random() * 900; b = np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * x / .08)) / SR) * np.exp(-x / .03) * .3
        s = int(rs.random() * 1.2 * SR); out[s:s + len(b)] += b
    return out
def countfx(n):
    d = .7; xx = tt(d); f = [110, 98, 82][n]
    return np.sin(2 * np.pi * (f + 120 * np.exp(-xx / .03)) * xx) * np.exp(-xx / .22) * .9 + bell(midi(62 - n * 2), d) * .5 + filt(noise(d), 'bandpass', [300, 3000]) * np.exp(-xx / .04) * .3
for n, t0 in enumerate(c.get('count', [])): add(countfx(n), t0, .9)
for t0 in c.get('splash', []): add(splashfx(), t0, .9)
for t0 in c.get('bubbles', []): add(bubblefx(), t0, .7)
for t0 in c['heart']: add(heart(), t0, .5)
for t0 in c['flashes']: add(riser(.4), t0 - .4, .8)
add(riser(2.0), c['trans'][-1] - 2.0, .6)
mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
fl = int(.5 * SR); mix[-fl:] *= np.linspace(1, 0, fl)[:, None]
mix /= np.max(np.abs(mix)) / .89
wavfile.write('bed.wav', SR, (mix * 32767).astype(np.int16)); print('ok', DUR)
