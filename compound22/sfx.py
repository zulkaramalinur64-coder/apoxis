"""1% vs 0% SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; n = int(T * SR); T_WIN = 17.6; WL, RR = -0.4, 0.4
put(0, lowpass(bandnoise(n, 30, 300), 110), 0.06)
# 1%: one coin clink per placement, getting faster
ts = np.arange(0.5, T_WIN - 0.3, 0.002); r = 1.3 + 0.5 * np.clip((ts - 2) / 6, 0, 1); ph = (ts - 0.5) * r
k = np.floor(ph - 0.5); idx = np.where(np.diff(k) > 0)[0]
for j, i in enumerate(idx): t0 = ts[i + 1]; put(t0, clank(2600 + 300 * np.sin(j)), 0.12 + 0.1 * min(1, t0 / 15), RR); put(t0, blip(3200 + 40 * (j % 7), 0.05), 0.05, RR)
# coin shower while the tower explodes
rng2 = np.random.default_rng(5)
for t0 in np.sort(rng2.uniform(9, T_WIN, 140)): put(t0, blip(2500 + rng2.uniform(0, 2500), 0.04), 0.02 + 0.05 * (t0 - 9) / 8.6, RR * 0.6)
m = int(5 * SR); u = np.arange(m) / SR; put(T_WIN - 5, bandnoise(m, 300, 6000) * (u / 5) ** 3, 0.12)
# 0%: laughs, scrolls
put(1.0, laugh(170, 6, 0.17, 2), 0.2, WL); put(2.3, laugh(180, 4, 0.18, 3), 0.14, WL)
for t0 in np.arange(4.3, 15.0, 0.55): put(t0 + 0.05 * np.sin(t0 * 7), tick(), 0.05, WL)
put(14.9, breath(0.6, 3), 0.1, WL)
# win
put(T_WIN, hit(2.0, 40), 0.9); put(T_WIN, whoosh(0.6, 300, 4000), 0.2)
for j, f in enumerate([523, 659, 784, 1047, 1319]): put(T_WIN + 0.08 * j, chime(f, 3.0), 0.16)
put(T_WIN + 0.3, coin(), 0.3, RR)
m = int(3.5 * SR); u = np.arange(m) / SR; put(T_WIN + 0.2, bandpass(bandnoise(m, 2000, 9000), 3000, 8000) * np.exp(-u * 0.9) * (0.6 + 0.4 * np.sin(u * 23) ** 2), 0.05)
mix = fx[:n] * 0.85; i0 = int(21.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
