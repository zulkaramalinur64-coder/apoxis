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
# ---- KRAKEN SHIP ----
def creak(d=0.4, f=110):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(np.sign(np.sin(2 * np.pi * (f + 60 * t / d) * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)), 300, 2500) * np.sin(np.pi * t / d)
def wstep(g=1.0):
    n = int(0.16 * SR); t = np.arange(n) / SR; return (lowpass(bandnoise(n, 60, 900), 500) * np.exp(-t * 25) + bandpass(bandnoise(n, 600, 2500), 700, 2000) * np.exp(-t * 50) * 0.3) * g
def slosh(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 60, 3000), 1400) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t))
def groan(d=2.0, f=55):
    n = int(d * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * t))) / SR
    return lowpass(np.tanh(2 * np.sin(ph)) + 0.4 * bandnoise(n, 30, 400), 400) * np.sin(np.pi * t / d)
def rip(d=2.5):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(bandnoise(n, 800, 7000), 1200, 5000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 31 * t))) * np.minimum(1, t / 0.05) * np.exp(-np.maximum(0, t - d + 0.3) * 8)
n = int(40 * SR); tt_ = np.arange(n) / SR
put(0, lowpass(bandnoise(n, 30, 1500), 500) * (0.5 + 0.5 * np.sin(tt_ * 0.9) ** 2), 0.18)
put(0, bandpass(bandnoise(n, 2000, 8000), 2500, 6000) * 0.4, 0.015)
for tt in np.arange(0.5, 40, 2.3): put(tt + 0.4 * rng.random(), creak(0.6, 70 + 40 * rng.random()), 0.07, rng.random() - 0.5)
for tt in np.arange(0.15, 3.3, 0.33): put(tt, wstep(0.8), 0.12, rng.random() * 0.4 - 0.2)
put(2.5, slosh(1.5), 0.3); put(3.9, slosh(1.2), 0.35); put(4.3, groan(1.5, 50), 0.35)
# tentacle emerges, slams
for tt in (4.6, 8.0, 10.2, 26.5, 27.5, 31.0): put(tt, slosh(1.0), 0.4, rng.random() * 0.6 - 0.3); put(tt, splash_ := lowpass(bandnoise(int(0.8 * SR), 100, 5000), 3000) * np.exp(-np.arange(int(0.8 * SR)) / SR * 5), 0.35)
put(6.2, hit(0.6, 70), 0.8); put(6.2, crunch(1), 0.45); put(6.25, creak(0.5, 60), 0.3)
for t0, t1 in ((5.05, 6.0), (6.6, 8.0), (19.5, 21.3), (21.9, 23.0)):
    for tt in np.arange(t0, t1, 0.17): put(tt, wstep(1.0), 0.16, rng.random() * 0.4 - 0.2)
# hatch: lid open/slam; grab
put(7.0, creak(0.4, 90), 0.25); put(8.55, hit(0.4, 110), 0.6); put(8.55, crunch(3), 0.35); put(8.9, breath(1.2, 2), 0.12, -0.3)
put(10.6, hit(0.3, 150), 0.4); put(10.65, whoosh(0.8, 200, 3000), 0.3); put(11.0, breath(1.0, 4), 0.14, 0.3); put(11.8, slosh(1.0), 0.35)
# shroud climb
for tt in np.arange(8.05, 12.2, 0.32): put(tt, creak(0.12, 150 + 50 * rng.random()), 0.12); put(tt, wstep(0.4), 0.1)
# cable zip
put(12.55, whoosh(0.3, 300, 3000), 0.2); put(12.8, hit(0.2, 160), 0.3)
m = int(2.2 * SR); t = np.arange(m) / SR; put(12.8, bandpass(bandnoise(m, 1500, 8000), 2000, 6000) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.minimum(1, t / 0.2), 0.22); put(12.8, whoosh(2.2, 200, 2500), 0.2)
put(15.0, hit(0.35, 110), 0.4); put(15.6, hit(0.6, 70), 0.6); put(15.6, crunch(5), 0.4)
# knife slide down the sail
put(16.6, whoosh(0.3, 400, 4000), 0.2); put(16.9, blip(3500, 0.08), 0.1); put(16.9, rip(2.5), 0.32); put(19.5, hit(0.35, 110), 0.4)
# hop over sweeping tentacle
put(21.3, whoosh(0.6, 200, 3000), 0.35); put(21.6, hit(0.5, 60), 0.5); put(21.6, crunch(7), 0.3); put(21.9, hit(0.3, 120), 0.35)
# low point: ship groans and tilts
put(26.4, groan(4.0, 42), 0.5); put(29.0, groan(3.5, 38), 0.45)
for tt in (26.6, 27.4, 28.6, 29.8, 31.2, 32.2): put(tt, creak(0.7, 55 + 20 * rng.random()), 0.25, rng.random() - 0.5)
put(28.6, hit(0.5, 60), 0.45); put(28.6, crunch(9), 0.3); put(30.0, hit(0.4, 65), 0.35)
for tt in np.arange(27.0, 32.7, 0.9): put(tt, breath(0.8, int(tt * 3)), 0.1)
n2 = int(2.0 * SR); put(30.7, bandnoise(n2, 200, 6000) * np.linspace(0, 1, n2) ** 2, 0.1)
# rope swing
put(33.05, whoosh(0.3, 300, 3000), 0.25); put(33.3, creak(0.4, 90), 0.25); put(33.3, whoosh(1.0, 200, 2500), 0.35); put(34.3, whoosh(0.4, 300, 3500), 0.25); put(34.65, hit(0.4, 110), 0.5)
# ship sinks
put(34.8, groan(5.0, 36), 0.55); m = int(5 * SR); put(35.0, lowpass(bandnoise(m, 40, 2500), 900) * np.sin(np.pi * np.arange(m) / m), 0.35)
for tt in np.arange(35.2, 39.5, 0.6): put(tt, crunch(int(tt * 7)), 0.12, rng.random() - 0.5); put(tt + 0.3, slosh(0.8), 0.2)
put(36.0, breath(2, 6), 0.2); put(37.4, hit(0.3, 140), 0.25)
# drops
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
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
