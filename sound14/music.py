# python3 sound14/music.py out.wav : original 14 s track for sound14 (120 BPM, F G Am C, jersey-club kick, supersaw chords, plucked hook, hard stop at 12 s)
import sys, wave, numpy as np
SR = 48000; N = SR * 14; L = N + SR * 2; R = np.random.default_rng(7); ST = .125
bus = {k: np.zeros((L, 2)) for k in ('drum', 'bass', 'chord', 'lead', 'fx')}
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(b, t, s, g=1, p=0):
    i = int(round(t * SR)); s = s if s.ndim == 2 else np.stack([s * min(1, 1 - p), s * min(1, 1 + p)], 1); s = s[:max(0, L - i)]; bus[b][i:i + len(s)] += s * g
def filt(x, lo=0, hi=0):
    n = len(x) + 4096; X = np.fft.rfft(x, n, axis=0); f = np.fft.rfftfreq(n, 1 / SR); H = np.ones(len(f))
    if lo: H *= f ** 4 / (f ** 4 + lo ** 4)
    if hi: H *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * (H[:, None] if x.ndim == 2 else H), n, axis=0)[:len(x)]
def env(t, a, d, r=.02): e = np.minimum(1, t / a) * np.exp(-t * d); k = int(r * SR); e[-k:] *= np.linspace(1, 0, k); return e
def saw(f, t, ph, top): return sum(np.sin(2 * np.pi * h * (f * t + ph)) / h for h in range(1, max(2, int(top / f)) + 1)) * .6
def stack(m, d, top, det=(-.14, -.08, 0, .07, .15)):  # wide detuned saw
    t = T(d); return np.stack([sum(saw(hz(m + q * s), t, R.random(), top) * (1 if q else 1.3) for q in det) for s in (1, -1)], 1) / 5
def kick(): t = T(.24); return np.sin(2 * np.pi * (52 * t + 95 / 38 * (1 - np.exp(-38 * t)))) * env(t, .001, 13) + .22 * filt(R.standard_normal(len(t)), 2500) * np.exp(-t * 320)
def clap(): t = T(.3); n = filt(R.standard_normal((len(t), 2)), 1000, 9000); e = sum(np.where(t >= o, np.exp(-np.maximum(0, t - o) * 110), 0) for o in (0, .011, .022)) * .6 + np.where(t >= .03, np.exp(-np.maximum(0, t - .03) * 20), 0); return n * e[:, None]
def snare(): t = T(.16); return .5 * np.sin(2 * np.pi * 215 * t) * np.exp(-t * 34) + filt(R.standard_normal(len(t)), 1800) * np.exp(-t * 26) * .7
def hat(d, k): t = T(d); return filt(R.standard_normal(len(t)), 7500) * np.exp(-t * k)
def pluck(m, d=.42, v=1): t = T(d); f = hz(m); br = 1 + 9 * np.exp(-t * 16); s = sum(np.sin(2 * np.pi * h * f * t + h) / h * np.exp(-h / br) * 1.6 for h in range(1, int(13000 / f) + 1)); return (s * env(t, .002, 7) + .35 * np.sin(4 * np.pi * f * t + 1.6 * np.exp(-t * 14) * np.sin(6 * np.pi * f * t)) * env(t, .001, 9)) * v
def bell(m, d=1.3): t = T(d); f = hz(m); return np.sin(2 * np.pi * f * t + 1.8 * np.exp(-t * 6) * np.sin(2 * np.pi * 3.5 * f * t)) * env(t, .001, 3.5)
def knock(): t = T(.16); return (np.sin(2 * np.pi * 430 * t) + .7 * np.sin(2 * np.pi * 910 * t)) * np.exp(-t * 42) + .5 * filt(R.standard_normal(len(t)), 1500) * np.exp(-t * 80)
def sweep(d, up=True): t = T(d); x = filt(R.standard_normal((len(t), 2)), 1500); u = t / d; return x * ((u ** 2.5 if up else (1 - u) ** 3))[:, None]
F, G, Am, C = [53, 60, 65, 69, 72], [55, 59, 62, 67, 74], [57, 60, 64, 69, 76], [60, 64, 67, 72, 76]
PROG = [(2, 2, F, 41), (4, 2, G, 43), (6, 2, Am, 45), (8, 2, C, 48), (10, 1, F, 41), (11, 1, G, 43)]
HOOK = {2: [(0, 81), (3, 84), (6, 81), (8, 79), (11, 81), (14, 84)], 4: [(0, 83), (3, 86), (6, 83), (8, 81), (11, 83), (14, 79)], 6: [(0, 84), (3, 88), (6, 84), (8, 83), (11, 84), (12, 88), (14, 91)],
        8: [(4, 88), (6, 86), (8, 84), (11, 79), (12, 84), (14, 86)], 10: [(0, 81), (2, 84), (4, 89), (6, 84), (8, 83), (10, 86), (12, 91), (13, 91), (14, 95)]}
KICKS = []
# intro 0-2: the hook's first notes under the knocks, chord swell into the drop
for t, g in ((.25, .55), (.6, .6), (1.0, .9)): put('fx', t, knock(), g)
for s, m in ((0, 81), (3, 84), (6, 81), (8, 79)): put('lead', s * ST, pluck(m), .22, .15)
sw = sum(stack(m, 2.0, 5000) for m in G); t = T(2.0); a = (t / 2)[:, None]; put('chord', 0, (filt(sw, 0, 500) * (1 - a) + filt(sw, 0, 4500) * a) * a ** 1.4, .20); put('fx', 1.0, sweep(1.0), .14); put('fx', 1.0, bell(96, .8), .10, .4)
for i in range(6): put('drum', 1.25 + ST * i, snare(), .10 + .035 * i)
for t0, d, ch, root in PROG:
    full = 1 if t0 < 10 else .8
    for s in range(int(d / ST)):
        t = t0 + s * ST; bar = int(t // 2) * 2; q = int(round((t - bar) / ST))
        if 8 <= t < 8.5: continue                                              # breath before the crowd scene
        if t0 < 10 and q in (0, 4, 8, 11, 14): KICKS.append(t); put('drum', t, kick(), .95)
        if t0 >= 10 and q % 4 == 0: KICKS.append(t); put('drum', t, kick(), .85)
        if t0 < 10 and q in (4, 12): put('drum', t, clap(), .34)
        put('drum', t, hat(.05, 95), .13 if q % 2 == 0 else .075, .25 if q % 4 else -.25)
        if q % 4 == 2 and t0 < 10: put('drum', t, hat(.16, 24), .10, .1)
        if q in (0, 3, 6, 8, 11, 14):                                          # chord stabs + clean bass on the hook rhythm
            ln = {0: .34, 3: .34, 6: .22, 8: .34, 11: .34, 14: .22}[q]; tt = T(ln); e = env(tt, .004, 2.2, .04)
            st = sum(stack(m, ln, 9000) for m in ch); st = filt(st, 180, 5200 if t0 < 10 else 2200 + 3000 * (t - 10) / 2); put('chord', t, st * e[:, None], .19 * full)
            f = hz(root); put('bass', t, (np.sin(2 * np.pi * f * tt) + .42 * np.sin(4 * np.pi * f * tt) + .16 * np.sin(6 * np.pi * f * tt)) * env(tt, .006, 1.5, .04), .25)
for b, ns in HOOK.items():
    for s, m in ns:
        put('lead', b + s * ST, pluck(m), .30, .1); put('lead', b + s * ST, pluck(m - 12), .13, -.3); put('lead', b + s * ST + .1875, pluck(m), .075, -.7); put('lead', b + s * ST + .375, pluck(m), .04, .7)
for t in (2.0, 8.5): put('fx', t, sweep(1.1, False), .20)                       # crash-like tails
put('fx', 5.5, bell(88, .6), .10, -.3); put('fx', 7.0, bell(91, .6), .10, .3); [put('fx', 7.5 + .06 * i, bell(m, .8), .10, .3) for i, m in enumerate((84, 88, 91, 96))]
put('fx', 8.05, sweep(.45), .16); put('fx', 10, sweep(2.0), .26)
for i in range(16): put('drum', 10 + i * ST, snare(), .10 + .012 * i)
for i in range(16): put('drum', 11 + i * ST / 2, snare(), .10 + .011 * i)
def rev(x, d, wet):
    n = int(d * SR); ir = filt(R.standard_normal((n, 2)), 350, 7000) * np.exp(-np.arange(n) / SR * 5.5 / d)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); m = len(x) + n; return x + wet * np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)[:len(x)]
duck = np.ones(L); tt = T(.26); d = 1 - .72 * np.exp(-tt * 11) * np.minimum(1, tt * 400)
for k in KICKS: i = int(k * SR); duck[i:i + len(d)] = np.minimum(duck[i:i + len(d)], d)
D = duck[:, None]; mix = bus['drum'] + bus['bass'] * D + rev(bus['chord'], 1.1, .22) * D + rev(bus['lead'], 1.4, .24) * (.55 + .45 * D) + rev(bus['fx'], 1.2, .2)
i0 = 12 * SR; tail = np.linspace(1, 0, int(.03 * SR))[:, None]; mix[i0 - len(tail):i0] *= tail; mix[i0:] = 0   # hard stop on 999,999
end = np.zeros((L, 2)); bus['fx'] = end; put('fx', 12.0, bell(83, 1.0), .16)
for k, t in enumerate((12.25, 12.5)): put('fx', t, hat(.05, 120), .22)
put('fx', 12.72, sweep(.24), .14)
for m, p in ((79, -.3), (83, 0), (86, .3)): put('fx', 12.95, pluck(m, .9), .24, p); put('fx', 12.95, bell(m + 12, 1.0), .09, -p)   # G major: pulls back to the first bar
for s, m in ((13.375, 79), (13.625, 83), (13.875, 86)): put('fx', s, pluck(m, .3), .16)
mix = filt(mix + rev(end, 1.3, .3), 32)[:N]
mix = mix / np.percentile(np.abs(mix), 99.7) * .80; mix = np.tanh(mix * 1.15) * .90; mix[-480:] *= np.linspace(1, 0, 480)[:, None]
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
