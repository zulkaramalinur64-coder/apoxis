# python3 sfx.py out.wav — quiet foley only: soft steps, stair creak, rail slide, vase, light switch, lid, run
import sys, wave, numpy as np
R = 48000; N = 20 * R; o = np.zeros(N); g = np.random.default_rng(5)
def put(t, x, a):
    i = int(t * R); m = min(len(x), N - i); o[i:i + m] += x[:m] / (abs(x).max() + 1e-9) * a
def nz(d, f, w=.55):
    n = int(R * d); F = np.fft.rfft(g.normal(size=n)); q = np.maximum(np.fft.rfftfreq(n, 1 / R), 1); return np.fft.irfft(F * np.exp(-(np.log(q / f) / w) ** 2), n)
def hit(t, f, dec, a): x = nz(dec * 7, f); k = np.arange(len(x)) / R; put(t, x * np.exp(-k / dec) * np.minimum(1, k / .002), a)
def step(t, a=.35, f=1100): hit(t, f, .018, a); hit(t + .012, f * 2.6, .012, a * .35)
def creak(t, d, f0, f1, a):  # wooden stick-slip squeak
    n = int(R * d); k = np.arange(n) / n; f = f0 + (f1 - f0) * k + 60 * np.sin(k * 23); ph = np.cumsum(f) / R; x = sum(np.sin(2 * np.pi * ph * h + h) / h ** .8 for h in (1, 2, 3, 4, 5)); gr = np.clip(np.sin(2 * np.pi * np.cumsum(28 + 40 * k) / R), 0, 1) ** .5
    put(t, x * (.35 + .65 * gr) * np.sin(np.pi * k) ** .6 * (1 + .3 * nz(d, 3000)[:n] / 3), a)
def ting(t, f, a, d=.35): k = np.arange(int(R * d * 4)) / R; put(t, sum(np.sin(2 * np.pi * f * m * k) * np.exp(-k / d * m ** .7) * w for m, w in [(1, 1), (2.76, .5), (5.4, .25)]), a)
def whoosh(t, d, f, a): x = nz(d, f, .8); k = np.arange(len(x)) / len(x); put(t, x * np.sin(np.pi * k) ** 1.5, a)
for i in range(2): step(.45 + 1.85 * (i + .9) / 2, .30); step(.45 + 1.85 * (i + .9) / 2 + .05, .2, 1700)
for i in range(2): step(2.3 + .733 * (i + .92), .32); step(2.3 + .733 * (i + .92) + .06, .2, 1700)
step(4.45, .3); creak(4.46, .55, 620, 980, .75)
creak(5.35, .35, 420, 560, .12); [hit(5.6 + i * .16, 4200, .004, .25) for i in range(4)]
creak(6.7, .25, 800, 700, .12); creak(7.1, .2, 760, 860, .10)
whoosh(8.7, 1.9, 1800, .30); creak(8.75, .5, 900, 1250, .16); [step(8.8 + i * .28, .12, 1900) for i in range(6)]
hit(10.5, 2200, .02, .5); ting(10.52, 1650, .22); whoosh(10.75, 1.0, 1100, .22); whoosh(10.95, .75, 2300, .30); step(11.72, .3); ting(11.8, 2100, .32, .25); ting(11.93, 2080, .16, .2); ting(12.08, 2110, .08, .15)
hit(13.15, 3500, .006, .8); hit(13.17, 1800, .010, .4); hit(14.0, 3300, .006, .7)
step(14.45, .28); step(14.62, .22, 1700); hit(15.0, 2600, .03, .18); hit(15.4, 2400, .03, .15); whoosh(15.9, .65, 2800, .32)
whoosh(16.72, .4, 1700, .6); hit(16.95, 1300, .03, .6); hit(17.12, 1500, .02, .4)
for i in range(11): step(18.52 + i * .092, .6 - .025 * i, 1200); step(18.56 + i * .092, .42 - .02 * i, 1800)
whoosh(19.3, .3, 1500, .25); hit(19.58, 1500, .02, .4); step(19.6, .3)
F = np.fft.rfft(o); q = np.fft.rfftfreq(N, 1 / R); o = np.fft.irfft(F * np.clip((q - 200) / 60, 0, 1), N); o = np.tanh(o / abs(o).max() * 1.5) * .85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((o * 32767).astype('<i2').tobytes())
