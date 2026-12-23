# python3 sound14/sfx.py out.wav : original 14 s sound (120 BPM): knocks, plucked hook, riser, stop on one unresolved note so the loop asks for a restart
import sys, wave, numpy as np
SR = 48000; N = SR * 14; o = np.zeros((N, 2)); R = np.random.default_rng(4)
def add(t, s, g=1, p=0):
    i = int(t * SR); s = s[:max(0, N - i)]; o[i:i + len(s), 0] += s * g * min(1, 1 - p); o[i:i + len(s), 1] += s * g * min(1, 1 + p)
def T(d): return np.arange(int(d * SR)) / SR
def hp(x, f):
    X = np.fft.rfft(x, len(x) + 4096); q = np.fft.rfftfreq(len(x) + 4096, 1 / SR); return np.fft.irfft(X * q**4 / (q**4 + f**4))[:len(x)]
def noise(d, f, k): t = T(d); return hp(R.standard_normal(len(t)), f) * np.exp(-t * k)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.55): t = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (6 + 4 * h)) / h ** 1.3 for h in range(1, 6)) * np.minimum(1, t * 600)
def bell(m, d=1.4): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.minimum(1, t * 900)
def knock(): t = T(.16); return (np.sin(2 * np.pi * 620 * t) + .7 * np.sin(2 * np.pi * 1130 * t)) * np.exp(-t * 45) + .5 * noise(.16, 1500, 70)
def whoosh(d): t = T(d); return hp(R.standard_normal(len(t)), 900) * np.sin(np.pi * t / d) ** 2
def clap(): return noise(.18, 1100, 26) + np.pad(noise(.1, 1100, 60), (int(.012 * SR), 0))[:int(.1 * SR)].sum() * 0
for t, g in [(.25, .5), (.6, .55), (1.0, .8)]: add(t, knock(), g)
for i in range(14): add(1.0 + .03 * i + .02 * R.random(), bell(96 + R.integers(0, 14), .3), .05, R.uniform(-.7, .7))
add(1.0, noise(.4, 3000, 12), .25); add(1.72, whoosh(.5), .10); add(2.32, bell(76), .35); add(2.32, noise(.3, 2500, 16), .18)
CH = [[69, 72, 76], [65, 69, 72], [67, 72, 76], [67, 71, 74]]; HK = [81, None, 84, 81, None, 79, 81, 76]  # Am F C G
for b in range(5):  # bars at 2,4,6,8,10
    c = CH[b % 4]; full = b > 0
    for i in range(8):
        t = 2 + 2 * b + .25 * i
        if t < 2.4: continue
        add(t, pluck(c[[0, 1, 2, 1, 0, 2, 1, 2][i]]), .15, -.35); n = HK[i]
        if n: add(t, pluck(n + (12 if b == 4 else 0) + (-2 if b % 4 == 3 and n == 81 else 0)), .20, .25); add(t + .25, pluck(n), .05, -.6)
        if full: add(t, noise(.05, 6000, 90), .10 if i % 2 else .06, .3)
        if full and i in (2, 6): add(t, clap(), .22)
for t in (5.5, 7.0): add(t, bell(88, .5), .14)
add(7.5, noise(.05, 1800, 120), .5); [add(7.52 + .07 * i, bell(m, .9), .16) for i, m in enumerate((81, 84, 88, 93))]
for i in range(42): u = i / 42; add(8.6 + 3.35 * u ** .75, noise(.03, 3500, 150), .10 + .10 * u, R.uniform(-.6, .6))
t = T(1.9); r = hp(R.standard_normal(len(t)), 1500) * (t / 1.9) ** 2.2; r[-400:] *= np.linspace(1, 0, 400); add(10.05, r, .20)
for i in range(8): add(11 + .125 * i, clap(), .07 + .015 * i)
i0 = int(12 * SR); o[i0 - 480:i0] *= np.linspace(1, 0, 480)[:, None]; o[i0:] = 0  # hard stop
for t in (12.4, 12.9, 13.4): add(t, noise(.03, 2500, 160), .28)
add(12.75, whoosh(.25), .08); add(12.95, bell(83, 1.05), .28); add(12.95, bell(80, 1.05), .12)  # G#-B : wants to resolve to A, which starts the loop
o = np.stack([hp(o[:, k], 200) for k in (0, 1)], 1); o = np.tanh(o / np.abs(o).max() * 1.5) * .82; o[-960:] *= np.linspace(1, 0, 960)[:, None]
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype('<i2').tobytes()); w.close()
