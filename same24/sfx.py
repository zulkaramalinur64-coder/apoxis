"""Synthesize sound effects for Same 24 Hours and mix them with the music.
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


# ---- clock tick (hook) ----
def tick(hi=True):
    n = int(0.05 * SR)
    return bandnoise(n, 2500 if hi else 1500, 7000) * env(n, 0.0005, 0.03, 6)


for i, t in enumerate(np.arange(0.25, 3.0, 0.5)):
    put(t, tick(i % 2 == 0), 0.55)
duck_at(0, 2.9, 0.35, 0.3)


# ---- phone alarm: classic double beep ----
def alarm_burst(t0, t1, gain, pan):
    t = t0
    while t < t1 - 0.05:
        for k in range(2):
            b = tone(1480, 0.085, (1, 0.25, 0.08)) * env(int(0.085 * SR), 0.004, 0.09, 1.5)
            put(t + k * 0.13, b, gain, pan)
        t += 0.55


alarm_burst(3.0, 5.0, 0.32, -0.15)
alarm_burst(3.0, 3.9, 0.22, 0.2)
alarm_burst(6.0, 7.0, 0.32, -0.15)
alarm_burst(8.0, 9.0, 0.32, -0.15)
for a, b in [(3.0, 5.0), (6.0, 7.0), (8.0, 9.0)]:
    duck_at(a, b, 0.55)


# ---- snooze tap ----
def tap():
    n = int(0.06 * SR)
    return (bandnoise(n, 800, 4000) * 0.7 + tone(320, 0.06)[:n] * 0.5) * env(n, 0.001, 0.04, 5)


for t in (3.82, 5.0, 7.0, 9.0):
    put(t - 0.12, tap(), 0.6)


# ---- curtain whoosh ----
def whoosh(dur, lo=300, hi=3000):
    n = int(dur * SR)
    x = bandnoise(n, lo, hi)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return x * e


put(6.85, whoosh(0.7, 400, 5000), 0.35, 0.3)

# ---- running footsteps 10-20 ----
step_rate = 13 / np.pi  # gait phase t*13, two steps per cycle
for i, t in enumerate(np.arange(10.05, 19.9, 1 / step_rate)):
    n = int(0.08 * SR)
    s = (bandnoise(n, 60, 400) * 0.8 + bandnoise(n, 1500, 4000) * 0.15) * env(n, 0.002, 0.06, 5)
    put(t, s, 0.32, 0.25 if i % 2 else 0.1)
# runner breath every ~1.2s
for t in np.arange(10.6, 19.6, 1.15):
    put(t, whoosh(0.35, 500, 2500), 0.08, 0.2)

# ---- typing 20-26 ----
for t in np.cumsum(rng.uniform(0.07, 0.19, 80)) + 20.2:
    if t > 25.8:
        break
    n = int(0.025 * SR)
    put(t, bandnoise(n, 2000, 8000) * env(n, 0.0005, 0.015, 5), rng.uniform(0.1, 0.2), 0.3)

# ---- page flips 26-32 ----
for t in (27.0, 28.9, 30.8):
    put(t, whoosh(0.28, 1500, 7000), 0.22, 0.2)

# ---- phone scroll blips (top) 10-32 ----
for t in np.arange(10.4, 31.8, 0.9):
    n = int(0.03 * SR)
    put(t, tone(2200, 0.03, (1,)) * env(n, 0.001, 0.02, 4), 0.05, -0.3)

# ---- montage cuts 32-42: whoosh + soft hit ----
def hit(dur=0.5, f0=70):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 2.5 * np.exp(-t * 30))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return s * env(n, 0.002, dur, 5) + bandnoise(n, 1000, 6000) * env(n, 0.001, 0.05, 5) * 0.3


for i in range(8):
    t = 32 + i * 1.25
    put(t - 0.18, whoosh(0.2, 800, 6000), 0.22)
    put(t, hit(0.35, 80), 0.35)

# ---- twist text hits ----
for t in (42.9, 44.6, 46.3):
    put(t, hit(0.9, 55), 0.45)
duck_at(42.2, 48.3, 0.6, 0.3)

# ---- glass cracking 48.3-51.8 ----
cr = np.arange(48.4, 51.7, 0.01)
for t in cr:
    p = (t - 48.3) / 3.5
    if rng.random() < 0.08 + 0.5 * p ** 2:
        n = int(rng.uniform(0.01, 0.05) * SR)
        put(t, bandnoise(n, 1500, 9000) * env(n, 0.0005, 0.03, 6), 0.15 + 0.35 * p, rng.uniform(-0.6, 0.6))
for t in (49.2, 50.4, 51.2):
    put(t, bandnoise(int(0.25 * SR), 800, 8000) * env(int(0.25 * SR), 0.001, 0.2, 5), 0.5, rng.uniform(-0.3, 0.3))
# riser
n = int(1.3 * SR)
tt = np.arange(n) / SR
riser = bandnoise(n, 2000, 9000) * (tt / tt[-1]) ** 2 * 0.6 + np.sin(2 * np.pi * np.cumsum(200 + 900 * (tt / tt[-1]) ** 2) / SR) * (tt / tt[-1]) ** 2 * 0.25
put(50.7, riser, 0.5)
duck_at(48.3, 52.0, 0.5, 0.2)

# ---- shatter at 52 ----
n = int(2.2 * SR)
sh = bandnoise(n, 1200, 12000) * env(n, 0.001, 1.2, 4)
for k in range(40):
    m = int(rng.uniform(0.05, 0.4) * SR)
    o = int(rng.uniform(0.02, 1.4) * SR)
    if o + m < n:
        sh[o:o + m] += tone(rng.uniform(2500, 6500), (m + 0.5) / SR, (1, 0.2))[:m] * env(m, 0.0005, m / SR, 5) * rng.uniform(0.2, 0.5)
put(52.0, sh, 0.6)
put(52.0, hit(1.2, 45), 0.8)

# ---- glitch at label swap 54.3-54.6 ----
for t in np.arange(54.3, 54.6, 0.033):
    n = int(0.025 * SR)
    put(t, (bandnoise(n, 300, 6000) * 0.6 + tone(rng.uniform(300, 1200), 0.025, (1,)) * 0.4) * env(n, 0.0005, 0.03, 3), 0.35, rng.uniform(-0.5, 0.5))
put(54.5, hit(0.8, 60), 0.5)

# ---- stand up / hand reach soft whooshes ----
put(59.6, whoosh(0.5, 300, 2500), 0.18)
put(61.7, whoosh(0.8, 200, 2000), 0.22)

# ---- final alarm 63.8-65 (loud) ----
alarm_burst(63.8, 65.0, 0.45, 0.0)
duck_at(63.7, 65.05, 0.35, 0.05)

# ---- WAKE UP impact ----
put(66.4, hit(1.6, 42), 0.95)
put(66.4, bandnoise(int(0.6 * SR), 3000, 12000) * env(int(0.6 * SR), 0.001, 0.5, 5), 0.25)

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
