"""THREE STAIRS SFX only (18 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 18.0; r = np.random.default_rng(3)
GO, DROP, TOP = 0.8, 8.5, 15.0; M_SLOW, M_SIT = 3.6, 5.4; O_TRIP, T_CRACK, O_CRAWL, O_WIN = 2.6, 2.86, 4.2, 13.9
n = int(T * SR); tt = np.arange(n) / SR
put(0, lowpass(bandnoise(n, 30, 300), 120), 0.07)
# MOTIVATION: fire + sprint, low battery, sits
m = int((M_SIT - GO) * SR); u = np.arange(m) / SR; put(GO, lowpass(bandnoise(m, 80, 2000), 900) * (0.5 + 0.5 * np.sin(u * 13) ** 2) * np.minimum(1, (M_SIT - GO - u) / 1.5), 0.15, -0.4)
for t0 in np.arange(GO, M_SLOW, 0.15): put(t0, step(0.8), 0.12, -0.4)
for t0 in np.arange(M_SLOW, M_SIT, 0.35): put(t0, step(0.7), 0.1, -0.4)
for k in range(4): put(4.6 + 0.22 * k, tick(), 0.22, -0.4)
m = int(1.0 * SR); u = np.arange(m) / SR; put(M_SIT - 0.3, np.sin(2 * np.pi * np.cumsum(900 * np.exp(-u * 3)) / SR) * np.exp(-u * 2) * 0.5, 0.22, -0.4)
put(M_SIT, thud(), 0.35, -0.4); put(M_SIT + 0.2, pant(1.8), 0.18, -0.4)
# OBSESSION: frantic steps, trip, crawl scrapes + grunts, collapse
for t0 in np.arange(GO, O_TRIP, 0.13): put(t0, step(0.9), 0.12, 0.4)
put(O_TRIP, whoosh(0.4, 2000, 300), 0.25, 0.4); put(O_TRIP + 0.3, hit(0.5, 60), 0.6, 0.4); put(O_TRIP + 0.32, thud(), 0.4, 0.4)
# bone crack + pained moan
put(T_CRACK, crunch(4), 0.9, 0.4); put(T_CRACK, tick(), 0.6, 0.4); put(T_CRACK + 0.03, hit(0.4, 90), 0.5, 0.4); put(T_CRACK + 0.35, moan(1.4, 120, 2), 0.3, 0.4)
for t0 in list(np.arange(O_CRAWL, DROP, 0.62)) + list(np.arange(DROP, O_WIN, 0.33)): put(t0, scrape(0.25), 0.11, 0.4); put(t0 + 0.05, step(0.6), 0.12, 0.4)
for t0 in np.arange(O_CRAWL + 0.5, O_WIN, 1.1): put(t0, breath(1.4, int(t0)), 0.13, 0.4)
put(DROP + 0.05, roar(0.9, 110, 2, 0.4), 0.12, 0.4)
# DISCIPLINE: steady steps
tt0 = GO
while tt0 < TOP: put(tt0, step(1.0), 0.22, 0.0); tt0 += 0.55
put(6.5, breath(0.8, 1), 0.12); put(11.5, breath(0.9, 2), 0.12)
# drop + top
put(DROP, hit(1.4, 45), 0.8); put(DROP, whoosh(0.5, 3000, 300), 0.3)
m = int(2.5 * SR); u = np.arange(m) / SR; put(O_WIN - 2.5, bandnoise(m, 200, 4000) * (u / 2.5) ** 2, 0.1)
put(O_WIN, hit(1.8, 42), 0.8); put(O_WIN, chime(392, 3.0), 0.25); put(O_WIN + 0.2, chime(784, 2.5), 0.15); put(O_WIN + 0.4, chime(1047, 2.2), 0.1); put(TOP, hit(0.6, 60), 0.3)
mix = fx[:n] * 0.85; i0 = int(17.4 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
