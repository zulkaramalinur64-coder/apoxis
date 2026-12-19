"""SAME SCHOOL DAY SFX only (30 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 30.0; n = int(T * SR)
put(0, lowpass(bandnoise(n, 30, 300), 120), 0.06)
def alarm(t0, t1, g):
    t = t0
    while t < t1 - 0.05:
        for k in range(2): put(t + k * 0.13, tone(1480, 0.085, (1, 0.25, 0.08)) * env(int(0.085 * SR), 0.004, 0.09, 1.5), g)
        t += 0.55
def tap():
    m = int(0.06 * SR); return (bandnoise(m, 800, 4000) * 0.7 + tone(320, 0.06)[:m] * 0.5) * env(m, 0.001, 0.04, 5)
def bell(dur=1.6):   # school bell: fast hammer on a metal bell
    m = int(dur * SR); u = np.arange(m) / SR; s = sum(a * np.sin(2 * np.pi * f * u) for f, a in [(880, 1), (1320, .5), (2210, .3)])
    return s * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 22 * u))) * np.minimum(1, (dur - u) / 0.3) * 0.5
def scribble(dur, seed=0):
    r = np.random.default_rng(seed); m = int(dur * SR); u = np.arange(m) / SR
    return bandpass(bandnoise(m, 1500, 7000), 2000, 6000) * (0.4 + 0.6 * np.abs(np.sin(u * 2 * np.pi * (5 + r.random() * 3)))) * np.minimum(1, (dur - u) / 0.05)
# 0-5 morning
alarm(0.0, 1.4, 0.3); alarm(2.0, 3.1, 0.3); alarm(3.7, 4.5, 0.3); alarm(0.0, 0.55, 0.2)
for t0 in (1.38, 3.08, 4.48): put(t0, tap(), 0.6)
for t0 in (1.5, 3.2, 4.6): put(t0, blip(660, 0.1), 0.12)
put(0.45, tap(), 0.5); put(0.7, whoosh(0.5, 300, 1500), 0.15); put(1.95, whoosh(0.3, 2000, 400), 0.12)
for k in range(8): put(2.4 + k * 0.62, breath(0.9, k), 0.08); put(2.55 + k * 0.62, thud(), 0.05)
# 5 drop: bell, class
put(4.95, hit(1.2, 48), 0.7); put(5.0, bell(1.5), 0.18); put(5.0, whoosh(0.4, 3000, 300), 0.25)
put(5.2, scribble(1.6, 1), 0.06); put(7.0, whoosh(0.25, 800, 2500), 0.12); put(8.3, scribble(0.7, 2), 0.06)
for t0 in np.arange(5.4, 9, 0.7): put(t0, tick(), 0.12)
# 9-13 after school: game blips / run / typing
put(9.0, hit(0.8, 55), 0.45); put(9.0, bell(0.8), 0.1)
r = np.random.default_rng(4)
for t0 in np.arange(9.2, 13, 0.21): put(t0, blip(500 + 600 * r.random(), 0.05), 0.06)
for t0 in np.arange(9.1, 11, 0.24): put(t0, step(0.9), 0.1)
for t0 in np.arange(11.1, 13, 0.09): put(t0, tick(), 0.05)
# 13-16 night
put(13.0, hit(1.0, 42), 0.5); m = int(3 * SR); put(13.0, lowpass(bandnoise(m, 40, 400), 150) * env(m, 0.4, 3, 1.5), 0.15)
for t0 in np.arange(13.4, 16, 0.5): put(t0, tap(), 0.15)
# 16-19 montage
for k, t0 in enumerate(np.arange(16, 19, 0.6)): put(t0, hit(0.35, 70), 0.35); put(t0, tick(), 0.3); put(t0 + 0.02, whoosh(0.2, 2500, 600), 0.08)
# 19-23 exam: bell, clock ticking, scribbles, stamps
put(19.0, hit(1.0, 45), 0.6); put(19.0, bell(1.0), 0.15)
for k, t0 in enumerate(np.arange(19.3, 22.7, 0.5)): put(t0, tick(), 0.35 + 0.1 * (k % 2))
put(19.4, scribble(2.0, 3), 0.07)
m = int(2.2 * SR); u = np.arange(m) / SR; put(19.3, bandnoise(m, 200, 3000) * (u / 2.2) ** 2, 0.06)
put(21.5, hit(0.6, 80), 0.8); put(21.5, crunch(2), 0.3); put(21.52, thud(), 0.5)
# 23 final drop
put(23.0, hit(1.8, 40), 0.9); put(23.0, whoosh(0.6, 3000, 200), 0.3)
put(23.3, hit(0.4, 70), 0.3); put(24.4, hit(0.4, 70), 0.3); put(25.5, hit(1.2, 45), 0.7); put(25.5, chime(523, 2.5), 0.12)
for t0 in np.arange(23.4, 29.5, 1.0): put(t0, tick(), 0.12)
put(27.1, thud(), 0.3); put(27.15, tap(), 0.5); put(27.6, hit(0.8, 50), 0.6); put(27.6, chime(784, 2.2), 0.12); put(27.9, scribble(1.6, 5), 0.06)
mix = fx[:n] * 0.85; i0 = int(29.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
