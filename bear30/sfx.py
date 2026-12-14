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
for i in range(4):
    put(0.0 + i * 0.1, whoosh(0.35, 600, 7000), 0.28, -0.6 + 0.4 * i)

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
for tt, g in ((0.25, 0.55), (3.3, 0.35), (6.2, 0.3), (9.6, 0.25)):
    put(tt, roar(1.1, 90), g, -0.1)
# climbing scrapes (hero steady, others busier until they quit)
for tt in np.arange(0.4, 22.8, 0.47):
    put(tt, scrape(int(tt * 100)), 0.16 if tt < 19 else 0.24, -0.5)
for q, pan in ((8.3, 0.6), (13.6, -0.2), (17.0, 0.2)):
    for tt in np.arange(0.5, min(q, 11.0 if q == 13.6 else 15.5 if q == 17.0 else 7.4), 0.36):
        put(tt + 0.1 * rng.random(), scrape(int(tt * 77)), 0.07, pan)
# HYPE: jump, branch snap, fall
put(7.45, whoosh(0.3, 500, 5000), 0.25, 0.6); put(7.85, bandnoise(int(0.4 * SR), 300, 3000) * env(int(0.4 * SR), 0.01, 0.4, 3), 0.15, 0.6)
put(8.3, snap(), 0.7, 0.6); put(8.32, fall_whoosh(), 0.35, 0.6)
# MOTIVATION: bear climbs, shakes, he falls
put(11.0, roar(0.8, 110), 0.25, -0.2); put(13.25, rustle(0.6), 0.35, -0.2); put(13.3, roar(1.2, 85), 0.6, -0.2); put(13.6, fall_whoosh(), 0.35, -0.2)
# EGO: taunt, bear shakes, he falls
put(16.55, rustle(0.6), 0.35, 0.2); put(16.6, roar(1.2, 80), 0.65, 0.2); put(17.0, fall_whoosh(), 0.35, 0.2)
# quit stamps
for q in (8.3, 13.6, 17.0):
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
