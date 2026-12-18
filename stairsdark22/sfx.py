"""THE LIGHTS WENT OUT SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; r = np.random.default_rng(11)
GO, OUT, TRIP, TOP, NS = 1.0, 4.5, 6.7, 19.4, 25
def disS(t):
    if t < GO: return 0
    a = 1.5 * (min(t, 4.6) - GO)
    if t < 5.6: return a
    rate = (NS - a) / (TOP - 0.4 - 5.6)
    return a + rate * (t - 5.6) if t < TOP - 0.4 else NS
n = int(T * SR); tt = np.arange(n) / SR
hum = (np.sin(2 * np.pi * 100 * tt) * 0.5 + np.sin(2 * np.pi * 200 * tt) * 0.3 + bandnoise(n, 2000, 6000) * 0.15) * (tt < OUT)
put(0, hum, 0.05)
put(0, lowpass(bandnoise(n, 30, 300), 120) * np.where(tt > OUT, 1.6, 0.7), 0.07)          # void drone, deeper in the dark
for k in range(8): put(4.0 + 0.06 * k + 0.02 * r.random(), tick(), 0.25)                 # flicker clicks
m = int(1.2 * SR); u = np.arange(m) / SR; put(OUT, np.sin(2 * np.pi * np.cumsum(180 * np.exp(-u * 2.5)) / SR) * np.exp(-u * 2.2) * 0.7, 0.4); put(OUT, hit(0.8, 50), 0.6)
# steps
for t0 in np.arange(GO, TRIP, 0.17): put(t0, step(0.8), 0.13, 0.3)        # talent sprint
for t0 in np.arange(GO, OUT, 0.3): put(t0, step(0.7), 0.12, 0.0)          # luck stroll
put(5.0, breath(0.6, 2), 0.15); put(5.75, blip(1400, 0.06), 0.2); put(5.82, blip(1800, 0.06), 0.2)   # phone torch
# trip + tumble
put(TRIP, hit(0.4, 80), 0.5, 0.3); put(TRIP + 0.05, whoosh(0.6, 2500, 300), 0.3, 0.3)
for k in range(7): put(TRIP + 0.15 + 0.3 * k * (1 + 0.1 * k), hit(0.3, 60 + 10 * r.random()), 0.45 * (1 - 0.08 * k), 0.3); put(TRIP + 0.17 + 0.3 * k * (1 + 0.1 * k), stone(k), 0.12, 0.3)
put(TRIP + 2.3, thud(), 0.5, 0.3); put(TRIP + 2.6, moan(1.0, 110, 2), 0.18, 0.3)
# discipline: steady steps; in the dark each step lights with a soft tone
scale = [262, 294, 330, 392, 440, 523, 587, 659, 784]
last = 0; ks = 0
for t0 in np.arange(GO, TOP + 0.6, 0.02):
    s = disS(t0)
    if int(s + 0.4) > last:
        last = int(s + 0.4); put(t0, step(1.0), 0.22, -0.2)
        if t0 > 5.4: put(t0, chime(scale[min(len(scale) - 1, ks // 3)] * 1.0, 0.9), 0.07, -0.1); put(t0, hit(0.25, 90), 0.15); ks += 1
put(5.0, breath(0.8, 1), 0.12); put(13.0, breath(0.8, 3), 0.12)
m = int(3.0 * SR); u = np.arange(m) / SR; put(TOP - 3.0, bandnoise(m, 200, 4000) * (u / 3.0) ** 2, 0.12)    # riser to the top
put(TOP, hit(1.8, 42), 0.8); put(TOP, chime(392, 3.5), 0.25); put(TOP + 0.2, chime(784, 3.0), 0.15); put(TOP + 0.4, chime(1047, 2.5), 0.1)
mix = fx[:n] * 0.85; i0 = int(21.4 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
