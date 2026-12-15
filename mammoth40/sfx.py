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
# ---- MAMMOTH GLACIER ----
import json, os
LAND = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'land.json')))
def thud(g=1.0, f0=45):
    n = int(0.5 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f0 * t * (1 - 0.3 * t)) * np.exp(-t * 9) + lowpass(bandnoise(n, 30, 600), 300) * np.exp(-t * 14) * 0.6) * g
def trumpet(d=1.1, f0=330, seed=0):
    n = int(d * SR); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    f = f0 * (1 + 0.25 * np.minimum(1, t / 0.15) - 0.12 * np.maximum(0, t - d * 0.6) / d) * (1 + 0.025 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 12)); s = np.tanh(s * 2.2) + 0.3 * bandnoise(n, 800, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t))
    return bandpass(s, 250, 4500) * np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.25)
def icecrack(seed=0, n_=8):
    r = np.random.default_rng(seed); n = int(0.5 * SR); out = np.zeros(n)
    for k in range(n_): s0 = int(r.random() * 0.4 * SR); L = 600; out[s0:s0 + L] += bandpass(bandnoise(L, 2000, 12000), 2500, 9000) * np.exp(-np.arange(L) / 120) * (0.5 + r.random())
    return out + hit(0.5, 90)[:n] * 0.3
def crash(d=1.5, seed=0):
    n = int(d * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 40, 3000), 1500) * np.exp(-t * 2.5) + np.concatenate([icecrack(seed, 14), np.zeros(max(0, n - int(0.5 * SR)))])[:n] * 0.8
def hiss_(d, lo=1500, hi=8000):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(bandnoise(n, lo, hi), lo, hi) * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.2)
# wind bed
n = int(40 * SR); w = bandpass(bandnoise(n, 150, 2500), 200, 1200); w *= 0.6 + 0.4 * np.sin(np.linspace(0, 23, n)) ** 2; put(0, w, 0.07); put(0, lowpass(bandnoise(n, 20, 200), 80), 0.08)
# walk crunches
for tt in np.arange(0.1, 3.3, 0.3): put(tt + 0.03 * rng.random(), crunch(int(tt * 10)), 0.08, rng.random() * 0.6 - 0.3)
# distant rumble, ridge burst
for tt in (1.6, 2.4, 3.15, 3.8): put(tt, thud(0.6, 38), 0.5)
put(4.33, crash(1.8, 1), 0.7); put(4.33, thud(1.5, 40), 0.9); put(4.4, trumpet(1.0, 300, 1), 0.45, -0.1)
# mammoth footfalls
for tt in LAND:
    if tt > 4.4 and tt < 34.6: put(tt, thud(0.55, 42 + 6 * rng.random()), 0.45, rng.random() * 0.4 - 0.2)
# runners
for t0, t1 in ((5.1, 11.0), (14.0, 14.72), (15.38, 16.5), (21.45, 22.05), (23.9, 25.35), (33.0, 33.25)):
    for tt in np.arange(t0, t1, 0.17): put(tt, crunch(int(tt * 37)), 0.1, rng.random() * 0.4 - 0.2)
for tt in np.arange(5.5, 11, 0.62): put(tt, breath(1.3, int(tt * 10)), 0.08)
# B slips
put(6.9, scrape(0.5), 0.2, 0.4); put(7.38, whoosh(0.3, 300, 2000), 0.15, 0.4); put(7.45, thud(0.8, 70), 0.35, 0.4); put(8.45, whoosh(0.25, 300, 2000), 0.15, 0.4); put(8.62, thud(0.8, 65), 0.35, 0.4)
# A falls in
put(9.55, icecrack(3, 10), 0.4, -0.3); put(9.6, whoosh(0.7, 2500, 200), 0.25, -0.3); put(10.4, thud(0.25, 55), 0.15, -0.3)
# shield
put(11.0, clank(900), 0.2); put(11.28, thud(0.4, 80), 0.25); n = int(2.7 * SR); put(11.3, bandpass(bandnoise(n, 800, 7000), 1200, 6000) * np.minimum(1, np.arange(n) / SR / 0.2) * (0.7 + 0.3 * np.sin(np.arange(n) / SR * 13)), 0.18); put(14.0, scrape(0.4), 0.15)
# bridge
for tt in (14.35, 14.5, 14.62, 14.75): put(tt, icecrack(int(tt * 100), 5), 0.4)
put(14.72, whoosh(0.4, 300, 3000), 0.2); put(15.22, thud(0.5, 90), 0.4); put(15.0, crash(1.6, 4), 0.45); put(16.6, thud(0.3, 40), 0.2)
put(15.9, whoosh(0.9, 100, 1200), 0.35); put(16.8, thud(1.6, 38), 0.95); put(16.8, icecrack(5, 8), 0.3)
# sled
put(16.0, scrape(0.5), 0.15); put(16.55, thud(0.35, 90), 0.25); n = int(4.4 * SR); s_ = bandpass(bandnoise(n, 1500, 9000), 2000, 7000) * np.minimum(1, np.arange(n) / SR / 0.3) * np.minimum(1, (4.4 - np.arange(n) / SR) / 0.6); put(16.65, s_, 0.2)
n = int(4.4 * SR); put(16.65, bandpass(bandnoise(n, 200, 2000), 300, 1200) * np.sin(np.pi * np.arange(n) / n), 0.12); put(20.8, scrape(0.6), 0.2)
# tusk + pry + collapse
put(22.1, clank(500), 0.12); put(22.6, thud(0.3, 100), 0.2)
for tt in np.arange(22.7, 23.6, 0.18): put(tt, icecrack(int(tt * 50), 3), 0.25, 0.3)
put(22.8, breath(2.0, 4), 0.2)
put(23.6, crash(2.0, 7), 0.9); put(23.7, thud(1.2, 36), 0.8); put(23.75, trumpet(0.8, 340, 2), 0.35); put(24.2, crash(1.2, 8), 0.4)
# rams
for r in (25.0, 26.5, 27.9, 29.2): put(r + 0.05, thud(1.4, 40), 0.85); put(r + 0.05, icecrack(int(r * 10), 9), 0.4)
# low point heartbeat
for tt in np.arange(26.5, 32.7, 0.75): put(tt, hit(0.3, 48), 0.4); put(tt + 0.2, hit(0.3, 48), 0.28)
n = int(2.0 * SR); put(30.7, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.12); put(32.4, breath(2.5, 5), 0.25)
# breakthrough
put(29.85, crash(2.2, 9), 1.0); put(29.85, thud(1.6, 34), 0.9); put(29.8, trumpet(1.0, 310, 3), 0.5)
# sea below
n = int(14 * SR); sea = lowpass(bandnoise(n, 40, 1500), 600) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 1.3)); put(26.0, sea * np.minimum(1, np.arange(n) / SR / 2), 0.1)
# drops, jump, landing, final
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25); put(33.3, whoosh(1.2, 250, 3500), 0.4)
put(33.45, scrape(1.0), 0.35); put(34.0, icecrack(11, 8), 0.3); put(34.3, crash(1.0, 12), 0.25)
put(34.45, thud(0.6, 80), 0.6); n = int(1.2 * SR); put(34.5, bandpass(bandnoise(n, 300, 6000), 400, 4000) * np.exp(-np.arange(n) / SR * 3), 0.35)
put(34.8, trumpet(1.6, 290, 4), 0.55)
def gull(seed=0):
    r = np.random.default_rng(seed); n = int(0.45 * SR); t = np.arange(n) / SR; f = 1400 + 500 * np.sin(np.pi * t / 0.45) - 300 * t; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.45) ** 2 * (1 + 0.3 * np.sin(2 * np.pi * 40 * t))
for i, tt in enumerate((35.8, 36.6, 37.9, 38.6)): put(tt, gull(i), 0.05, rng.random() - 0.5)
put(36.4, breath(2, 6), 0.22)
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
