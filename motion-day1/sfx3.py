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
    return (0.5 <= x < 12.0) or (13.0 <= x < 44.9) or (47.5 <= x < 49.0)
bt = 0.5
while bt < DUR:
    if beat_on(bt):
        add(kick(), bt, .32)
        add(hat(), bt + .25, .07, .3)
    bt += .5

import json
EV = json.load(open('out/events.json'))
def click():
    n = int(.05*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*3200*t)*.6 + filt(rs.standard_normal(n), 'highpass', 4000)*.4) * np.exp(-t*120)
def key():
    n = int(.04*SR); t = np.arange(n)/SR
    return filt(rs.standard_normal(n), 'bandpass', [1500, 6000]) * np.exp(-t*160)
def thump():
    n = int(.6*SR); t = np.arange(n)/SR
    f = 50 + 120*np.exp(-t*30)
    return np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)) + .35*filt(rs.standard_normal(n), 'highpass', 3000)*np.exp(-t*60)
for e in EV:
    t0, ty = e['t'], e['type']
    if e.get('kind') == 'grid':
        for i in range(30): add(tick(), t0 + i*.025, .1, ((i % 6)-2.5)/4)
        add(pop(900), t0+.9, .3); continue
    if e.get('kind') == 'stats':
        add(whoosh(.35), t0-.2, .2); add(tick(), t0, .2); add(tick(), t0+.25, .2); continue
    if ty == 'type':
        for i in range(e['n']): add(key(), t0 + i*.03, .22 + .08*rs.random(), (rs.random()-.5)*.4)
    elif ty == 'slam':
        add(thump(), t0, .75); add(click(), t0, .25)
    elif ty in ('up', 'stretch'):
        add(whoosh(.3), t0-.18, .3); add(tick(), t0+.05, .15)
    elif ty in ('left', 'right'):
        add(whoosh(.4), t0-.22, .35, -.5 if ty == 'left' else .5)
    elif ty == 'flip':
        for i in range(max(1, e['n'])): add(tick(), t0 + i*.032, .12)
    elif ty == 'marquee':
        add(riser(.8), t0-.1, .3); add(boom(), t0, .5)
    elif ty.startswith('tr:'):
        k = ty[3:]
        if k in ('zoom', 'zoom-out', 'letter1', 'letter-plus', 'cellzoom'):
            add(riser(.55), t0-.55, .35); add(boom(), t0, .6); add(thump(), t0-.35, .4)
        elif k in ('tiles', 'blinds', 'blinds-h'):
            for i in range(14): add(tick(), t0-.35+i*.04, .14, ((i%5)-2)/3)
            add(whoosh(.5), t0-.4, .3); add(thump(), t0+.1, .35)
        elif k in ('iris', 'iris2'):
            add(whoosh(.6), t0-.5, .35); add(boom(), t0-.05, .45)
        elif k == 'shutter':
            add(click(), t0-.25, .6); add(thump(), t0-.2, .6); add(click(), t0+.25, .5)
        else:
            w = whoosh(.5); add(w, t0-.42, .38, -.3); add(w, t0-.4, .38, .3); add(thump(), t0, .3)
    if e.get('check'): add(click(), e['check'], .5); add(pop(1300), e['check']+.03, .3); add(sparkle(), e['check']+.06, .25)
    if e.get('fill'): add(whoosh(.3), e['fill']-.15, .25)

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
