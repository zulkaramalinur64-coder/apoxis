"""Synthesize sound effects for One Swing Away (30 s) and mix them with the music.
usage: python3 sfx.py music.wav out.wav"""
import sys, wave
import numpy as np

SR = 44100
DUR = 30.0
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

# ---- panels slide in ----
for i in range(3):
    put(0.0 + i * 0.12, whoosh(0.35, 600, 7000), 0.3, 0.6 - 0.6 * i)

def seq(a, b, s):
    r = []; k = 0
    while a + k * s <= b + 1e-6:
        r.append(a + k * s); k += 1
    return r

def clink(f=2300, seed=0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    ring = sum(a * np.sin(2 * np.pi * f * m * t + r.random() * 6) * np.exp(-t * (14 + 6 * m)) for m, a in ((1, 0.5), (1.37, 0.35), (2.11, 0.2)))
    crunch = bandnoise(n, 400, 5000) * env(n, 0.0005, 0.06, 5)
    thump = np.sin(2 * np.pi * 90 * t) * env(n, 0.001, 0.08, 5)
    return ring * 0.6 + crunch * 0.7 + thump * 0.5

EGO = seq(0.75, 18.75, 0.75) + [20.0, 21.4, 23.0]
MOT = seq(0.5, 4.5, 0.5) + seq(5.0, 11.34, 1 / 3)
DIS = seq(1.0, 16.0, 1.0)
for k, tt in enumerate(EGO[:-1]):
    put(tt, clink(2300 + 80 * (k % 3), k), 0.42 if tt < 19 else 0.6, -0.1)
for k, tt in enumerate(MOT):
    put(tt, clink(2700 + 90 * (k % 2), 100 + k), 0.2, 0.45)
for k, tt in enumerate(DIS):
    put(tt, clink(2000, 200 + k), 0.22, -0.45)

# ---- MOTIVATION: creaks, collapse ----
for k, tt in enumerate(np.arange(9.7, 11.45, 0.23)):
    n = int(0.12 * SR); put(tt + 0.05 * rng.random(), bandnoise(n, 800, 4000) * env(n, 0.002, 0.08, 4), 0.08 + 0.12 * (tt - 9.7) / 1.75, 0.4)
n = int(2.6 * SR)
put(11.45, lowpass(bandnoise(n, 20, 3000), 500) * env(n, 0.05, 2.4, 2.5), 0.9, 0.3)
put(11.8, hit(1.2, 40), 0.8, 0.3)
for k in range(14):
    tt = 11.75 + 0.05 * k + 0.04 * rng.random(); m = int(0.2 * SR)
    put(tt, bandnoise(m, 80, 1500) * env(m, 0.001, 0.12, 5), 0.25, 0.2 + 0.2 * rng.random())

# ---- DISCIPLINE: drops the pick, walks away ----
put(16.75, clink(1500, 300), 0.3, -0.45); put(16.9, hit(0.3, 110), 0.2, -0.45)
for tt in np.arange(17.8, 20.6, 0.45):
    m = int(0.1 * SR); put(tt, bandnoise(m, 150, 2000) * env(m, 0.002, 0.07, 5), 0.13 * max(0.2, 1 - (tt - 17.8) / 3), -0.6)

# ---- day ticks during the montage ----
for tt in np.arange(5.0, 19.0, 1 / 6):
    put(tt, tick(), 0.07, 0.2)

# ---- low point: heartbeat, strain, crystal hum ----
for tt in np.arange(19.2, 22.6, 0.75):
    put(tt, hit(0.35, 48), 0.55); put(tt + 0.19, hit(0.35, 48), 0.35)
put(21.0, whoosh(1.0, 250, 1500), 0.18); put(22.0, whoosh(0.8, 250, 1500), 0.22)
hum = tone(1320, 2.5, (1, 0.2)) * np.linspace(0, 1, int(2.5 * SR)) ** 2
put(20.3, hum, 0.06)
duck_at(19.0, 22.8, 0.6, 0.3)

# ---- breakthrough: crash + crystal shimmer ----
n = int(2.0 * SR)
put(23.0, clink(1800, 999), 0.8); put(23.0, hit(1.4, 42), 0.9)
put(23.0, lowpass(bandnoise(n, 30, 6000), 1500) * env(n, 0.005, 1.6, 3), 0.6)
for k, f in enumerate((2093, 2637, 3136, 3951, 4186, 5274)):
    put(23.15 + 0.11 * k, tone(f, 1.6, (1, 0.25)) * env(int(1.6 * SR), 0.003, 1.5, 3), 0.09, -0.6 + 0.24 * k)
for k, f in enumerate((3136, 3951, 4699)):
    put(23.6 + 0.6 * k, tone(f, 1.2, (1, 0.2)) * env(int(1.2 * SR), 0.003, 1.1, 3), 0.06, 0.5 - 0.5 * k)

# ---- drops / impacts ----
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(27.9, hit(1.4, 45), 0.8); put(26.8, whoosh(0.4, 400, 6000), 0.25)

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
