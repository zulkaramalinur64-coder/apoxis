"""Synthesize sound effects for Shark (30 s) and mix them with the music.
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


def stamp():
    a = clank(900) * 0.3; b = hit(0.3, 120) * 0.8; a[:len(b)] += b; return a

def stroke():
    n = int(0.25 * SR); return bandpass(bandnoise(n, 300, 6000), 500, 4000) * env(n, 0.01, 0.12, 2)

def bigsplash():
    n = int(1.0 * SR); return lowpass(bandnoise(n, 80, 8000), 3500) * env(n, 0.005, 0.45, 2)

def gulp():
    n = int(0.5 * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 50, 900), 400) * env(n, 0.01, 0.25, 2) + 0.4 * np.sin(2 * np.pi * (180 - 200 * t) * t) * env(n, 0.01, 0.2, 2)

def bubbles_s(dur, seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(dur * SR))
    for k in range(int(dur * 14)):
        f = 300 + 700 * r.random(); n = int(0.06 * SR); t = np.arange(n) / SR; c = np.sin(2 * np.pi * (f + 3000 * t) * t) * env(n, 0.002, 0.03, 2); o = int(r.random() * (len(out) - n)); out[o:o + n] += c * 0.5
    return out

def shutter():
    a = hit(0.05, 900) * 0.6; b = hit(0.06, 600) * 0.5; out = np.zeros(int(0.2 * SR)); out[:len(a)] += a; o = int(0.08 * SR); out[o:o + len(b)] += b; return out

def heartbeat(dur, bpm=90):
    out = np.zeros(int(dur * SR)); p = 60 / bpm
    for k in range(int(dur / p)):
        for o, g in ((0, 1), (0.18, 0.7)):
            c = hit(0.25, 45) * g; i = int((k * p + o) * SR); out[i:i + len(c)] += c[:max(0, len(out) - i)]
    return out

D1, D2 = 5.0, 23.0
# sea ambience + low underwater drone
n = int(27 * SR); put(0, lowpass(bandnoise(n, 60, 1500), 600) * (0.6 + 0.4 * np.sin(np.linspace(0, 14, n)) ** 2), 0.06)
OUT = {'EGO': (8.75, -0.4, 6.5), 'ADR': (13.55, 0.0, 10.9), 'MOT': (18.35, 0.4, 15.0)}
for name, (ot, pan, stop) in OUT.items():
    t = 0.2
    while t < stop:
        put(t, stroke(), 0.12, pan); t += 0.62 if not (name == 'ADR' and 5 < t < 9) else 0.42
    put(ot - 0.35, whoosh(0.4, 100, 1500), 0.3, pan); put(ot, bigsplash(), 0.55, pan); put(ot, hit(0.6, 60), 0.6, pan); put(ot + 0.1, gulp(), 0.5, pan)
    put(ot + 0.2, bubbles_s(2.0, int(ot)), 0.25, pan); put(ot + 0.45, stamp(), 0.45, pan)
put(6.9, laugh(240, 3, 0.16, 1), 0.2, -0.4); put(7.3, shutter(), 0.5, -0.4)
put(10.9, breath(2.0, 3), 0.35, 0.0); put(11.4, breath(2.0, 4), 0.3, 0.0)
put(15.0, breath(0.8, 5), 0.25, 0.4); put(17.6, lowpass(bandnoise(int(0.5 * SR), 2000, 8000), 6000) * env(int(0.5 * SR), 0.01, 0.3, 1), 0.15, 0.4)
put(19.0, heartbeat(3.78, 80), 0.6); put(21.0, bandnoise(int(1.78 * SR), 200, 6000) * np.linspace(0, 1, int(1.78 * SR)) ** 2, 0.15)
# discipline: steady strokes, ladder, shark hits the hull
t = 23.05
while t < 24.8: put(t, stroke(), 0.2, 0.0); t += 0.55
put(24.85, clank(1300) * 0.5, 0.4); for_t = [25.1, 25.35, 25.6]
for tt in for_t: put(tt, clank(1500) * 0.3, 0.25)
put(25.2, whoosh(0.4, 100, 1500), 0.4); put(25.6, hit(0.8, 55), 0.85); put(25.6, bigsplash(), 0.6); put(25.62, clank(400) * 0.6, 0.5)
put(25.9, bubbles_s(1.5, 9), 0.2)
# drops / card
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(23.0, hit(1.3, 45), 0.85); put(23.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(27.9, hit(1.4, 45), 0.8); put(26.8, whoosh(0.4, 400, 6000), 0.25)
for a, b in ((4.78, 5.0), (22.78, 23.0)):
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
