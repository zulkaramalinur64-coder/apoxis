"""Synthesises the music bed + SFX for the 50s motion video (timings match scene.html)."""
import numpy as np, wave, sys
from scipy.signal import butter, sosfilt

SR = 44100
DUR = 50.0
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rs = np.random.default_rng(1)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))

def env(n, a, d):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.arange(n) / (d * SR)); return e

def filt(x, kind, f):
    return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)

def kick():
    n = int(.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + 0.3 * filt(rs.standard_normal(n), 'highpass', 2000) * np.exp(-t * 120)

def hat():
    n = int(.08 * SR); return filt(rs.standard_normal(n), 'highpass', 7000) * np.exp(-np.arange(n) / SR * 60)

def boom():
    n = int(2.2 * SR); t = np.arange(n) / SR
    f = 32 + 90 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    noise = filt(rs.standard_normal(n), 'lowpass', 1800) * np.exp(-t * 6) * .6
    return np.tanh((sub + noise) * 1.6)

def whoosh(length=.5):
    n = int(length * SR); t = np.linspace(0, 1, n)
    x = rs.standard_normal(n)
    lo = filt(x, 'bandpass', [600, 3500]) if False else filt(filt(x, 'highpass', 500), 'lowpass', 5000)
    return lo * (t ** 2.2) * np.exp(-(1 - t) * 0) * (1 - np.clip((t - .92) / .08, 0, 1))

def pop(freq=900):
    n = int(.18 * SR); t = np.arange(n) / SR
    f = freq * (1 + 1.5 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25)

def tick():
    n = int(.03 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 200)

def riser(length):
    n = int(length * SR); t = np.linspace(0, 1, n)
    f = 200 + 1600 * t ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * .25
    nz = filt(rs.standard_normal(n), 'highpass', 1500) * .5
    return (tone + nz) * t ** 2.5

def sparkle():
    out = np.zeros(int(.6 * SR))
    for k, fr in enumerate([1760, 2217, 2637, 3520]):
        n = int(.35 * SR); t = np.arange(n) / SR; i = int(k * .05 * SR)
        out[i:i + n] += np.sin(2 * np.pi * fr * t) * np.exp(-t * 14) * .5
    return out

# ---- music bed: dark pad (Am - F - C - G), 120 bpm ----
t = np.arange(N) / SR
chords = [[110, 130.81, 164.81], [87.31, 110, 130.81], [65.41*2, 164.81, 196], [98, 123.47, 146.83]]
pad = np.zeros(N)
for ci in range(int(DUR // 4) + 1):
    a, b = int(ci * 4 * SR), min(N, int((ci + 1) * 4 * SR))
    if a >= N: break
    tt = t[a:b]
    seg = sum(np.sin(2*np.pi*f*tt + np.sin(2*np.pi*.3*tt)*.4) + .5*np.sin(2*np.pi*f*1.004*tt) for f in chords[ci % 4])
    fade = np.minimum(1, np.minimum((tt - tt[0]) / .15, (tt[-1] - tt + 1e-9) / .15))
    pad[a:b] = seg * fade
pad = filt(pad, 'lowpass', 900) * .05
bass = np.zeros(N)
roots = [55, 43.65, 65.41, 49]
for ci in range(int(DUR // 4) + 1):
    a, b = int(ci * 4 * SR), min(N, int((ci + 1) * 4 * SR))
    if a >= N: break
    tt = t[a:b]; bass[a:b] = np.sin(2 * np.pi * roots[ci % 4] * tt)
bass *= .12 * np.clip(t / 4.0, 0, 1)
L += pad + bass; R += pad + bass

def beat_on(x):
    return (5.0 <= x < 44.9) or (47.5 <= x < 49.0)
bt = 0.5
while bt < DUR:
    if beat_on(bt):
        add(kick(), bt, .32)
        add(hat(), bt + .25, .07, .3)
    bt += .5

def contacts(h0, g, e, n, t0):
    tf = (2*h0/g) ** .5; out = [t0+tf]; vu = g*tf*e; t = t0+tf
    for _ in range(n):
        t += 2*vu/g; out.append(t); vu *= e
    return out

def bloop(f=180):
    n = int(.22*SR); t = np.arange(n)/SR
    fr = f*(1+2.2*np.exp(-t*35))
    return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*16)

def click():
    n = int(.05*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*3200*t)*.6 + filt(rs.standard_normal(n), 'highpass', 4000)*.4) * np.exp(-t*120)

# ball bounces (hook, calendar)
for i, ct in enumerate(contacts(1250, 6200, .45, 4, .05)):
    add(bloop(160+i*30), ct, .7*(.55**i))
for i, ct in enumerate(contacts(700, 7000, .38, 3, 19.1)):
    add(bloop(220+i*30), ct, .6*(.5**i))
add(pop(700), 2.0, .3); add(pop(900), 2.14, .3)
for i in range(8): add(tick(), .5 + i*.11, .08)
add(riser(.9), 2.95, .4); add(boom(), 3.85, .9)
add(whoosh(.5), 4.6, .25)
add(whoosh(.7), 4.85, .3)                      # red -> card morph
for ti in [7.4, 8.85, 10.25]: add(whoosh(.55), ti, .3, (-1)**int(ti)*.3)
add(boom(), 11.85, .35)
w = whoosh(.8); add(w, 12.6, .45, -.3); add(w, 12.62, .45, .3)   # whip 13
add(whoosh(.6), 13.3, .3); add(whoosh(.6), 13.45, .3)
for ti in [14.6, 14.75, 14.9, 15.05]: add(pop(1000), ti, .22)
for d in range(10): add(tick(), 18.0 + d*.045, .14, (d-5)/6)
add(riser(.7), 22.3, .35); add(boom(), 23.0, .8)
add(boom(), 23.4, .45)
add(whoosh(.6), 24.6, .3)
add(pop(800), 26.85, .3)
add(whoosh(.6), 28.3, .3)
add(pop(900), 29.7, .25); add(whoosh(2.0), 30.1, .18); add(sparkle(), 32.6, .3)
w = whoosh(.8); add(w, 33.6, .45, .3); add(w, 33.62, .45, -.3)   # whip 34
add(boom(), 34.3, .7)
for i in range(10): add(click(), 36.35 + (2*700/9000)**.5 + i*.05, .25)
add(whoosh(.5), 36.45, .25); add(whoosh(.5), 36.6, .25)
for ti in [37.9, 39.0]: add(click(), ti, .5); add(pop(1300), ti+.05, .3); add(sparkle(), ti+.1, .3)
add(pop(1000), 40.1, .3)
add(boom(), 43.3, .7); add(bloop(140), 44.4, .7)
for i in range(6): add(tick(), 45.5 + i*.1, .1)
add(boom(), 47.4, .7)
add(riser(.6), 49.2, .12)

# master: glue + fade out
mix = np.stack([L, R], 1)
mix[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))[:, None]
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix *= .89 / np.max(np.abs(mix))
out = sys.argv[1] if len(sys.argv) > 1 else 'out/soundtrack.wav'
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out)
