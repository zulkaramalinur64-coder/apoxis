"""Synthesises the music bed + SFX for the 50s motion video (timings match scene.html)."""
import numpy as np, wave, sys
from scipy.signal import butter, sosfilt

SR = 44100
import json as _j
_B = _j.load(open('out/beats_169.json'))
DUR = _B['dur']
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
    return any(a <= x < b for a, b in _B['beats'])
bt = 0.5
while bt < DUR:
    if beat_on(bt):
        add(kick(), bt, .32)
        add(hat(), bt + .25, .07, .3)
    bt += .5

import json
EV = json.load(open('out/events_169.json'))
def click():
    n = int(.05*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*3200*t)*.6 + filt(rs.standard_normal(n), 'highpass', 4000)*.4) * np.exp(-t*120)
def thump():
    n = int(.6*SR); t = np.arange(n)/SR
    f = 50 + 120*np.exp(-t*30)
    return np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)) + .35*filt(rs.standard_normal(n), 'highpass', 3000)*np.exp(-t*60)
def bloop(v):
    n = int(.22*SR); t = np.arange(n)/SR
    f = 140 + 260*np.exp(-t*35) * (.6 + v/2000)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*16) + .25*filt(rs.standard_normal(n), 'highpass', 5000)*np.exp(-t*220)
for e in EV:
    t0, ty = e['o'], e['type']
    if ty == 'bounce':
        g = min(1, e.get('v',900)/1300); add(bloop(e['v']), t0, .55*g, (rs.random()-.5)*.3)
    elif ty == 'land':
        add(thump(), t0, .32); add(tick(), t0, .12)
    elif ty == 'hop':
        add(tick(), t0, .09, (rs.random()-.5)*.6)
    elif ty == 'whoosh':
        add(whoosh(.45), t0-.25, .32)
    elif ty == 'pull':
        add(whoosh(.8), t0-.2, .3, -.2); add(whoosh(.8), t0-.18, .3, .2); add(thump(), t0+.6, .2)
    elif ty == 'split':
        add(pop(700), t0, .3, -.4); add(pop(950), t0+.08, .3, .4)
    elif ty == 'whip':
        w = whoosh(.4); add(w, t0-.1, .4, -.3); add(w, t0-.08, .4, .3); add(thump(), t0+.3, .35)
    elif ty == 'zoom':
        add(whoosh(.45), t0-.15, .3); add(boom(), t0+.2, .25)
    elif ty == 'fill':
        add(riser(.6), t0, .35); add(boom(), t0+.6, .6)
    elif ty == 'toggle':
        add(click(), t0, .55); add(pop(1300), t0+.03, .3); add(sparkle(), t0+.08, .3)
    elif ty == 'tick':
        add(tick(), t0, .25); add(pop(1500), t0+.02, .2)
    elif ty == 'pop':
        add(pop(1000), t0, .3)
    elif ty == 'riser':
        add(riser(.5), t0, .25)
    elif ty == 'swell':
        add(riser(.9), t0-.4, .25); add(sparkle(), t0+.5, .25)
    elif ty == 'smash':
        add(thump(), t0, .7); add(boom(), t0, .35); add(pop(500), t0+.12, .3); add(whoosh(.3), t0+.12, .3)
    elif ty == 'step':
        add(bloop(900), t0, .35); add(tick(), t0, .1)
    elif ty == 'text':
        add(whoosh(.22), t0-.12, .14); add(tick(), t0+.02, .06)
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
