"""Synthesize sound effects for 100 Push-ups (30 s) and mix them with the music.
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

# ---- hook: three soft ticks under the text ----
def tick():
    n = int(0.05 * SR)
    return bandnoise(n, 2500, 7000) * env(n, 0.0005, 0.03, 6)
for tt in (0.2, 0.9, 1.6):
    put(tt, tick(), 0.5)
put(1.6, hit(0.6, 70), 0.35)

# ---- panels slide in ----
for i in range(3):
    put(2.75 + i * 0.15, whoosh(0.35, 600, 7000), 0.3, 0.6 - 0.6 * i)

# ---- push-up rep thuds (hero), quieter for others, until 22.78 ----
def thud(f0=95):
    n = int(0.16 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f0 * t) * env(n, 0.002, 0.12, 6) + bandnoise(n, 200, 1200) * env(n, 0.001, 0.04, 6) * 0.3
def reps(rate_fn, t0, t1, gain, pan):
    t = t0
    while t < t1:
        r = rate_fn(t); put(t + r / 2, thud(), gain, pan); t += r
reps(lambda t: 1.45 if t < 19 else 1.45 + 1.75 * min(1, (t - 19) / 2), 3.3, 21.6, 0.28, -0.1)
reps(lambda t: 1.2, 3.4, 12.8, 0.12, 0.3)
reps(lambda t: 0.85, 3.5, 7.6, 0.12, -0.4)

# ---- day counter ticks during the fast montage ----
for tt in np.arange(5.0, 19.0, 1 / 6):
    put(tt, tick(), 0.12, 0.2)

# ---- quits: power-down + glitch ----
def power_down():
    n = int(0.7 * SR); t = np.arange(n) / SR
    f = 320 * np.exp(-t * 4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.005, 0.6, 3) * 0.7 + bandnoise(n, 1500, 8000) * env(n, 0.001, 0.08, 5) * 0.5
for q, pan in ((7.6, -0.5), (12.8, 0.3)):
    put(q, power_down(), 0.55, pan); put(q + 0.15, hit(0.4, 140), 0.3, pan)

# ---- low point: heartbeat + strained breath ----
for k, tt in enumerate(np.arange(19.2, 22.6, 0.75)):
    put(tt, hit(0.35, 48), 0.55); put(tt + 0.19, hit(0.35, 48), 0.35)
put(21.0, whoosh(1.0, 250, 1500), 0.18); put(22.0, whoosh(0.8, 250, 1500), 0.22)
duck_at(19.0, 22.8, 0.6, 0.3)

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
