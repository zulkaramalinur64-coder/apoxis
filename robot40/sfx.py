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
# ---- ROBOT CITY ----
import json
LAND = json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'land.json')))
def thud(g=1.0):
    a = hit(0.6, 36).copy(); n = int(0.45 * SR); a[:n] += lowpass(bandnoise(n, 20, 300), 140) * env(n, 0.003, 0.35, 3) * 0.7; return a * g
def servo(d=0.5, f0=300, f1=520):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * t / d; ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * 0.5 + np.sign(np.sin(ph)) * 0.15 + bandpass(bandnoise(n, 800, 4000), 1000, 3500) * 0.15) * np.sin(np.pi * t / d) ** 0.6
def hiss(d=0.6):
    n = int(d * SR); return bandpass(bandnoise(n, 2000, 9000), 2500, 8000) * env(n, 0.01, d * 0.9, 2)
def metal(f=420, d=0.8):
    n = int(d * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (4 + 3 * k)) / k for k in (1, 2.76, 5.4, 8.9)) * 0.7
def carcrush(seed=0):
    a = crunch(seed); n = int(0.9 * SR); b = bandpass(bandnoise(n, 3000, 12000), 4000, 11000) * env(n, 0.002, 0.5, 3); g = metal(260, 0.9)
    out = np.zeros(max(len(a), n, len(g))); out[:len(a)] += a; out[:n] += b * 0.6; out[:len(g)] += g * 0.5; return out
def horn(d=1.4):
    n = int(d * SR); t = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) for f in (311, 370, 466)); return lowpass(s, 2000) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2) * 0.35
def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR; return lowpass(bandnoise(n, 20, 400), 160) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 2.2 * t)))
# city bed: distant traffic, wind, sirens later
n = int(40 * SR); put(0, lowpass(bandnoise(n, 40, 800), 300), 0.07)
for i, tt in enumerate((0.5, 1.4)): put(tt, blip(900 + 300 * i, 0.06), 0.04, 0.5)
for tt in np.arange(0.1, 3.2, 0.29): put(tt, step(0.6), 0.1, rng.random() * 0.6 - 0.3)
nS = int(30 * SR); ts = np.arange(nS) / SR; siren = np.sin(2 * np.pi * np.cumsum(700 + 250 * np.sin(2 * np.pi * 0.5 * ts)) / SR) * 0.25; put(6, bandpass(siren, 400, 2000) * np.minimum(1, ts / 3), 0.05, 0.6)
# robot wakes up
put(0.75, servo(0.5, 120, 600), 0.25); put(0.8, blip(1400, 0.15), 0.1); put(1.1, hiss(0.8), 0.12)
# footfalls + servo per step, car crushes
for tl, big, x, z in LAND:
    if big == 2: put(tl, carcrush(int(tl * 10)), 0.6); continue
    g = 1.2 if big else 0.85
    if tl < 5: g *= 0.55 + 0.45 * tl / 5
    if tl > 36.5: g *= 0.5
    put(tl, thud(g), 0.6); put(tl + 0.02, metal(180 + 40 * rng.random(), 0.5), 0.05)
    put(tl - 0.45, servo(0.4, 260 + 60 * rng.random(), 420), 0.05, rng.random() - 0.5); put(tl + 0.05, hiss(0.4), 0.04)
# runners + breathing
for t0, t1 in ((5.1, 11.65), (18.9, 20.2), (20.75, 21.65), (23.6, 27.2)):
    for tt in np.arange(t0, t1, 0.19): put(tt, step(0.9), 0.16, rng.random() * 0.4 - 0.2)
for tt in np.arange(5.5, 11.5, 0.6): put(tt, breath(1.4, int(tt * 10)), 0.1, -0.1)
# A hides in a car: door slam, hazard ticks, grab + lift + toss
put(7.85, hit(0.25, 120), 0.35); put(7.88, clank(900), 0.2)
for tt in np.arange(7.95, 10.0, 0.25): put(tt, tick(), 0.15, 0.4)
put(9.2, servo(0.8, 200, 500), 0.3); put(9.95, metal(300, 1.0), 0.45); put(9.97, crunch(5), 0.4); put(10.05, servo(0.9, 300, 700), 0.3); put(10.1, hiss(0.7), 0.2)
put(11.35, whoosh(0.7, 200, 3000), 0.35)
# car roof hopping
put(TL0 := 11.65, whoosh(0.3, 400, 3500), 0.2)
for tl in (12.15, 12.85, 13.55, 14.25, 14.95): put(tl, metal(520, 0.4), 0.18); put(tl, hit(0.25, 110), 0.3)
# C: shadow + stomp
n = int(0.7 * SR); put(13.95, whoosh(0.7, 100, 1200), 0.35); put(14.62, hit(0.9, 40), 0.7)
# skateboard roll, ollie, grind, land, roll
def roll(d): n = int(d * SR); return bandpass(bandnoise(n, 100, 2500), 150, 1800) * (0.8 + 0.2 * np.sin(np.linspace(0, d * 40, n)))
put(15.6, hit(0.2, 140), 0.35); put(15.6, roll(0.65), 0.25); put(16.25, hit(0.15, 300), 0.25)
n = int(0.85 * SR); put(16.5, bandpass(bandnoise(n, 1500, 9000), 2000, 7000) * (0.7 + 0.3 * np.sin(np.linspace(0, 200, n))) + metal(1300, 0.85)[:n] * 0.2, 0.3)
put(17.7, hit(0.2, 140), 0.35); put(17.7, roll(1.2) * np.linspace(1, 0.3, int(1.2 * SR)), 0.25)
# gate: motor + shutter rattle + slam
n = int(1.9 * SR); put(18.8, bandpass(bandnoise(n, 100, 3000), 150, 2500) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 14 * np.arange(n) / SR))), 0.14)
for tt in np.arange(18.8, 20.7, 0.5): put(tt, blip(700, 0.15), 0.06, 0.3)
n = int(0.55 * SR); put(20.2, bandpass(bandnoise(n, 200, 3000), 300, 2000) * env(n, 0.02, 0.5, 2), 0.3); put(20.7, metal(240, 1.0), 0.5); put(20.7, hit(0.5, 70), 0.4)
# ladder climb, catwalk clangs
for tt in np.arange(21.7, 23.3, 0.2): put(tt, clank(1200 + 200 * rng.random()), 0.07)
for tt in np.arange(23.7, 27.0, 0.19): put(tt, metal(700 + 100 * rng.random(), 0.15), 0.06)
n = int(0.4 * SR); put(26.9, bandpass(bandnoise(n, 400, 4000), 500, 3000) * env(n, 0.01, 0.35, 2), 0.25)
# low point: heartbeat, wind, robot charge-up, train horn + rumble approaching
for tt in np.arange(27.4, 32.7, 0.75): put(tt, hit(0.3, 48), 0.45); put(tt + 0.2, hit(0.3, 48), 0.3)
n = int(5.5 * SR); put(27.3, bandpass(bandnoise(n, 300, 3000), 300, 1500), 0.06)
put(31.4, servo(1.4, 150, 900), 0.35); put(31.6, hiss(1.0), 0.2)
put(30.2, horn(1.3), 0.55, -0.3); put(31.7, horn(0.8), 0.45, -0.2)
put(29.5, rumble(4.0) * np.linspace(0, 1, int(4.0 * SR)) ** 2, 0.4)
n = int(2.3 * SR); put(30.5, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.14)
put(32.4, breath(2.5, 5), 0.25)
# drops
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25); put(33.0, whoosh(0.6, 300, 4000), 0.3)
put(33.18, metal(200, 1.4), 0.7); put(33.18, carcrush(9), 0.5); put(33.6, hit(0.3, 120), 0.4)
put(33.6, rumble(4.0) * np.linspace(1, 0.6, int(4.0 * SR)), 0.5); n = int(2.5 * SR); put(33.6, bandpass(bandnoise(n, 500, 6000), 800, 5000), 0.12)
put(35.6, servo(0.6, 200, 600), 0.35); put(36.15, metal(330, 1.2), 0.6); put(36.15, hit(0.6, 55), 0.45); put(36.3, servo(0.5, 500, 150), 0.25)
put(36.06, whoosh(0.8, 100, 1500), 0.3)
n = int(3.9 * SR); tt_ = np.arange(n) / SR; put(36.1, lowpass(bandnoise(n, 30, 600), 220) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 1.6 * tt_))), 0.45)   # inside the tunnel
for tt in np.arange(36.3, 39.5, 0.62): put(tt, hit(0.12, 160), 0.12)
put(37.7, breath(2, 6), 0.25); put(38.0, horn(0.7), 0.15)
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
