# shared quiet foley kit (numpy only): steps, creaks, tings, whooshes, water; save(path) high-passes at 200 Hz
import sys, wave, numpy as np
R = 48000; N = 40 * R; o = np.zeros(N); g = np.random.default_rng(5)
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

def run(t0, t1, dt, a=.35, f=1200):
    t = t0; i = 0
    while t < t1: step(t, a * (1 - .15 * (i % 2)), f * (1 + .25 * (i % 2))); t += dt; i += 1
def coins(t0, t1, n, a=.10):
    for t in np.linspace(t0, t1, n): ting(t + g.uniform(-.03, .03), g.uniform(3200, 5200), a * g.uniform(.5, 1), .06)
def water(t0, t1, a):  # soft splashing: band noise with slow random swells
    n = int(R * (t1 - t0)); x = nz(t1 - t0, 1500, .7); k = np.arange(n) / R; e = .55 + .45 * np.sin(2 * np.pi * .9 * k + np.sin(k * 2.3) * 2) ** 2; ed = np.minimum(1, np.minimum(k / .25, (k[-1] - k) / .3 + .001)); i = int(t0 * R); m = min(n, N - i); o[i:i + m] += (x / 3.5 * e * ed * a)[:m]
def squeak(t, d, f0, f1, a): n = int(R * d); k = np.arange(n) / n; put(t, np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * k) / R) * np.sin(np.pi * k) ** 1.2, a)
def save(path):
    F = np.fft.rfft(o); q = np.fft.rfftfreq(N, 1 / R); x = np.fft.irfft(F * np.clip((q - 200) / 60, 0, 1), N); x = np.tanh(x / abs(x).max() * 1.6) * .85
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype('<i2').tobytes())
