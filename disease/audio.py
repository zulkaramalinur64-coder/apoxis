# Музыка и эффекты для «Танцевальной чумы» по cues.json (из ep_dance.js)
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
def pluck(f, d=.6, br=.996):
    n = int(SR * d); p = max(2, int(SR / f)); buf = rs.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = br * .5 * (buf[i % p] + buf[(i + 1) % p])
    return out * .35
PL = {}
def pl(m, d=.5):
    if (m, d) not in PL: PL[(m, d)] = pluck(midi(m), d)
    return PL[(m, d)]
def disco_mask():
    g = np.zeros(N)
    for a, b in c['disco']: g[int(a * SR):int(b * SR)] = 1
    return np.convolve(g, np.ones(2205) / 2205, 'same')
def music():
    bpm = 132; b = 60 / bpm; out = np.zeros(N); dsc = np.zeros(N)
    def put(o, sig, t0):
        i = int(t0 * SR)
        if 0 <= i < N: o[i:i + len(sig)] += sig[:N - i]
    tamb = lambda: (filt(noise(.12), 'highpass', 6000) * np.exp(-tt(.12) / .03) * .25)
    drum = lambda: (lambda x: np.sin(2 * np.pi * (70 + 60 * np.exp(-x / .02)) * x) * np.exp(-x / .12) * .55)(tt(.3))
    # джига в ре-дорийском: 6/8, мелодия по восьмым
    mel = [62, 65, 69, 67, 65, 64, 62, 64, 65, 67, 69, 72, 74, 72, 69, 67, 65, 64, 65, 64, 62, 60, 62, 64,
           69, 67, 65, 64, 65, 67, 69, 72, 69, 67, 65, 64, 62, 65, 64, 62, 60, 57, 62, 62, 64, 65, 64, 62]
    t = 0.0; k = 0; e = b / 2  # восьмая
    while t < DUR:
        m = mel[k % len(mel)]
        if k % 6 in (0, 3): put(out, drum(), t)
        put(out, tamb() * (1.3 if k % 3 == 0 else .6), t)
        put(out, pl(m, .45) * (1 if k % 3 == 0 else .7), t)
        if k % 6 == 0:
            root = 50 if (k // 12) % 2 == 0 else 48
            put(out, pl(root, 1.2) * .8, t); put(out, pl(root + 7, 1.2) * .5, t)
        t += e; k += 1
    # дрон
    x = np.arange(N) / SR
    out += (np.sin(2 * np.pi * midi(38) * x) + .5 * np.sin(2 * np.pi * midi(45) * x)) * .05 * (1 + .3 * np.sin(x * 1.3))
    # диско: 4 на пол, 120
    bd = 60 / 120; kick = (lambda x: np.sin(2 * np.pi * (50 + 120 * np.exp(-x / .025)) * x) * np.exp(-x / .16) * .9)(tt(.35))
    clap = filt(noise(.18), 'bandpass', [1000, 5000]) * np.exp(-tt(.18) / .04) * .45
    oh = filt(noise(.12), 'highpass', 7000) * np.exp(-tt(.12) / .05) * .2
    bassn = [38, 50, 38, 50, 41, 53, 43, 55]
    def saw(f, d): xx = tt(d); return filt(2 * ((xx * f) % 1) - 1, 'lowpass', 900) * np.minimum(1, (d - xx) / .02) * .22
    def chord(ms, d): xx = tt(d); return sum(filt(2 * ((xx * midi(mm)) % 1) - 1, 'lowpass', 2500) for mm in ms) * np.exp(-xx / .15) * .06
    for a, bb in c['disco']:
        t = a; k = 0
        while t < bb + .5:
            put(dsc, kick, t)
            if k % 2: put(dsc, clap, t)
            put(dsc, oh, t + bd / 2)
            put(dsc, saw(midi(bassn[k % 8]), bd / 2 - .01), t); put(dsc, saw(midi(bassn[k % 8] + 12), bd / 2 - .01), t + bd / 2)
            if k % 2 == 1: put(dsc, chord([62, 65, 69, 72], .3), t + bd / 2)
            t += bd; k += 1
    msk = disco_mask()
    return out * (1 - msk * .9), dsc * msk
jig, dsc = music()
x = np.arange(N) / SR
g = np.ones(N) * .6; g[x < .25] = 0
# мрачнее на «стало хуже»
for a, b in [(c['trans'][6] - .1, c['trans'][7])]: g[int(a * SR):int(b * SR)] = .3
g = np.convolve(g, np.ones(4410) / 4410, 'same')
add(jig * g, 0, .75); add(dsc, 0, .7)

for i, t0 in enumerate(c['trans']):
    typ = c['types'][i % len(c['types'])]
    add(whoosh(.5), t0 - .15, .8, (-1) ** i * .3)
    if typ == 'glitch': add(glitch(), t0, .9)
    if typ in ('slab', 'push'): add(impact(), t0 + .25, .35)
for t0 in c['pops']: add(pop(), t0, .45, rs.uniform(-.3, .3))
for t0 in c['whoosh']: add(whoosh(.35), t0 - .1, .5)
for t0 in c['errors']: add(error(), t0, .45)
for t0 in c['stamps']: add(stampfx(), t0, .85)
for t0 in c['wins']: add(win(), t0, .75)
for t0 in c['ticks']: add(tick(), t0, .7, rs.uniform(-.2, .2))
for t0 in c['thuds']: add(impact(), t0, .5)
for t0 in c['bells']: add(bell(392, 2.5) + bell(196, 2.5) * .7, t0, .9)
add(riser(1.5), c['disco'][0][0] - 1.5, .6)

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
fl = int(.5 * SR); mix[-fl:] *= np.linspace(1, 0, fl)[:, None]
mix /= np.max(np.abs(mix)) / .89
wavfile.write('bed.wav', SR, (mix * 32767).astype(np.int16)); print('ok', DUR)
