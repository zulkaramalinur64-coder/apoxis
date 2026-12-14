"""Soundtrack for opus56.html (fan concept teaser, 21 s). Reuses the instruments from sound.py.
Usage: python3 sound_opus56.py out.wav
"""
import os
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sound.py")).read()
exec(_src.split("# ================================================================ SCORE")[0].replace("DUR = 24.0", "DUR = 21.0"))

D = 50
BEAT = 0.5


def glitch(dur=0.35):
    """Bit-crushed stutter: short repeated grains of noisy square tone."""
    t = tt(dur)
    sq = np.sign(np.sin(2 * np.pi * 180 * t)) * 0.5 + rng.standard_normal(len(t)) * 0.4
    sq = np.round(sq * 6) / 6
    gate = (np.floor(t * 40) % 2 == 0).astype(float)
    return bp(sq, 300, 5000) * gate * np.exp(-t * 6) * 0.6


# ---- 0-3.5 "What if…" -------------------------------------------------
add("music", pad([D - 12, D - 5], 3.7, a=1.2, r=0.4, fc=450), 0.0, 0.55, send=0.3)
add("sfx", swept_noise(1.2, 3000, 9000, .4), 0.35, 0.07, send=0.6)
for i, m in enumerate([D + 12, D + 15, D + 19, D + 22, D + 26]):
    add("music", pluck(mtof(m), 2.2, 2.0), 1.0 + i * 0.06, 0.22, pan=-0.4 + i * 0.2, send=0.55)
add("sfx", bell(mtof(D + 26), 3.0), 1.0, 0.25, send=0.7)
add("drums", kick(0.6, 90, 38, 0.8), 1.5, 0.5)
add("sfx", riser(1.1, 150, 1300), 2.4, 0.45, send=0.3)
add("sfx", reverse_cymbal(0.9), 2.6, 0.5)
add("sfx", whoosh(0.5, True, 100, 4000), 3.0, 0.5)

# ---- 3.5-7 version counter ---------------------------------------------
add("sfx", boom(1.6, 100, 34), 3.5, 0.7, send=0.3)
VT0, VST = 3.6, 0.19
counter_notes = [D + 12, D + 14, D + 15, D + 17, D + 19, D + 20, D + 22, D + 24]
for i, m in enumerate(counter_notes):
    t0 = VT0 + i * VST
    add("sfx", tick(2400 + i * 120, .05), t0, 0.35, pan=0.1)
    add("drums", kick(0.3, 120, 50, 0.7), t0, 0.35 + 0.05 * i)
    add("music", pluck(mtof(m), .3, 2.0), t0, 0.12, send=0.3)
SNAP = 5.5
t_hold = VT0 + 7 * VST
add("sfx", riser(SNAP - t_hold, 300, 2400), t_hold, 0.55, send=0.2)
add("sfx", reverse_cymbal(0.55), SNAP - 0.55, 0.7)
for k in range(6):                                                    # heartbeat tension
    add("drums", kick(0.2, 80, 45, 0.6), t_hold + k * (SNAP - t_hold) / 6, 0.25 + 0.06 * k)
# the snap 5.5 -> 5.6
add("sfx", boom(3.0, 130, 30), SNAP, 1.0, send=0.4)
add("sfx", glitch(0.35), SNAP, 0.35, pan=-0.3)
add("sfx", glitch(0.3), SNAP + 0.05, 0.25, pan=0.3)
add("sfx", hp(rng.standard_normal(int(1.2 * SR)), 5000) * np.exp(-tt(1.2) * 3), SNAP, 0.22, send=0.6)
for i, m in enumerate([D + 16, D + 21, D + 24, D + 28, D + 33]):     # D major bells
    add("music", bell(mtof(m), 2.5), SNAP + i * 0.025, 0.15, pan=-.4 + .2 * i, send=0.7)

# groove 5.5 -> 9.25
G0, G1 = SNAP, 9.25
add("music", pad([D - 2, D + 2, D + 5, D + 9], 1.5, a=0.02, r=0.4, fc=2600), G0, 0.32, send=0.3)       # Bb-ish
for k in range(int((G1 - G0) / BEAT)):
    t0 = G0 + k * BEAT
    add("drums", kick(), t0, 0.8)
    if k % 2:
        add("drums", clap(), t0, 0.35, send=0.15)
for k in range(int((G1 - G0) / 0.125)):
    add("drums", hat(open_=(k % 4 == 2)), G0 + k * 0.125, 0.13 if k % 2 else 0.07, pan=0.35)
roots = [(G0, D - 8), (7.0, D - 7), (7.75, D - 5), (8.5, D - 3)]
for j, (t0, r) in enumerate(roots):
    t1 = roots[j + 1][0] if j + 1 < len(roots) else G1
    k = 0
    while t0 + k * 0.25 < t1 - 0.01:
        m = r - 12 + [0, 0, 12, 0, 0, 10, 0, 7][k % 8]
        b = np.sin(2 * np.pi * mtof(m) * tt(.22)) + 0.3 * np.sin(4 * np.pi * mtof(m) * tt(.22))
        add("music", np.tanh(b * env_adsr(int(.22 * SR), .004, .07) * 2), t0 + k * 0.25, 0.3)
        k += 1
# question cards
q_chords = [[D + 3, D + 7, D + 10, D + 14], [D + 5, D + 8, D + 12, D + 15], [D + 7, D + 10, D + 14, D + 17]]
for (t0, _), ch in zip(roots[1:], q_chords):
    add("sfx", whoosh(0.2, True, 1200, 9000), t0 - 0.16, 0.3)
    add("drums", kick(.5, 160, 42, 1.1), t0, 0.5)
    add("music", pad(ch, 0.75, a=0.01, r=0.25, fc=3500), t0, 0.3, send=0.35)
    for j, m in enumerate(ch):
        add("music", pluck(mtof(m + 12), .5, 3.0), t0 + j * 0.03, 0.08, pan=-.3 + .2 * j, send=0.3)
add("sfx", whoosh(0.45, True, 300, 6000), 6.6, 0.4)
add("sfx", reverse_cymbal(0.5), G1 - 0.5, 0.5)

# ---- 9.25-12.6 particles -----------------------------------------------
A4, C4, F4, X4 = 9.25, 10.55, 11.55, 12.15
add("sfx", boom(2.5, 95, 28), A4, 0.9, send=0.35)
mod = np.clip(tt(F4 - A4 + .2) / (F4 - A4), 0, 1) ** 1.5
add("music", pad([D - 4, D + 3, D + 7, D + 12], F4 - A4 + .2, a=0.3, r=0.3, fc=4000, bright_mod=mod), A4, 0.45, send=0.4)
arp = [D + 8, D + 12, D + 15, D + 19, D + 22, D + 19, D + 15, D + 12]
for k in range(int((F4 - A4) / 0.125)):
    t0 = A4 + k * 0.125
    pr = (t0 - A4) / (F4 - A4)
    add("music", pluck(mtof(arp[k % 8]), .35, .4 + 2.5 * pr), t0, 0.07 + 0.09 * pr, pan=0.5 * np.sin(k * 0.7), send=0.45)
add("sfx", riser(F4 - 9.9, 180, 2200), 9.9, 0.55, send=0.3)
add("sfx", reverse_cymbal(1.0), F4 - 1.0, 0.55)
t = tt(1.0)
sw = sum(np.sin(2 * np.pi * np.cumsum(mtof(D + 24 + i * 7) * (0.7 + 0.3 * t)) / SR) for i in range(4))
add("sfx", sw * t ** 2 * 0.12, C4, 1.0, send=0.5)
add("sfx", boom(2.5, 120, 30), F4, 1.0, send=0.4)
for i, m in enumerate([D + 5, D + 12, D + 16, D + 19, D + 24, D + 28]):
    add("music", bell(mtof(m + 12), 3.0), F4 + i * 0.02, 0.15, pan=-.5 + .2 * i, send=0.7)
add("music", pad([D - 9, D + 3, D + 7, D + 10], 1.1, a=0.05, r=0.4, fc=3000), F4, 0.35, send=0.4)
add("sfx", whoosh(0.45, True, 200, 8000), X4, 0.5)

# ---- 12.6-17.4 logo ----------------------------------------------------
T5 = 12.6
add("sfx", boom(4.0, 120, 28), T5, 1.0, send=0.45)
add("sfx", hp(rng.standard_normal(int(2.5 * SR)), 5000) * np.exp(-tt(2.5) * 2.2), T5, 0.22, send=0.6)
add("music", pad([D - 12, D - 5, D + 4, D + 9, D + 14, D + 16], 5.2, a=0.08, r=1.4, fc=3200), T5, 0.5, send=0.5)
for i, m in enumerate([D + 21, D + 26, D + 28, D + 33]):
    add("music", bell(mtof(m), 3.0), T5 + .4 + i * 0.07, 0.16, pan=-.45 + .3 * i, send=0.7)
add("sfx", pop(1300, 700, .1), T5 + 1.5, 0.35)                       # CONCEPT pill
for i, m in enumerate([D + 16, D + 21, D + 24]):                       # "What if."
    add("music", pluck(mtof(m + 12), 1.5, 1.5), T5 + 1.9 + i * 0.12, 0.13, pan=.4 - .4 * i, send=0.6)
add("sfx", swept_noise(1.2, 1500, 7000, .4), T5 + 2.4, 0.06, send=0.6)

# ---- 17.4-21 disclaimer -------------------------------------------------
add("music", pad([D - 12, D + 4, D + 9], 3.6, a=1.0, r=1.5, fc=900), 17.3, 0.3, send=0.5)
add("music", bell(mtof(D + 28), 3.0), 17.6, 0.1, send=0.8)

# ================================================================ MIX
ir = make_ir()
verb = np.vstack([signal.fftconvolve(bus["verb"][c], ir[c])[:N] for c in range(2)])
verb = np.vstack([hp(v, 200) for v in verb])
duck = np.ones(N)
for t0 in list(np.arange(G0, G1, BEAT)):
    i0 = int(t0 * SR)
    seg = 1 - 0.55 * np.exp(-np.arange(int(.4 * SR)) / SR * 9)
    n = min(len(seg), N - i0)
    duck[i0:i0 + n] = np.minimum(duck[i0:i0 + n], seg[:n])
mix = bus["music"] * duck * 0.9 + bus["drums"] * 0.95 + bus["sfx"] * 0.9 + verb * 0.55
mix = np.vstack([hp(c, 28) for c in mix])
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
fade = np.ones(N)
f0 = int(20.3 * SR)
fade[f0:] = np.linspace(1, 0, N - f0) ** 1.5
mix *= fade
mix /= np.max(np.abs(mix)) / 0.89
out = sys.argv[1] if len(sys.argv) > 1 else "score_opus56.wav"
wavfile.write(out, SR, (mix.T * 32767).astype(np.int16))
print("wrote", out)
