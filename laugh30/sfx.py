"""Synthesize sound effects for Nobody's Laughing Now (30 s) and mix them with the music.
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

def chirp(seed=0):
    r = np.random.default_rng(seed); out = []
    for k in range(r.integers(2, 5)):
        d = 0.05 + 0.05 * r.random(); n = int(d * SR); t = np.arange(n) / SR
        f = 3200 + 1800 * r.random() + 1500 * np.sin(np.pi * t / d) * (1 if r.random() < 0.5 else -1)
        out.append(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2); out.append(np.zeros(int(0.03 * SR)))
    return np.concatenate(out)

def ambience(t0, t1, lo, hi, g):
    n = int((t1 - t0) * SR); x = bandnoise(n, lo, hi); f = np.minimum(1, np.minimum(np.linspace(0, (t1 - t0) / 0.6, n), np.linspace((t1 - t0) / 0.6, 0, n)))
    put(t0, x * f, g)

# morning birds, daytime park air, evening crickets
rb = np.random.default_rng(7)
for tt in np.arange(0.2, 5.0, 0.37): put(tt + 0.2 * rb.random(), chirp(int(tt * 100)), 0.07, rb.uniform(-0.8, 0.8))
for tt in np.arange(5.4, 11.0, 1.3): put(tt + 0.4 * rb.random(), chirp(int(tt * 100) + 1), 0.04, rb.uniform(-0.8, 0.8))
ambience(0, 19, 150, 1200, 0.025)
for tt in np.arange(17.2, 19.0, 0.45): put(tt, cricket(), 0.05, rb.uniform(-0.7, 0.7))
for tt in np.arange(23.2, 27.0, 0.7): put(tt, cricket(), 0.05, rb.uniform(-0.7, 0.7))

# ---------- shots (mirror of scene.js) ----------
SHOTS = [(0, 5, 0, 3, 1.45), (5, 7.3, 2, 8, 0.8), (7.3, 9.6, 6, 20, 0.75), (9.6, 11.9, 15, 40, 0.7), (11.9, 14.2, 30, 60, 0.66), (14.2, 16.5, 50, 80, 0.64), (16.5, 19, 70, 92, 0.62)]
# grabs on the bar at each cut
for k, (t0, t1, r0, r1, per) in enumerate(SHOTS):
    put(t0 + 0.02, clank(1650 + 60 * k), 0.16 if k else 0.22, 0.1)
    if k >= 1: put(t0 - 0.12, whoosh(0.28, 700, 7000), 0.22, 0)
    # rep breaths at the top of each rep
    off = 0.62 if k == 0 else 0
    kk = 0
    while True:
        tt = t0 + (0.5 - off + kk) * per; kk += 1
        if tt >= t1: break
        if tt > t0: put(tt, breath(1.3 if k == 0 else 0.7, kk), 0.2 if k == 0 else 0.1, 0)
    # counter ticks
    if k > 0:
        prev = None
        for tt in np.arange(t0, t1, 1 / 60):
            r = round(r0 + (r1 - r0) * min(1, max(0, (tt - t0 - 0.1) / (t1 - 0.3 - t0 - 0.1))) ** 0.8)
            if prev is not None and r != prev: put(tt, tick(), 0.11, -0.3)
            prev = r
for tt in (1.276, 2.726, 4.176): put(tt + 0.05, tick(), 0.2, -0.3)
# laughter: lots on day 1, less each day, then nothing
voices = [(-0.7, 230), (-0.35, 175), (0.0, 260), (0.4, 150), (0.75, 205)]
for k, (t0, n_ha) in enumerate([(0.55, 6), (1.05, 5), (1.6, 7), (2.15, 5), (2.7, 6), (3.3, 5), (3.9, 6), (4.35, 4)]):
    pan, f0 = voices[k % 5]; put(t0, laugh(f0, n_ha, 0.17 + 0.03 * (k % 3), k), 0.34, pan)
for k, (t0, n_ha) in enumerate([(5.25, 5), (5.7, 4), (6.3, 5)]):
    pan, f0 = voices[(k + 2) % 5]; put(t0, laugh(f0, n_ha, 0.18, 20 + k), 0.24, pan)
put(7.6, laugh(240, 3, 0.2, 31), 0.15, 0.6)
# low point: rain, heartbeat, strained breaths
n = int(4.0 * SR); put(19.0, lowpass(bandnoise(n, 800, 9000), 5000) * np.minimum(1, np.linspace(0, 8, n)) * np.minimum(1, np.linspace(8, 0, n)), 0.22)
for tt in np.arange(19.3, 22.7, 0.8):
    put(tt, hit(0.35, 48), 0.5); put(tt + 0.19, hit(0.35, 48), 0.32)
for tt in (19.725, 21.175, 22.1, 22.5): put(tt, breath(1.8, int(tt * 10)), 0.3, 0)
put(19.0, clank(1500), 0.14, 0.1)
duck_at(19.0, 22.8, 0.55, 0.3)
# victory: explode up, 100
put(23.3, breath(1.0, 3), 0.3); put(23.85, hit(0.8, 60), 0.7); put(23.85, clank(1900), 0.3, 0.1)
n = int(0.5 * SR); put(23.85, bandnoise(n, 3000, 9000) * env(n, 0.002, 0.4, 4), 0.25)
# drop to the floor + silence of the crowd (cricket)
put(24.72, hit(0.4, 80), 0.45)
put(25.3, cricket(), 0.12, 0.5); put(26.05, cricket(), 0.1, 0.5)
duck_at(25.1, 26.6, 0.35, 0.25)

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
