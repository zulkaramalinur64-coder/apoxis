# Музыка и эффекты для обучалки по cues.json (из ep01.js)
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

# музыка: бит 96 bpm, мягкие аккорды
def music():
    bpm = 96; b = 60 / bpm; bar = b * 4; out = np.zeros(N)
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]]
    def put(sig, t0):
        i = int(t0 * SR)
        if i < N: out[i:i + len(sig)] += sig[:N - i]
    kick = lambda: (lambda x: np.sin(2 * np.pi * (48 + 110 * np.exp(-x / .03)) * x) * np.exp(-x / .14) * .8)(tt(.35))
    snare = lambda: (lambda x: filt(noise(.25), 'bandpass', [1500, 7000]) * np.exp(-x / .05) * .35 + np.sin(2 * np.pi * 190 * x) * np.exp(-x / .04) * .2)(tt(.25))
    hat = lambda: filt(noise(.04), 'highpass', 8000) * np.exp(-tt(.04) / .01) * .12
    def keys(ch, d):
        x = tt(d); s = sum(np.sin(2 * np.pi * midi(m) * x) * np.exp(-x / 1.2) + .3 * np.sin(4 * np.pi * midi(m) * x) * np.exp(-x / .4) for m in ch)
        return s * .045 * np.minimum(1, x / .01)
    def sub(m, d):
        x = tt(d); return np.sin(2 * np.pi * midi(m - 24) * x) * np.minimum(1, np.minimum(x / .01, (d - x) / .05)) * .3
    K, S, Hh = kick(), snare(), hat()
    t = 0.0; k = 0
    while t < DUR:
        ch = prog[k % 4]; put(keys(ch, bar), t); put(keys(ch, bar), t + b * 2.5)
        put(sub(ch[0], b * 1.5), t); put(sub(ch[0], b * 1.0), t + b * 2.5)
        put(K, t); put(K, t + b * 2.5); put(S, t + b); put(S, t + b * 3)
        for h in range(8): put(Hh * (1.3 if h % 2 else .8), t + h * b / 2)
        t += bar; k += 1
    return out
m = music()
x = np.arange(N) / SR
g = np.ones(N) * .55; g[x < .3] = 0; g = np.convolve(g, np.ones(4410) / 4410, 'same')
add(m * g, 0, .7)

for i, t0 in enumerate(c['trans']):
    typ = c['types'][i % len(c['types'])]
    add(whoosh(.5), t0 - .15, .8, (-1) ** i * .3)
    if typ == 'glitch': add(glitch(), t0, .9)
    if typ in ('slab', 'push'): add(impact(), t0 + .25, .35)
for t0 in c['pops']: add(pop(), t0, .55, rs.uniform(-.3, .3))
for t0 in c['whoosh']: add(whoosh(.35), t0 - .1, .5)
for t0 in c['errors']: add(error(), t0, .5)
for t0 in c['stamps']: add(stampfx(), t0, .9)
for t0 in c['wins']: add(win(), t0, .75)
for a, b in c['counters']:
    tcur = a; step = .03
    while tcur < b: add(tick(), tcur, .5); step *= 1.12; tcur += step
add(riser(2.0), c['trans'][-1] - 2.0, .8)
def glass():
    out = np.zeros(int(SR * 1.2))
    for k in range(40):
        f = rs.uniform(2500, 9000); d = rs.uniform(.05, .3); x = tt(d); s0 = int(rs.uniform(0, .5) * SR)
        sig = np.sin(2 * np.pi * f * x) * np.exp(-x / (d / 3)) * rs.uniform(.05, .2); out[s0:s0 + len(sig)] += sig[:len(out) - s0]
    out[:int(.2 * SR)] += filt(noise(.2), 'highpass', 3000) * np.exp(-tt(.2) / .03) * .6
    return out
for t0 in c.get('glass', []): add(glass(), t0, .9); add(impact(), t0, 1.0)

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
fl = int(.5 * SR); mix[-fl:] *= np.linspace(1, 0, fl)[:, None]
mix /= np.max(np.abs(mix)) / .89
wavfile.write('bed.wav', SR, (mix * 32767).astype(np.int16)); print('ok', DUR)
