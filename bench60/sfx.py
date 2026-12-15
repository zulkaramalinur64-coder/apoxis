"""Synthesize sound effects for The New Kid (60 s) and mix them with the music.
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

# ===== 0-12 gym =====
put(0, lowpass(bandnoise(int(12 * SR), 60, 900), 400), 0.05)
P = np.pi / 6.5
for i, pan in enumerate([-0.2, 0.2, 0.45]):
    for k in range(0, 40):
        tt = k * P - i
        if tt < 0 or tt > 12: continue
        busy = (i == 0 and 4.6 < tt < 11) or (8.75 < tt < 11)
        if not busy: put(tt, thump(100 + 8 * i), 0.22, pan)
for tt in (0.9, 2.3, 3.4, 5.8, 6.9, 11.3): put(tt, squeak(int(tt * 10)), 0.08, 0.3)
put(4.0, whoosh(0.3, 300, 2000), 0.06)
put(8.0, whoosh(0.5, 400, 4000), 0.2)
ball_bounces(9.25, n=4, g=0.3)
put(8.85, laugh(220, 4, 0.17, 1), 0.3, -0.2); put(9.0, laugh(260, 5, 0.16, 2), 0.28, 0.3); put(9.2, laugh(190, 5, 0.19, 3), 0.28, 0.45)
put(10.3, whoosh(0.4, 400, 3000), 0.18)
put(10.75, thump(140), 0.6); put(10.75, tone(880, 0.4, (1, 0.5)) * env(int(0.4 * SR), 0.002, 0.3, 2) * np.sin(np.linspace(0, 30, int(0.4 * SR))) , 0.08)
ball_bounces(11.05, n=3, g=0.25)
put(11.2, laugh(240, 4, 0.18, 4), 0.2, 0.3)
# ===== 12-44 outdoor =====
put(12.0, lowpass(bandnoise(int(32 * SR), 50, 600), 220), 0.06)
for tt in np.arange(12.5, 41, 3.7): put(tt, cricket(), 0.04, 0.5)
def cycles(base, P, t_end, seed_off):
    k = 0
    while True:
        c0 = base + k * P
        if c0 + P > t_end + 0.01: break
        p = 0.15 + (0.9 - 0.15) * min(1, max(0, (c0 - 12) / 24))
        res = 'make' if rndj(k * 3.7 + seed_off) < p else 'miss'
        yield c0, res; k += 1
for base, P_, tend, so in ((12.2, 1.3, 24.0, 1), (24.0, 1.0, 36.0, 2)):
    for c0, res in cycles(base, P_, tend, so):
        if 30.5 <= c0 + 0.3 <= 32.5 or 30.5 <= c0 + 1.07 <= 32.5: continue
        put(c0 + 0.27, thump(105), 0.18)
        put(c0 + 0.45, whoosh(0.25, 500, 3000), 0.05)
        if res == 'make': put(c0 + 1.07, swish(), 0.32)
        else: put(c0 + 1.07, clank(700), 0.16); put(c0 + 1.07, thump(180) * 0.5, 0.2)
for k in range(9):
    put(30.5 + k * np.pi / 13 * 0 + k * 0.2417, thump(110), 0.25)
for tt in np.arange(30.5 + 9 * 0.2417, 32.5, 0.2417): put(tt, thump(110), 0.25, 0.1)
put(24.0, rain(6.0), 0.12); put(24.0, hit(1.4, 40), 0.25)
put(30.0, wind(6.0), 0.3)
put(36.0, rain(5.0), 0.12); put(36.6, hit(1.6, 38), 0.35)
put(36.2, whoosh(0.25, 500, 3000), 0.05); put(36.82, clank(700), 0.2); ball_bounces(37.5, n=4, g=0.25)
for tt in (37.4, 38.2, 39.0): put(tt, heartbeat(), 0.35)
put(39.3, breath(1.4, 3), 0.3)
put(40.2, whoosh(0.3, 500, 3000), 0.08); put(40.82, swish(), 0.45)
put(41.0, riser(2.78), 0.18)
for tt in np.arange(41.3, 43.5, 0.55): put(tt, thump(70) * 0.4, 0.12)
# ===== 44-56 arena =====
put(44.0, crowd(3.9, 1), 0.16); put(47.9, crowd(2.3, 2), 0.05)
put(44.5, whistle(), 0.12)
for k in range(0, 15):
    tt = 44.0 + k * P
    if tt < 46.2: put(tt, thump(100), 0.2, 0.2)
put(45.3, squeak(3), 0.1); put(45.7, squeak(4), 0.1); put(46.0, squeak(5), 0.08)
put(46.2, whoosh(0.4, 400, 3000), 0.15); put(46.6, thump(80), 0.3)
for tt in np.arange(46.6 + P, 47.3, P): put(tt, thump(100), 0.25)
put(47.65, whoosh(0.8, 200, 2000), 0.2)
for tt in (47.9, 48.6, 49.3): put(tt, heartbeat(), 0.45)
put(48.0, lowpass(bandnoise(int(2.2 * SR), 40, 400), 150) * np.linspace(0.3, 1, int(2.2 * SR)), 0.25)
put(49.6, buzzer(), 0.35)
put(50.15, swish(), 0.6)
put(50.2, crowd(5.8, 3) * np.linspace(1.0, 0.6, int(5.8 * SR)), 0.45)
put(50.4, clap(1), 0.3); put(51.5, clap(2), 0.3); put(52.8, clap(3), 0.25)
for tt in (50.5, 51.3, 52.4): put(tt, whistle() * 0.6, 0.1, 0.4)
# drops / card
put(12.0, hit(1.0, 48), 0.7); put(12.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(44.0, hit(1.3, 45), 0.85); put(44.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(50.2, hit(1.2, 45), 0.8)
put(56.9, hit(1.4, 45), 0.8); put(55.8, whoosh(0.4, 400, 6000), 0.25)
for a, b in ((11.78, 12.0), (43.78, 44.0)):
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
