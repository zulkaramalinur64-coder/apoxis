"""Synthesize sound effects for January (60 s) and mix them with the music.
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
def heart():
    n = int(0.25 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * 45 * tt) * np.exp(-tt * 18)
def bang(seed=0):
    n = int(1.4 * SR); r = np.random.default_rng(seed); x = bandnoise(n, 60, 3000) * env(n, 0.002, 1.3, 3)
    c = bandnoise(n, 2000, 9000) * (r.random(n) > 0.985) * np.linspace(1, 0, n) ** 2; return x + 0.6 * c
def munch(seed=0):
    return sum(np.roll(np.pad(crunch(seed + i)[:int(0.12 * SR)], (0, int(0.6 * SR))), int(i * 0.18 * SR)) for i in range(3))
def snowstep(g=1.0):
    n = int(0.12 * SR); return bandnoise(n, 1500, 7000) * env(n, 0.005, 0.1, 2) * g
# wind ambience (winter), birds (summer)
n = int(44 * SR); w = lowpass(bandnoise(n, 100, 1500), 600) * (0.7 + 0.3 * np.sin(np.arange(n) / SR * 0.7))
put(0, w, 0.09)
n = int(3 * SR); put(41, bandnoise(n, 200, 3000) * np.sin(np.linspace(0, np.pi, n)), 0.15)
for i, tt in enumerate(np.arange(44.5, 59, 1.3)): put(tt, sine(3200, 4200, 0.07) * env(int(0.07 * SR), 0.005, 0.06), 0.05, 0.5 - (i % 2))
# promise pops
for i in range(4): put(0.4 + i * 0.95, ping(), 0.2, -0.4 + i * 0.25)
put(0.6, munch(1), 0.2, -0.4); put(2.5, munch(2), 0.2, 0.3)
put(6.0, ping(), 0.25, 0.4)
for tt in np.arange(7.8, 12, 0.3): put(tt, snowstep(), 0.3, 0.2)
for i in range(4): put(8.25 + i * 0.07, laugh(200 + 25 * i, 6, 0.17, i), 0.18, -0.5 + 0.3 * i)
put(8.4, ping(), 0.2)
# december montage
BEATS = ['run', 'feast', 'read', 'sleep', 'runsnow', 'gifts', 'read2', 'phones', 'run2', 'laugh']
for i, b in enumerate(BEATS):
    t0 = 12 + i * 1.6; put(t0, hit(0.25, 90), 0.25); put(t0, whoosh(0.2, 500, 4000), 0.1)
    if b.startswith('run') or b == 'laugh':
        for tt in np.arange(t0 + 0.05, t0 + 1.55, 0.27): put(tt, snowstep(), 0.3)
    if b == 'feast': put(t0 + 0.2, munch(i), 0.3); put(t0 + 0.8, munch(i + 5), 0.25)
    if b.startswith('read'): put(t0 + 0.4, scrape(0.3), 0.1); put(t0 + 1.0, scrape(0.3), 0.1)
    if b == 'sleep': put(t0 + 0.2, sine(160, 90, 1.0) * env(int(1.0 * SR), 0.3, 0.7), 0.15)
    if b == 'gifts': put(t0 + 0.2, coin(), 0.2); put(t0 + 0.6, coin(), 0.2)
    if b == 'phones': put(t0 + 0.2, ping(), 0.2); put(t0 + 0.7, ping(), 0.2)
    if b == 'laugh':
        for k in range(4): put(t0 + 0.1 + k * 0.06, laugh(210 + 20 * k, 6, 0.17, k + 9), 0.2, -0.5 + 0.3 * k)
    if b in ("feast", "sleep", "gifts", "phones", "laugh"): put(t0 + 0.1, ping(), 0.15)
# NYE countdown
for k in range(11):
    tt = 31 - 0.2 - (10 - k) * 0.28
    put(tt, tick(), 0.4); put(tt, blip(880 if k < 10 else 1320, 0.09), 0.15)
put(31.0, hit(1.0, 50), 0.6)
for f in range(7): put(31 + f * 0.45, bang(f), 0.45, -0.6 + 0.2 * f)
for k in range(5): put(31.1 + k * 0.05, laugh(240 + 30 * k, 4, 0.12, k + 20), 0.2, -0.5 + 0.25 * k)
# january
for tt in np.arange(31.2, 41, 0.27): put(tt, snowstep(0.8), 0.2, 0.2)
for tq in (33.5, 35.5, 37.5, 39.5): put(tq, stamp(), 0.5); put(tq, hit(0.4, 60), 0.35); put(tq - 0.15, whoosh(0.2, 300, 3000), 0.12)
put(35.6, ping(), 0.2); put(37.6, coin(), 0.25); put(39.6, munch(30), 0.3)
# low point
for tt in np.arange(41.2, 43.7, 0.75): put(tt, heart(), 0.6); put(tt + 0.2, heart(), 0.4)
for tt in np.arange(41.1, 43.7, 0.3): put(tt, snowstep(), 0.25)
# drops
put(12.0, hit(1.0, 48), 0.7); put(12.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(44.0, hit(1.3, 45), 0.85); put(44.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
for tt in np.arange(44.1, 46.4, 0.25): put(tt, step(0.9), 0.2)
put(46.4, whoosh(0.4, 400, 6000), 0.25); put(46.4, hit(0.6, 70), 0.4)
for k in range(6): put(46.5 + k * 0.08, laugh(260 + 25 * k, 5, 0.12, k + 40), 0.15, -0.6 + 0.24 * k)
put(46.8, coin(), 0.3)
put(50.0, ping(), 0.15); put(51.0, ping(), 0.15)
for tt in np.arange(53.2, 56.5, 0.45): put(tt, step(0.7), 0.15)
put(54.2, hit(0.8, 55), 0.4)
for a, b in ((11.78, 12.0), (43.78, 44.0)):
    i0, i1 = int(a * SR), int(b * SR); fx[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None] ** 4
i0 = int(59.2 * SR); fx[i0:] *= np.linspace(1, 0, len(fx) - i0)[:, None] ** 2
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
