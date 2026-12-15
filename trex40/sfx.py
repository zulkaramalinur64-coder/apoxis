"""Synthesize sound effects for T-Rex Jungle (40 s) and mix them with the music.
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
# ---- T-REX JUNGLE ----
def roar(dur=1.4, f0=58, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.sin(np.pi * t / dur)) * (1 + 0.04 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 9))
    rasp = bandnoise(n, 150, 3200) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (31 + 6 * r.random()) * t)))
    e = np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / 0.45)
    return (lowpass(saw, 700) * 0.9 + bandpass(rasp, 180, 2600) * 0.8 + lowpass(bandnoise(n, 20, 200), 120) * 0.6) * e
def thud(g=1.0):
    a = hit(0.55, 38).copy(); n = int(0.4 * SR); a[:n] += lowpass(bandnoise(n, 20, 300), 140) * env(n, 0.003, 0.3, 3) * 0.6; return a * g
def snapjaw():
    n = int(0.12 * SR); a = bandpass(bandnoise(n, 300, 6000), 500, 5000) * env(n, 0.001, 0.05, 3); b = hit(0.2, 140); a = np.concatenate([a, np.zeros(max(0, len(b) - n))]); a[:len(b)] += b * 0.6; return a
def splash(d=1.0, g=1.0):
    n = int(d * SR); return (bandpass(bandnoise(n, 300, 9000), 400, 8000) * env(n, 0.005, d * 0.8, 3) + lowpass(bandnoise(n, 30, 400), 200) * env(n, 0.003, 0.25, 3) * 0.8) * g
def chirp(f=3000, seed=0):
    r = np.random.default_rng(seed); n = int(0.5 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(3 + int(r.random() * 3)): s0 = k * 0.09; m = (t >= s0) & (t < s0 + 0.06); out[m] += np.sin(2 * np.pi * (f + 1500 * (t[m] - s0) / 0.06) * (t[m] - s0)) * np.sin(np.pi * (t[m] - s0) / 0.06)
    return out
def creak(d=0.4):
    n = int(d * SR); t = np.arange(n) / SR; return bandpass(np.sign(np.sin(2 * np.pi * (90 + 60 * t / d) * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)), 300, 2500) * np.sin(np.pi * t / d)
# jungle bed: insects + birds + soft wind; waterfall roar near the cliff
n = int(40 * SR); put(0, lowpass(bandnoise(n, 40, 600), 250), 0.06)
ins = bandpass(bandnoise(n, 5000, 9000), 5500, 8500) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * np.arange(n) / SR)); put(0, ins, 0.025)
for i, tt in enumerate(np.arange(0.2, 39, 1.1)): put(tt + 0.4 * rng.random(), chirp(2500 + 2000 * rng.random(), i), 0.05 if (tt < 2.4 or tt > 37) else 0.025, rng.random() * 1.6 - 0.8)
for i in range(4): put(0.3 + i * 0.6, cricket(), 0.03, 0.5)
n = int(14 * SR); wf = lowpass(bandnoise(n, 60, 5000), 2500) * np.minimum(1, np.arange(n) / SR / 2); put(26, wf, 0.12); 
# group walking
for tt in np.arange(0.1, 3.2, 0.27): put(tt, step(0.6), 0.1, rng.random() * 0.6 - 0.3)
# distant thumps (puddle ripples), birds flee, the reveal
for t0, g in ((2.45, 0.35), (2.92, 0.45), (3.38, 0.6), (3.84, 0.75)): put(t0, thud(g), 0.9)
for i in range(8): put(3.05 + 0.06 * i, whoosh(0.2, 1500, 6000), 0.05, rng.random() - 0.5)
put(3.7, crunch(1), 0.25); put(3.8, whoosh(0.6, 300, 3000), 0.15)
put(4.15, roar(0.68, 62, 1), 0.75)
# chase footfalls (rex) + runners
def rex_steps(t0, t1, per, g):
    for tt in np.arange(t0, t1, per): put(tt, thud(g), 0.55)
rex_steps(5.05, 13.5, 0.42, 1.0); rex_steps(14.0, 19.2, 0.4, 0.8); rex_steps(20.0, 26.0, 0.42, 1.0); rex_steps(27.5, 32.6, 1.05, 1.2)
put(13.95, thud(1.4), 0.7); put(20.0, thud(1.3), 0.7)
for t0, t1 in ((5.1, 12.4), (18.2, 22.7), (25.85, 27.3)):
    for tt in np.arange(t0, t1, 0.19): put(tt, step(0.9), 0.16, rng.random() * 0.4 - 0.2)
for tt in np.arange(5.5, 12.4, 0.55): put(tt, breath(1.5, int(tt * 10)), 0.12, -0.1)
# catches: jaw snaps + leaves + short stamp
for tt in (8.95, 11.3, 13.38): put(tt - 0.05, snapjaw(), 0.7); put(tt, hit(0.35, 70), 0.4)
put(8.9, crunch(2), 0.3); put(9.0, whoosh(0.5, 800, 6000), 0.15)
put(10.65, whoosh(0.2, 400, 3000), 0.12); put(10.8, hit(0.3, 90), 0.3); put(10.82, crunch(3), 0.15)   # B trips
# vines: jump, grabs, swings, releases
put(12.37, whoosh(0.3, 400, 4000), 0.25)
for k, tg in enumerate((12.65, 14.0, 15.35, 16.7)):
    put(tg, creak(0.45), 0.22, 0.2); put(tg, whoosh(0.8, 300, 2500), 0.25); put(tg + 0.8, whoosh(0.4, 500, 5000), 0.18)
put(14.4, whoosh(0.6, 300, 2000), 0.15); put(14.95, splash(1.2), 0.45, -0.3); put(13.95, splash(0.8, 0.8), 0.35)
n = int(6 * SR); put(13.6, bandpass(bandnoise(n, 300, 5000), 400, 3000) * np.minimum(1, np.arange(n) / SR), 0.08)   # river
put(16.6, roar(0.4, 75, 2), 0.5); put(16.85, snapjaw(), 0.85); put(17.5, whoosh(0.5, 300, 5000), 0.25); put(18.15, step(1.4), 0.4); put(18.15, hit(0.25, 110), 0.25)
# far side: log jump, slide, leaf sled
put(19.6, whoosh(0.3, 400, 3500), 0.2); put(20.0, step(1.3), 0.3)
put(20.05, roar(0.85, 60, 3), 0.65)
n = int(0.65 * SR); put(21.05, bandpass(bandnoise(n, 200, 3000), 300, 2000) * env(n, 0.02, 0.6, 2), 0.3)
put(22.72, whoosh(0.25, 400, 3000), 0.2); put(22.95, hit(0.2, 160), 0.2)
n = int(2.7 * SR); put(22.95, bandpass(bandnoise(n, 600, 6000), 800, 5000) * (0.6 + 0.4 * np.sin(np.linspace(0, 30, n))) * np.minimum(1, np.arange(n) / SR / 0.2) * np.minimum(1, (2.7 - np.arange(n) / SR) / 0.4), 0.18)
for i in range(6): put(24.0 + i * 0.35, crunch(10 + i), 0.08)
n = int(0.5 * SR); put(26.8, bandpass(bandnoise(n, 200, 3000), 300, 2500) * env(n, 0.01, 0.45, 2), 0.3)
# low point: heartbeat, slow heavy steps, huge roar in his face, riser
for tt in np.arange(27.6, 32.7, 0.75): put(tt, hit(0.3, 48), 0.45); put(tt + 0.2, hit(0.3, 48), 0.3)
put(30.2, roar(1.3, 55, 4), 0.95)
n = int(2.3 * SR); put(30.5, bandnoise(n, 200, 6000) * np.linspace(0, 1, n) ** 2, 0.16)
put(32.4, breath(2.5, 5), 0.25)
# drops
put(5.0, hit(1.0, 48), 0.7); put(5.0, whoosh(0.5, 200, 8000)[::-1], 0.2)
put(33.0, hit(1.3, 45), 0.85); put(33.0, whoosh(0.6, 200, 8000)[::-1], 0.25)
put(32.85, whoosh(0.3, 400, 4000), 0.25); put(33.0, creak(0.6), 0.3); put(33.2, snapjaw(), 0.9); put(33.25, hit(0.4, 60), 0.4)
put(33.1, whoosh(1.1, 250, 3000), 0.35); put(34.2, whoosh(0.5, 400, 6000), 0.3); put(34.4, whoosh(0.7, 300, 5000), 0.25)
n = int(1.6 * SR); put(34.4, bandnoise(n, 400, 6000) * np.linspace(0.2, 1, n) ** 2, 0.15)   # falling wind
put(36.0, splash(1.6, 1.0), 0.75); put(36.0, hit(0.6, 55), 0.45)
put(36.1, roar(1.6, 52, 5), 0.6, -0.2)
put(36.9, breath(2, 6), 0.25); put(37.2, splash(0.4, 0.5), 0.2); put(37.6, splash(0.4, 0.5), 0.2); put(38.3, step(1.2), 0.3)
for i in range(5): put(37.0 + i * 0.4, chirp(3200 + 300 * i, 20 + i), 0.05, 0.4)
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
