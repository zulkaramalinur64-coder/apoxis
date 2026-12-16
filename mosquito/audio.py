# Звуковая дорожка (музыка + эффекты) для серии «Комар». Всё синтезируется кодом.
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 80.0
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rs = np.random.default_rng(1)


def tt(d): return np.arange(int(SR * d)) / SR


def add(sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i]
    if i < 0: sig = sig[-i:]; i = 0
    L[i:i + len(sig)] += sig * g * np.sqrt((1 - pan) / 2) * 1.414
    R[i:i + len(sig)] += sig * g * np.sqrt((1 + pan) / 2) * 1.414


def filt(x, kind, f):
    sos = butter(2, f, btype=kind, fs=SR, output='sos'); return sosfilt(sos, x)


def env(n, a=0.005, rel=None):
    e = np.ones(n); ai = max(1, int(a * SR)); e[:ai] = np.linspace(0, 1, ai)
    if rel is not None: e *= np.exp(-np.arange(n) / SR / rel)
    return e


def noise(d): return rs.standard_normal(int(SR * d))


# ---------- эффекты ----------
def click():
    x = tt(0.035)
    s = np.sin(2 * np.pi * 2600 * x) * np.exp(-x / 0.006) * 0.6 + filt(noise(0.035), 'highpass', 3000) * np.exp(-x / 0.004) * 0.5
    return s


def whoosh(d=0.45, up=True):
    n = noise(d); x = tt(d)
    out = np.zeros_like(n)
    k = 8
    for j in range(k):  # плавающий полосовой фильтр
        a, b = int(j / k * len(n)), int((j + 1) / k * len(n))
        f = 400 + 3000 * (j / k if up else 1 - j / k)
        out[a:b] = filt(n, 'bandpass', [f * 0.6, f * 1.4])[a:b]
    e = np.sin(np.pi * x / d) ** 2
    return out * e * 0.6


def pop():
    x = tt(0.12); f = 500 + 900 * np.exp(-x / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.04) * 0.7


def bell(f, d=1.2):
    x = tt(d)
    s = sum(np.sin(2 * np.pi * f * m * x) * a for m, a in [(1, 1), (2.01, .4), (3.02, .2), (4.1, .1)])
    return s * np.exp(-x / 0.35) * env(len(x), 0.002) * 0.35


def fanfare():
    out = np.zeros(int(SR * 2.2))
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        b = bell(f, 1.6); s = int(i * 0.09 * SR); out[s:s + len(b)] += b
    chord = sum(np.sin(2 * np.pi * f * tt(1.6)) for f in [523.25, 659.25, 783.99]) * np.exp(-tt(1.6) / 0.6) * 0.15
    s = int(0.36 * SR); out[s:s + len(chord)] += chord
    sp = filt(noise(1.5), 'highpass', 6000) * np.exp(-tt(1.5) / 0.4) * 0.15
    out[:len(sp)] += sp
    return out


def splash():
    d = 0.9; x = tt(d)
    s = filt(noise(d), 'bandpass', [600, 5000]) * np.exp(-x / 0.18) * 0.7
    for i in range(10):
        b = bubble(rs.uniform(500, 1400)); st = int(rs.uniform(0.05, 0.6) * SR); s[st:st + len(b)] += b[: len(s) - st] * 0.5
    return s


def bubble(f0=800):
    x = tt(0.07); f = f0 * (1 + 2.5 * x / 0.07)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / 0.07) * 0.5


def buzz(d, f0=560, amp_curve=None, doppler=None):
    x = tt(d)
    vib = 1 + 0.03 * np.sin(2 * np.pi * 5.5 * x) + 0.015 * np.sin(2 * np.pi * 13 * x)
    f = f0 * vib
    if doppler is not None: f = f * doppler(x)
    ph = np.cumsum(f) / SR
    s = 2 * (ph % 1) - 1  # пила
    s = filt(s, 'lowpass', 3500) * 0.5 + np.sin(2 * np.pi * ph * 2) * 0.15
    am = 0.8 + 0.2 * np.sin(2 * np.pi * 7 * x)
    a = amp_curve(x) if amp_curve else np.ones_like(x)
    e = np.minimum(1, np.minimum(x / 0.15, (d - x) / 0.15))
    return s * am * a * e


def growl():
    d = 1.5; x = tt(d)
    n = filt(noise(d), 'lowpass', 220) * 3
    m = 0.5 + 0.5 * np.sin(2 * np.pi * (6 + 4 * x) * x)
    return n * m * np.sin(np.pi * x / d) * 0.7


def blip(f=1200):
    x = tt(0.04); return np.sin(2 * np.pi * f * x) * np.exp(-x / 0.012) * 0.4


def scan():
    d = 0.9; x = tt(d); f = 300 * 2 ** (x * 3.5)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15
    s = filt(s, 'lowpass', 4000) * np.sin(np.pi * x / d)
    b = np.sin(2 * np.pi * 1800 * tt(0.15)) * np.exp(-tt(0.15) / 0.05) * 0.4
    out = np.zeros(int(SR * 1.2)); out[:len(s)] += s; out[int(0.9 * SR):int(0.9 * SR) + len(b)] += b
    return out


def saw_cut(d=2.0):
    x = tt(d); n = filt(noise(d), 'bandpass', [1500, 6000])
    m = (0.5 + 0.5 * np.sin(2 * np.pi * 18 * x)) ** 2
    return n * m * np.minimum(1, np.minimum(x / 0.1, (d - x) / 0.1)) * 0.35


def slurp(d=4.4):
    out = np.zeros(int(SR * d))
    t = 0.0
    while t < d - 0.1:
        b = bubble(rs.uniform(180, 420)) * 0.9; s = int(t * SR); out[s:s + len(b)] += b[: len(out) - s]
        t += rs.uniform(0.06, 0.2)
    return filt(out, 'lowpass', 1500)


def heartbeat():
    x = tt(0.18); th = np.sin(2 * np.pi * 55 * x) * np.exp(-x / 0.05)
    return filt(th, 'lowpass', 200) * 1.4


def slap():
    d = 1.4; x = tt(d)
    crack = filt(noise(d), 'bandpass', [800, 7000]) * np.exp(-x / 0.035)
    body = np.sin(2 * np.pi * (90 + 120 * np.exp(-x / 0.03)) * x) * np.exp(-x / 0.12)
    tail = filt(noise(d), 'lowpass', 2500) * np.exp(-x / 0.35) * 0.15
    return (crack * 1.0 + body * 1.1 + tail) * 0.9


def slide_whistle(d=0.7, up=True):
    x = tt(d); f = (500 * 2 ** (1.5 * x / d)) if up else (1100 * 2 ** (-1.5 * x / d))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) * 0.35


def riser(d):
    x = tt(d)
    n = filt(noise(d), 'highpass', 1500) * (x / d) ** 2 * 0.25
    f = 200 * 2 ** (2 * x / d)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (x / d) ** 2 * 0.12
    return n + s


def plop():
    x = tt(0.09); f = 300 * (1 + 3 * x / 0.09)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.03) * 0.5


# ---------- музыка ----------
def music():
    bpm = 104; beat = 60 / bpm; bar = beat * 4
    out = np.zeros(N)
    prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]  # Am F C G
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)

    def pluck(f, d=0.35, a=0.3):
        x = tt(d); s = (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * 2 * f * x)) * np.exp(-x / 0.12) * env(len(x), 0.003)
        return s * a

    def bass(f, d):
        x = tt(d); s = np.tanh(2 * np.sin(2 * np.pi * f * x)) * np.exp(-x / 0.25) * env(len(x), 0.005)
        return filt(s, 'lowpass', 500) * 0.35

    def kick():
        x = tt(0.25); return np.sin(2 * np.pi * (50 + 100 * np.exp(-x / 0.03)) * x) * np.exp(-x / 0.12) * 0.6

    def hat():
        return filt(noise(0.05), 'highpass', 7000) * np.exp(-tt(0.05) / 0.012) * 0.15

    def put(sig, t0):
        i = int(t0 * SR)
        if i >= N: return
        out[i:i + len(sig)] += sig[: N - i]

    t = 0.0; k = 0
    kc, hc = kick(), hat()
    while t < DUR:
        root, ch = prog[k % 4]
        put(bass(midi(root - 24), bar * 0.48), t); put(bass(midi(root - 24), bar * 0.48), t + bar / 2)
        arp = ch + [ch[1] + 12]
        for i in range(8):
            put(pluck(midi(arp[i % 4] + 12), a=0.13), t + i * beat / 2)
        # подложка
        x = tt(bar); pad = sum(np.sin(2 * np.pi * midi(m) * x + np.sin(2 * np.pi * 0.3 * x)) for m in ch) * 0.025
        pad *= np.minimum(1, np.minimum(x / 0.3, (bar - x) / 0.3)); put(pad, t)
        for b in range(4):
            put(kc, t + b * beat) if b % 2 == 0 else None
            put(hc, t + b * beat + beat / 2)
        t += bar; k += 1
    # громкость по сценам
    x = np.arange(N) / SR
    g = np.full(N, 0.55)
    g[(x > 5.15) & (x < 7.8)] = 0.25          # фанфары
    g[(x > 61.3) & (x < 65.5)] = 0.0           # тишина перед шлепком
    g[(x > 56.4) & (x < 61.3)] = 0.4
    g = np.convolve(g, np.ones(2205) / 2205, mode='same')
    return out * g


m = music(); add(m, 0, 0.8)

# ---------- колесо: щелчки ----------
SEG = 2 * np.pi / 8
def wr1(t):
    if t < 0.35: return -0.25 * (1 - (1 - t / 0.35) ** 3)
    p = min(1, (t - 0.35) / 4.85); return -0.25 + (12 * np.pi + 0.18 + 0.25) * (1 - (1 - p) ** 3)
def wr2(t):
    p = min(1, max(0, (t - 76.9) / 2.6)); return (4 * np.pi + 2.4) * (1 - (1 - p) ** 3)

def ticks(fn, t0, t1):
    last = None; lastt = -1
    for t in np.arange(t0, t1, 0.002):
        k = np.floor((fn(t) + SEG / 2) / SEG)
        if last is not None and k != last and t - lastt > 0.03:
            add(click(), t, 0.55, rs.uniform(-.2, .2)); lastt = t
        last = k

ticks(wr1, 0.3, 5.3)
add(riser(4.9), 0.3, 1.0)
add(fanfare(), 5.25, 1.0)
add(whoosh(0.5), 7.4, 0.9)

# ---------- сцены ----------
for t in [8.0, 16.0, 24.0, 35.0, 45.5, 56.4, 65.5, 71.4, 76.8]:
    add(whoosh(0.4, up=False), t - 0.12, 0.55)
# пузырьки личинки и всплеск
for i in range(10): add(bubble(rs.uniform(600, 1200)), 8.2 + i * 0.22, 0.35, rs.uniform(-.4, .4))
add(splash(), 10.35, 0.9)
# писк комара
add(buzz(4.5), 11.5, 0.18)
add(buzz(8.0, 600, amp_curve=lambda x: 0.6 + 0.4 * (x > 5.6)), 16.0, 0.32)
for i in range(24): add(blip(900 + i * 25), 17.6 + i * 0.1, 0.35)
add(bell(1318.5, 0.8), 20.2, 0.6)
add(growl(), 24.1, 0.9)
add(buzz(10.5, 540), 24.3, 0.08)
for t, f in [(25.9, 1), (27.6, 1), (29.6, 1), (31.6, 1), (35.4, 1)]: add(pop(), t, 0.7)
add(buzz(6.6, 560, amp_curve=lambda x: 0.3 + 0.7 * x / 6.6), 35.0, 0.22, -0.2)
add(scan(), 41.5, 0.8)
add(buzz(4.0, 560), 41.6, 0.16)
add(buzz(2.3, 580, amp_curve=lambda x: 1 - 0.5 * x / 2.3), 45.5, 0.3, 0.3)
add(plop(), 47.7, 0.6)
add(whoosh(0.6), 48.0, 0.7); add(bell(1760, 1.0), 48.6, 0.35)
add(pop(), 50.2, 0.7); add(pop(), 52.2, 0.6); add(pop(), 54.2, 0.6)
add(saw_cut(2.0), 52.2, 1.0)
add(slurp(1.2), 55.1, 0.6)
add(slurp(4.4), 56.6, 0.7)
for i, t in enumerate(np.arange(61.4, 62.9, 0.5)):
    add(heartbeat(), t, 0.9); add(heartbeat(), t + 0.16, 0.6)
add(whoosh(0.25, up=False), 62.78, 1.0)
add(slap(), 63.0, 1.0)
add(slide_whistle(0.6, up=True), 65.7, 0.8)
add(buzz(5.8, 600, doppler=lambda x: 1 + 0.06 * np.sin(2 * np.pi * x / 1.5), amp_curve=lambda x: 1 - 0.7 * x / 5.8), 65.8, 0.26, 0.2)
add(buzz(5.3, 520), 71.4, 0.1)
for i in range(14): add(plop(), 72.8 + i * 0.16, 0.35, rs.uniform(-.3, .3))
add(pop(), 73.6, 0.6); add(whoosh(0.6), 75.0, 0.5)
ticks(wr2, 76.9, 79.5)
add(riser(2.5), 76.9, 0.8)
add(fanfare(), 79.45, 0.8)
# мягкие щелчки на субтитры
for t in [0.2, 1.7, 3.3, 8.2, 10.0, 11.8, 13.8, 16.2, 17.8, 19.8, 21.6, 24.2, 27.6, 29.6, 31.6, 35.2, 37.2, 39.4, 41.8, 43.6, 45.8, 48.2, 50.2, 52.2, 54.2, 56.6, 58.8, 61.4, 65.6, 67.4, 69.4, 71.6, 73.6, 75.0, 77.0, 78.6]:
    add(blip(1500), t, 0.12)

# ---------- сведение ----------
mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
fade = np.ones(N); fl = int(0.6 * SR); fade[-fl:] = np.linspace(1, 0, fl)
mix *= fade[:, None]
mix /= np.max(np.abs(mix)) / 0.89
wavfile.write('sfx_music.wav', SR, (mix * 32767).astype(np.int16))
print('ok', mix.shape)
