"""Original motivational track, 70 s, 120 BPM, A minor (Am-F-C-G).
Structure is timed to both videos: intro 1-13, drop 13-43, breakdown 43-51,
build 51-55, final drop 55-67, outro 67-70.
usage: python3 music.py out.wav"""
import sys, wave
import numpy as np

SR = 44100
DUR = 70.0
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


# ---------------- song data ----------------
CHORDS = [[57, 60, 64], [53, 57, 60], [52, 55, 60], [55, 59, 62]]  # Am F C G (pad voicing)
ROOTS = [33, 29, 36, 31]                                              # A1 F1 C2 G1
HOOK = [  # (beat, midi, dur) over a 4-bar phrase
    (0, 76, .5), (.5, 76, .5), (1, 74, .5), (1.5, 72, .5), (2, 74, .75), (2.75, 76, .75), (3.5, 69, .5),
    (4, 72, .5), (4.5, 72, .5), (5, 69, .5), (5.5, 72, .5), (6, 74, 1), (7, 72, .5), (7.5, 69, .5),
    (8, 76, .5), (8.5, 76, .5), (9, 74, .5), (9.5, 72, .5), (10, 79, .75), (10.75, 76, .75), (11.5, 74, .5),
    (12, 74, .5), (12.5, 74, .5), (13, 71, .5), (13.5, 74, .5), (14, 76, 2)]
COUNTER = [(0, 64, 2), (2, 67, 2), (4, 65, 2), (6, 64, 2), (8, 67, 2), (10, 72, 2), (12, 71, 2), (14, 67, 2)]


def bar_t(b):
    return T0 + b * BAR


def section(b):
    if b < 6: return 'intro'
    if b < 14: return 'dropA'
    if b < 21: return 'dropB'
    if b < 25: return 'break'
    if b < 27: return 'build'
    if b < 33: return 'final'
    return 'outro'


# ---------------- instruments ----------------
def kick(t, g=1.0):
    n = int(0.42 * SR); tt = np.arange(n) / SR
    f = 45 + 110 * np.exp(-tt * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7.5)
    s = np.tanh(s * 2.2) * 0.9 + bandnoise(n, 2000, 8000) * np.exp(-tt * 300) * 0.25
    add(dry, t, s, 0.95 * g); kick_times.append(t)


def clap(t, g=1.0):
    n = int(0.3 * SR); tt = np.arange(n) / SR
    nz = bandnoise(n, 900, 6000)
    e = sum(np.exp(-np.maximum(0, tt - o) * 60) * (tt >= o) for o in (0, 0.011, 0.022)) / 2 + np.exp(-tt * 14) * 0.6
    s = nz * e + np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 30) * 0.4
    add(dry, t, s, 0.42 * g); add(send, t, s, 0.25 * g)


def hat(t, g=1.0, open_=False):
    n = int((0.22 if open_ else 0.045) * SR); tt = np.arange(n) / SR
    s = bandnoise(n, 7000, 15000) * np.exp(-tt * (12 if open_ else 90))
    add(dry, t, s, 0.16 * g, pan=0.25)


def crash(t, g=1.0):
    n = int(2.2 * SR); tt = np.arange(n) / SR
    s = bandnoise(n, 3500, 15000) * np.exp(-tt * 2.2)
    add(dry, t, s, 0.22 * g, -0.2); add(send, t, s, 0.15 * g)


def impact(t, g=1.0):
    n = int(2.5 * SR); tt = np.arange(n) / SR
    f = 32 + 80 * np.exp(-tt * 9)
    s = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 2) * np.exp(-tt * 1.6) + bandnoise(n, 60, 2500) * np.exp(-tt * 5) * 0.35
    add(dry, t, s, 0.75 * g); add(send, t, s, 0.3 * g)


def riser(t0, t1, g=1.0):
    n = int((t1 - t0) * SR); x = np.linspace(0, 1, n)
    nz = bandnoise(n, 1500, 12000) * x ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(220 + 1500 * x ** 2) / SR) * x ** 2 * 0.3
    add(dry, t0, nz * 0.32 + tone * 0.6, g, 0); add(send, t0, nz * 0.2, g)


def snare_roll(t0, t1):
    t = t0
    while t < t1:
        p = (t - t0) / (t1 - t0)
        clap(t, 0.25 + 0.75 * p)
        step = BEAT / (2 if p < 0.35 else 4 if p < 0.7 else 8)
        t += step


def bass_note(t, m, dur, g=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; f = midi(m)
    s = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) + 0.15 * saw(f * 2, n, 1800)
    s = np.tanh(s * 1.6) * adsr(n, 0.005, 0.08, 0.85, 0.04)
    add(side, t, s, 0.42 * g)


def pad_chord(t, notes, dur, g=1.0, bright=2200):
    n = int(dur * SR)
    for i, m in enumerate(notes + [notes[0] + 12]):
        f = midi(m)
        for dt, pan in ((-0.004, -0.6), (0.004, 0.6)):
            s = saw(f, n, bright, dt, phase=i * 1.3) * adsr(n, 0.35, 0.4, 0.8, 0.5)
            add(side, t, s, 0.07 * g, pan); add(send, t, s, 0.05 * g, pan)


def lead_note(t, m, dur, g=1.0, oct_=0):
    n = int((dur * BEAT + 0.08) * SR); f = midi(m + 12 * oct_)
    s = (saw(f, n, 9000, -0.006) + saw(f, n, 9000, 0.006, 1.1) + 0.5 * saw(f * 0.5, n, 4000)) / 2.2
    tt = np.arange(n) / SR
    s *= (1 + 0.004 * np.sin(2 * np.pi * 5.5 * tt))
    s *= adsr(n, 0.008, 0.12, 0.7, 0.07)
    add(dry, t, s, 0.24 * g, -0.1); add(dry, t + 0.012, s, 0.12 * g, 0.5); add(send, t, s, 0.18 * g)


def bell(t, m, dur, g=1.0, pan=0.0):
    n = int((dur * BEAT + 1.2) * SR); tt = np.arange(n) / SR; f = midi(m)
    mod = np.sin(2 * np.pi * f * 3.5 * tt) * 2.2 * np.exp(-tt * 4)
    s = np.sin(2 * np.pi * f * tt + mod) * np.exp(-tt * 2.6) + 0.3 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt * 5)
    add(dry, t, s * adsr(n, 0.003, 0.1, 1, 0.3), 0.16 * g, pan); add(send, t, s, 0.14 * g, pan)


def piano(t, m, dur, g=1.0, pan=0.0):
    n = int((dur + 1.0) * SR); tt = np.arange(n) / SR; f = midi(m)
    s = sum(a * np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (1.8 + k * 0.9)) for k, a in ((1, 1), (2, .45), (3, .22), (4, .12), (5, .06)))
    s *= adsr(n, 0.004, 0.05, 1, 0.2)
    add(dry, t, s, 0.2 * g, pan); add(send, t, s, 0.22 * g, pan)


def arp(b, g=1.0):
    ch = CHORDS[b % 4]; pat = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]
    for i, m in enumerate(pat):
        piano(bar_t(b) + i * BEAT / 2, m + 12, BEAT * 0.9, g * (1 if i % 2 == 0 else 0.8), pan=(-0.3 if i % 2 else 0.3))


def hook_phrase(b0, inst, g=1.0, oct_=0, upto=None):
    for beat, m, d in HOOK:
        t = bar_t(b0) + beat * BEAT
        if upto is not None and t >= upto:
            continue
        if inst == 'lead': lead_note(t, m, d, g, oct_)
        else: bell(t, m + 12 * oct_, d, g, pan=0.15)


# ---------------- arrangement ----------------
for b in range(0, 34):
    sec = section(b); t = bar_t(b); ci = b % 4
    if sec == 'intro':
        arp(b, 0.55 + 0.1 * b)
        pad_chord(t, CHORDS[ci], BAR, 0.5 + 0.1 * b, 1400)
        if b >= 2 and b % 4 == 2: hook_phrase(b, 'bell', 0.55)
        if b >= 3:
            for k in range(4): kick(t + k * BEAT, 0.35 + 0.1 * (b - 3)) if b < 5 else None
        if b == 5:
            snare_roll(t, t + BAR - 0.25); riser(t, t + BAR - 0.2, 0.8)
    elif sec in ('dropA', 'dropB', 'final'):
        big = sec == 'final'
        for k in range(4):
            kick(t + k * BEAT)
            hat(t + k * BEAT + BEAT / 2, 1.0, open_=(k == 3 and big))
            if sec != 'dropA' or b % 2:
                for s16 in (0.25, 0.75): hat(t + k * BEAT + s16 * BEAT, 0.45)
            for e in range(2):
                bass_note(t + k * BEAT + e * BEAT / 2 + (BEAT / 4 if e == 0 else 0) * 0, ROOTS[ci] + (12 if e == 1 else 0), BEAT / 2 - 0.02, 1.0)
        clap(t + BEAT); clap(t + 3 * BEAT)
        pad_chord(t, CHORDS[ci], BAR, 1.0 if not big else 1.25, 3200 if big else 2600)
        if (b - 6) % 4 == 0 or (b - 27) % 4 == 0: crash(t, 1.2 if big else 1.0)
        ph0 = 6 if sec == 'dropA' else 14 if sec == 'dropB' else 27
        if (b - ph0) % 4 == 0:
            oct_ = 0 if sec == 'dropA' else 1 if big else 0
            hook_phrase(b, 'lead', 1.0, oct_)
            if sec != 'dropA':
                for beat, m, d in COUNTER: bell(bar_t(b) + beat * BEAT, m + 12, d, 0.8, pan=-0.4)
            if big: hook_phrase(b, 'lead', 0.55, 0)
        if b == 20: snare_roll(t + 2 * BEAT, t + BAR - 0.1)
    elif sec == 'break':
        arp(b, 0.9); pad_chord(t, CHORDS[ci], BAR, 0.9, 1300)
        add(side, t, np.sin(2 * np.pi * midi(ROOTS[ci] + 12) * np.arange(int(BAR * SR)) / SR) * adsr(int(BAR * SR), 0.3, 0.2, 0.8, 0.4), 0.25)
        if b == 21: hook_phrase(b, 'bell', 0.9)
    elif sec == 'build':
        arp(b, 1.0); pad_chord(t, CHORDS[ci], BAR, 1.0, 1800 + 800 * (b - 25))
        for k in range(4): kick(t + k * BEAT, 0.5 + 0.25 * (b - 25))
        if b == 25: snare_roll(t, t + 2 * BAR - 0.25); riser(t, t + 2 * BAR - 0.2, 1.0)
    else:  # outro
        pad_chord(t, CHORDS[0], 3.0, 1.0, 1500); piano(t, 57, 2.5, 1.0); piano(t, 64, 2.5, 0.8); piano(t, 69, 2.5, 0.7)
        bass_note(t, 33, 2.5, 0.8)

impact(bar_t(6)); impact(bar_t(27), 1.15); impact(bar_t(33), 0.8)

# ---------------- sidechain + mix ----------------
sc = np.ones(N)
env_len = int(0.28 * SR); e = 1 - 0.75 * np.exp(-np.arange(env_len) / SR * 14)
for kt in kick_times:
    i = int(kt * SR)
    if i < N:
        m = min(env_len, N - i); sc[i:i + m] = np.minimum(sc[i:i + m], e[:m])
mix = dry + side * sc[:, None]

# reverb (FFT convolution with decaying noise IR)
ir_n = int(2.0 * SR); tt = np.arange(ir_n) / SR
ir = np.stack([bandnoise(ir_n, 200, 7000), bandnoise(ir_n, 200, 7000)], 1) * np.exp(-tt * 3.2)[:, None]
ir[: int(0.02 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
L = 1 << int(np.ceil(np.log2(N + ir_n)))
for c in range(2):
    wet = np.fft.irfft(np.fft.rfft(send[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:N]
    mix[:, c] += wet * 0.55

# global fades / gaps
g = np.ones(N)
def ramp(t0, t1, a, b):
    i0, i1 = int(t0 * SR), int(t1 * SR); g[i0:i1] = np.linspace(a, b, i1 - i0)
ramp(0, 1.0, 0, 1)
g[int(12.78 * SR):int(13.0 * SR)] *= 0.05       # breath before drop 1
g[int(54.78 * SR):int(55.0 * SR)] *= 0.05       # breath before final drop
ramp(67.6, 70.0, 1, 0)
mix *= g[:, None]

# master: soft limit to ~-1 dBFS
mix /= np.percentile(np.abs(mix), 99.7) + 1e-9
mix *= 0.82
ax = np.abs(mix); th = 0.85
mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th))))
mix = np.clip(mix, -0.99, 0.99)
with wave.open(sys.argv[1], 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
