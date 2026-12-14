"""Synthesize sound effects for The Bear (30 s) and mix them with the music.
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

# ---- columns slide in ----
for i in range(3):
    put(0.0 + i * 0.1, whoosh(0.35, 600, 7000), 0.28, -0.5 + 0.5 * i)

def roar(dur=1.1, f0=95):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 5 * t)) * (1.15 - 0.3 * t / dur)
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    body = lowpass(saw * (1 + 0.6 * rng.standard_normal(n) * 0.3), 900)
    grit = bandnoise(n, 300, 2500) * 0.6
    e = np.minimum(1, t / 0.08) * np.exp(-np.maximum(0, t - dur * 0.55) * 6)
    return (body * 0.9 + grit * 0.5) * e

def scrape(seed):
    n = int(0.09 * SR); r = np.random.default_rng(seed)
    return bandnoise(n, 1500, 6000) * env(n, 0.003, 0.07, 4) * (0.6 + 0.4 * r.random())

def snap():
    n = int(0.5 * SR)
    return bandnoise(n, 800, 9000) * env(n, 0.0005, 0.04, 5) + bandnoise(n, 200, 2000) * env(n, 0.001, 0.25, 5) * 0.6

def rustle(dur):
    n = int(dur * SR); x = bandnoise(n, 1500, 9000)
    m = np.abs(np.sin(np.linspace(0, dur * 22, n))) ** 3
    return x * m * np.sin(np.linspace(0, np.pi, n))

def fall_whoosh():
    n = int(0.9 * SR); x = bandnoise(n, 300, 4000); return x * np.linspace(0.2, 1, n) ** 2 * np.exp(-np.linspace(0, 1, n))

# bear at the base
for tt, g in ((0.25, 0.55), (3.3, 0.35), (6.2, 0.3)):
    put(tt, roar(1.1, 90), g, -0.1)
# climbing scrapes (hero steady, others busier until they quit)
for tt in np.arange(0.4, 22.8, 0.47):
    put(tt, scrape(int(tt * 100)), 0.16 if tt < 19 else 0.24, -0.5)
for tt in np.arange(0.5, 10.0, 0.36):
    put(tt + 0.1 * rng.random(), scrape(int(tt * 77)), 0.07, 0.0)
for tt in np.arange(0.5, 16.4, 0.5):
    put(tt + 0.1 * rng.random(), scrape(int(tt * 91)), 0.07, 0.5)
# bears always climbing: low growls
for tt in np.arange(2.0, 22.0, 2.7):
    put(tt, roar(0.6, 70), 0.12, -0.3 + 0.3 * ((tt * 10) % 3))

def crunch(seed):
    n = int(0.12 * SR); r = np.random.default_rng(seed)
    return bandnoise(n, 400, 7000) * env(n, 0.001, 0.08, 5) * (0.7 + 0.3 * r.random()) + np.sin(2 * np.pi * 120 * np.arange(n) / SR) * env(n, 0.001, 0.06, 5) * 0.5

# EGO: taunts, slips, eaten
put(10.6, roar(0.9, 85), 0.5, 0.0); put(11.0, fall_whoosh(), 0.3, 0.0)
put(11.4, hit(0.5, 90), 0.6, 0.0); put(11.4, snap(), 0.45, 0.0)
for k, tt in enumerate(np.arange(11.45, 12.9, 0.17)):
    put(tt, crunch(k), 0.45, 0.0)
n = int(0.4 * SR); put(12.9, lowpass(bandnoise(n, 60, 800), 300) * env(n, 0.02, 0.35, 3), 0.5, 0.0)   # gulp
# DISCIPLINE: grabbed, thrown, crashes
put(16.4, roar(1.1, 80), 0.65, 0.5); put(16.4, rustle(0.7), 0.35, 0.5)
put(16.8, whoosh(0.5, 300, 5000), 0.45, 0.5); put(17.0, fall_whoosh(), 0.4, 0.5)
put(18.4, hit(0.8, 55), 0.85, 0.5); put(18.4, snap(), 0.8, 0.5); put(18.47, snap(), 0.5, 0.5)
# stamps
for q in (11.4, 18.4):
    put(q + 0.45, hit(0.35, 150), 0.25)
# low point: heartbeat, growls close behind
for tt in np.arange(19.2, 22.6, 0.75):
    put(tt, hit(0.35, 48), 0.55); put(tt + 0.19, hit(0.35, 48), 0.35)
put(19.2, roar(1.0, 75), 0.55, -0.4); put(21.4, roar(1.0, 80), 0.6, -0.4)
duck_at(19.0, 22.8, 0.6, 0.3)
# top: wind, bear slides down scratching
n = int(4.0 * SR); put(23.0, lowpass(bandnoise(n, 50, 3000), 800) * np.sin(np.linspace(0, np.pi, n)), 0.25)
put(23.3, roar(1.3, 70), 0.6, 0.1); put(25.6, roar(0.9, 95), 0.35, 0.1)
for tt in np.arange(24.0, 26.4, 0.11):
    put(tt, scrape(int(tt * 50)), 0.12, 0.1)

# ---- drops / impacts ----
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(23.0, hit(1.3, 45), 0.85); put(23.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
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
