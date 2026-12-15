"""Synthesize sound effects for Zombies (30 s) and mix them with the music.
usage: python3 sfx.py music.wav out.wav"""
import sys, wave
import numpy as np

SR = 44100
DUR = 40.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
fx = np.zeros((N, 2))
duck = np.ones(N)  # music gain envelope


def bandnoise(n, lo, hi):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def env(n, a, d, shape=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * shape / max(d, 1e-4))
    return e


def put(t0, sig, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    fx[i:i + len(sig), 0] += sig * l * 1.414
    fx[i:i + len(sig), 1] += sig * r * 1.414


def duck_at(t0, t1, g, fade=0.08):
    i0, i1, fd = int(t0 * SR), int(t1 * SR), int(fade * SR)
    seg = np.full(i1 - i0, g)
    seg[:fd] = np.linspace(1, g, fd)[: len(seg[:fd])]
    seg[-fd:] = np.minimum(seg[-fd:], np.linspace(g, 1, fd)[-len(seg[-fd:]):])
    duck[i0:i1] = np.minimum(duck[i0:i1], seg)


def tone(freq, dur, harm=(1, 0.3, 0.1)):
    t = np.arange(int(dur * SR)) / SR
    return sum(a * np.sin(2 * np.pi * freq * (k + 1) * t) for k, a in enumerate(harm))

def whoosh(dur, lo=300, hi=3000):
    n = int(dur * SR)
    x = bandnoise(n, lo, hi)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return x * e

def hit(dur=0.5, f0=70):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 2.5 * np.exp(-t * 30))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return s * env(n, 0.002, dur, 5) + bandnoise(n, 1000, 6000) * env(n, 0.001, 0.05, 5) * 0.3


def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))

def tick():
    n = int(0.05 * SR)
    return bandnoise(n, 2500, 7000) * env(n, 0.0005, 0.03, 6)


def lowpass2(x, fc):
    return lowpass(x, fc)

def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))

def laugh(f0=210, n_ha=5, rate=0.19, seed=0):
    """synthetic 'ha-ha-ha': glottal saw through vowel formants with breathy onsets"""
    r = np.random.default_rng(seed); dur = n_ha * rate + 0.25; n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1.12 - 0.22 * t / dur) * (1 + 0.03 * np.sin(2 * np.pi * 6 * t))
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    v = bandpass(saw, 650, 1350) * 1.0 + bandpass(saw, 2300, 2900) * 0.35 + bandpass(saw, 150, 400) * 0.4
    h = bandnoise(n, 900, 5000)
    e = np.zeros(n); eh = np.zeros(n)
    for k in range(n_ha):
        s0 = k * rate + r.random() * 0.02; a = np.clip((t - s0) / 0.012, 0, 1) * np.exp(-np.clip(t - s0, 0, None) / 0.07) * (t >= s0)
        e += a * (1 - 0.1 * k); eh += np.clip((t - s0 + 0.03) / 0.01, 0, 1) * np.exp(-np.clip(t - s0 + 0.03, 0, None) / 0.03) * (t >= s0 - 0.03)
    y = v * e + h * eh * 0.25
    return y / (np.abs(y).max() + 1e-9)

def clank(f=1650):
    n = int(0.7 * SR); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in ((1, 1, 9), (2.76, 0.5, 14), (5.4, 0.25, 22)))
    return y + bandnoise(n, 2000, 8000) * env(n, 0.0005, 0.02, 5) * 0.5

def breath(strain=1.0, seed=0):
    n = int(0.35 * SR); x = bandnoise(n, 250, 1400) * np.sin(np.linspace(0, np.pi, n)) ** 2
    g = np.sin(2 * np.pi * 120 * np.arange(n) / SR) * np.sin(np.linspace(0, np.pi, n)) ** 3 * 0.35 * strain
    return x * 0.8 + g


def cricket():
    n = int(0.6 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 4600 * t)
    m = np.zeros(n)
    for c in range(3):
        for p in range(4):
            s0 = c * 0.19 + p * 0.022; m += np.clip((t - s0) / 0.002, 0, 1) * np.exp(-np.clip(t - s0, 0, None) / 0.008) * (t >= s0)
    return y * m


def step(g=1.0):
    n = int(0.08 * SR); return lowpass(bandnoise(n, 80, 2500), 1200) * env(n, 0.002, 0.035, 3) * g

def paw():
    n = int(0.1 * SR); return lowpass(bandnoise(n, 40, 600), 300) * env(n, 0.002, 0.05, 3) * 1.6

def growl(dur=0.7, f0=70, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    am = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (28 + 8 * r.random()) * t))
    src = bandnoise(n, 60, 1800) * am + 0.4 * np.sin(2 * np.pi * f0 * t * (1 + 0.1 * np.sin(5 * t)))
    return bandpass(src, 90, 1400) * np.sin(np.linspace(0, np.pi, n)) ** 0.7

def pant(dur=2.0):
    n = int(dur * SR); t = np.arange(n) / SR; return bandpass(bandnoise(n, 400, 4000), 600, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.2 * t)) ** 3

def stamp():
    a = clank(900) * 0.3; b = hit(0.3, 120) * 0.8; a[:len(b)] += b; return a


def rotor(dur, f=17.0):
    n = int(dur * SR); t = np.arange(n) / SR
    chop = (0.5 + 0.5 * np.sin(2 * np.pi * f * t)) ** 6
    return lowpass(bandnoise(n, 40, 2500), 900) * (0.25 + chop) + 0.3 * np.sin(2 * np.pi * 55 * t) * chop

def squish():
    n = int(0.35 * SR); t = np.arange(n) / SR
    return bandpass(bandnoise(n, 150, 2000), 200, 1200) * env(n, 0.005, 0.15, 2) * (1 + 0.5 * np.sin(2 * np.pi * 30 * t))

def scrape(dur=0.7):
    n = int(dur * SR); return bandpass(bandnoise(n, 300, 6000), 800, 5000) * np.sin(np.linspace(0, np.pi, n)) ** 0.5

def crunch(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(0.5 * SR))
    for k in range(6):
        c = hit(0.12, 150 + 200 * r.random()) * 0.6; o = int(r.random() * 0.35 * SR); out[o:o + len(c)] += c[:len(out) - o]
    return out

def moan(dur=1.2, f0=95, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.25 * np.sin(2 * np.pi * (0.6 + r.random()) * t) - 0.15 * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 9)) + 0.4 * bandnoise(n, 100, 2500)
    return bandpass(src, 200, 1100) * np.sin(np.linspace(0, np.pi, n)) ** 0.8

def crackle(dur, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); out = lowpass(bandnoise(n, 100, 2000), 400) * 0.3
    for k in range(int(dur * 14)):
        o = int(r.random() * (n - 900)); out[o:o + 600] += bandnoise(600, 2000, 8000) * env(600, 0.0005, 0.004, 3) * r.random()
    return out

def shutter():
    a = hit(0.05, 2000) * 0.5; return np.concatenate([a, np.zeros(2500), a])

# --- SAME PAYCHECK events ---
def sine(f0, f1, dur):
    n = int(dur * SR); f = np.linspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def blip(f, dur=0.08):
    s = sine(f, f, dur); return s * env(len(s), 0.003, dur * 0.9)
def coin():   # bright "cha-ching" for gains
    a = blip(1975, 0.09); b = blip(2637, 0.35) * np.exp(-np.arange(int(0.35 * SR)) / SR * 6)
    out = np.zeros(int(0.5 * SR)); out[:len(a)] += a; o = int(0.08 * SR); out[o:o + len(b)] += b
    n = int(0.06 * SR); out[:n] += bandnoise(n, 3000, 9000) * env(n, 0.002, 0.05) * 0.4; return out
def buy():    # dull "swipe + down beep" for spending
    a = blip(880, 0.07); b = blip(587, 0.12); out = np.zeros(int(0.3 * SR)); out[:len(a)] += a; o = int(0.1 * SR); out[o:o + len(b)] += b
    n = int(0.12 * SR); out[:n] += bandnoise(n, 1500, 6000) * env(n, 0.01, 0.1) * 0.3; return out
def declined():
    out = np.zeros(int(0.9 * SR))
    for k in range(3): s = sine(160, 150, 0.18); s = np.sign(s) * 0.5 + s * 0.5; o = int(k * 0.24 * SR); out[o:o + len(s)] += s * env(len(s), 0.005, 0.17)
    return out
def ping():
    a = blip(1320, 0.06); b = blip(1760, 0.16); out = np.zeros(int(0.3 * SR)); out[:len(a)] += a; o = int(0.07 * SR); out[o:o + len(b)] += b; return out
# ---- BOAR MOUNTAIN ----
def grunt(d=0.35, f0=95, seed=0):
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.3 * np.sin(np.pi * t / d)) * (1 + 0.05 * r.standard_normal())
    ph = 2 * np.pi * np.cumsum(f) / SR; s = np.sign(np.sin(ph)) * 0.6 + np.sin(2 * ph) * 0.4; s = bandpass(s + 0.5 * bandnoise(n, 100, 2000), 120, 1600)
    return np.tanh(2 * s) * np.sin(np.pi * t / d) ** 0.7
def squeal(d=0.6, f0=900, seed=0):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.5 * np.sin(np.pi * t / d)) * (1 + 0.03 * np.sin(2 * np.pi * 40 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2 * (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.3 * bandpass(bandnoise(n, 800, 5000), 1000, 4000))) * np.sin(np.pi * t / d)
def hoof(g=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 30, 800), 350) * np.exp(-t * 30) * g + bandpass(bandnoise(n, 600, 3000), 700, 2500) * np.exp(-t * 60) * 0.3 * g
def splint(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(0.9 * SR))
    for k in range(14): i = int(r.random() * 0.6 * SR); n = int(0.05 * SR); out[i:i + n] += bandpass(bandnoise(n, 800, 7000), 1000, 5000) * np.exp(-np.arange(n) / SR * 80) * (0.5 + r.random())
    return out
def squish(d=0.3):
    n = int(d * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 60, 2000), 900) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t))
# wind + birds on the mountain
n = int(40 * SR); w = bandpass(bandnoise(n, 120, 2500), 200, 1200) * (0.55 + 0.45 * np.sin(np.linspace(0, 11, n)) ** 2); put(0, w, 0.07)
for i, tt in enumerate(np.arange(0.4, 4.2, 0.7)): put(tt, blip(3000 + 900 * rng.random(), 0.07), 0.04, rng.random() - 0.5)
for tt in np.arange(0.15, 3.3, 0.3): put(tt + 0.03 * rng.random(), step(0.7), 0.1, rng.random() * 0.6 - 0.3)
# bushes shake + emerge
n = int(1.6 * SR); put(2.6, bandpass(bandnoise(n, 1500, 8000), 2000, 6000) * (0.5 + 0.5 * np.abs(np.sin(np.arange(n) / SR * 20))) * np.linspace(0.3, 1, n), 0.2, -0.4)
put(3.3, grunt(0.4, 90, 1), 0.25, -0.4); put(4.0, grunt(0.5, 80, 2), 0.35, -0.4); put(4.4, squeal(0.7, 800, 3), 0.3, -0.3); put(4.4, crunch(1), 0.3)
# stampede: hooves + grunts
n = int(21 * SR); put(5.0, lowpass(bandnoise(n, 20, 300), 110) * np.clip(np.arange(n) / SR / 1.5, 0, 1) * np.clip((21 - np.arange(n) / SR) / 1.5, 0, 1), 0.35)
for tt in np.arange(5.0, 26.0, 0.09): put(tt + 0.03 * rng.random(), hoof(0.5 + 0.5 * rng.random()), 0.16, rng.random() * 0.8 - 0.4)
for tt in np.arange(5.4, 26.0, 0.55): put(tt + 0.2 * rng.random(), grunt(0.3 + 0.2 * rng.random(), 80 + 40 * rng.random(), int(tt * 10)), 0.2, rng.random() * 0.8 - 0.4)
for tt in (6.8, 9.2, 13.0, 17.5, 21.0, 24.6): put(tt, squeal(0.5, 900 + 300 * rng.random(), int(tt)), 0.18, rng.random() - 0.5)
# runners
for t0, t1 in ((5.1, 11.55), (22.8, 24.85)):
    for tt in np.arange(t0, t1, 0.17): put(tt, step(0.9), 0.14, rng.random() * 0.4 - 0.2)
# A slips, B knocked aside
put(7.7, scrape(0.5), 0.35); put(7.9, hit(0.4, 90), 0.4); put(8.1, hit(0.3, 110), 0.25); put(8.9, breath(1.4, 3), 0.15, -0.3)
put(10.75, whoosh(0.3, 300, 3000), 0.2); put(11.05, hit(0.4, 90), 0.4); put(11.1, crunch(2), 0.25); put(11.5, breath(1.4, 4), 0.15, 0.3)
# log ride
put(11.55, whoosh(0.3, 300, 3000), 0.2); put(12.0, hit(0.4, 120), 0.4)
n = int(7.4 * SR); t = np.arange(n) / SR; put(12.0, (lowpass(bandnoise(n, 40, 1500), 500) * 0.8 + bandpass(bandnoise(n, 800, 5000), 1000, 3500) * 0.3) * (0.6 + 0.4 * t / 7.4), 0.3)
TR_ = [14.43, 16.44]
for r in TR_: put(r - 0.35, whoosh(0.4, 300, 3000), 0.25); put(r + 0.38, hit(0.4, 100), 0.5); put(r + 0.38, crunch(int(r * 10)), 0.2)
put(19.05, hit(0.6, 70), 0.6); put(19.05, splint(5), 0.6); put(19.1, crunch(7), 0.35)
# mud slide
put(19.4, whoosh(0.5, 300, 3500), 0.3); put(19.85, squish(0.4), 0.5); put(19.85, hit(0.4, 80), 0.35)
n = int(2.95 * SR); t = np.arange(n) / SR; put(19.9, lowpass(bandnoise(n, 50, 2500), 1100) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, (2.95 - t) / 0.3), 0.35)
for tt in np.arange(20.0, 22.8, 0.35): put(tt, squish(0.2), 0.15, rng.random() - 0.5)
# tree
put(24.85, whoosh(0.3, 300, 3000), 0.2); put(25.25, hit(0.25, 160), 0.3); put(25.3, scrape(0.3), 0.2)
for tt in (25.8, 26.1): put(tt, scrape(0.25), 0.15)
# low point: grunts around, rams, cracks
for tt in np.arange(26.5, 32.7, 0.6): put(tt + 0.2 * rng.random(), grunt(0.35, 75 + 30 * rng.random(), int(tt * 13)), 0.18, rng.random() - 0.5)
for r in (28.7, 29.6, 30.5, 31.3, 32.1): put(r, hit(0.5, 55), 0.6); put(r, crunch(int(r * 3)), 0.25); put(r + 0.05, splint(int(r)), 0.12)
def crack(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(0.5 * SR))
    for k in range(8): i = int(r.random() * 0.3 * SR); n = int(0.03 * SR); out[i:i + n] += bandpass(bandnoise(n, 1500, 9000), 2000, 7000) * np.exp(-np.arange(n) / SR * 120)
    return out
put(30.8, crack(1), 0.6); put(32.0, crack(2), 0.7)
for tt in np.arange(26.6, 32.7, 0.75): put(tt, hit(0.3, 48), 0.3)
n = int(2.0 * SR); put(30.7, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.1); put(32.3, breath(2.3, 5), 0.25)
# final jump + branch break
put(33.0, whoosh(0.4, 300, 3500), 0.3); put(33.2, crack(3), 0.8); put(33.2, splint(9), 0.4); put(33.45, hit(0.25, 160), 0.3); put(33.8, hit(0.8, 50), 0.5); put(33.8, crunch(11), 0.3)
for tt in (33.9, 34.3, 34.8): put(tt, squeal(0.5, 1000, int(tt * 3)), 0.2, rng.random() - 0.5)
for tt in np.arange(35.0, 39.5, 0.7): put(tt + 0.2 * rng.random(), grunt(0.35, 70 + 30 * rng.random(), int(tt * 17)), 0.12, rng.random() - 0.5)
for k in range(12): put(35.4 + k * 0.22, tick(), 0.06)
put(36.0, breath(2, 6), 0.2)
# drops
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
for a, b in ((4.78, 5.0), (32.78, 33.0)):
    i0, i1 = int(a * SR), int(b * SR); fx[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None] ** 4
i0 = int(39.2 * SR); fx[i0:] *= np.linspace(1, 0, len(fx) - i0)[:, None] ** 2
# ---- mix ----
with wave.open(sys.argv[1]) as w:
    raw = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    ch = w.getnchannels()
music = raw.reshape(-1, ch)
if ch == 1:
    music = np.repeat(music, 2, 1)
music = music[:N]
if len(music) < N:
    music = np.vstack([music, np.zeros((N - len(music), 2))])
mix = music * 0.72 * duck[:, None] + fx * 0.85
peak = np.abs(mix).max()
ax = np.abs(mix); th = 0.8
mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th))))
mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok peak', round(float(peak), 3))
