"""Synthesize sound effects for Same Street (30 s) and mix them with the music.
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


def thump(g=1.0, seed=0):  # glove into heavy bag
    r = np.random.default_rng(seed); n = int(0.25 * SR); x = lowpass(bandnoise(n, 60, 1800), 900) * env(n, 0.001, 0.09, 3) * 1.4
    return x + hit(0.25, 85 + 10 * r.random()) * 0.8 * g

def crack():
    n = int(0.12 * SR); return bandnoise(n, 1200, 7000) * env(n, 0.0005, 0.04, 3)

def step():
    n = int(0.09 * SR); return lowpass(bandnoise(n, 80, 1500), 700) * env(n, 0.002, 0.04, 3)

def chain():
    return sum(clank(3000 + 700 * k) * 0.4 for k in range(3))

def rustle(dur):
    n = int(dur * SR); return bandnoise(n, 1500, 7000) * (0.5 + 0.5 * np.abs(np.sin(np.linspace(0, 40, n)))) * np.sin(np.linspace(0, np.pi, n))

D1, D2 = 5.0, 23.0
FINAL_HIT = 23.62
# --- mirror of scene.js shots ---
SH = [dict(t0=0, t1=5, act='bully'), dict(t0=5, t1=7.3, act='bag', weak=1, per=0.62), dict(t0=7.3, t1=9.6, act='rope'),
      dict(t0=9.6, t1=11.9, act='bag', per=0.36), dict(t0=11.9, t1=14.2, act='shadow', per=0.3), dict(t0=14.2, t1=16.5, act='bag', per=0.27), dict(t0=16.5, t1=19, act='bag', per=0.24, power=1)]
def impacts(S):
    out = []
    if 'per' not in S: return out
    t = S['t0'] + 0.25; k = 0; weak = S.get('weak', 0)
    while t < S['t1'] - 0.05:
        pat = ['L', 'R'] if weak else (['L', 'L', 'R', 'R'] if k % 3 == 2 else ['L', 'R', 'L'])
        for a in pat:
            if t >= S['t1'] - 0.05: break
            out.append((t, a)); t += S['per'] * (1 if weak else 0.62)
        t += S['per'] * (0.3 if weak else 0.9); k += 1
    return out

# ---------- day 1: street ----------
n = int(5 * SR); put(0, lowpass(bandnoise(n, 60, 900), 400) * np.minimum(1, np.linspace(0, 30, n)), 0.05)
for tt in np.arange(0.05, 0.95, 0.21): put(tt, step(), 0.25, -0.3)
put(0.98, whoosh(0.2, 300, 3000), 0.25); put(1.12, hit(0.35, 90), 0.55); put(1.12, crack() * 0.5, 0.2)
put(1.62, hit(0.45, 60), 0.6); put(1.62, rustle(0.25), 0.08)
voices = [(-0.3, 150), (0.5, 205), (0.7, 240), (0.2, 175)]
for k, (t0, nh) in enumerate([(1.55, 5), (2.0, 4), (3.2, 7), (3.5, 6), (3.9, 5), (4.3, 4)]):
    pan, f0 = voices[k % 4]; put(t0, laugh(f0, nh, 0.17 + 0.03 * (k % 3), k), 0.32, pan)
put(1.9, tone(1800, 0.08) * env(int(0.08 * SR), 0.002, 0.03), 0.12, 0.6)  # phone rec beep
put(2.25, rustle(0.4), 0.12, 0.4); put(2.75, whoosh(0.3, 400, 5000), 0.3, 0.2)
rr = np.random.default_rng(3)
for k in range(9):
    tt = 3.03 + 0.09 * k + 0.03 * rr.random()
    put(tt, clank(2200 + 900 * rr.random()) if k % 3 == 1 else rustle(0.08), 0.2 if k % 3 == 1 else 0.12, rr.uniform(-0.6, 0.2))
# ---------- montage ----------
rb = np.random.default_rng(11)
for k, S in enumerate(SH):
    if k >= 1: put(S['t0'] - 0.12, whoosh(0.28, 700, 7000), 0.2, 0)
    if S['act'] == 'bag':
        for i, (ti, a) in enumerate(impacts(S)):
            g = 0.35 if S.get('weak') else (0.6 + (0.2 if S.get('power') else 0)) * (1.15 if a == 'R' else 1)
            put(ti, thump(1.0, i + 13 * k), g, 0.15); put(ti - 0.07, whoosh(0.08, 800, 5000), 0.05)
            if i % 4 == 0: put(ti + 0.12, chain(), 0.03, 0.3)
            if i % 3 == 0: put(ti - 0.04, breath(0.6, i), 0.08)
    elif S['act'] == 'shadow':
        for i, (ti, a) in enumerate(impacts(S)): put(ti - 0.05, whoosh(0.12, 900, 6000), 0.22, -0.1 if a == 'L' else 0.1); put(ti - 0.02, breath(0.4, i), 0.06)
    elif S['act'] == 'rope':
        for tt in np.arange(S['t0'], S['t1'], 1 / 2.3): put(tt, tick() * 1.2, 0.22, 0); put(tt + 0.02, step(), 0.18)
# ---------- low point ----------
n = int(4.0 * SR); put(19.0, lowpass(bandnoise(n, 800, 9000), 5000) * np.minimum(1, np.linspace(0, 8, n)) * np.minimum(1, np.linspace(8, 0, n)), 0.2)
for tt in np.arange(19.3, 22.7, 0.8): put(tt, hit(0.35, 48), 0.45); put(tt + 0.19, hit(0.35, 48), 0.3)
for tt in (19.2, 19.9, 20.6): put(tt, breath(1.8, int(tt * 10)), 0.3)
for tt, f in ((19.5, 180), (20.3, 230)): put(tt, lowpass(laugh(f, 4, 0.2, int(tt)), 1200), 0.12, 0.6)
lo = []; t, dt = 21.35, 0.5
while t < 22.7: lo.append(t); t += dt; dt = max(0.13, dt * 0.8)
for i, ti in enumerate(lo): put(ti, thump(1.0, 50 + i), 0.45 + 0.35 * i / len(lo), 0.15)
# ---------- final ----------
put(23.0, whoosh(0.35, 200, 4000), 0.35, 0.3); put(23.1, whoosh(0.2, 500, 6000), 0.2, -0.2)
put(FINAL_HIT, hit(1.2, 50), 0.95); put(FINAL_HIT, crack(), 0.55); put(FINAL_HIT - 0.06, whoosh(0.1, 600, 8000), 0.3)
n = int(0.6 * SR); put(FINAL_HIT, bandnoise(n, 3000, 9000) * env(n, 0.002, 0.4, 4), 0.2)
put(24.05, hit(0.5, 70), 0.6); put(24.05, rustle(0.5), 0.25, 0.4)
for k in range(5): put(24.1 + 0.07 * k, clank(2000 + 500 * k), 0.12, 0.5)
for tt in np.arange(25.3, 27.0, 0.38): put(tt, step(), 0.25, 0.1)
put(25.3, cricket(), 0.08, 0.5); put(26.1, cricket(), 0.07, 0.5)
# ---- drops / impacts ----
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(23.0, hit(1.3, 45), 0.8)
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
