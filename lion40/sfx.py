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
# ---- LION SAVANNA ----
def roar(d=1.4, f=70):
    n = int(d * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.4 * np.sin(np.pi * t / d)) * (1 + 0.05 * np.sin(2 * np.pi * 9 * t))) / SR
    s = np.tanh(3 * np.sin(ph)) + 0.8 * bandpass(bandnoise(n, 100, 3000), 200, 1500)
    return lowpass(s, 1800) * np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - d * 0.6) * 5)
def growl(d=0.8):
    n = int(d * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 40, 600) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)), 400) * np.sin(np.pi * t / d)
def paw(g=1.0):
    n = int(0.2 * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 30, 700), 350) * np.exp(-t * 20) * g + bandpass(bandnoise(n, 1000, 4000), 1200, 3000) * np.exp(-t * 45) * 0.2 * g
def hoofs(g=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR; return bandpass(bandnoise(n, 300, 3000), 500, 1800) * np.exp(-t * 40) * g
def engine(d, f0=38, f1=60):
    n = int(d * SR); t = np.arange(n) / SR; f = np.interp(t, [0, d], [f0, f1]); ph = 2 * np.pi * np.cumsum(f) / SR
    return lowpass(np.sign(np.sin(ph)) * 0.6 + np.sin(2 * ph) * 0.4 + 0.3 * bandnoise(n, 50, 800), 700)
n = int(40 * SR); tt_ = np.arange(n) / SR
put(0, bandpass(bandnoise(n, 3000, 9000), 4000, 7000) * (0.5 + 0.5 * np.sin(tt_ * 31) ** 8), 0.03)
put(0, lowpass(bandnoise(n, 30, 1200), 400) * (0.6 + 0.4 * np.sin(tt_ * 0.4) ** 2), 0.08)
for tt in np.arange(0.15, 3.3, 0.33): put(tt, step(0.7), 0.1, rng.random() * 0.4 - 0.2)
n2 = int(1.2 * SR); put(2.5, bandpass(bandnoise(n2, 1500, 7000), 2000, 5000) * np.sin(np.pi * np.arange(n2) / n2), 0.12, -0.4)
put(3.6, growl(0.9), 0.35); put(4.3, roar(1.4, 65), 0.5)
# lion paws during the chase
for t0, t1 in ((5.2, 11.5), (12, 25.6), (33.4, 36.8)):
    for tt in np.arange(t0, t1, 0.21): put(tt + 0.04 * rng.random(), paw(0.7 + 0.5 * rng.random()), 0.16, rng.random() * 0.6 - 0.3)
for tt in (6.4, 9.0, 12.8, 16.2, 21.0, 23.6): put(tt, roar(0.9, 80 + 15 * rng.random()), 0.3, rng.random() * 0.6 - 0.3)
# runners
for t0, t1 in ((5.1, 11.55), (TLD := 19.95, 25.2)):
    for tt in np.arange(t0, t1, 0.17): put(tt, step(0.9), 0.14, rng.random() * 0.4 - 0.2)
# A dives into grass
put(7.6, whoosh(0.4, 300, 3000), 0.2); put(7.95, hit(0.3, 90), 0.3); n2 = int(0.9 * SR); put(7.95, bandpass(bandnoise(n2, 1000, 6000), 1500, 5000) * np.exp(-np.arange(n2) / SR * 4), 0.3); put(8.4, breath(1.2, 2), 0.12, -0.3)
# B climbs low tree, lion rears
for tt in (10.05, 10.3, 10.55): put(tt, scrape(0.2), 0.15, 0.3)
put(11.0, roar(1.2, 75), 0.4, 0.3); put(11.4, breath(1.2, 4), 0.14, 0.3)
# zebra herd
for tt in np.arange(8.5, 16.5, 0.09): put(tt + 0.03 * rng.random(), hoofs(0.6 + 0.6 * rng.random()), 0.12 * min(1, (tt - 8.5) / 1.5), rng.random() - 0.5)
put(11.55, whoosh(0.4, 300, 3000), 0.25); put(12.0, hit(0.3, 130), 0.4)
# giraffe
put(15.3, whoosh(0.4, 300, 3000), 0.25); put(15.75, hit(0.35, 110), 0.4)
for tt in np.arange(15.8, 17.3, 0.6): put(tt, hit(0.4, 55), 0.3)
for tt in np.arange(15.85, 17.3, 0.2): put(tt, step(0.6), 0.12)
# branch swing
put(17.3, whoosh(0.4, 300, 3500), 0.3); put(17.75, hit(0.25, 170), 0.4); n2 = int(0.7 * SR); put(17.75, bandpass(bandnoise(n2, 1500, 7000), 2000, 6000) * np.exp(-np.arange(n2) / SR * 5), 0.25)
for a in (17.9, 18.45, 19.0): put(a, whoosh(0.5, 200, 2500), 0.25)
put(18.4, growl(0.8), 0.35); put(19.4, whoosh(0.5, 300, 3500), 0.25); put(19.95, hit(0.3, 100), 0.4)
# rock climb + surrounded
for tt in (25.25, 25.5, 25.75, 26.0): put(tt, scrape(0.25), 0.2)
for i, tt in enumerate((26.8, 27.2, 27.6, 28.0, 28.4)): put(tt, roar(1.0, 70 + 8 * i), 0.35, (i - 2) * 0.3)
for tt in (28.7, 29.8, 31.0, 32.1, 30.4): put(tt, roar(0.7, 90), 0.32, rng.random() - 0.5); put(tt + 0.15, scrape(0.3), 0.25)
for tt in np.arange(27.0, 32.7, 0.6): put(tt, growl(0.7), 0.18, rng.random() - 0.5)
for tt in np.arange(27.0, 32.7, 0.9): put(tt, breath(0.8, int(tt * 3)), 0.1)
# jeep engine approaching
m = int(5.8 * SR); put(27.0, engine(5.8, 34, 52) * np.linspace(0.05, 1, m) ** 2, 0.28)
put(32.3, blip(420, 0.25), 0.25); put(32.6, blip(420, 0.35), 0.25)
put(33.0, whoosh(0.5, 300, 3500), 0.3); put(33.6, hit(0.4, 100), 0.55); put(33.6, clank(1) if 'clank' in dir() else hit(0.2, 400), 0.25)
m = int(6.4 * SR); put(33.6, engine(6.4, 50, 85), 0.3)
put(36.2, roar(1.6, 60), 0.4); put(37.4, hit(0.3, 140), 0.25); put(36.0, breath(2, 6), 0.2)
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
