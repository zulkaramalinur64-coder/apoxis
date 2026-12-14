"""Synthesize sound effects for Cheetah (30 s) and mix them with the music.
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

D1, D2 = 5.0, 23.0
PAN = {'EGO': -0.45, 'MOTIVATION': 0.0, 'ADRENALINE': 0.45}
END = {'EGO': 8.3, 'MOTIVATION': 14.7, 'ADRENALINE': 23.8}     # runner footsteps stop
CEND = {'EGO': 8.6, 'MOTIVATION': 15.0, 'ADRENALINE': 24.45}   # cheetah gallop stops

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

# wind / savanna bed
n = int(23 * SR); put(0, lowpass(bandnoise(n, 100, 3000), 1500) * (0.6 + 0.4 * np.sin(np.linspace(0, 9, n)) ** 2), 0.05)
for name, pan in PAN.items():
    t = 0.12
    while t < END[name]:
        rate = 0.27 if (name == 'ADRENALINE' and (5 < t < 7.2 or t > 23)) else 0.31
        if name != 'EGO' and 8.25 < t < 8.85: t += rate; continue
        if name == 'ADRENALINE' and 14.6 < t < 15.4: t += rate; continue
        put(t, step(0.9), 0.12, pan); t += rate
    t = 0.05
    while t < CEND[name]:
        for o in (0, 0.06, 0.2, 0.25): put(t + o, paw(), 0.07 if name != 'ADRENALINE' or t < 23 else 0.1, pan - 0.15)
        t += 0.51
# EGO: taunt, falls onto the spikes
put(7.5, laugh(220, 4, 0.18, 2), 0.25, -0.45)
put(8.3, whoosh(0.3, 300, 3000), 0.2, -0.45)
put(8.55, hit(0.4, 90), 0.6, -0.45); put(8.55, clank(1400) * 0.4, 0.35, -0.45); put(8.57, squish(), 0.4, -0.45); put(8.62, breath(2.2, 3), 0.3, -0.45)
put(8.55, growl(0.6, 70, 1) * 0.6, 0.25, -0.5); put(9.0, stamp(), 0.5, -0.45)
# jumps over the spikes (motivation + adrenaline + their cheetahs)
for pan in (0.0, 0.45):
    put(8.25, whoosh(0.4, 300, 3500), 0.22, pan); put(8.85, step(1.4), 0.25, pan)
    put(8.6, whoosh(0.45, 200, 2500), 0.18, pan - 0.15); put(9.2, paw(), 0.15, pan - 0.15)
# MOTIVATION: "just jump it", smacks the log, gets eaten
put(13.95, breath(1.2, 4), 0.25, 0.0)
put(14.7, whoosh(0.3, 300, 3500), 0.22, 0.0)
put(14.95, hit(0.45, 110), 0.65, 0.0); put(14.96, lowpass(bandnoise(int(0.25 * SR), 80, 900), 500) * env(int(0.25 * SR), 0.002, 0.1, 3), 0.5, 0.0)
put(15.35, hit(0.35, 70), 0.45, 0.0)
put(15.0, growl(0.9, 70, 5), 0.6, 0.0); put(15.25, crunch(1), 0.55, 0.0); put(15.5, crunch(2), 0.45, 0.0)
put(15.3, lowpass(bandnoise(int(1.2 * SR), 100, 4000), 1500) * env(int(1.2 * SR), 0.01, 0.5, 2), 0.3, 0.0)
put(15.5, whoosh(0.5, 500, 5000), 0.2, 0.1); put(15.75, stamp(), 0.5, 0.0)
put(17.1, growl(0.35, 90, 8) * 0.8, 0.35, 0.0)  # burp
# ADRENALINE: slides under the log, his cheetah leaps it
put(14.6, scrape(0.8), 0.3, 0.45); put(15.4, whoosh(0.5, 200, 2500), 0.2, 0.3); put(15.8, paw(), 0.2, 0.3)
# low point
for tt in np.arange(19.3, 22.7, 0.8): put(tt, hit(0.35, 48), 0.45); put(tt + 0.19, hit(0.35, 48), 0.3)
put(19.2, growl(1.4, 60, 9), 0.25, 0.3); put(21.5, breath(2.0, 6), 0.3, 0.45); put(22.2, breath(2.0, 7), 0.3, 0.45)
n = int(1.8 * SR); put(21.0, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.15)
# helicopter: arrives with the final drop, lifts off, fades away
r = rotor(4.0); n = len(r); g = np.minimum(1, np.linspace(0, 4, n) / 0.5) * np.clip(1 - (np.linspace(0, 4, n) - 2.6) / 1.4, 0, 1)
put(23.0, r * g, 0.35, 0.2)
put(23.85, whoosh(0.3, 300, 3500), 0.25, 0.2); put(24.05, clank(1100) * 0.4, 0.4, 0.2); put(24.05, hit(0.25, 140), 0.35, 0.2)
put(24.45, growl(0.7, 65, 11), 0.6, -0.1); put(24.45, whoosh(0.5, 200, 3000), 0.25, -0.1); put(25.05, hit(0.4, 60), 0.45, -0.1)
put(25.7, pant(1.4), 0.12, -0.1)
# drops / card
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
