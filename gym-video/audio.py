"""Synthesize the 70 s soundtrack for The Gym (dark beat, drop, epic rise, impacts)."""
import sys, wave
import numpy as np

SR = 44100
DUR = 70.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
BEAT = 60 / 90  # 90 BPM


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * (1 - pan) * 0.5 ** 0.5 * 1.41 / 2 * 2 ** 0.5
    R[i:i + len(sig)] += sig * (1 + pan) * 0.5 ** 0.5 * 1.41 / 2 * 2 ** 0.5


def env(n, a=0.002, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); acc = 0.0
    # vectorised one-pole via lfilter-like recursion in chunks
    from itertools import accumulate  # noqa (kept simple below)
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff, passes=2):
    # cheap smoothing: moving average approximating a low-pass
    k = max(1, int(SR / cutoff / 2))
    ker = np.ones(k) / k
    for _ in range(passes):
        x = np.convolve(x, ker, mode='same')
    return x


def kick(g=1.0):
    n = int(0.55 * SR); t = np.arange(n) / SR
    f = 42 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * env(n, 0.001, 0.22)
    s += 0.25 * np.tanh(4 * np.sin(ph)) * env(n, 0.001, 0.05)
    return s * g


def snare():
    n = int(0.4 * SR)
    noise = rng.standard_normal(n)
    noise = noise - lp_fast(noise, 900)
    body = np.sin(2 * np.pi * 185 * np.arange(n) / SR) * env(n, 0.001, 0.05)
    return (0.5 * noise * env(n, 0.001, 0.12) + 0.4 * body)


def hat(d=0.04):
    n = int(0.15 * SR)
    noise = rng.standard_normal(n)
    noise = noise - lp_fast(noise, 5000, 1)
    return noise * env(n, 0.0005, d) * 0.35


def impact(g=1.0, d=1.6):
    n = int((d + 0.5) * SR); t = np.arange(n) / SR
    f = 30 + 90 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d * 0.6)
    noise = lp_fast(rng.standard_normal(n), 1500) * env(n, 0.001, d * 0.25) * 2.5
    return (sub + noise) * g


def clang(g=1.0):
    n = int(2.2 * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dcy) * a for f, dcy, a in
            [(212, 2.2, 1), (523, 3, 0.7), (877, 4, 0.5), (1361, 5, 0.35), (2033, 7, 0.25)])
    s += rng.standard_normal(n) * np.exp(-t * 30) * 0.6
    return s * g * 0.5


def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    sweep = noise - lp_fast(noise, 400)
    return sweep * (t / dur) ** 2 * 0.5


def pad_chord(freqs, dur, bright=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            saw = 2 * ((ff * t + rng.random()) % 1) - 1
            s += saw
    s = lp_fast(s, 500 + 1800 * bright)
    fade = np.minimum(1, np.minimum(t / 0.4, (dur - t) / 0.4))
    return s * fade / (len(freqs) * 3)


def choir(freqs, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        s += np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    fade = np.minimum(1, np.minimum(t / 0.6, (dur - t) / 0.6))
    return s * fade / len(freqs)


A2, C3, D3, E3, F2, G2 = 110.0, 130.81, 146.83, 164.81, 87.31, 98.0
CHORDS = [[A2, C3 * 1, E3], [F2, A2, C3], [D3 / 2, F2 * 2 / 2 * 1, A2], [E3 / 2, G2 * 1.0, 123.47]]
BAR = BEAT * 4


def chord_at(i):
    return CHORDS[i % 4]


# ---------------- arrangement ----------------
# Pad drone 0-42 (dark), 50-67 (big)
t = 0.0; i = 0
while t < 42:
    add(pad_chord(chord_at(i), BAR + 0.4, 0.1), t, 0.55)
    t += BAR; i += 1
t = 50.0; i = 0
while t < 67:
    add(pad_chord([f * 1 for f in chord_at(i)], BAR + 0.4, 0.5), t, 0.6)
    add(choir([f * 4 for f in chord_at(i)], BAR + 0.5), t, 0.16 * min(1, (t - 49.5) / 4))
    t += BAR; i += 1

# Drums section 1 (4 -> 42), heartbeat intro 0-4
for k in range(6):
    add(kick(0.55), 0.0 + k * BEAT, 1.0)
b = 4.0; k = 0
while b < 42:
    pos = k % 4
    intense = b >= 34
    if pos in (0, 2) or (intense and pos == 3):
        add(kick(), b, 0.95)
    if pos in (1, 3) and b > 4.6:
        add(snare(), b, 0.55)
    if b > 10:
        add(hat(), b + BEAT / 2, 0.6, 0.3)
        if intense:
            add(hat(0.02), b + BEAT / 4, 0.4, -0.3); add(hat(0.02), b + 3 * BEAT / 4, 0.4, -0.3)
    b += BEAT; k += 1

# events
add(clang(1.0), 22.5, 1.0)
add(impact(0.8, 1.2), 22.5, 1.0)
for tq in (14.1, 33.2):  # lamps switching off
    add(clang(0.25), tq, 1.0, 0.4)
add(riser(2.0), 40.0, 1.0)

# rain 42 -> 51.5
rn = int(9.6 * SR)
rain = rng.standard_normal(rn)
rain = rain - lp_fast(rain, 1200)
tt = np.arange(rn) / SR
rain *= np.minimum(1, tt / 0.5) * np.minimum(1, (9.6 - tt) / 0.8) * 0.18
add(rain, 42.0, 1.0)
add(impact(0.5, 2.5), 46.2, 1.0)  # thunder
add(lp_fast(rng.standard_normal(int(3 * SR)), 200) * env(int(3 * SR), 0.05, 0.9) * 6, 46.25, 1.0)
# low heartbeat while he sits
for k in range(5):
    add(kick(0.35), 45.4 + k * 0.85, 1.0); add(kick(0.25), 45.62 + k * 0.85, 1.0)
add(riser(1.5), 48.5, 1.2)

# BOOM + epic section 50 -> 67
add(impact(1.3, 2.2), 50.0, 1.0)
b = 50.0; k = 0
while b < 66.9:
    pos = k % 4
    add(kick(1.0), b, 1.0)
    if pos in (1, 3):
        add(snare(), b, 0.7)
    add(hat(), b + BEAT / 2, 0.5, 0.3)
    if 52 <= b < 56 and pos in (2, 3):  # taiko toms during the lift
        add(kick(0.7), b + BEAT / 2, 0.8, -0.2)
    b += BEAT; k += 1
add(impact(1.1, 1.8), 55.0, 1.0)
add(clang(0.5), 55.0, 1.0)
add(riser(1.8), 61.2, 0.8)
add(impact(0.9, 1.2), 63.0, 1.0)
# final
add(impact(0.7, 1.0), 67.15, 1.0)
add(impact(1.5, 2.6), 67.9, 1.0)
add(choir([A2 * 2, C3 * 2, E3 * 2, A2 * 4], 2.2), 67.9, 0.3)

# ---------------- master ----------------
mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89
fo = int(0.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
out = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('ok', out.shape)
