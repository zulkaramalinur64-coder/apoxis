"""EGO LIFT vs PROGRESS SFX only (22 s). usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 22.0; n = int(T * SR)
E_UP, E_DROP1, E_LOAD, E_CRACK, E_TRY_CR, P_FIN, P_LOCK = 3.0, 3.55, 5.0, 7.05, 12.05, 14.75, 18.35
E_LAND1, E_LAND2 = 4.06, 7.27
REPS = [[0.25, 1.85], [2.4, 1.75], [4.45, 1.65], [6.4, 1.55], [8.25, 1.45], [9.95, 1.35], [11.55, 1.3], [13.1, 1.25]]
EL, PR = -0.4, 0.4
put(0, lowpass(bandnoise(n, 30, 300), 110), 0.06)   # room tone
# ---- EGO ----
put(0.45, clank(900), 0.2, EL)
for k in range(5): put(0.8 + 0.45 * k, breath(1.4, k), 0.14, EL)
put(1.7, growl(0.6, 90, 1), 0.12, EL); put(2.05, clank(700), 0.3, EL); put(2.05, hit(0.3, 90), 0.25, EL)
put(E_UP - 0.1, roar(0.9, 120, 2, 0.5), 0.2, EL); put(E_UP, whoosh(0.3, 800, 3000), 0.15, EL)
put(E_DROP1, whoosh(0.5, 3000, 300), 0.2, EL)
put(E_LAND1, hit(1.2, 45), 0.85, EL); put(E_LAND1, clank(500), 0.45, EL); put(E_LAND1 + 0.12, clank(620), 0.2, EL); put(E_LAND1 + 0.25, clank(650), 0.1, EL)
put(4.2, laugh(170, 3, 0.17, 1), 0.12, EL)
put(E_LOAD, clank(520), 0.4, EL); put(E_LOAD + 0.12, clank(480), 0.4, EL); put(E_LOAD, hit(0.4, 70), 0.3, EL)
put(5.7, clank(800), 0.2, EL)
for k in range(3): put(6.0 + 0.35 * k, breath(1.8, 10 + k), 0.16, EL)
put(6.5, growl(0.6, 80, 3), 0.15, EL)
put(E_CRACK, crunch(4), 0.95, EL); put(E_CRACK, tick(), 0.6, EL); put(E_CRACK + 0.02, hit(0.5, 80), 0.5, EL)
put(E_LAND2, hit(1.0, 48), 0.7, EL); put(E_LAND2, clank(520), 0.35, EL); put(E_LAND2 + 0.15, clank(600), 0.15, EL)
put(E_CRACK + 0.25, moan(1.6, 120, 2), 0.32, EL); put(8.6, thud(), 0.25, EL); put(9.2, moan(1.2, 105, 5), 0.15, EL)
put(11.4, breath(1.2, 20), 0.12, EL); put(E_TRY_CR, crunch(7), 0.45, EL); put(E_TRY_CR + 0.1, moan(1.3, 115, 6), 0.25, EL); put(12.8, thud(), 0.2, EL)
# ---- PROGRESS: one clean rep per day, plate + chime ----
for i, (s, d) in enumerate(REPS):
    if i: put(s, chime(880 + 60 * i, 0.9), 0.14, PR); put(s, clank(1400 + 60 * i), 0.18, PR)
    put(s + 0.13 * d, clank(1100), 0.12, PR); put(s + 0.48 * d, clank(950), 0.1, PR)
    put(s + 0.55 * d, breath(0.6, 30 + i), 0.12, PR); put(s + d, clank(900), 0.14, PR); put(s + d, thud(), 0.12, PR)
# final: two big gold plates, slow heavy lift, lockout
put(P_FIN, chime(988, 1.2), 0.2, PR); put(P_FIN + 0.12, chime(1175, 1.2), 0.2, PR); put(P_FIN, hit(0.5, 70), 0.3, PR)
put(P_FIN + 0.55, clank(800), 0.2, PR)
for k in range(5): put(15.4 + 0.6 * k, breath(1.0 + 0.2 * k, 40 + k), 0.14, PR)
m = int(3.0 * SR); u = np.arange(m) / SR; put(P_LOCK - 3.0, bandnoise(m, 200, 5000) * (u / 3.0) ** 2.5, 0.1)
put(16.35, hit(0.3, 80), 0.2, PR); put(16.9, clank(700), 0.25, PR)
put(P_LOCK, hit(2.0, 40), 0.9); put(P_LOCK, whoosh(0.6, 300, 4000), 0.2)
for j, f in enumerate([523, 659, 784, 1047, 1319]): put(P_LOCK + 0.08 * j, chime(f, 3.0), 0.16)
put(P_LOCK + 0.3, roar(1.2, 130, 4, 0.3), 0.12, PR)
m = int(3.5 * SR); u = np.arange(m) / SR; put(P_LOCK + 0.2, bandpass(bandnoise(m, 2000, 9000), 3000, 8000) * np.exp(-u * 0.9) * (0.6 + 0.4 * np.sin(u * 23) ** 2), 0.05)
mix = fx[:n] * 0.85; i0 = int(21.2 * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
