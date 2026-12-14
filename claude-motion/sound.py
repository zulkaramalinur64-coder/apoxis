"""Synthesised score + sound design for the Claude film (24 s, 120 BPM, D minor -> D major).
Every cue is timed to the animation in index.html. Output: 48 kHz stereo WAV.
Usage: python3 sound.py out.wav
"""
import sys
import numpy as np
from scipy import signal

SR = 48000
DUR = 24.0
N = int(SR * DUR)
rng = np.random.default_rng(7)

bus = {k: np.zeros((2, N)) for k in ("music", "drums", "sfx", "verb")}


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def add(name, sig, t0, gain=1.0, pan=0.0, send=0.0):
    """Mix a mono or stereo signal onto a bus at time t0 with equal-power pan."""
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4
        sig = np.vstack([sig * np.cos(a), sig * np.sin(a)]) * np.sqrt(2)
    i0 = int(round(t0 * SR))
    if i0 < 0:
        sig = sig[:, -i0:]
        i0 = 0
    n = min(sig.shape[1], N - i0)
    if n <= 0:
        return
    bus[name][:, i0:i0 + n] += sig[:, :n] * gain
    if send:
        bus["verb"][:, i0:i0 + n] += sig[:, :n] * gain * send


def env_adsr(n, a, r, sus=1.0):
    e = np.full(n, sus)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, sus, na) ** 2
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def lp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, min(fc, SR / 2 - 100), "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def saw(f, t, phase=0.0):
    return 2 * ((f * t + phase) % 1.0) - 1


# ---------------------------------------------------------------- instruments
def pad(notes, dur, a=1.2, r=1.5, fc=1800, bright_mod=None):
    t = tt(dur)
    out = np.zeros((2, len(t)))
    for m in notes:
        f = mtof(m)
        for ch, det in ((0, -0.08), (1, 0.08)):
            for d in (-1, 0, 1):
                ff = f * 2 ** ((d * 7 + det * 10) / 1200)
                out[ch] += saw(ff, t, rng.random()) / 3
    out /= len(notes)
    for ch in range(2):
        out[ch] = lp(out[ch], fc, 2)
        if bright_mod is not None:  # opening filter: crossfade with darker copy
            dark = lp(out[ch], 400, 2)
            out[ch] = dark + (out[ch] - dark) * bright_mod[: len(t)]
    return out * env_adsr(len(t), a, r)


def pluck(f, dur=0.6, bright=1.0):
    t = tt(dur)
    s = np.zeros_like(t)
    for n in range(1, 10):
        s += np.sin(2 * np.pi * f * n * t) / n * np.exp(-t * (3 + n * 4 / bright))
    return s * np.exp(-t * 4) * np.minimum(1, t * 400)


def bell(f, dur=3.0):
    t = tt(dur)
    parts = [(1, 1, 1.2), (2.0, .5, 2), (2.76, .35, 3), (5.4, .2, 5), (8.93, .1, 8)]
    s = sum(a * np.sin(2 * np.pi * f * p * t) * np.exp(-t * d) for p, a, d in parts)
    return s * np.minimum(1, t * 600) * 0.4


def kick(dur=0.5, f0=150, f1=45, punch=1.0):
    t = tt(dur)
    f = f1 + (f0 - f1) * np.exp(-t * 32)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7)
    click = hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 400) * 0.3
    return np.tanh((s + click) * 1.6 * punch) * 0.9


def boom(dur=3.0, f0=110, f1=32):
    t = tt(dur)
    f = f1 + (f0 - f1) * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.4)
    crack = lp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 7) * 0.5
    body = lp(rng.standard_normal(len(t)), 250) * np.exp(-t * 3) * 0.8
    return np.tanh((sub * 1.2 + crack + body) * 1.5)


def clap(dur=0.4):
    t = tt(dur)
    n = rng.standard_normal(len(t))
    e = np.zeros_like(t)
    for d in (0, .011, .022):
        e += (t >= d) * np.exp(-np.maximum(t - d, 0) * 180)
    e += (t >= .03) * np.exp(-np.maximum(t - .03, 0) * 18) * .5
    return bp(n, 900, 3500) * e * 0.8


def hat(dur=0.08, open_=False):
    t = tt(dur)
    return hp(rng.standard_normal(len(t)), 8000) * np.exp(-t * (25 if open_ else 90)) * 0.5


def tick(f=3200, dur=0.05):
    t = tt(dur)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 160) + hp(rng.standard_normal(len(t)), 4000) * np.exp(-t * 900) * .4) * .6


def pop(f0=1100, f1=420, dur=0.12):
    t = tt(dur)
    f = f1 + (f0 - f1) * np.exp(-t * 60)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35) * np.minimum(1, t * 2000)


def thud(dur=0.25):
    t = tt(dur)
    f = 60 + 140 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) * .8 + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 50) * .3


def swept_noise(dur, f_start, f_end, q=0.35, env=None):
    """Noise through a moving band-pass, done in the STFT domain."""
    n = int(dur * SR)
    x = rng.standard_normal(n + 4096)
    f, frames, Z = signal.stft(x, SR, nperseg=1024)
    k = np.linspace(0, 1, Z.shape[1])
    fc = f_start * (f_end / f_start) ** k
    logf = np.log(np.maximum(f, 1))[:, None]
    mask = np.exp(-((logf - np.log(fc)[None, :]) ** 2) / (2 * q ** 2))
    _, y = signal.istft(Z * mask, SR, nperseg=1024)
    y = y[:n]
    y /= np.max(np.abs(y)) + 1e-9
    if env is None:
        tn = np.linspace(0, 1, n)
        env = np.sin(np.pi * tn) ** 1.5
    return y * env


def whoosh(dur=0.5, up=True, lo=300, hi=6000):
    tn = np.linspace(0, 1, int(dur * SR))
    env = (tn ** 2 if up else (1 - tn) ** 2) * np.minimum(1, (1 - tn) * 30 if up else tn * 30)
    if not up:
        env = np.sin(np.pi * tn) ** 1.2
    return swept_noise(dur, lo if up else hi, hi if up else lo, 0.45, env)


def riser(dur, f0=200, f1=1600):
    t = tt(dur)
    tn = t / dur
    f = f0 * (f1 / f0) ** (tn ** 1.6)
    vib = 1 + 0.004 * np.sin(2 * np.pi * (4 + 10 * tn) * t)
    tone = np.sin(2 * np.pi * np.cumsum(f * vib) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5 * vib) / SR)
    noise = swept_noise(dur, 400, 9000, 0.5, tn ** 2.2)
    return (tone * tn ** 2.5 * 0.35 + noise * 0.8) * np.minimum(1, (1 - tn) * 200 + 0.0)


def reverse_cymbal(dur=1.0):
    t = tt(dur)
    tn = t / dur
    n = hp(rng.standard_normal(len(t)), 3000)
    return n * tn ** 3.5 * np.minimum(1, (1 - tn) * 300) * 0.7


def typing(dur, density=14):
    out = np.zeros(int(dur * SR))
    t = 0.0
    while t < dur - 0.03:
        c = bp(rng.standard_normal(600), 1800, 6000) * np.exp(-np.arange(600) / SR * 500) * (0.5 + 0.5 * rng.random())
        i = int(t * SR)
        out[i:i + 600] += c[: len(out) - i]
        t += rng.uniform(0.6, 1.4) / density
    return out * 0.5


# ---------------------------------------------------------------- reverb IR
def make_ir(dur=2.8):
    t = tt(dur)
    ir = np.vstack([rng.standard_normal(len(t)), rng.standard_normal(len(t))]) * np.exp(-t * 2.4)
    ir = np.vstack([lp(ir[0], 6000), lp(ir[1], 6000)])
    ir[:, :int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR))
    return ir / np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))


# ================================================================ SCORE
BPM, BEAT = 120, 0.5
D = 50  # D3

# ---- 0-4 intro ----------------------------------------------------------
drone = pad([D - 12, D - 5], 4.3, a=1.5, r=0.4, fc=500)
add("music", drone, 0.0, 0.55, send=0.3)
add("sfx", bell(mtof(D + 24), 3.5), 0.30, 0.45, pan=0.0, send=0.6)          # the dot appears
add("sfx", pop(700, 300, .1), 0.30, 0.25)
for hb, g in ((1.0, 1.0), (1.5, 0.7)):                                         # heartbeat
    add("drums", kick(0.6, 90, 38, 0.8), hb, 0.6 * g)
add("sfx", swept_noise(1.2, 3000, 9000, .4), 0.95, 0.07, send=0.6)             # "it starts with"
for i, m in enumerate([D + 12, D + 15, D + 19, D + 22, D + 26]):                # "a thought" — Dm9 harp roll
    add("music", pluck(mtof(m), 2.0, 2.0), 2.05 + i * 0.045, 0.22, pan=-0.4 + i * 0.2, send=0.5)
add("sfx", whoosh(0.7, False, 400, 5000), 1.85, 0.18)                          # dot glides into place
add("sfx", riser(1.4, 150, 1200), 2.6, 0.45, send=0.3)
add("sfx", reverse_cymbal(1.0), 3.0, 0.55, send=0.2)
add("sfx", whoosh(0.7, True, 80, 2500), 3.3, 0.6)                             # zoom into the dot

# ---- 4-8 kinetic words --------------------------------------------------
add("sfx", boom(2.2), 4.0, 0.9, send=0.25)
add("sfx", hp(rng.standard_normal(int(.3 * SR)), 5000) * np.exp(-tt(.3) * 12), 4.0, 0.25, send=0.4)
stabs = [[D, D + 5, D + 9, D + 12], [D + 3, D + 7, D + 10, D + 15], [D + 5, D + 8, D + 12, D + 17],
         [D + 7, D + 10, D + 14, D + 19], [D + 8, D + 12, D + 15, D + 20]]
for i, ch in enumerate(stabs):
    t0 = 4.0 + i * BEAT
    for j, m in enumerate(ch):
        add("music", pluck(mtof(m), .45, 3.0), t0, 0.16, pan=-.3 + .2 * j, send=0.25)
    add("sfx", whoosh(0.16, True, 1500, 9000), t0 - 0.12, 0.22)                  # pre-swish
    add("drums", kick(), t0, 0.85)
    if i % 2:
        add("drums", clap(), t0, 0.4, send=0.2)
for k in range(16):                                                              # 16th hats
    add("drums", hat(), 4.0 + k * 0.125 + (0.0625 if k % 2 else 0), 0.18 if k % 2 else 0.1, pan=0.3)
# bass: 8ths following the stabs root
for k in range(5 * 2):
    m = stabs[k // 2][0] - 24
    t0 = 4.0 + k * 0.25
    b = np.sin(2 * np.pi * mtof(m) * tt(.24)) * env_adsr(int(.24 * SR), .005, .08)
    add("music", np.tanh(b * 1.8), t0, 0.35)

# slot machine 6.5-7.55: ticks at each word passing (same easing as the picture)
def e_out_quint(x):
    return 1 - (1 - x) ** 5
SLOT_N = 13
prev = 0
for s in np.arange(6.5, 7.56, 1 / 600):
    p = min(1, (s - 6.5) / 1.05)
    pos = (SLOT_N - 1) * e_out_quint(p)
    if int(pos + 0.5) > prev:
        prev = int(pos + 0.5)
        add("sfx", tick(2600 + prev * 60, .04), s, 0.35, pan=0.15)
add("drums", kick(), 6.5, 0.8)
add("music", pad([D - 2, D + 5, D + 9, D + 14], 1.5, a=0.02, r=0.5, fc=1500), 6.5, 0.35, send=0.3)   # C add9 under the slot
for k in range(8):
    add("drums", hat(), 6.5 + k * 0.125 + 0.0625, 0.12, pan=0.3)
b = np.sin(2 * np.pi * mtof(D - 26) * tt(1.0)) * env_adsr(int(SR), .005, .4)
add("music", np.tanh(b * 1.6), 6.5, 0.3)
add("sfx", whoosh(0.35, True, 500, 7000), 6.32, 0.3)
add("music", bell(mtof(D + 29), 2.0), 7.55, 0.35, send=0.5)                     # "anything."
add("music", bell(mtof(D + 24), 2.0), 7.55, 0.30, send=0.5)
add("drums", kick(.6, 160, 40, 1.2), 7.55, 0.9)
add("sfx", reverse_cymbal(0.45), 7.55, 0.5)

# ---- 8-13 reasoning -----------------------------------------------------
add("sfx", boom(3.5, 95, 28), 8.0, 1.0, send=0.35)
mod = np.clip((tt(5.6)) / 3.4, 0, 1) ** 1.5
add("music", pad([D - 4, D + 3, D + 7, D + 12], 5.6, a=0.4, r=0.6, fc=4000, bright_mod=mod * 0 + mod), 8.0, 0.45, send=0.4)  # Bbmaj9
arp = [D + 8, D + 12, D + 15, D + 19, D + 22, D + 19, D + 15, D + 12]
for k in range(int((11.35 - 8.0) / 0.125)):
    t0 = 8.0 + k * 0.125
    br = 0.4 + 2.5 * (t0 - 8) / 3.35
    add("music", pluck(mtof(arp[k % 8]), .35, br), t0, 0.07 + 0.08 * (t0 - 8) / 3.35, pan=0.5 * np.sin(k * 0.7), send=0.45)
add("sfx", swept_noise(2.0, 6000, 1500, .5), 8.5, 0.06, send=0.6)              # "weighs every angle" air
add("sfx", riser(1.9, 180, 2000), 9.45, 0.55, send=0.3)
add("sfx", reverse_cymbal(1.2), 10.15, 0.55, send=0.2)
# the convergence (particles fly in): a rising, tightening swarm of sines
t = tt(1.1)
sw = sum(np.sin(2 * np.pi * np.cumsum(mtof(D + 24 + i * 7) * (1 + 0.03 * np.sin(5 * t + i)) * (0.7 + 0.3 * t / 1.1)) / SR) for i in range(4))
add("sfx", sw * (t / 1.1) ** 2 * 0.12, 10.25, 1.0, send=0.5)
# 11.35 the spark forms
add("sfx", boom(3.0, 120, 30), 11.35, 1.0, send=0.4)
for i, m in enumerate([D + 5, D + 12, D + 16, D + 19, D + 24, D + 28]):          # Fmaj9 shimmer
    add("music", bell(mtof(m + 12), 3.5), 11.35 + i * 0.02, 0.16, pan=-.5 + .2 * i, send=0.7)
add("music", pad([D - 9, D + 3, D + 7, D + 10], 2.0, a=0.05, r=0.6, fc=3000), 11.35, 0.35, send=0.4)
add("sfx", hp(rng.standard_normal(int(1.5 * SR)), 6000) * np.exp(-tt(1.5) * 3), 11.35, 0.18, send=0.6)
add("sfx", whoosh(0.5, True, 200, 8000), 12.55, 0.5)                           # explosion outward

# ---- 13-18 builds -------------------------------------------------------
add("sfx", whoosh(0.5, False, 300, 6000), 12.9, 0.4)
add("drums", kick(.6, 170, 42, 1.2), 13.0, 0.9)
add("sfx", hp(rng.standard_normal(int(.5 * SR)), 4000) * np.exp(-tt(.5) * 8), 13.0, 0.25, send=0.3)
GROOVE_END = 17.35
prog = [(13.0, [D - 7, D + 3, D + 7, D + 10]), (15.0, [D - 2, D + 2, D + 5, D + 9])]  # Gm9 -> Cmaj9-ish
for t0, ch in prog:
    add("music", pad(ch, 2.0 if t0 == 13.0 else GROOVE_END - t0, a=0.05, r=0.3, fc=2400), t0, 0.32, send=0.25)
for k in range(int((GROOVE_END - 13.0) / BEAT)):
    t0 = 13.0 + k * BEAT
    add("drums", kick(), t0, 0.75)
    if k % 2:
        add("drums", clap(), t0, 0.35, send=0.15)
for k in range(int((GROOVE_END - 13.0) / 0.125)):
    t0 = 13.0 + k * 0.125
    add("drums", hat(open_=(k % 4 == 2)), t0, 0.13 if k % 2 else 0.07, pan=0.35)
bass_pat = [0, 0, 12, 0, 0, 10, 0, 7]
for k in range(int((GROOVE_END - 13.0) / 0.25)):
    t0 = 13.0 + k * 0.25
    root = (D - 7 if t0 < 15 else D - 2) - 12
    m = root + bass_pat[k % 8]
    b = np.sin(2 * np.pi * mtof(m) * tt(.22)) + 0.3 * np.sin(4 * np.pi * mtof(m) * tt(.22))
    add("music", np.tanh(b * env_adsr(int(.22 * SR), .004, .07) * 2), t0, 0.3)
# melodic plucks on top
mel = [(13.75, D + 22), (14.0, D + 24), (14.25, D + 26), (14.75, D + 29), (15.25, D + 26), (15.75, D + 24), (16.25, D + 26), (16.75, D + 31)]
for t0, m in mel:
    add("music", pluck(mtof(m), .5, 2.5), t0, 0.12, pan=-0.3, send=0.45)
# UI sound design
for i in range(6):
    t0 = 13.2 + i * 0.13
    add("sfx", thud(), t0 + 0.12, 0.45, pan=-0.5 + i % 3 * 0.5)
    add("sfx", tick(2200 + i * 150, .05), t0 + 0.12, 0.25, pan=-0.5 + i % 3 * 0.5)
add("sfx", typing(1.6, 16), 13.9, 0.45, pan=-0.5)                              # code card
t = tt(1.2)                                                                       # chart line draws
add("sfx", np.sin(2 * np.pi * np.cumsum(500 + 700 * (t / 1.2) ** 1.4) / SR) * np.sin(np.pi * t / 1.2) * 0.08, 14.0, 1.0, pan=0.0, send=0.4)
add("sfx", pop(1500, 800, .1), 15.1, 0.3)                                        # chart dot
add("sfx", pop(900, 500), 14.0, 0.35, pan=-0.5)                                  # chat bubble
add("sfx", pop(1200, 600), 14.5, 0.3, pan=-0.5)                                   # avatar
for k in range(5):                                                                # palette swatches
    add("sfx", pop(700 + k * 140, 380 + k * 70, .1), 14.2 + k * .1, 0.3, pan=0.0)
for k in range(4):                                                                # checklist
    add("sfx", tick(1800 + k * 300, .06), 14.5 + k * .42, 0.4, pan=0.5)
    add("sfx", pop(1300 + k * 200, 900, .08), 14.53 + k * .42, 0.2, pan=0.5)
# suction into 18
add("sfx", whoosh(0.65, True, 6000, 200) if False else swept_noise(0.62, 6000, 150, .5, np.linspace(0, 1, int(.62 * SR)) ** 2), 17.35, 0.6)
add("sfx", reverse_cymbal(0.7), 17.35, 0.6)
t = tt(0.6)
add("sfx", np.sin(2 * np.pi * np.cumsum(300 * (1 - 0.8 * t / 0.6)) / SR) * (t / .6) ** 2 * .3, 17.4, 1.0)

# ---- 18-24 logo ---------------------------------------------------------
add("sfx", boom(4.5, 120, 28), 18.05, 1.0, send=0.45)
add("sfx", hp(rng.standard_normal(int(2.5 * SR)), 5000) * np.exp(-tt(2.5) * 2.2), 18.05, 0.22, send=0.6)
final = [D - 12, D - 5, D + 4, D + 9, D + 14, D + 16]                            # D major add9
add("music", pad(final, 5.9, a=0.08, r=2.2, fc=3200), 18.05, 0.5, send=0.5)
for i, m in enumerate([D + 21, D + 26, D + 28, D + 33]):                         # logo sparkle
    add("music", bell(mtof(m), 3.0), 18.45 + i * 0.07, 0.17, pan=-.45 + .3 * i, send=0.7)
add("sfx", swept_noise(1.2, 2000, 10000, .4), 18.4, 0.08, send=0.6)
for i, m in enumerate([D + 16, D + 21, D + 24]):                                  # tagline
    add("music", pluck(mtof(m + 12), 1.5, 1.5), 19.35 + i * 0.12, 0.13, pan=.4 - .4 * i, send=0.6)
add("sfx", swept_noise(1.2, 1500, 7000, .4), 20.2, 0.06, send=0.6)                # light sweep
add("music", bell(mtof(D + 14), 4.0), 22.0, 0.1, send=0.8)

# ================================================================ MIX
ir = make_ir()
verb = np.vstack([signal.fftconvolve(bus["verb"][c], ir[c])[:N] for c in range(2)])
verb = np.vstack([hp(v, 200) for v in verb])

# sidechain duck music under kicks in the groove sections
duck = np.ones(N)
for t0 in list(np.arange(4.0, 6.51, .5)) + [7.55] + list(np.arange(13.0, GROOVE_END, .5)):
    i0 = int(t0 * SR)
    seg = 1 - 0.55 * np.exp(-np.arange(int(.4 * SR)) / SR * 9)
    n = min(len(seg), N - i0)
    duck[i0:i0 + n] = np.minimum(duck[i0:i0 + n], seg[:n])

mix = bus["music"] * duck * 0.9 + bus["drums"] * 0.95 + bus["sfx"] * 0.9 + verb * 0.55
mix = np.vstack([hp(c, 28) for c in mix])
# gentle glue: soft clip
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
# end fade
fade = np.ones(N)
f0, f1 = int(23.1 * SR), N
fade[f0:f1] = np.linspace(1, 0, f1 - f0) ** 1.5
mix *= fade
mix /= np.max(np.abs(mix)) / 0.89

out = sys.argv[1] if len(sys.argv) > 1 else "score.wav"
from scipy.io import wavfile
wavfile.write(out, SR, (mix.T * 32767).astype(np.int16))
print("wrote", out)
