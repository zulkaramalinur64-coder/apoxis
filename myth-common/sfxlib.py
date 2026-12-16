"""Shared SFX library for the MYTH series (40 s, 15 run, 1 survives). Import with sys.path.insert."""
import sys, wave
import numpy as np

SR = 44100
DUR = 40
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

# ================= MYTH generic events =================
ELIM = [5.0, 6.8, 8.6, 10.4, 12.2, 14.0, 15.8, 17.6, 19.4, 21.2, 23.0, 24.8, 26.6, 30.0]

def roar(dur=1.4, f0=80, seed=0, grit=0.6):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.sin(np.pi * t / dur) + 0.05 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 12)) * (1 + grit * np.sign(np.sin(2 * np.pi * (30 + 10 * r.random()) * t)) * 0.3)
    src = src + grit * 1.5 * bandnoise(n, 150, 3000)
    return bandpass(src, 60, 2600) * env(n, 0.06, dur, 1.8) / 4

def hiss(dur=1.0):
    n = int(dur * SR); return bandpass(bandnoise(n, 3000, 10000), 3500, 9000) * np.sin(np.linspace(0, np.pi, n)) ** 0.6

def sting(seed=0):   # elimination hit: tiny rising whoosh + punch
    out = np.zeros(int(1.0 * SR)); w = whoosh(0.28, 400, 5000); out[:len(w)] += w * 0.5
    h = hit(0.5, 60 + 20 * (seed % 3)); o = int(0.25 * SR); out[o:o + len(h)] += h[:len(out) - o]
    return out

def thud():
    return hit(0.5, 55) + crunch(3) * 0.3

def stone(seed=0):   # stone crackle: dense clicks + low knock
    r = np.random.default_rng(seed); n = int(0.8 * SR); out = lowpass(bandnoise(n, 100, 1500), 500) * env(n, 0.002, 0.4, 3) * 0.5
    for k in range(40):
        o = int(r.random() ** 1.6 * 0.6 * SR); m = 500; out[o:o + m] += bandnoise(m, 1500, 9000) * env(m, 0.0003, 0.004, 3) * r.random()
    h = hit(0.4, 90); out[:len(h)] += h * 0.6
    return out

def fire(dur, seed=0):
    n = int(dur * SR); b = lowpass(bandnoise(n, 40, 2000), 700) * (0.7 + 0.3 * np.sin(np.linspace(0, dur * 9, n)))
    return b * 0.8 + crackle(dur, seed) * 0.6

def splash():
    n = int(0.9 * SR); return bandpass(bandnoise(n, 200, 8000), 300, 6000) * env(n, 0.005, 0.5, 3) + np.pad(hit(0.3, 80), (0, n))[:n] * 0.4

def chime(f=880, dur=1.5):
    t = np.arange(int(dur * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in ((1, 1, 2.5), (2.01, 0.4, 4), (3.02, 0.2, 6)))

def flap():
    n = int(0.35 * SR); return lowpass(bandnoise(n, 60, 1500), 500) * np.sin(np.linspace(0, np.pi, n)) ** 3 * 1.4

def myth_base(seed=1, steps=(0.1, 32.78), elim_gain=0.55):
    """crowd footsteps, elimination stingers, drops, low-point heartbeat + riser, final swell"""
    r = np.random.default_rng(seed)
    n = int(40 * SR); put(0, lowpass(bandnoise(n, 30, 400), 160), 0.05)
    # many feet: density falls as runners drop
    for tt in np.arange(steps[0], steps[1], 0.09):
        alive = 15 - sum(1 for e in ELIM if e <= tt)
        if r.random() < alive / 15: put(tt + 0.02 * r.random(), step(0.6 + 0.4 * r.random()), 0.22, r.random() * 1.2 - 0.6)
    for tt in np.arange(0.5, 32.7, 0.6):
        alive = 15 - sum(1 for e in ELIM if e <= tt)
        if r.random() < 0.5 * alive / 15: put(tt, breath(0.3, int(r.integers(0, 6))), 0.08, r.random() - 0.5)
    for k, e in enumerate(ELIM):
        put(e - 0.25, sting(k), elim_gain, 0.3 * np.sin(k * 2.1))
    # low point
    for tt in np.arange(30.9, 32.7, 0.6): put(tt, hit(0.3, 48), 0.45); put(tt + 0.2, hit(0.3, 48), 0.3)
    n = int(2.0 * SR); put(30.78, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.15)
    # drops
    put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
    put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25)

def myth_write(out_path, gain=0.85):
    for a, b in ((4.78, 5.0), (32.78, 33.0)):
        i0, i1 = int(a * SR), int(b * SR); fx[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None] ** 4
    i0 = int(39.2 * SR); fx[i0:] *= np.linspace(1, 0, len(fx) - i0)[:, None] ** 2
    mix = fx * gain
    peak = np.abs(mix).max()
    ax = np.abs(mix); th = 0.8
    mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th))))
    mix = np.clip(mix, -1, 1)
    with wave.open(out_path, 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print('ok peak', round(float(peak), 3))

def panel_base(outs, seed=1, step_dt=0.19):
    """3-panel format: footsteps of the runners still in the race, panel-out stingers, drops, low point"""
    r = np.random.default_rng(seed)
    n = int(40 * SR); put(0, lowpass(bandnoise(n, 30, 400), 160), 0.05)
    for tt in np.arange(0.2, 32.78, step_dt):
        k = sum(1 for o in outs if o > tt)
        for j in range(k): put(tt + 0.05 * j + 0.01 * r.random(), step(0.7 + 0.3 * r.random()), 0.14, (j - 1) * 0.4)
    for tt in np.arange(23.6, 26.6, 0.55): put(tt, breath(0.3, 2), 0.16, -0.2)
    for tt in np.arange(27.5, 32.7, 0.42): put(tt, breath(0.35, 3), 0.22, -0.2)
    for o in outs:
        if o < 33: put(o - 0.25, sting(int(o)), 0.55); put(o + 0.6, stamp(), 0.45)
    for tt in np.arange(28.0, 32.7, 0.8): put(tt, hit(0.3, 48), 0.45); put(tt + 0.2, hit(0.3, 48), 0.3)
    n = int(2.6 * SR); put(30.2, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.15)
    put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
    put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
