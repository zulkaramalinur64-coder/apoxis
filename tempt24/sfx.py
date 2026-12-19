"""7 TEMPTATIONS SFX only (24 s). Clean, bright foley — no low thumps or pitch-bent bass. usage: python3 sfx.py x out.wav"""
import sys, wave; sys.path.insert(0, '../myth-common')
from sfxlib import *
T = 24.0; n = int(T * SR)
TS = [1.6 + 2.3 * i for i in range(7)]; SS = [2 + 3 * i for i in range(7)]; NS = 24; T_DOOR, T_VIC = 19.4, 20.3
KS = [(0, -1.6), (TS[0] + 0.4, SS[0])]
for i in range(6): KS += [(TS[i] + (1.7 if i == 5 else 1.8), SS[i]), (TS[i + 1] + 0.4, SS[i + 1])]
KS += [(TS[6] + 1.3, SS[6]), (18.3, NS), (T_DOOR - 0.15, NS + 2.5)]
def heroS(t):
    if t <= KS[0][0]: return KS[0][1]
    for j in range(len(KS) - 1):
        if t < KS[j + 1][0]:
            a, b = KS[j], KS[j + 1]; return a[1] + (b[1] - a[1]) * min(1, max(0, (t - a[0]) / (b[0] - a[0])))
    return KS[-1][1]
hp = lambda x, f: x - lowpass(x, f)
def sh(x, f=180): return hp(x, f)
def stepc(seed):   # crisp shoe-on-stone: short bright scuff + tiny click, nothing below ~300 Hz
    r = np.random.default_rng(seed); m = int(0.12 * SR); u = np.arange(m) / SR
    s = bandnoise(m, 500, 4200) * np.exp(-u * 55) * 0.8 + bandnoise(m, 2500, 8000) * np.exp(-u * 120) * 0.35
    return s * (0.8 + 0.4 * r.random())
def shimmer(dur=0.7, base=1320):
    m = int(dur * SR); u = np.arange(m) / SR; out = np.zeros(m)
    for j, f in enumerate([base, base * 1.25, base * 1.5, base * 2]):
        o = int(j * 0.05 * SR); k = m - o; uu = np.arange(k) / SR; out[o:] += np.sin(2 * np.pi * f * uu) * np.exp(-uu * 6) * 0.25
    return out + bandnoise(m, 4000, 11000) * np.exp(-u * 5) * 0.12
def swish(dur=0.25, lo=1500, hi=7000): return whoosh(dur, lo, hi)
def ding2(f=1568): return chime(f, 0.6) * 0.5
def glass(seed=0):
    r = np.random.default_rng(seed); m = int(1.0 * SR); u = np.arange(m) / SR; out = bandnoise(m, 2500, 12000) * np.exp(-u * 9) * 0.6
    for _ in range(40):
        o = int(r.random() * 0.6 * SR); k = int(0.03 * SR); f = 3000 + 5000 * r.random(); uu = np.arange(k) / SR
        out[o:o + k] += np.sin(2 * np.pi * f * uu) * np.exp(-uu * 160) * 0.35 * (1 - o / m)
    return out
def woodcrack(seed=0):
    r = np.random.default_rng(seed); m = int(0.6 * SR); u = np.arange(m) / SR; out = bandnoise(m, 700, 4500) * np.exp(-u * 20) * 0.9
    for _ in range(14):
        o = int(r.random() * 0.3 * SR); k = int(0.02 * SR); out[o:o + k] += bandnoise(k, 1500, 6000) * np.exp(-np.arange(k) / SR * 200) * 0.6
    return out
def beep(f=2100, dur=0.07): m = int(dur * SR); u = np.arange(m) / SR; return np.sin(2 * np.pi * f * u) * np.minimum(1, u / 0.004) * np.minimum(1, (dur - u) / 0.006)
def pop(f0=700, f1=1500, dur=0.09): return sine(f0, f1, dur) * np.exp(-np.arange(int(dur * SR)) / SR * 25)
def zap(dur=0.18): m = int(dur * SR); u = np.arange(m) / SR; return sine(3200, 500, dur) * np.exp(-u * 12) * 0.5 + bandnoise(m, 3000, 9000) * np.exp(-u * 18) * 0.3
def reel(dur=0.6):
    out = np.zeros(int(dur * SR)); k = 0
    for t0 in np.arange(0, dur, 0.035): o = int(t0 * SR); c = tick(); out[o:o + len(c)] += c[: len(out) - o] * 0.6
    return out
def popper():
    m = int(0.25 * SR); u = np.arange(m) / SR; return bandnoise(m, 1200, 9000) * np.exp(-u * 40) + bandnoise(m, 3000, 10000) * np.exp(-u * 8) * 0.25
def eerie(dur=1.4):
    m = int(dur * SR); u = np.arange(m) / SR; sw = np.minimum(1, u / (dur * 0.6))
    return (np.sin(2 * np.pi * 740 * u + 3 * np.sin(u * 7)) * 0.25 + np.sin(2 * np.pi * 784 * u) * 0.2 + bandpass(bandnoise(m, 600, 5000), 900, 4000) * 0.35) * sw ** 2 * np.exp(-np.maximum(0, u - dur * 0.8) * 8)
def poof(dur=0.8):
    m = int(dur * SR); u = np.arange(m) / SR; return bandnoise(m, 900, 9000) * np.exp(-u * 6) * 0.7 + shimmer(dur, 1760)[:m] * 0.5
# ---- ambience: faint high air, no rumble
put(0, bandpass(bandnoise(n, 500, 3000), 700, 2500) * 0.5, 0.035)
# ---- footsteps: one per step crossing
last = None; k = 0
for i in range(1, int(T * 200)):
    t = i / 200; s = heroS(t)
    if t > T_DOOR + 0.2: break
    st = np.floor(s + 1.6)
    if last is not None and st != last: put(t, stepc(k), 0.22, -0.1); k += 1
    last = st
# ---- each temptation pops up
for i, t0 in enumerate(TS):
    if i < 5: put(t0, shimmer(0.7, [1320, 1175, 1480, 1568, 1397][i]), 0.28); put(t0, swish(0.3), 0.18)
    put(t0 + 0.5, swish(0.18, 2500, 8000), 0.1); put(t0 + 1.35, swish(0.18, 2500, 8000), 0.08)   # cut swishes
tB = [t0 + 1.62 for t0 in TS]
# 0 phone: notification pings, swipe, glass
for j, d in enumerate([0.35, 0.7, 1.0]): put(TS[0] + d, ding2(1568 + 196 * j), 0.3, 0.2)
put(tB[0] - 0.25, swish(0.3, 1200, 6000), 0.3); put(tB[0] + 0.25, glass(1), 0.4, 0.3)
# 1 bed: alarm beeps, yawn (airy), kick + wood crack
for j in range(6): put(TS[1] + 0.4 + j * 0.16, beep(2100), 0.12, 0.3)
put(TS[1] + 0.45, bandpass(bandnoise(int(0.6 * SR), 400, 3000), 500, 2200) * np.sin(np.linspace(0, np.pi, int(0.6 * SR))), 0.12)
put(tB[1] - 0.1, swish(0.22, 1000, 5000), 0.25); put(tB[1], woodcrack(3), 0.45, 0.2); put(tB[1] + 0.05, glass(4)[: int(0.4 * SR)], 0.12, 0.2)
# 2 burger: sizzle, stop + push whoosh, pop
put(TS[2] + 0.2, bandnoise(int(1.3 * SR), 3500, 10000) * 0.5 * np.sin(np.linspace(0, np.pi, int(1.3 * SR))), 0.12, 0.2)
put(tB[2] - 0.15, whoosh(0.5, 800, 5000), 0.35); put(tB[2] + 0.25, pop(), 0.35, 0.3); put(tB[2] + 0.25, shimmer(0.4, 1760), 0.15, 0.3)
# 3 slot: lever, reels, jingle, fail chime + sparks
put(TS[3] + 0.6, tick(), 0.4, 0.2); put(TS[3] + 0.65, reel(0.75), 0.3, 0.2)
for j, f in enumerate([1319, 1568, 1976]): put(TS[3] + 0.4 + 0.1 * j, ding2(f), 0.18, 0.2)
for j, f in enumerate([988, 784, 659]): put(tB[3] - 0.25 + 0.12 * j, chime(f, 0.5) * 0.5, 0.22, 0.2)
put(tB[3] - 0.2, crackle(0.6, 5), 0.12, 0.2); put(tB[3] + 0.2, coin(), 0.15, 0.2)
# 4 TV: game blips, yank, TV off zap
for j, f in enumerate([880, 1175, 1319, 1760]): put(TS[4] + 0.35 + 0.09 * j, blip(f, 0.07), 0.12, 0.2)
put(TS[4] + 1.5, swish(0.2, 1500, 6000), 0.25); put(tB[4] - 0.08, pop(1500, 900, 0.06), 0.3); put(tB[4] - 0.06, zap(), 0.35, 0.2)
# 5 party: popper, confetti rustle, tug creak (cloth), break free whoosh, tumble scuffs
put(TS[5], popper(), 0.45, -0.3); put(TS[5] + 0.03, bandnoise(int(1.2 * SR), 3000, 10000) * np.exp(-np.arange(int(1.2 * SR)) / SR * 3), 0.1, -0.3)
for j in range(4): put(TS[5] + 0.4 + 0.2 * j, bandpass(bandnoise(int(0.15 * SR), 600, 3000), 800, 2500) * np.sin(np.linspace(0, np.pi, int(0.15 * SR))), 0.12, -0.2)
put(TS[5] + 1.3, whoosh(0.45, 900, 6000), 0.4)
for j in range(5): put(TS[5] + 1.5 + 0.17 * j, stepc(50 + j), 0.3, -0.4)
# 6 doubt: eerie swell, barge whoosh, poof
put(TS[6], eerie(1.6), 0.28)
tdb = next(i / 200 for i in range(int(TS[6] * 200), 4000) if heroS(i / 200) >= SS[6] + 1.25)
put(tdb - 0.3, whoosh(0.4, 800, 6000), 0.35); put(tdb, poof(), 0.45)
# door + victory
m = int(1.6 * SR); u = np.arange(m) / SR; put(T_DOOR - 1.6, bandnoise(m, 2000, 9000) * (u / 1.6) ** 3, 0.12)
put(T_DOOR, whoosh(0.8, 600, 7000), 0.35)
for j, f in enumerate([523, 659, 784, 1047, 1319, 1568]): put(T_DOOR + 0.06 * j, chime(f, 3.0), 0.14)
m = int(3.2 * SR); u = np.arange(m) / SR; pad = sum(np.sin(2 * np.pi * f * u) for f in (523.25, 659.25, 783.99, 1046.5)) * np.minimum(1, u / 0.6) * np.exp(-np.maximum(0, u - 1.8) * 1.5); put(T_DOOR + 0.1, pad, 0.05)
put(T_VIC, shimmer(1.0, 1568), 0.3); put(T_VIC + 0.1, coin(), 0.18)
m = int(3.0 * SR); u = np.arange(m) / SR; put(T_VIC + 0.2, bandpass(bandnoise(m, 3000, 10000), 4000, 9000) * np.exp(-u * 0.9) * (0.6 + 0.4 * np.sin(u * 23) ** 2), 0.05)
mix = fx[:n] * 0.85; mix = np.stack([sh(mix[:, 0]), sh(mix[:, 1])], 1); i0 = int((T - 0.8) * SR); mix[i0:] *= np.linspace(1, 0, n - i0)[:, None] ** 2
ax = np.abs(mix); th = 0.8; mix = np.where(ax < th, mix, np.sign(mix) * (th + (1 - th) * np.tanh((ax - th) / (1 - th)))); mix = np.clip(mix, -1, 1)
with wave.open(sys.argv[2], 'w') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', round(float(np.abs(fx[:n]).max()), 3))
