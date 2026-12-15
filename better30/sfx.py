"""Synthesize sound effects for 1% Better (30 s) and mix them with the music.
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



def clap(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(3.5 * SR))
    for k in range(60):
        c = bandpass(bandnoise(int(0.03 * SR), 600, 6000), 800, 4000) * env(int(0.03 * SR), 0.001, 0.012, 2); o = int(r.random() * (len(out) - len(c))); out[o:o + len(c)] += c * (0.4 + 0.6 * r.random())
    return out


def rndj(i):
    x = np.sin(i * 127.1 + 311.7) * 43758.5453; return x - np.floor(x)

def thump(f=95):
    n = int(0.22 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 22) + bandnoise(n, 300, 3000) * env(n, 0.0005, 0.015, 3) * 0.5

def swish():
    n = int(0.45 * SR); x = bandpass(bandnoise(n, 1500, 9000), 2500, 7000) * env(n, 0.02, 0.3, 2)
    return x + bandnoise(n, 300, 1500) * env(n, 0.005, 0.08, 3) * 0.3

def squeak(seed=0):
    r = np.random.default_rng(seed); n = int(0.12 * SR); t = np.arange(n) / SR; f = 2200 + 600 * r.random()
    return np.sin(2 * np.pi * (f * t + 400 * t * t / 0.12)) * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.5

def crowd(dur, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); x = lowpass2(bandnoise(n, 200, 3500), 2500)
    sw = np.interp(np.arange(n), np.linspace(0, n, int(dur * 3) + 2), 0.7 + 0.3 * r.random(int(dur * 3) + 2)); return x * sw

def whistle():
    n = int(0.5 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (2900 * t + 30 * np.sin(2 * np.pi * 40 * t) / (2 * np.pi * 40) * 2 * np.pi)) * env(n, 0.01, 0.4, 1.2) * 0.5

def heartbeat():
    a = np.zeros(int(0.45 * SR)); h = hit(0.25, 55); a[:len(h)] += h; o = int(0.18 * SR); a[o:o + len(h)] += hit(0.25, 50) * 0.7; return a

def buzzer():
    n = int(1.0 * SR); t = np.arange(n) / SR; e = np.clip(t / 0.01, 0, 1) * np.clip((1.0 - t) / 0.05, 0, 1)
    return (np.sign(np.sin(2 * np.pi * 220 * t)) * 0.4 + np.sign(np.sin(2 * np.pi * 223 * t)) * 0.3) * e

def riser(dur):
    n = int(dur * SR); return bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2

def rain(dur):
    n = int(dur * SR); return bandpass(bandnoise(n, 800, 9000), 1500, 8000) * env(n, 0.5, 0.5, 1) if False else bandpass(bandnoise(n, 800, 9000), 1500, 8000) * np.clip(np.minimum(np.arange(n) / (0.4 * SR), (n - np.arange(n)) / (0.4 * SR)), 0, 1)

def wind(dur):
    n = int(dur * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 100, 1500), 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t)) * np.clip(np.minimum(t / 0.5, (dur - t) / 0.5), 0, 1)

def ball_bounces(t0, x_amp=1.0, n=4, period=0.52, g=0.35):
    for k in range(n): put(t0 + k * period * (0.85 ** k), thump(95), g * (0.6 ** k))

def snore(dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 60, 1200), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 45 * t)) * np.sin(np.linspace(0, np.pi, n)) ** 2

def stamp():
    a = clank(900) * 0.3; b = hit(0.3, 120) * 0.8; a[:len(b)] += b; return a


def creak(seed=0, dur=0.35):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; f = 180 + 120 * r.random()
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.3 * np.sin(2 * np.pi * 3 * t))) / SR
    pulses = (np.sin(2 * np.pi * (40 + 30 * r.random()) * t) > 0.6).astype(float)
    return bandpass(np.sign(np.sin(ph)) * pulses, 300, 2500) * np.sin(np.linspace(0, np.pi, n)) ** 2

def plank_step(seed=0):
    a = thump(120 + 30 * np.random.default_rng(seed).random()) * 0.8; c = creak(seed, 0.18); a[:len(c)] += c * 0.25; return a

def snap():
    n = int(0.5 * SR); x = bandnoise(n, 500, 9000) * env(n, 0.0005, 0.05, 2)
    for k in range(5):
        o = int((0.02 + 0.03 * k) * SR); c = bandnoise(int(0.03 * SR), 800, 6000) * env(int(0.03 * SR), 0.0005, 0.01, 2); x[o:o + len(c)] += c * 0.6
    h = hit(0.4, 90); x[:len(h)] += h * 0.6; return x

def scream(dur=1.0, f0=520):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * np.exp(-t * 1.3) * (1 + 0.03 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(a * np.sin(m * ph) for m, a in ((1, 1), (2, 0.5), (3, 0.3), (4, 0.15)))
    return bandpass(y, 300, 3500) * np.clip(t / 0.05, 0, 1) * np.exp(-t * 1.8)

def wind(dur):
    n = int(dur * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 80, 1500), 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t))

def steps(v, t0, t1, pan, gain, seed):
    ph = 0.0; last = 0; t = t0; dt = 1 / 240.
    while t < t1:
        vv = abs(v(t)); ph += vv * dt * 5.2
        if int(ph / np.pi) > last: last = int(ph / np.pi); put(t, plank_step(seed + last), gain, pan)
        t += dt

def ding(f=1320):
    return tone(f, 1.2, (1, 0.4, 0.15)) * env(int(1.2 * SR), 0.003, 0.5, 2)

def buzz():
    n = int(0.5 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 180 * t) * (np.sin(2 * np.pi * 8 * t) > 0) * 0.5


D1 = 5.0
def dayF(t): return 1 if t < D1 else 1 + 364 * min(1, (t - D1) / 20.4) ** 1.35
def sOf(t): return (dayF(t) - 1) / 3
def stone_step(seed, f=140):
    a = thump(f + 20 * np.random.default_rng(seed).random()) * 0.7; c = bandnoise(int(0.05 * SR), 1500, 7000) * env(int(0.05 * SR), 0.0005, 0.015, 3); a[:len(c)] += c * 0.25; return a
def rainS(dur):
    n = int(dur * SR); return bandpass(bandnoise(n, 800, 9000), 1500, 8000) * np.clip(np.minimum(np.arange(n) / (0.4 * SR), (n - np.arange(n)) / (0.4 * SR)), 0, 1)
put(0, wind(30), 0.1)
# footsteps: up (hero) and down
last = 0; t = 0.0
while t < 25.4:
    s = (sOf(t) + 0.8) * 2.4 / np.pi + (t * 3.2 / np.pi if t < D1 else 0)
    if int(s) > last: last = int(s); put(t, stone_step(last), 0.2 if t < 15 else 0.15, -0.25)
    t += 1 / 240
last = 0; t = 0.0
while t < 23:
    s = (sOf(t) + 0.8) * 2.4 * 0.8 / np.pi + (t * 3.2 / np.pi if t < D1 else 0)
    if int(s) > last: last = int(s); put(t, stone_step(last + 999, 110), 0.12, 0.3)
    t += 1 / 240
# day ticks every 10 days
last = 0; t = D1
while t < 25.4:
    d = int(dayF(t) // 10)
    if d > last: last = d; put(t, tick(), 0.05)
    t += 1 / 240
# phone buzzes / notification blips for the 1% worse guy
for tt in (5.6, 8.2, 10.9, 13.4, 16.0, 18.7): put(tt, buzz(), 0.09, 0.4); put(tt + 0.6, tone(1760, 0.12, (1, 0.3)) * env(int(0.12 * SR), 0.002, 0.08, 2), 0.06, 0.4)
# milestones of the 1% better value
for v, f in ((2, 880), (5, 988), (10, 1175), (20, 1319)):
    d = 1 + np.log(v) / np.log(1.01) * 364 / 365; u = ((d - 1) / 364) ** (1 / 1.35); tt = D1 + 20.4 * u
    put(tt, ding(f), 0.18, -0.25)
put(19.0, rainS(3.8), 0.16); put(19.4, hit(1.6, 38), 0.35)
for tt in (19.6, 20.4, 21.2): put(tt, heartbeat(), 0.3)
put(21.0, riser(1.78), 0.2)
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(23.0, hit(1.3, 45), 0.85); put(23.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(25.4, hit(1.0, 50), 0.7); put(25.45, ding(1568), 0.25)
for f, g in ((523, 0.08), (659, 0.06), (784, 0.05)): put(25.45, tone(f, 1.5, (1, 0.4, 0.15)) * env(int(1.5 * SR), 0.05, 1.0, 1.5), g)
put(25.5, whoosh(1.2, 300, 2500), 0.1)
put(26.9, whoosh(0.4, 400, 6000), 0.2); put(27.9, hit(1.4, 45), 0.8)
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
