"""Synthesize sound effects for Zombies (30 s) and mix them with the music.
usage: python3 sfx.py music.wav out.wav"""
import sys, wave
import numpy as np

SR = 44100
DUR = 40.0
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

# --- SAME PAYCHECK events ---
def sine(f0, f1, dur):
    n = int(dur * SR); f = np.linspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def blip(f, dur=0.08):
    s = sine(f, f, dur); return s * env(len(s), 0.003, dur * 0.9)
def coin():   # bright "cha-ching" for gains
    a = blip(1975, 0.09); b = blip(2637, 0.35) * np.exp(-np.arange(int(0.35 * SR)) / SR * 6)
    out = np.zeros(int(0.5 * SR)); out[:len(a)] += a; o = int(0.08 * SR); out[o:o + len(b)] += b
    n = int(0.06 * SR); out[:n] += bandnoise(n, 3000, 9000) * env(n, 0.002, 0.05) * 0.4; return out
def buy():    # dull "swipe + down beep" for spending
    a = blip(880, 0.07); b = blip(587, 0.12); out = np.zeros(int(0.3 * SR)); out[:len(a)] += a; o = int(0.1 * SR); out[o:o + len(b)] += b
    n = int(0.12 * SR); out[:n] += bandnoise(n, 1500, 6000) * env(n, 0.01, 0.1) * 0.3; return out
def declined():
    out = np.zeros(int(0.9 * SR))
    for k in range(3): s = sine(160, 150, 0.18); s = np.sign(s) * 0.5 + s * 0.5; o = int(k * 0.24 * SR); out[o:o + len(s)] += s * env(len(s), 0.005, 0.17)
    return out
def ping():
    a = blip(1320, 0.06); b = blip(1760, 0.16); out = np.zeros(int(0.3 * SR)); out[:len(a)] += a; o = int(0.07 * SR); out[o:o + len(b)] += b; return out
# ---- GIANT SPIDER CAVE ----
SPK = [[0, -4.5], [4.5, -4.5], [5.0, -4.0], [8.9, 15.5], [9.3, 17.2], [10.3, 17.5], [12.6, 29.6], [14.6, 44], [18.0, 66], [19.6, 74.8], [21.35, 75.4], [22.7, 79.0], [24.3, 85.5], [25.0, 83.4], [28, 84.6], [30, 83.6], [31.2, 84.5], [32.7, 96.5], [33.4, 99.0], [34.4, 102.6], [35.6, 102.0], [38.5, 92], [40.5, 90]]
def spx(t):
    for i in range(len(SPK) - 1):
        if SPK[i][0] <= t < SPK[i + 1][0]: a, b = SPK[i], SPK[i + 1]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0])
    return SPK[-1][1]
def tap(g=1.0):
    n = int(0.05 * SR); return (bandpass(bandnoise(n, 1500, 9000), 2000, 7000) * env(n, 0.0005, 0.03, 4) + hit(0.06, 400)[:n] * 0.3) * g
def hiss(d=0.8, f=3500):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(bandnoise(n, 1500, 10000), 2000, 9000) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t))
def chitter(d=0.6, seed=0):
    r = np.random.default_rng(seed); n = int(d * SR); out = np.zeros(n)
    for k in range(int(d * 30)): s0 = int(r.random() * (n - 800)); out[s0:s0 + 800] += bandpass(bandnoise(800, 1500, 6000), 1800, 5000) * np.hanning(800) * r.random()
    return out
def fire(d):
    n = int(d * SR); a = lowpass(bandnoise(n, 30, 1200), 500) * 0.8; r = np.random.default_rng(3)
    for k in range(int(d * 25)): s0 = int(r.random() * (n - 400)); a[s0:s0 + 400] += bandpass(bandnoise(400, 2000, 8000), 2500, 7000) * np.hanning(400) * r.random() * 1.5
    return a
def drip(f=1500):
    n = int(0.15 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (f + 2500 * t) * t) * np.exp(-t * 35)
# cave bed: low drone, drips, wind
n = int(34 * SR); put(0, lowpass(bandnoise(n, 30, 300), 120), 0.12); put(0, bandpass(bandnoise(n, 300, 1200), 400, 900) * (0.6 + 0.4 * np.sin(np.linspace(0, 9, n))), 0.03)
for tt in np.arange(0.3, 33, 1.37): put(tt + 0.5 * rng.random(), drip(1200 + 900 * rng.random()), 0.12, rng.random() - 0.5)
for tt in np.arange(0.1, 3.2, 0.29): put(tt, step(0.5), 0.1, rng.random() * 0.6 - 0.3)
# discovery: chitter, eyes, drop on thread
put(2.6, chitter(0.8, 1), 0.2, -0.3); put(3.4, blip(2200, 0.25), 0.08); put(3.4, whoosh(0.4, 200, 1500)[::-1], 0.12)
put(3.85, whoosh(0.7, 300, 4000), 0.3); put(4.5, hit(0.5, 60), 0.6); put(4.55, hiss(1.0), 0.5)
# skittering: taps by speed
tt = 4.6
while tt < 38.5:
    v = abs(spx(tt + 0.05) - spx(tt)) / 0.05
    if v > 0.5: put(tt, tap(min(1.4, 0.5 + v / 8)), 0.25, rng.random() * 0.6 - 0.3)
    tt += max(0.045, 0.2 / (1 + v / 3)) if v > 0.5 else 0.1
for t0 in (7.0, 12.4, 19.8, 22.8, 28.4, 31.4, 34.6): put(t0, chitter(0.7, int(t0)), 0.25, 0.3)
# runners
for t0, t1 in ((5.1, 11.8), (14.6, 15.0), (17.85, 18.6), (21.1, 23.65), (24.1, 25.9), (33.0, 33.3)):
    for tt in np.arange(t0, t1, 0.19): put(tt, step(0.9), 0.16, rng.random() * 0.4 - 0.2)
for tt in np.arange(5.5, 11.5, 0.6): put(tt, breath(1.4, int(tt * 10)), 0.1, -0.1)
# A stuck: sticky web stretch, wrapping
n = int(1.2 * SR); put(8.45, bandpass(bandnoise(n, 200, 2500), 300, 1500) * env(n, 0.01, 1.1, 2), 0.25); put(8.45, hit(0.3, 90), 0.3)
put(9.0, whoosh(0.7, 800, 5000), 0.2); put(9.3, hiss(0.6), 0.4); put(9.55, hit(0.3, 70), 0.35)
# B: flashlight flicker clicks, dies
for tt in np.arange(10.5, 11.6, 0.11): put(tt + 0.03 * rng.random(), tick(), 0.18, 0.3)
put(11.6, blip(400, 0.2), 0.15); put(12.5, hiss(0.7), 0.45); put(12.6, hit(0.4, 70), 0.4)
# tightrope: strand creak + wind from the chasm
def creak(d=0.4):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(np.sign(np.sin(2 * np.pi * (90 + 60 * t / d) * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)), 300, 2500) * np.sin(np.pi * t / d)
n = int(3 * SR); put(11.8, bandpass(bandnoise(n, 200, 1500), 250, 900), 0.1)
for tt in np.arange(11.9, 14.6, 0.45): put(tt, creak(0.35), 0.12)
# rock to rock
for tl in (15.0, 15.55, 16.1, 16.65, 17.2, 17.85): put(tl - 0.02, whoosh(0.25, 400, 3000), 0.15); put(tl + 0.5, hit(0.2, 120), 0.35); put(tl + 0.5, crunch(int(tl)), 0.1)
# thread slide
put(18.6, whoosh(0.3, 400, 3500), 0.2); n = int(2.0 * SR); put(18.85, bandpass(bandnoise(n, 1500, 7000), 2000, 6000) * np.minimum(1, np.arange(n) / SR / 0.1), 0.18)
put(21.1, hit(0.3, 100), 0.4); put(21.1, step(1.3), 0.3)
put(21.4, whoosh(1.2, 200, 2500), 0.25); put(22.7, hit(0.5, 55), 0.55); put(22.75, hiss(0.9), 0.45)
# torch: grab, whoosh, throw, ignition, fire bed
put(21.8, whoosh(0.4, 200, 1500), 0.2); put(21.8, fire(2.0), 0.15)
put(23.8, whoosh(0.5, 150, 2500), 0.3); put(24.35, whoosh(0.8, 80, 1500)[::-1], 0.4); put(24.35, hit(0.6, 50), 0.5)
f = fire(8.6) * np.concatenate([np.ones(int(5.2 * SR)), np.linspace(1, 0.3, int(3.4 * SR))])[:int(8.6 * SR)]; put(24.4, f, 0.45)
put(24.6, hiss(1.4), 0.55); put(24.7, chitter(1.0, 7), 0.3)
# exit: wind + birds outside
n = int(14 * SR); put(24.8, bandpass(bandnoise(n, 200, 3000), 300, 1800) * np.minimum(1, np.arange(n) / SR / 1.5), 0.07)
# low point: heartbeat, fire dying, spider pushes through
for tt in np.arange(26.6, 32.7, 0.75): put(tt, hit(0.3, 48), 0.45); put(tt + 0.2, hit(0.3, 48), 0.3)
put(31.3, whoosh(0.6, 100, 2000), 0.35); put(31.3, hiss(1.2), 0.55); put(31.35, crunch(4), 0.3)
n = int(2.0 * SR); put(30.7, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.14); put(32.4, breath(2.5, 5), 0.25)
# drops + leap + finale
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25); put(33.3, whoosh(0.9, 250, 4000), 0.35)
put(34.1, hit(0.4, 90), 0.45); put(34.15, crunch(8), 0.2); put(34.4, step(1.2), 0.3)
put(34.6, hiss(1.6), 0.6); put(34.7, chitter(1.2, 9), 0.35); put(35.9, whoosh(1.2, 100, 1200), 0.2)
def chirp(f=3000, seed=0):
    r = np.random.default_rng(seed); n = int(0.5 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(3 + int(r.random() * 3)):
        s0 = k * 0.09; m = (t >= s0) & (t < s0 + 0.06); out[m] += np.sin(2 * np.pi * (f + 1500 * (t[m] - s0) / 0.06) * (t[m] - s0)) * np.sin(np.pi * (t[m] - s0) / 0.06)
    return out
for i, tt in enumerate(np.arange(34.3, 39.5, 0.7)): put(tt, chirp(2600 + 400 * rng.random(), i), 0.06, rng.random() - 0.5)
n = int(5.5 * SR); put(34.2, lowpass(bandnoise(n, 40, 600), 250), 0.05); put(36.6, breath(2, 6), 0.25)
for a, b in ((4.78, 5.0), (32.78, 33.0)):
    i0, i1 = int(a * SR), int(b * SR); fx[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None] ** 4
i0 = int(39.2 * SR); fx[i0:] *= np.linspace(1, 0, len(fx) - i0)[:, None] ** 2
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
