"""TALENT vs PRACTICE SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; n = int(T * SR); T_CRUMB, T_WIN = 12.7, 17.5; WL, RR = -0.4, 0.4
put(0, lowpass(bandnoise(n, 30, 300), 110), 0.06)
def ph(t):
    a, b = 0.7, 1.35
    if t < 0.6: return 0
    p = a * (t - 0.6); p += (b - a) * (0 if t < 3 else (t - 3) ** 2 / 16 if t < 11 else 4 + (t - 11)); return p
ts = np.arange(0.6, 17.4, 0.002); P = np.array([ph(x) for x in ts]); cnt = 0
for i in range(1, len(ts)):
    if np.floor(P[i]) > np.floor(P[i - 1]) and cnt < 16:
        cnt += 1; t0 = ts[i]; put(t0, chime(700 + 40 * cnt, 0.5), 0.07, RR); put(t0, hit(0.25, 90), 0.12, RR); put(t0 + 0.3, step(1.0), 0.16, RR); put(t0 + 0.5, step(0.9), 0.12, RR)
put(1.0, laugh(165, 6, 0.17, 4), 0.2, WL); put(4.3, thud(), 0.12, WL)
m = int(3.5 * SR); u = np.arange(m) / SR
put(9.0, lowpass(bandnoise(m, 60, 400), 200) * (0.4 + 0.6 * np.sin(u * 2.2) ** 2), 0.08, WL)   # snoring
put(T_CRUMB - 0.5, crackle(0.5, 2), 0.25, WL); put(T_CRUMB, crunch(3), 0.6, WL); put(T_CRUMB + 0.15, stone(1), 0.5, WL); put(T_CRUMB + 0.35, stone(2), 0.4, WL)
put(T_CRUMB + 0.7, hit(0.9, 55), 0.6, WL); put(T_CRUMB + 0.75, thud(), 0.4, WL); put(T_CRUMB + 1.0, moan(1.2, 110, 3), 0.18, WL)
m = int(3 * SR); u = np.arange(m) / SR; put(T_WIN - 3, bandnoise(m, 300, 6000) * (u / 3) ** 3, 0.1)
put(T_WIN, hit(2.0, 40), 0.9); put(T_WIN, whoosh(0.6, 300, 4000), 0.2)
for j, f in enumerate([523, 659, 784, 1047, 1319]): put(T_WIN + 0.08 * j, chime(f, 3.0), 0.16)
m = int(3.5 * SR); u = np.arange(m) / SR; put(T_WIN + 0.2, bandpass(bandnoise(m, 2000, 9000), 3000, 8000) * np.exp(-u * 0.9) * (0.6 + 0.4 * np.sin(u * 23) ** 2), 0.05)
mix = fx[:n] * 0.85; i0 = int(21.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
