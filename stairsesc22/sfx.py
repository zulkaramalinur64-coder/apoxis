"""THE ESCALATOR BROKE SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; r = np.random.default_rng(9); GO, STOP, REV, TOP = 1.0, 7.5, 8.8, 19.4; ESPD, RSPD = 2.2, 2.4
HURT = GO + 0.5 * 8; OFF = REV + ESPD * (STOP - GO) / RSPD
n = int(T * SR); tt = np.arange(n) / SR
put(0, lowpass(bandnoise(n, 30, 300), 120), 0.07)
mot = (np.sin(2 * np.pi * 55 * tt) * 0.6 + bandnoise(n, 300, 1200) * 0.4) * (((tt > GO) & (tt < STOP)) | ((tt > REV) & (tt < OFF + 0.2)))
put(0, mot, 0.08, -0.3)                                                                   # escalator motor hum
for k in range(int((STOP - GO) / 0.45)): put(GO + 0.45 * k, tick(), 0.05, -0.3)            # step clacks
for k in range(int((OFF - REV) / 0.4)): put(REV + 0.4 * k, tick(), 0.07, -0.3)
put(STOP, hit(0.9, 45), 0.8); put(STOP, crunch(1), 0.5, -0.3); put(STOP + 0.05, clank(900), 0.4, -0.3); put(STOP + 0.1, crackle(0.8, 2), 0.3, -0.3)
m = int(0.9 * SR); u = np.arange(m) / SR; put(STOP, np.sin(2 * np.pi * np.cumsum(140 * np.exp(-u * 2.5)) / SR) * np.exp(-u * 2) * 0.6, 0.35)
for k in range(5): put(STOP + 0.2 + 0.25 * k, blip(1200 if k % 2 else 900, 0.12), 0.18, -0.3)  # alarm
put(REV, whoosh(0.8, 1500, 200), 0.35, -0.3); put(REV + 0.1, moan(1.2, 160, 3), 0.18, -0.3)
put(OFF, thud(), 0.55, -0.3); put(OFF + 0.05, hit(0.4, 70), 0.3, -0.3)
for k in range(8): put(GO + 0.5 * k + 0.05, whoosh(0.3, 400, 2500), 0.15, 0.3); put(GO + 0.5 * (k + 1) - 0.02, step(1.3), 0.3, 0.3)
put(HURT, hit(0.3, 90), 0.5, 0.3); put(HURT + 0.03, crunch(5), 0.35, 0.3); put(HURT + 0.15, moan(1.2, 130, 1), 0.2, 0.3)
tt0 = GO
while tt0 < TOP: put(tt0, step(0.9), 0.22, -0.1); tt0 += 0.73
put(9.6, breath(0.8, 1), 0.13); put(15.0, breath(0.9, 2), 0.13)
m = int(3.0 * SR); u = np.arange(m) / SR; put(TOP - 3.0, bandnoise(m, 200, 4000) * (u / 3.0) ** 2, 0.12)
put(TOP, hit(1.8, 42), 0.8); put(TOP, chime(392, 3.5), 0.25); put(TOP + 0.2, chime(784, 3.0), 0.15); put(TOP + 0.4, chime(1047, 2.5), 0.1)
mix = fx[:n] * 0.85; i0 = int(21.4 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
