"""Synthesize sound effects for The Mountain and mix them with the music.
usage: python3 sfx.py music.wav out.wav"""
import sys, wave
import numpy as np

SR = 44100
DUR = 70.0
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

# ---- wind bed (whole video), louder in the storm ----
t = np.arange(N) / SR
def sm(a, b, x): return np.clip((x - a) / (b - a), 0, 1)
storm = sm(25.5, 27, t) * (1 - sm(53.5, 56.5, t))
wl = bandnoise(N, 120, 900); wr = np.roll(bandnoise(N, 120, 900), 12345)
howl = bandnoise(N, 600, 2400)
lfo = 0.65 + 0.35 * np.sin(2 * np.pi * 0.13 * t) * np.sin(2 * np.pi * 0.071 * t + 1)
g = (0.10 + 0.42 * storm) * (1 - 0.6 * sm(55, 60, t)) * sm(0, 1.5, t) * (1 - sm(66.5, 67.2, t))
fx[:, 0] += wl * g * lfo + howl * 0.18 * storm * lfo
fx[:, 1] += wr * g * lfo + np.roll(howl, 777) * 0.18 * storm * lfo

# ---- snow footsteps (hero), 4-47.5 and 54.5-59.2 ----
def crunch():
    n = int(0.12 * SR)
    return bandnoise(n, 800, 5000) * env(n, 0.004, 0.09, 5) * (0.6 + 0.4 * rng.random())
for a, b in [(4, 47.5), (54.5, 59.2)]:
    for k, tt in enumerate(np.arange(a, b, 0.47)):
        put(tt, crunch(), 0.16 if tt < 26 or tt > 54 else 0.1, 0.15 * (-1) ** k)

# ---- quit ticks (counter drops) ----
quits = [6 + (i - 3) * 0.62 + 0.15 for i in range(3, 13)] + [13.5 + (i - 13) * 0.98 + 0.2 for i in range(13, 25)] + [26.5 + (i - 25) * 1.33 + 0.2 for i in range(25, 36)] + [43, 45.5]
def blip(f=520):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * f * tt * (1 - 0.3 * tt / 0.09)) * env(n, 0.002, 0.08, 6)
for q in quits:
    put(q, blip(440 if q > 42 else 560), 0.14)

# ---- montage whooshes (storm cuts) ----
for k in range(1, 12):
    put(26 + k * 1.3333 - 0.15, whoosh(0.22, 700, 6000), 0.2, 0.3 * (-1) ** k)

# ---- thunder ----
def thunder():
    n = int(3.5 * SR)
    crack = bandnoise(n, 1500, 9000) * env(n, 0.001, 0.15, 6)
    rumble = lowpass(rng.standard_normal(n), 120); rumble /= np.abs(rumble).max() + 1e-9
    rumble *= env(n, 0.08, 3.2, 3) * (0.7 + 0.3 * np.sin(np.arange(n) / SR * 2 * np.pi * 3.1))
    return crack * 0.6 + rumble
for i, l in enumerate([27.4, 31.4, 34.1, 38.1, 40.8, 44.2, 50.3]):
    put(l, thunder(), 0.55, 0.4 * (-1) ** i)

# ---- fall thud + heartbeat ----
put(47.55, hit(0.6, 55), 0.6)
put(48.55, hit(0.5, 50), 0.5)
def beat():
    n = int(0.35 * SR)
    return hit(0.35, 48)[:n] * 1.0
for k, tt in enumerate(np.arange(48.9, 52.6, 0.82)):
    put(tt, beat(), 0.55); put(tt + 0.2, beat(), 0.35)
duck_at(47.5, 52.5, 0.55, 0.4)
# breath / rise
put(52.1, whoosh(1.2, 300, 2000), 0.18)
put(53.2, whoosh(1.2, 300, 2000), 0.2)

# ---- impacts ----
put(55, hit(1.2, 45), 0.8)
put(55, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(58.4, hit(0.8, 60), 0.45)
put(68.1, hit(1.4, 45), 0.8)
put(66.6, whoosh(0.5, 400, 6000), 0.25)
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
