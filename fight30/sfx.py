"""Synthesize sound effects for Zombies (30 s) and mix them with the music.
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

# --- AWAKENING events ---
def punch(f0=95, g=1.0):
    h = hit(0.28, f0) * g; m = int(0.06 * SR); h[:m] += bandnoise(m, 800, 5000) * env(m, 0.002, 0.05) * 0.5; return h
def tstop(t):
    return t if t < 23.15 else (23.15 if t < 25.3 else t - 2.15)
# rain bed (cut during time stop), thunder-ish rumble
n = int(29 * SR); rb = bandnoise(n, 1500, 9000) * 0.5 + lowpass(bandnoise(n, 60, 800), 300) * 0.8
tt = np.arange(n) / SR; gate = np.where((tt > 23.15) & (tt < 25.3), 0.0, 1.0); gate = np.convolve(gate, np.ones(800) / 800, 'same')
put(0, rb * gate, 0.08)
# run-in steps
for k, pan in enumerate((-0.4, -0.15, 0.15, 0.4)):
    t = 0.1 + k * 0.05
    while t < 1.6: put(t, step(0.9), 0.12, pan); t += 0.22
put(0.5, growl(1.2, 55, 1), 0.35, 0.4)
# EGO flex, gets smashed
put(5.6, whoosh(0.3, 300, 2000), 0.15, -0.2); put(6.1, laugh(230, 3, 0.18, 2), 0.18, -0.2)
put(7.9, whoosh(0.35, 200, 3000), 0.3, 0.3); put(8.2, punch(70, 1.2), 0.7, -0.1); put(8.25, crunch(1), 0.4, -0.1)
put(8.4, whoosh(0.8, 300, 4000), 0.25, -0.5); put(8.75, stamp(), 0.5)
# EGO jump kick (blocked)
put(6.7, whoosh(0.45, 300, 3000), 0.3, -0.1); put(7.5, punch(150, 0.8), 0.5, 0.1); put(7.5, clank(900) * 0.3, 0.2)
# DISCIPLINE: remote beep, bomb whistle, explosion
def sine(f0, f1, dur):
    n = int(dur * SR); f = np.linspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR)
for k in range(2): b = sine(1900, 1900, 0.07); put(10.27 + k * 0.11, b * env(len(b), 0.003, 0.06), 0.25, -0.2)
w = sine(1700, 450, 1.1); put(10.5, w * np.linspace(0.2, 1, len(w)), 0.12, 0.2)
put(11.6, hit(1.8, 32), 1.0); put(11.6, crunch(7), 0.6); n = int(2.2 * SR); put(11.6, lowpass(bandnoise(n, 40, 3000), 900) * env(n, 0.005, 2.0, 2.5), 0.7)
put(12.1, breath(0.4, 3), 0.2)
put(13.0, whoosh(0.3, 150, 2000), 0.25); put(13.3, hit(0.8, 40), 0.85); put(13.32, crunch(2), 0.45); put(13.55, stamp(), 0.5)
# MOTIVATION frenzy, burnout, uppercut
for t in np.arange(14.25, 16.4, 1 / 7): put(t, punch(140 + 30 * ((t * 7) % 2), 0.55), 0.28, 0.15 * np.sin(t * 9))
put(14.3, breath(1.8, 10), 0.3); put(15.3, breath(1.8, 11), 0.3)
for k, t in enumerate((16.7, 17.2, 17.7)): put(t, breath(0.9, 20 + k), 0.3)
put(17.8, whoosh(0.3, 200, 3500), 0.3); put(18.0, punch(65, 1.3), 0.75); put(18.05, crunch(3), 0.4); put(18.2, whoosh(1.0, 300, 4000), 0.25, -0.4); put(18.35, stamp(), 0.5)
# HERO punch, countered, knee
put(19.3, punch(120, 0.6), 0.3); put(19.5, punch(60, 1.4), 0.8); put(19.55, crunch(4), 0.35); put(19.8, hit(0.4, 80), 0.35, -0.2)
# low point: heartbeat slowing + growl + riser
for k, t in enumerate(np.arange(20.1, 22.7, 0.75 + 0.0)): put(t, hit(0.35, 48), 0.5); put(t + 0.2, hit(0.35, 48), 0.32)
put(20.4, growl(1.6, 50, 3), 0.4, 0.3); put(21.6, growl(1.0, 45, 4), 0.35, 0.3)
n = int(1.7 * SR); put(21.0, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.18)
# AWAKEN: boom, time-stop tick, whoosh
put(23.0, hit(1.6, 38), 0.95); put(23.0, whoosh(0.6, 200, 8000)[::-1], 0.3)
for k, dt in enumerate((0.0, 0.35, 0.75, 1.25, 1.85)): put(23.15 + dt, tick(), 0.35)
d = sine(190, 28, 1.4); put(23.0, d * env(len(d), 0.01, 1.3, 1.5), 0.7)
n = int(2.4 * SR); tt2 = np.arange(n) / SR; bell = sum(a * np.sin(2 * np.pi * f * tt2) * np.exp(-tt2 * dk) for f, a, dk in ((523, 1, 1.2), (1342, 0.6, 1.8), (2215, 0.4, 2.5), (3011, 0.3, 3.2), (4170, 0.2, 4)))
put(23.12, bell / 2.5, 0.35)
r = whoosh(1.0, 300, 8000)[::-1]; put(22.0, r, 0.25)
u = sine(30, 220, 0.45); put(24.85, u * np.linspace(0, 1, len(u)) ** 2, 0.4)
n = int(2.1 * SR); put(23.2, lowpass(bandnoise(n, 40, 300), 120) * env(n, 0.3, 1.5, 1.5), 0.35)
# barrage 24.0-25.2: rapid alternating punches
for i, t in enumerate(np.arange(24.0, 25.22, 1 / 18)): put(t, punch(110 + (i % 3) * 25, 0.6), 0.32, 0.25 * (1 if i % 2 else -1))
# time resumes: shatter
put(25.3, hit(1.4, 42), 0.95); put(25.3, crunch(5), 0.7); put(25.32, crunch(6), 0.5, 0.3); put(25.35, whoosh(0.9, 800, 9000), 0.35, 0.3)
for k in range(10): put(25.6 + k * 0.08, clank(2000 + 300 * (k % 4)) * 0.3, 0.12, (k % 3 - 1) * 0.4)
put(26.3, breath(0.4, 30), 0.25)
# drops / card
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(26.5, breath(0.5, 31), 0.2)
for a, b in ((4.78, 5.0), (22.78, 23.0)):
    i0, i1 = int(a * SR), int(b * SR); fx[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None] ** 4
i0 = int(29.2 * SR); fx[i0:] *= np.linspace(1, 0, len(fx) - i0)[:, None] ** 2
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
