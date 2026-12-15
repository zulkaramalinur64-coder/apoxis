"""Synthesize sound effects for 5 AM vs 11 AM (30 s) and mix them with the music.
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

def alarm(dur, f=2200):
    n = int(dur * SR); t = np.arange(n) / SR; gate = ((t * 8) % 1 < 0.5).astype(float) * ((t * 1) % 1 < 0.75)
    return np.sin(2 * np.pi * f * t) * gate * 0.6 + np.sin(2 * np.pi * f * 1.5 * t) * gate * 0.2

def click(g=1.0):
    n = int(0.03 * SR); return bandnoise(n, 2000, 9000) * env(n, 0.0005, 0.008, 3) * g

def typing_(dur, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros(n); t = 0.0
    while t < dur - 0.05: c = click(0.5 + 0.5 * r.random()); o = int(t * SR); out[o:o + len(c)] += c[:n - o]; t += 0.06 + 0.1 * r.random()
    return out

def page():
    n = int(0.35 * SR); return bandpass(bandnoise(n, 800, 8000), 1500, 6000) * env(n, 0.05, 0.15, 2)

def snore(dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 60, 900), 400) * np.sin(np.pi * t / dur) ** 2 * (1 + 0.6 * np.sin(2 * np.pi * 35 * t))
P = [-0.5, -0.17, 0.17, 0.5]  # pan per panel (ego, laz, mot, hero)
put(0, lowpass(bandnoise(int(4.7 * SR), 40, 800), 300), 0.05)
for tt in np.arange(0.5, 4.7, 1.0): put(tt, tick(), 0.25)
for tt in (0.4, 2.3): put(tt, snore(1.6), 0.14, P[0]); put(tt + 0.8, snore(1.6), 0.12, P[1])
# 5:00 all alarms
for k, (a, b) in enumerate(((5.0, 5.6), (5.0, 5.3), (5.0, 5.2), (5.0, 5.15))): put(a, alarm(b - a, 2000 + 120 * k), 0.2, P[k])
put(5.55, click(2.0), 0.4, P[0]); put(5.25, click(2.0), 0.4, P[1]); put(5.2, click(2.0), 0.4, P[2]); put(5.12, click(2.0), 0.4, P[3])
put(5.9, whoosh(0.4, 300, 2500), 0.15, P[3]); put(5.9, whoosh(0.4, 300, 2500), 0.12, P[2])
for k in range(4): put(6.0 + k * 0.3, step(0.8), 0.12, P[3])
put(7.2, whoosh(0.6, 500, 6000), 0.18, P[3]); put(7.2, whoosh(0.6, 500, 6000), 0.12, P[2])
put(7.0, laugh(260, 3, 0.15, 2), 0.14, P[2])
# ego snooze 2 + out
put(7.6, alarm(0.6, 2000), 0.2, P[0]); put(8.15, click(2.0), 0.4, P[0]); put(8.6, snore(1.6), 0.14, P[0])
# laziness throws
put(9.5, alarm(0.45, 2120), 0.22, P[1]); put(9.75, whoosh(0.35, 400, 5000), 0.25, P[1]); put(10.55, crunch(3), 0.35, P[1]); put(10.0, hit(0.3, 90), 0.2, P[1])
put(12.5, snore(1.6), 0.14, P[1])
# hero workout
for tt in np.arange(9.3, 12.5, 1.2): put(tt, breath(1.0, int(tt * 10)), 0.2, P[3])
for tt in np.arange(13.0, 16.0, 1.0): put(tt, clank(1500) * 0.3, 0.22, P[3]); put(tt + 0.5, breath(0.8, int(tt * 7)), 0.18, P[3])
put(16.2, typing_(2.6, 3), 0.3, P[3])
# motivation goes back to bed
put(12.4, breath(0.5, 5), 0.18, P[2])
for k in range(4): put(12.6 + k * 0.28, step(0.7), 0.1, P[2])
put(15.0, whoosh(0.5, 200, 1500), 0.15, P[2]); put(16.8, snore(1.6), 0.15, P[2])
# outs: stamps
for tt in (8.75, 13.55, 18.35): put(tt + 0.5, stamp(), 0.45); put(tt, hit(0.4, 60), 0.3)
# low point
for tt in np.arange(19.2, 22.7, 0.95): put(tt, breath(1.5, int(tt * 9)), 0.25, P[3])
for tt in np.arange(19.3, 22.7, 0.8): put(tt, hit(0.35, 48), 0.4); put(tt + 0.19, hit(0.35, 48), 0.28)
n = int(1.8 * SR); put(21.0, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.15)
# final run at sunrise
for tt in np.arange(23.1, 25.3, 0.23): put(tt, step(1.0), 0.2)
put(23.0, lowpass(bandnoise(int(4 * SR), 200, 4000), 1200) * 0.6, 0.05)
put(25.25, whoosh(0.4, 300, 4000), 0.2); put(25.3, hit(0.8, 55), 0.45)
for tt in (23.3, 24.3): put(tt, hit(0.4, 70), 0.3)
# drops / card
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(23.0, hit(1.3, 45), 0.85); put(23.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(27.9, hit(1.4, 45), 0.8); put(26.8, whoosh(0.4, 400, 6000), 0.25)
for a, b in ((4.78, 5.0), (22.78, 23.0)):
    i0, i1 = int(a * SR), int(b * SR); fx[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None] ** 4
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
