"""Synthesize sound effects for Nobody's Laughing Now (60 s) and mix them with the music.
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

voices = [(-0.6, 230), (-0.3, 190), (-0.8, 260), (0.4, 210), (0.7, 175)]
D1, D2, CARD, LOW = 12, 44, 56, 36
def bell(dur=2.5):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for f, a, d in ((1320, 1.0, 1.8), (2650, 0.5, 1.0), (3960, 0.3, 0.6), (660, 0.4, 2.2), (5280, 0.15, 0.3)): x += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d)
    return x * np.minimum(1, tt / 0.002) * 0.5
def rub(g=1.0):
    n = int(0.25 * SR); return bandpass(bandnoise(n, 300, 3000), 400, 2500) * env(n, 0.02, 0.2, 3) * g
# gym hall air
put(0, lowpass(bandnoise(int(36 * SR), 60, 1500), 400), 0.04)
# day 1
put(1.4, rub(1.5), 0.35); put(1.45, whoosh(0.3, 600, 5000), 0.2)
for tt in np.arange(1.6, 3.4, 0.55): put(tt, rub(), 0.25); 
put(1.8, breath(2.0, 3), 0.3); put(2.6, breath(2.2, 4), 0.3); put(3.5, hit(0.45, 70), 0.5); put(3.55, whoosh(0.25, 300, 3000), 0.15)
for tt in np.arange(6.3, 8.6, 0.42): put(tt, rub(), 0.25)
put(6.6, breath(1.8, 5), 0.28); put(8.7, whoosh(0.5, 900, 6000), 0.25); put(9.2, hit(0.35, 90), 0.35)
for tt in np.arange(9.8, 11.4, 0.4): put(tt, rub(1.2), 0.3)
put(10.4, breath(2.2, 6), 0.32); put(11.0, breath(2.4, 7), 0.32); put(11.4, hit(0.6, 60), 0.5); put(11.4, tick(), 0.3, -0.3)
for k, t0 in enumerate(np.arange(0.6, 11.0, 0.55)):
    if 9.7 < t0 < 11.4: continue
    pan, f0 = voices[k % 5]; put(t0, laugh(f0, 4 + k % 3, 0.17 + 0.03 * (k % 3), k), 0.3 if t0 < 9 else 0.38, pan)
# montage
SH = [12, 14.7, 17.4, 20.1, 22.8, 25.5, 28.2, 30.9, 33.6, 36]
for k in range(9):
    t0, t1 = SH[k], SH[k + 1]; put(t0 - 0.12, whoosh(0.28, 700, 7000), 0.22, 0)
    for tt in np.arange(t0 + 0.1, t1 - 0.2, 0.42): put(tt, rub(0.9), 0.16)
    for tt in np.arange(t0 + 0.5, t1, 1.2): put(tt, breath(0.7, int(tt * 10)), 0.1)
for k, t0 in enumerate((12.3, 12.8, 13.4, 14.9, 15.5)):
    pan, f0 = voices[k % 5]; put(t0, laugh(f0, 3, 0.2, k + 20), 0.22, pan)
# low point heartbeat
for tt in np.arange(LOW + 0.3, 43.7, 0.8): put(tt, hit(0.35, 48), 0.5); put(tt + 0.19, hit(0.35, 48), 0.32)
for tt in np.arange(LOW + 0.8, 42.6, 1.4): put(tt, breath(1.6, int(tt * 10)), 0.28); put(tt + 0.5, rub(0.8), 0.15)
put(42.9, breath(2.2, 7), 0.32); put(43.3, breath(2.4, 8), 0.32)
# final: last pulls + the bell
for tt in np.arange(D2 + 0.05, 44.8, 0.25): put(tt, rub(1.3), 0.3)
put(44.95, bell(3.5), 0.7, 0.2); put(45.0, hit(0.8, 60), 0.5)
for i in range(5):
    for s in range(4): put(46.2 + i * 0.15 + s * 0.42, hit(0.06, 200) * 0.3, 0.1, voices[i][0])
put(48.2, whoosh(0.3, 500, 4000), 0.15); put(50.0, hit(0.5, 60), 0.3); put(52.4, whoosh(0.4, 300, 4000), 0.2); put(52.45, hit(0.8, 55), 0.45)
put(D1, hit(1.0, 48), 0.7); put(D1, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(D2, hit(1.3, 45), 0.85); put(D2, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(CARD + 0.9, hit(1.4, 45), 0.8); put(CARD - 0.2, whoosh(0.4, 400, 6000), 0.25)
for a, b in ((D1 - 0.22, D1), (D2 - 0.22, D2)):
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
