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
# ---- EAGLE CLIFFS ----
def screech(d=1.0, f0=2600, seed=0):
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1.05 - 0.35 * t / d) * (1 + 0.04 * np.sin(2 * np.pi * 28 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.5 * np.sin(2 * ph + 0.3) + 0.25 * np.sin(3 * ph) + 0.4 * bandpass(bandnoise(n, 1500, 9000), 1800, 7000)
    return np.tanh(1.6 * s) * np.minimum(1, t / 0.03) * np.exp(-np.maximum(0, t - d * 0.3) * 3.2)
def flap(g=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 40, 1500), 600) * np.sin(np.pi * t / 0.35) ** 2 * g + bandpass(bandnoise(n, 800, 4000), 900, 3000) * np.exp(-t * 20) * 0.3 * g
def flutter(d, rate=14, seed=0):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(bandnoise(n, 200, 5000), 300, 3500) * (0.45 + 0.55 * np.abs(np.sin(np.pi * rate * t + 2 * np.sin(t * 3)))) ** 2
def creak(d=0.4, f=110):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(np.sign(np.sin(2 * np.pi * (f + 60 * t / d) * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)), 300, 2500) * np.sin(np.pi * t / d)
# wind at altitude
n = int(40 * SR); w = bandpass(bandnoise(n, 150, 3000), 250, 1600) * (0.55 + 0.45 * np.sin(np.linspace(0, 17, n)) ** 2); w[int(37.3 * SR):] *= np.linspace(1, 0.3, n - int(37.3 * SR)); put(0, w, 0.1)
for tt in np.arange(0.15, 3.3, 0.3): put(tt + 0.03 * rng.random(), step(0.7), 0.1, rng.random() * 0.6 - 0.3)
# eagle cries
for tt, f, d in ((0.6, 2300, 0.9), (3.4, 2700, 1.0), (7.6, 2600, 0.8), (10.9, 2800, 0.7), (19.7, 2700, 0.8), (22.1, 2900, 1.0), (23.4, 3100, 1.3), (31.3, 2600, 1.0), (36.8, 2400, 1.2)):
    put(tt, screech(d, f, int(tt)), 0.32 if tt > 1 else 0.12, 0.2)
# flaps when close
for t0, t1, per, g in ((4.4, 5.6, 0.95, 0.8), (7.0, 8.4, 0.9, 1.0), (11.1, 12.0, 0.9, 0.7), (19.9, 20.8, 0.95, 0.7), (21.8, 23.35, 0.72, 1.0), (23.35, 24.7, 0.55, 1.1), (33.4, 34.6, 0.9, 0.7)):
    for tt in np.arange(t0, t1, per): put(tt, flap(g), 0.6, 0.2)
# dives
put(3.8, whoosh(0.55, 200, 3500), 0.5); put(4.3, crunch(1), 0.3); put(4.3, hit(0.4, 80), 0.3)
put(7.5, whoosh(0.7, 150, 2000), 0.5); n = int(1.0 * SR); put(7.6, bandpass(bandnoise(n, 200, 3000), 300, 1500) * np.sin(np.pi * np.arange(n) / n), 0.3)
put(10.7, whoosh(0.45, 200, 3000), 0.4); put(11.0, scrape(0.6), 0.45); put(11.05, crunch(3), 0.3)
put(19.5, whoosh(0.5, 200, 3000), 0.45); put(32.9, whoosh(0.6, 200, 3500), 0.5); put(33.35, crunch(5), 0.4); put(33.35, hit(0.5, 70), 0.4)
# runners and crawl
for t0, t1 in ((5.1, 8.2), (12.4, 12.95), (15.5, 16.75), (21.45, 22.3), (23.6, 25.45), (33.0, 33.25)):
    for tt in np.arange(t0, t1, 0.18): put(tt, step(0.9), 0.14, rng.random() * 0.4 - 0.2)
for tt in np.arange(8.2, 9.0, 0.35): put(tt, step(0.5), 0.1)
for tt in np.arange(9.0, 12.4, 0.27): put(tt, scrape(0.2), 0.08, rng.random() * 0.4 - 0.2)
for tt in np.arange(9.0, 12.4, 0.9): put(tt, breath(1.4, int(tt * 3)), 0.12)
# A blown off: gust + fading fall whoosh
put(8.3, whoosh(1.0, 2500, 300), 0.35, 0.3); put(8.25, crunch(2), 0.15)
# B frozen: scared breathing
for tt in np.arange(13.6, 16.5, 0.6): put(tt, breath(0.8, int(tt * 7)), 0.08, -0.4)
# ledge jumps
for a, b in ((12.95, 13.55), (13.55, 14.15), (14.15, 14.75), (14.75, 15.35)): put(a, whoosh(0.25, 400, 3000), 0.12); put(a + 0.47, hit(0.25, 110), 0.35); put(a + 0.47, crunch(int(a * 10)), 0.15)
# ladder
put(16.75, whoosh(0.4, 300, 3000), 0.2); put(17.2, thud := hit(0.3, 120), 0.35)
for tt in (17.25, 17.75, 18.4, 19.1, 20.0, 20.6): put(tt, creak(0.45, 90 + 30 * rng.random()), 0.15)
for tt in np.arange(17.65, 20.9, 0.35): put(tt, tick(), 0.05)
put(20.9, whoosh(0.3, 300, 2000), 0.15); put(21.3, hit(0.3, 100), 0.35); put(21.3, crunch(9), 0.15)
# dust throw
put(22.3, scrape(0.3), 0.2); put(22.6, crunch(11), 0.15); put(23.05, whoosh(0.35, 600, 5000), 0.35); n = int(0.8 * SR); put(23.3, bandpass(bandnoise(n, 2000, 9000), 2500, 8000) * np.exp(-np.arange(n) / SR * 4), 0.3)
# low point
for tt in np.arange(26.5, 32.7, 0.75): put(tt, hit(0.3, 48), 0.4); put(tt + 0.2, hit(0.3, 48), 0.28)
n = int(2.0 * SR); put(30.7, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.12); put(32.4, breath(2.5, 5), 0.25)
# jacket
put(29.4, flutter(1.0, 8), 0.06); n = int(3.3 * SR); put(30.4, flutter(3.3, 10) * np.minimum(1, np.arange(n) / SR / 0.4), 0.1)
put(33.25, whoosh(0.5, 300, 4000), 0.3); put(33.65, hit(0.25, 150), 0.25); put(33.65, flutter(3.7, 16, 2) * np.minimum(1, (3.7 - np.arange(int(3.7 * SR)) / SR) / 0.4), 0.22)
put(37.3, hit(0.4, 90), 0.4); put(37.35, crunch(12), 0.2)
# valley: birds + stream
n = int(5 * SR); put(35.0, bandpass(bandnoise(n, 1500, 6000), 2000, 5000) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 9)) * np.minimum(1, np.arange(n) / SR / 2), 0.04)
for i, tt in enumerate(np.arange(37.5, 39.6, 0.45)): put(tt, blip(3200 + 800 * rng.random(), 0.06), 0.05, rng.random() - 0.5)
put(38.4, breath(2, 6), 0.22)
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
