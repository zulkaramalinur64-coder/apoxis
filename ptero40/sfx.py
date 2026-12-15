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
# ---- PTERO CANYON ----
def screech(d=1.0, f0=1800, seed=0):
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1.1 - 0.45 * t / d) * (1 + 0.06 * np.sin(2 * np.pi * 31 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.6 * np.sin(2.01 * ph + 0.3) + 0.35 * np.sin(3.02 * ph) + 0.6 * bandpass(bandnoise(n, 1000, 8000), 1200, 6000)
    return np.tanh(2.2 * s) * np.minimum(1, t / 0.02) * np.exp(-np.maximum(0, t - d * 0.35) * 3.5)
def flap(g=1.0):
    n = int(0.4 * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 30, 1200), 450) * np.sin(np.pi * t / 0.4) ** 2 * g + bandpass(bandnoise(n, 600, 3000), 700, 2400) * np.exp(-t * 16) * 0.35 * g
def snap():
    n = int(0.12 * SR); t = np.arange(n) / SR; return bandpass(bandnoise(n, 1500, 9000), 2000, 7000) * np.exp(-t * 60) + hit(0.12, 600)[:n] * 0.3
# canyon wind
n = int(40 * SR); w = bandpass(bandnoise(n, 100, 2500), 180, 1200) * (0.55 + 0.45 * np.sin(np.linspace(0, 13, n)) ** 2); put(0, w, 0.09)
for tt in np.arange(0.15, 3.3, 0.3): put(tt + 0.03 * rng.random(), step(0.7), 0.1, rng.random() * 0.6 - 0.3)
# screeches
for tt, f, d, g in ((2.5, 1500, 1.2, 0.18), (4.1, 1900, 1.0, 0.35), (6.3, 1700, 0.8, 0.3), (7.3, 2100, 0.9, 0.35), (10.3, 2000, 0.8, 0.32), (12.6, 1800, 0.9, 0.3), (19.9, 2000, 0.8, 0.28), (20.8, 2200, 0.7, 0.3), (24.4, 1600, 1.1, 0.25),
                  (26.6, 1700, 1.0, 0.3), (28.1, 2100, 0.8, 0.35), (29.4, 1500, 1.2, 0.22), (30.0, 2000, 0.8, 0.35), (32.0, 1800, 0.9, 0.25), (35.4, 2300, 0.9, 0.38), (36.9, 1700, 1.0, 0.22), (38.3, 1500, 1.2, 0.16)):
    put(tt, screech(d, f, int(tt * 7)), g, rng.random() * 0.8 - 0.4)
# flaps near camera
for t0, t1, per, g in ((4.0, 5.2, 0.5, 0.9), (7.2, 9.6, 0.42, 1.0), (10.2, 11.2, 0.5, 0.8), (12.6, 16.3, 0.4, 1.0), (20.4, 21.4, 0.5, 0.8), (27.9, 28.8, 0.5, 0.9), (29.8, 30.6, 0.5, 0.9), (35.2, 36.4, 0.45, 1.0), (36.4, 39.8, 0.9, 0.35)):
    for tt in np.arange(t0, t1, per): put(tt, flap(g), 0.55, rng.random() * 0.6 - 0.3)
for tt in (4.2, 7.4, 10.4, 21.0, 28.2, 30.1): put(tt - 0.3, whoosh(0.6, 150, 3500), 0.45)
for tt in (4.45, 7.65, 10.65, 28.45, 30.3, 35.7, 35.95, 36.25): put(tt, snap(), 0.35)
# runners
for t0, t1 in ((5.1, 12.55), (18.45, 18.95), (22.25, 23.5), (33.0, 33.75)):
    for tt in np.arange(t0, t1, 0.17): put(tt, step(0.9), 0.14, rng.random() * 0.4 - 0.2)
# B taken: scream fades up
put(7.6, hit(0.3, 120), 0.3); n = int(2.4 * SR); t = np.arange(n) / SR; put(7.7, bandpass(bandnoise(n, 400, 3000), 600, 2200) * np.exp(-t * 1.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)), 0.12, 0.3)
# A knocked down
put(10.6, hit(0.4, 90), 0.45); put(10.65, crunch(2), 0.3); put(10.7, scrape(0.4), 0.3); put(11.2, breath(1.4, 3), 0.15, -0.3)
# leg grab + flight
put(12.55, whoosh(0.3, 300, 3000), 0.2); put(12.9, hit(0.25, 160), 0.3); n = int(3.4 * SR); put(12.9, bandpass(bandnoise(n, 200, 4000), 300, 2000) * np.minimum(1, np.arange(n) / SR / 0.3), 0.18)
# drop into the river
put(16.3, whoosh(0.55, 2500, 300), 0.3); put(16.85, hit(0.5, 70), 0.45); n = int(1.3 * SR); put(16.85, lowpass(bandnoise(n, 100, 6000), 3000) * np.exp(-np.arange(n) / SR * 3.5), 0.5)
for tt in np.arange(17.0, 17.9, 0.28): n = int(0.25 * SR); put(tt, lowpass(bandnoise(n, 100, 3000), 1500) * np.sin(np.pi * np.arange(n) / n), 0.2)
put(17.9, scrape(0.4), 0.2); put(18.3, breath(1.2, 4), 0.15)
# pillar hops + creaks
for a, _ in ((18.95, 0), (19.5, 0), (20.05, 0), (20.6, 0), (21.15, 0), (21.7, 0)): put(a, whoosh(0.25, 400, 3000), 0.12); put(a + 0.43, hit(0.25, 120), 0.35); put(a + 0.43, crunch(int(a * 10)), 0.15)
n = int(3.6 * SR); put(18.8, lowpass(bandnoise(n, 20, 200), 90) * (0.5 + 0.5 * np.sin(np.arange(n) / SR * 3)), 0.25)
# pillar hit and fall
put(HITT := 21.0, hit(0.6, 60), 0.6); put(21.0, crunch(7), 0.45); n = int(2.4 * SR); put(21.1, lowpass(bandnoise(n, 30, 1500), 500) * np.linspace(0.3, 1, n) * np.exp(-np.maximum(0, np.arange(n) / SR - 2.0) * 8), 0.3); put(23.4, hit(0.8, 45), 0.25); put(23.4, crunch(9), 0.15)
put(23.5, scrape(0.45), 0.3); put(23.55, crunch(10), 0.2)
for tt in (23.9, 24.3, 24.7): put(tt, tick(), 0.05)
# low point
for tt in np.arange(26.5, 32.7, 0.75): put(tt, hit(0.3, 48), 0.35); put(tt + 0.2, hit(0.3, 48), 0.25)
n = int(2.0 * SR); put(30.7, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.1); put(32.2, breath(2.5, 5), 0.25)
for tt in np.arange(30.85, 31.9, 0.33): put(tt, step(0.5), 0.1)
# leap into the crevice
put(33.75, whoosh(0.9, 200, 3500), 0.4); put(34.65, hit(0.4, 110), 0.45); put(34.65, crunch(12), 0.25)
put(36.0, breath(2, 6), 0.2); put(37.7, breath(2, 7), 0.16)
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
