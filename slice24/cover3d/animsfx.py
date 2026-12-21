# python3 animsfx.py out.wav — footsteps only: shoe scuffs in the tug of war, landing, dog paws
import sys, wave, numpy as np
R = 48000; o = np.zeros(8 * R); g = np.random.default_rng(3)
def hit(t, f, dec, a, att=.002):
    n = int(R * dec * 6); x = g.normal(size=n); F = np.fft.rfft(x); q = np.fft.rfftfreq(n, 1 / R); x = np.fft.irfft(F * np.exp(-(np.log(np.maximum(q, 1) / f) / .55) ** 2), n)
    k = np.arange(n) / R; x = x / abs(x).max() * np.exp(-k / dec) * np.minimum(1, k / att) * a; i = int(t * R); m = min(n, len(o) - i); o[i:i + m] += x[:m]
t = .25; side = 0
while t < 4.5:
    hit(t, 900 if side else 1300, .020, .5 + .06 * t); hit(t + .03, 3200, .05, .16, .02); side ^= 1; t += .44 - .04 * t
for t, a in [(4.82, .8), (4.90, .6), (5.02, .5), (5.2, .35)]: hit(t, 1000, .025, a); hit(t + .008, 2600, .015, a * .4)
for t in np.arange(5.4, 7.5, .19): hit(t, 3600, .006, .16)
F = np.fft.rfft(o); q = np.fft.rfftfreq(len(o), 1 / R); o = np.fft.irfft(F * (q > 220), len(o)); o *= np.minimum(1, (8 - np.arange(len(o)) / R) / .4); o = np.tanh(o / abs(o).max() * 1.1) * .8
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((o * 32767).astype('<i2').tobytes())
