"""Synthesize sound effects for Exam (60 s) and mix them with the music.
usage: python3 sfx.py music.wav out.wav"""
import sys, wave
import numpy as np

SR = 44100
DUR = 60.0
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


def scribble(dur, rate=1.0, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    am = (0.5 + 0.5 * np.sin(2 * np.pi * (6 + 3 * rate) * t + 3 * np.sin(2 * np.pi * 1.3 * t))) ** 2 * (0.6 + 0.4 * (r.random(n // 2000 + 1).repeat(2000)[:n]))
    return bandpass(bandnoise(n, 1500, 9000), 2500, 7000) * am

def page():
    n = int(0.35 * SR); return bandpass(bandnoise(n, 800, 8000), 1500, 6000) * np.sin(np.linspace(0, np.pi, n)) ** 2

def crumple(seed=0):
    r = np.random.default_rng(seed); n = int(0.4 * SR); out = np.zeros(n)
    for k in range(14):
        c = bandpass(bandnoise(int(0.02 * SR), 1000, 8000), 1500, 7000) * env(int(0.02 * SR), 0.001, 0.01, 2); o = int(r.random() * (n - len(c))); out[o:o + len(c)] += c * (0.5 + r.random())
    return out

def ding(f=1320):
    return tone(f, 1.2, (1, 0.4, 0.15)) * env(int(1.2 * SR), 0.003, 0.5, 2)

def buzzer():
    n = int(0.7 * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * 110 * t)) * 0.4 * env(n, 0.01, 0.5, 1.5) + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.3 * env(n, 0.01, 0.5, 1.5)

def snore(dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 60, 1200), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 45 * t)) * np.sin(np.linspace(0, np.pi, n)) ** 2

def buzz():
    n = int(0.5 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 180 * t) * (np.sin(2 * np.pi * 8 * t) > 0) * 0.5

def clap(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(3.5 * SR))
    for k in range(60):
        c = bandpass(bandnoise(int(0.03 * SR), 600, 6000), 800, 4000) * env(int(0.03 * SR), 0.001, 0.012, 2); o = int(r.random() * (len(out) - len(c))); out[o:o + len(c)] += c * (0.4 + 0.6 * r.random())
    return out

def stamp():
    a = clank(900) * 0.3; b = hit(0.3, 120) * 0.8; a[:len(b)] += b; return a

def riser(dur):
    n = int(dur * SR); return bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2

# room tone
n = int(24 * SR); put(0, lowpass(bandnoise(n, 60, 800), 300), 0.04)
# clock ticks during the exam
for tt in np.arange(0.5, 11.7, 0.5): put(tt, tick(), 0.12)
# pencils of the three students
for i, pan in enumerate([-0.4, 0.0, 0.4]):
    put(0.2, scribble(11.5, 1.0, i), 0.05, pan)
    for tt in (3.1 + i * 1.9, 8.0 + i * 1.3): put(tt, page(), 0.12, pan)
# EGO: cocky, phone, sleeps
put(1.6, laugh(230, 3, 0.16, 1), 0.18, 0.3)
for tt in (5.0, 6.4, 7.8): put(tt, buzz(), 0.08, 0.3)
put(9.0, snore(1.3), 0.25, 0.3); put(10.5, snore(1.2), 0.25, 0.3)
put(11.2, buzzer() * 0.6, 0.3)  # time's up
# results
for tt in (12.25, 12.95, 13.65): put(tt, stamp(), 0.4); put(tt + 0.05, ding(1320 if tt != 12.95 else 1100), 0.25)
put(15.0, hit(0.9, 50), 0.85); put(15.0, buzzer(), 0.5); put(15.0, stamp(), 0.5)
put(15.3, laugh(210, 5, 0.18, 2), 0.3, -0.4); put(15.45, laugh(260, 5, 0.17, 3), 0.28, 0.0); put(15.6, laugh(190, 4, 0.2, 4), 0.3, 0.4)
put(16.9, breath(1.6, 5), 0.25, 0.3)
put(22.0, whoosh(1.5, 200, 2000)[::-1], 0.15)
# study montage
n = int(20 * SR); put(24, lowpass(bandnoise(n, 60, 600), 250), 0.05)
for tt in np.arange(24.0, 43.7, 1.0): put(tt, tick(), 0.08)
put(24.0, whoosh(0.5, 300, 6000), 0.2); put(24.6, whoosh(0.4, 400, 4000), 0.2); put(25.25, hit(0.25, 160), 0.25, -0.5)
put(25.3, scribble(1.3, 0.7, 5), 0.07); put(27.8, scribble(0.8, 0.7, 6), 0.07)
put(26.7, breath(1.0, 7), 0.2)
for tt in (28.6, 29.5, 30.4): put(tt, page(), 0.18)
for g, tt in [('F', 28.9), ('D', 30.4), ('C', 32.6), ('B', 34.6), ('A', 40.0)]: put(tt, hit(0.15, 220), 0.25); put(tt, clank(2400) * 0.2, 0.12)
put(31.0, scribble(5.0, 1.8, 8), 0.08)
for tt in (32.0, 33.2, 34.4): put(tt, crumple(int(tt)), 0.3); put(tt + 0.25, whoosh(0.3, 500, 4000), 0.12)
for tt in np.arange(32.0, 36.0, 0.5): put(tt, whoosh(0.25, 800, 6000), 0.05)
put(36.0, scribble(1.2, 0.6, 9), 0.06)
put(37.6, snore(0.9), 0.22)
put(38.6, hit(0.3, 130), 0.4); put(38.6, whoosh(0.2, 600, 6000), 0.2)
for tt in (38.95, 39.05): put(tt, hit(0.08, 400), 0.35)
put(39.4, scribble(1.6, 1.2, 10), 0.07)
put(41.2, hit(0.2, 90), 0.2); put(41.0, riser(2.75), 0.17)
# retest
put(44.0, scribble(4.6, 2.2, 11), 0.11)
for tt in (45.2, 46.7, 48.2): put(tt, hit(0.4, 60), 0.4)
put(48.7, hit(0.15, 300), 0.2)
put(50.0, whoosh(0.4, 300, 5000), 0.25); put(50.5, hit(1.0, 45), 0.8); put(50.5, stamp(), 0.6); put(50.52, ding(1568), 0.35); put(50.6, ding(2093), 0.2)
put(51.6, clap(1), 0.35); put(52.2, clap(2), 0.3)
for tt in (51.6, 51.68, 51.76, 51.84): put(tt, stamp() * 0.5, 0.2)
# drops / card
put(12.0, hit(1.0, 48), 0.7); put(12.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(44.0, hit(1.3, 45), 0.85); put(44.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(56.9, hit(1.4, 45), 0.8); put(55.8, whoosh(0.4, 400, 6000), 0.25)
# silence gaps before the drops
for a, b in ((11.78, 12.0), (43.78, 44.0)):
    fx[int(a * SR):int(b * SR)] *= 0.05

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
