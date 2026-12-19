"""ANGER vs CALM SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; n = int(T * SR); T_OUT, T_SPREAD, T_FULL = 7.8, 12.4, 17.2; WL, RR = -0.4, 0.4
put(0, lowpass(bandnoise(n, 30, 300), 110), 0.05)
# anger: roaring fire + growls, then sputter + hiss
m = int(T_OUT * SR); u = np.arange(m) / SR
put(0.2, lowpass(bandnoise(m, 60, 3000), 1500) * (0.6 + 0.4 * np.sin(u * 9) ** 2) * np.minimum(1, u * 2) * (1 - 0.3 * (u / T_OUT)), 0.22, WL)
put(0.2, fire(T_OUT - 0.2, 1), 0.25, WL)
for t0 in [0.6, 2.3, 4.0, 5.6]: put(t0, roar(1.0, 120, int(t0), 0.6), 0.16, WL)
put(T_OUT - 1.0, roar(1.4, 140, 9, 0.8), 0.22, WL)
put(T_OUT - 0.2, crackle(0.4, 3), 0.3, WL); put(T_OUT, hiss(1.2), 0.25, WL); put(T_OUT + 0.4, breath(0.6, 4), 0.1, WL); put(T_OUT + 1.0, thud(), 0.15, WL)
# calm: soft breathing, tiny steady flame
for t0 in np.arange(0.5, T_SPREAD, 3.2): put(t0, breath(0.35, int(t0 * 3)), 0.07, RR)
put(0.3, fire(T_SPREAD, 4) * 0.25, 0.08, RR)
# spreading: a little whoosh + chime per candle
rng2 = np.random.default_rng(2); N = 25
for i in range(N):
    tl = T_SPREAD + 0.25 + 4.5 * (i / (N - 1)) ** 0.85; put(tl - 0.4, whoosh(0.35, 1500, 5000), 0.03); put(tl, chime(880 + 70 * (i % 8), 1.0), 0.06, rng2.uniform(-0.6, 0.6))
m = int(4.8 * SR); u = np.arange(m) / SR; put(T_SPREAD + 0.2, lowpass(bandnoise(m, 80, 2500), 1200) * (u / 4.8), 0.1)
put(T_FULL, hit(2.0, 42), 0.8)
for j, f in enumerate([523, 659, 784, 1047, 1319]): put(T_FULL + 0.08 * j, chime(f, 3.0), 0.15)
m = int(3.5 * SR); u = np.arange(m) / SR; put(T_FULL + 0.2, bandpass(bandnoise(m, 2000, 9000), 3000, 8000) * np.exp(-u * 0.9) * (0.6 + 0.4 * np.sin(u * 23) ** 2), 0.05)
mix = fx[:n] * 0.85; i0 = int(21.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
