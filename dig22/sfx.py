"""QUIT vs KEEP DIGGING SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; n = int(T * SR); Q_STOP, Q_THROW, Q_UP0, Q_UP1, T_GOLD = 8.6, 9.1, 9.6, 12.0, 17.3; WL, RR = -0.4, 0.4
put(0, lowpass(bandnoise(n, 30, 300), 110), 0.06)
def strike(t0, pan, g):
    put(t0, clank(1900), 0.12 * g, pan); put(t0, crunch(int(t0 * 10)), 0.18 * g, pan); put(t0 + 0.02, thud(), 0.1 * g, pan)
k = 0
while (k + 0.5) / 2.4 < Q_STOP: t0 = (k + 0.5) / 2.4; k += 1; strike(t0, WL, 1.0) if t0 > 0.4 else None
k = 0
while (k + 0.5) / 1.5 < T_GOLD: t0 = (k + 0.5) / 1.5; k += 1; strike(t0, RR, 0.9) if t0 > 0.6 else None
for t0 in np.arange(1.0, Q_STOP, 1.3): put(t0, breath(1.3, int(t0)), 0.1, WL)
for t0 in np.arange(2.0, T_GOLD, 3.0): put(t0, breath(0.7, int(t0) + 20), 0.08, RR)
put(Q_STOP + 0.2, breath(0.8, 5), 0.12, WL); put(Q_THROW, whoosh(0.4, 600, 2500), 0.2, WL); put(Q_THROW + 0.8, clank(900), 0.3, WL); put(Q_THROW + 0.82, thud(), 0.2, WL)
for t0 in np.arange(Q_UP0, Q_UP1, 0.35): put(t0, step(0.7), 0.12, WL); put(t0 + 0.05, tick(), 0.03, WL)
for t0 in np.arange(Q_UP1, Q_UP1 + 2.4, 0.33): put(t0, step(0.9), 0.12, -0.7)
m = int(3 * SR); u = np.arange(m) / SR; put(T_GOLD - 3, bandnoise(m, 300, 6000) * (u / 3) ** 3, 0.1)
put(T_GOLD, hit(2.0, 40), 0.9); put(T_GOLD, clank(2400), 0.4, RR); put(T_GOLD, whoosh(0.6, 300, 4000), 0.2)
for j, f in enumerate([523, 659, 784, 1047, 1319]): put(T_GOLD + 0.08 * j, chime(f, 3.0), 0.16)
put(T_GOLD + 0.3, coin(), 0.3, RR)
m = int(3.5 * SR); u = np.arange(m) / SR; put(T_GOLD + 0.2, bandpass(bandnoise(m, 2000, 9000), 3000, 8000) * np.exp(-u * 0.9) * (0.6 + 0.4 * np.sin(u * 23) ** 2), 0.05)
mix = fx[:n] * 0.85; i0 = int(21.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
