"""Original HARD track (dark phonk style), 70 s, 120 BPM, A minor.
Same structure as music.py: intro 1-13, drop 13-43, break 43-51,
build 51-55, final drop 55-67, outro 67-70.
usage: python3 music_hard.py out.wav [70|30]
30 s variant: intro 1-5, drop 5-19, break 19-21, build 21-23, final 23-27, outro 27-30."""
import sys, wave
import numpy as np

SR = 44100
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 70.0
MODE30 = DUR < 40
N = int(SR * DUR)
rng = np.random.default_rng(3)
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
T0 = 1.0  # bar grid origin

dry = np.zeros((N, 2))
send = np.zeros((N, 2))   # reverb bus
side = np.zeros((N, 2))   # sidechained bus (bass, pads)
kick_times = []


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def adsr(n, a, d, s, r, sus_len=None):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    e = np.ones(n) * s
    a = min(a, n); e[:a] = np.linspace(0, 1, a, endpoint=False) if a else e[:a]
    dd = min(d, n - a); e[a:a + dd] = np.linspace(1, s, dd, endpoint=False) if dd else e[a:a + dd]
    if r and n > r:
        e[-r:] *= np.linspace(1, 0, r)
    return e


def add(buf, t0, sig, gain=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i >= N or i + len(sig) <= 0:
        return
    if i < 0:
        sig = sig[-i:]; i = 0
    sig = sig[: N - i]
    if sig.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)) * 1.414, np.sqrt(0.5 * (1 + pan)) * 1.414
        buf[i:i + len(sig), 0] += sig * gain * l
        buf[i:i + len(sig), 1] += sig * gain * r
    else:
        buf[i:i + len(sig)] += sig * gain


def saw(freq, n, harm_max=7000, detune=0.0, phase=0.0):
    t = np.arange(n) / SR
    f = freq * (1 + detune)
    K = max(1, int(harm_max / f))
    out = np.zeros(n)
    for k in range(1, K + 1):
        out += np.sin(2 * np.pi * f * k * t + phase * k) / k
    return out * 0.6


def bandnoise(n, lo, hi):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)

def sq(freq, n, harm_max=6000, phase=0.0):
    t = np.arange(n) / SR; out = np.zeros(n)
    for k in range(1, max(1, int(harm_max / freq)) + 1, 2):
        out += np.sin(2 * np.pi * freq * k * t + phase) / k
    return out


# virtual bars: the 70 s arrangement logic is reused; the 30 s version plays a subset of it
VBARS = [3, 5, 10, 11, 12, 13, 14, 15, 20, 24, 26, 27, 28, 33] if MODE30 else list(range(34))
REAL = {vb: i for i, vb in enumerate(VBARS)}


def bar_t(b):
    return T0 + REAL[b] * BAR


def section(b):
    if b < 6: return 'intro'
    if b < 14: return 'dropA'
    if b < 21: return 'dropB'
    if b < 25: return 'break'
    if b < 27: return 'build'
    if b < 33: return 'final'
    return 'outro'


S16 = BEAT / 4
ROOTS = [33, 29, 26, 28]                     # A1 F1 D1 E1
CHORDS = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]   # Am F Dm E
RIFF = [(0, 81), (3, 81), (6, 79), (8, 76), (10, 77), (12, 76), (14, 72)]
RIFF_E = [(0, 80), (3, 80), (6, 76), (8, 74), (10, 76), (12, 80), (14, 83)]
drums = np.zeros((N, 2))


# ---------------- instruments ----------------
def kick(t, g=1.0):
    n = int(0.3 * SR); tt = np.arange(n) / SR
    f = 50 + 190 * np.exp(-tt * 40)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 13)
    s = np.tanh(s * 4) + bandnoise(n, 2500, 9000) * np.exp(-tt * 250) * 0.4
    add(drums, t, s, 0.8 * g); kick_times.append(t)


def snare(t, g=1.0):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(200 + 80 * np.exp(-tt * 40)) / SR) * np.exp(-tt * 22)
    nz = bandnoise(n, 1200, 9000) * np.exp(-tt * 13)
    clapnz = bandnoise(n, 900, 5000) * sum(np.exp(-np.maximum(0, tt - o) * 70) * (tt >= o) for o in (0, 0.012, 0.024))
    s = np.tanh((body * 0.8 + nz * 0.9 + clapnz * 0.6) * 2.2)
    add(drums, t, s, 0.62 * g); add(send, t, s, 0.18 * g)


def hat(t, g=1.0, open_=False):
    n = int((0.25 if open_ else 0.04) * SR); tt = np.arange(n) / SR
    s = bandnoise(n, 7500, 16000) * np.exp(-tt * (10 if open_ else 110))
    add(drums, t, s, 0.22 * g, pan=0.3)


def crash(t, g=1.0):
    n = int(2.0 * SR); tt = np.arange(n) / SR
    s = bandnoise(n, 3500, 15000) * np.exp(-tt * 2.4)
    add(dry, t, s, 0.2 * g, -0.2); add(send, t, s, 0.12 * g)


def impact(t, g=1.0):
    n = int(2.8 * SR); tt = np.arange(n) / SR
    f = 30 + 90 * np.exp(-tt * 8)
    s = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 3) * np.exp(-tt * 1.4) + bandnoise(n, 60, 3000) * np.exp(-tt * 5) * 0.45
    add(dry, t, s, 0.8 * g); add(send, t, s, 0.3 * g)


def riser(t0, t1, g=1.0):
    n = int((t1 - t0) * SR); x = np.linspace(0, 1, n)
    nz = bandnoise(n, 1500, 12000) * x ** 2.2
    tone = np.tanh(np.sin(2 * np.pi * np.cumsum(110 + 1600 * x ** 2) / SR) * 3) * x ** 2 * 0.25
    add(dry, t0, nz * 0.32 + tone * 0.6, g); add(send, t0, nz * 0.2, g)


def snare_roll(t0, t1):
    t = t0
    while t < t1:
        p = (t - t0) / (t1 - t0)
        snare(t, 0.25 + 0.75 * p)
        t += BEAT / (2 if p < 0.3 else 4 if p < 0.65 else 8)


def b808(t, notes, g=1.0, drive=3.5):
    """notes: list of (start_beat, midi, dur_beats) within a phrase starting at t; glides between adjacent notes."""
    end = max(s + d for s, m, d in notes); n = int((end * BEAT + 0.05) * SR)
    f = np.zeros(n); amp = np.zeros(n); tt = np.arange(n) / SR
    for j, (s, m, d) in enumerate(notes):
        i0, i1 = int(s * BEAT * SR), min(n, int((s + d) * BEAT * SR))
        f0 = midi(m)
        prev = notes[j - 1] if j else None
        seg = np.full(i1 - i0, f0)
        if prev and abs(prev[0] + prev[2] - s) < 1e-6 and prev[1] != m:   # legato -> glide
            gl = min(int(0.07 * SR), i1 - i0); seg[:gl] = np.geomspace(midi(prev[1]), f0, gl)
        f[i0:i1] = seg
        e = np.ones(i1 - i0); r = min(int(0.03 * SR), len(e)); e[-r:] = np.linspace(1, 0, r)
        if not (prev and abs(prev[0] + prev[2] - s) < 1e-6):
            a = min(int(0.004 * SR), len(e)); e[:a] = np.linspace(0, 1, a)
            k = np.arange(i1 - i0) / SR; f[i0:i1] *= 1 + 0.6 * np.exp(-k * 45)     # punch
        amp[i0:i1] = e
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
    s = np.tanh(s * drive) * amp
    add(side, t, s, 0.3 * g)


def cowbell(t, m, g=1.0, bright=7000, pan=0.0, dec=9):
    n = int(0.35 * SR); tt = np.arange(n) / SR; f = midi(m)
    s = sq(f, n, bright) + 0.7 * sq(f * 1.483, n, bright)
    s = np.tanh(s * 1.5) * (np.exp(-tt * dec) * 0.8 + np.exp(-tt * 60) * 0.5)
    add(dry, t, s, 0.3 * g, pan); add(dry, t + 0.016, s, 0.13 * g, -pan - 0.4); add(send, t, s, 0.07 * g)


def riff(b, g=1.0, bright=7000, oct_=0):
    for st, m in (RIFF_E if b % 4 == 3 else RIFF):
        cowbell(bar_t(b) + st * S16, m - 12 + 12 * oct_, g, bright, pan=0.2)


def pad(t, notes, dur, g=1.0, bright=1600):
    n = int(dur * SR)
    for i, m in enumerate(notes + [notes[0] - 12]):
        for dt, pan in ((-0.005, -0.7), (0.005, 0.7)):
            s = saw(midi(m), n, bright, dt, phase=i) * adsr(n, 0.4, 0.3, 0.8, 0.5)
            add(side, t, s, 0.06 * g, pan); add(send, t, s, 0.05 * g, pan)


def stab(t, notes, g=1.0):
    n = int(0.5 * SR); tt = np.arange(n) / SR
    s = sum(saw(midi(m), n, 3500, d) for m in notes for d in (-0.008, 0.008))
    s = np.tanh(s * 1.4) * np.exp(-tt * 6)
    add(dry, t, s, 0.09 * g, 0); add(send, t, s, 0.08 * g)


def bell(t, m, g=1.0, pan=0.0):
    n = int(1.6 * SR); tt = np.arange(n) / SR; f = midi(m)
    mod = np.sin(2 * np.pi * f * 3.5 * tt) * 2 * np.exp(-tt * 4)
    s = np.sin(2 * np.pi * f * tt + mod) * np.exp(-tt * 2.8)
    add(dry, t, s, 0.2 * g, pan); add(send, t, s, 0.2 * g, pan)


# 808 bar pattern (beats): root on 1, syncopated hits, octave jump + glide
def bass_bar(b, g=1.0):
    r = ROOTS[b % 4]
    b808(bar_t(b), [(0, r, 1.25), (1.5, r, 0.5), (2.0, r + 12, 0.5), (2.5, r, 0.75), (3.25, r + 3 if b % 4 != 3 else r + 1, 0.75)], g)


def drum_bar(b, big=False, half=False):
    t = bar_t(b)
    for st in ((0, 10) if half else (0, 7, 10)):
        kick(t + st * S16)
    snare(t + 2 * BEAT) if half else (snare(t + BEAT), snare(t + 3 * BEAT))
    for k in range(8):
        hat(t + k * BEAT / 2, 1.0 if k % 2 else 0.6)
    if b % 2 == 1:   # 16th + 32nd triplet roll at bar end
        for k in range(6): hat(t + 3 * BEAT + k * BEAT / 6, 0.5 + 0.08 * k)
    else:
        for k in (5, 13): hat(t + k * S16, 0.5)
    if big: hat(t + 3.5 * BEAT, 0.9, True)


# ---------------- arrangement ----------------
for b in VBARS:
    sec = section(b); t = bar_t(b); ci = b % 4
    if sec == 'intro':
        pad(t, CHORDS[ci], BAR, 0.6 + 0.08 * b, 900 + 150 * b)
        for st, m in (RIFF_E if ci == 3 else RIFF):
            if st % 4 == 0 or b >= 2: bell(t + st * S16, m - 12, 0.55 + 0.08 * b, pan=0.2)
        if b >= 2: riff(b, 0.35 + 0.1 * b, 1500 + 600 * b)
        if b in (3, 4):
            kick(t); kick(t + 2.5 * BEAT, 0.8)
            b808(t, [(0, ROOTS[ci], 2)], 0.6)
        if b == 5:
            snare_roll(t, t + BAR - 0.25); riser(t, t + BAR - 0.2, 0.9)
    elif sec in ('dropA', 'dropB', 'final'):
        big = sec == 'final'
        drum_bar(b, big, half=(sec == 'dropA' and b < 8))
        bass_bar(b, 1.15 if big else 1.0)
        riff(b, 1.15 if big else 1.0)
        if sec != 'dropA' or b >= 10: riff(b, 0.5, 9000, 1)
        if big or sec == 'dropB': stab(t, CHORDS[ci], 1.0 if big else 0.7); stab(t + 2.5 * BEAT, CHORDS[ci], 0.6)
        pad(t, CHORDS[ci], BAR, 0.7 if not big else 0.9, 2000)
        if (b - 6) % 4 == 0 or (b - 27) % 2 == 0: crash(t, 1.2 if big else 1.0)
        if b == 20: snare_roll(t + 2 * BEAT, t + BAR - 0.1)
    elif sec == 'break':
        pad(t, CHORDS[ci], BAR, 1.0, 1100)
        for st, m in (RIFF_E if ci == 3 else RIFF):
            bell(t + st * S16, m - 12, 0.8, pan=0.2)
        b808(t, [(0, ROOTS[ci], 3.5)], 0.45, 2.0)
        if b >= 23: riff(b, 0.5, 1800)
    elif sec == 'build':
        pad(t, CHORDS[ci], BAR, 1.0, 1500 + 900 * (b - 25))
        riff(b, 0.7, 2500 + 2500 * (b - 25))
        for k in range(4): kick(t + k * BEAT, 0.5 + 0.3 * (b - 25))
        if b == 25: snare_roll(t, t + 2 * BAR - 0.25); riser(t, t + 2 * BAR - 0.2, 1.0)
        if MODE30 and b == 26: snare_roll(t, t + BAR - 0.25); riser(t, t + BAR - 0.2, 1.0)
    else:
        pad(t, CHORDS[0], 3.0, 1.0, 1200); bell(t, 69, 1.0); bell(t, 64, 0.8, -0.3)
        b808(t, [(0, 33, 4.5)], 1.0, 4.0)

impact(bar_t(10 if MODE30 else 6), 1.1); impact(bar_t(27), 1.25); impact(bar_t(33), 0.9)

# ---------------- sidechain + mix ----------------
sc = np.ones(N)
env_len = int(0.22 * SR); e = 1 - 0.6 * np.exp(-np.arange(env_len) / SR * 16)
for kt in kick_times:
    i = int(kt * SR)
    if i < N:
        m = min(env_len, N - i); sc[i:i + m] = np.minimum(sc[i:i + m], e[:m])
mix = dry + side * sc[:, None] + np.tanh(drums * 1.3) / 1.1

ir_n = int(1.6 * SR); tt = np.arange(ir_n) / SR
ir = np.stack([bandnoise(ir_n, 200, 7000), bandnoise(ir_n, 200, 7000)], 1) * np.exp(-tt * 3.8)[:, None]
ir[: int(0.02 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(N + ir_n)))
for c in range(2):
    wet = np.fft.irfft(np.fft.rfft(send[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:N]
    mix[:, c] += wet * 0.45

g = np.ones(N)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR); g[i0:i1] = np.linspace(a, b, i1 - i0)
ramp(0, 1.0, 0, 1)
D1, D2 = (5.0, 23.0) if MODE30 else (13.0, 55.0)
g[int((D1 - 0.22) * SR):int(D1 * SR)] *= 0.03
g[int((D2 - 0.22) * SR):int(D2 * SR)] *= 0.03
ramp(DUR - 1.4 if MODE30 else 67.6, DUR, 1, 0)
mix *= g[:, None]

# master: high-pass below ~30 Hz, glue saturation + soft limit
for c in range(2):
    X = np.fft.rfft(mix[:, c]); f = np.fft.rfftfreq(N, 1 / SR); X *= 1 / (1 + (30 / np.maximum(f, 1)) ** 4); mix[:, c] = np.fft.irfft(X, N)
mix /= np.percentile(np.abs(mix), 99.7) + 1e-9
mix = np.tanh(mix * 1.15) / np.tanh(1.15) * 0.86
ax = np.abs(mix); th = 0.85
mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th))))
mix = np.clip(mix, -0.99, 0.99)
with wave.open(sys.argv[1], 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
