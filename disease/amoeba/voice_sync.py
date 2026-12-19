# Синхронизация: ищет паузы в озвучке, делит на 13 фраз и слова, пишет voice_data.js
import re, json, subprocess, numpy as np
from scipy.io import wavfile
VOICE = '/tmp/claude-0/s/504424380147/scratchpad/v_raw.wav'
FINAL = '/tmp/claude-0/s/504424380147/scratchpad/v1.wav'
MAP = json.load(open('/tmp/claude-0/s/504424380147/scratchpad/v_map.json'))
def M(t):
    sh = 0
    for a, b in MAP['cuts']:
        if t >= b: sh += (b - a) - MAP['fade']
        elif t > a: sh += t - a; break
    return (t - sh) / MAP['tempo']
OFFSET = 0.3  # голос начинается на 0.3 с видео
PH = re.findall(r"'([^']+)'", open('ep_am.js').read().split('const PH_TEXT = [')[1].split('];')[0])
NP = len(PH)
SR, v = wavfile.read(VOICE); v = v.astype(float) / 32768; dur = len(v) / SR
out = subprocess.run(['ffmpeg', '-hide_banner', '-i', VOICE, '-af', 'silencedetect=noise=-35dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
gaps = [(a, b) for a, b in zip(ss, se) if b < dur - 0.05]
speech_end = ss[-1] if se[-1] >= dur - 0.05 else dur
start0 = 0.0
total_chars = sum(len(p) for p in PH)
def inner_p(t): return len(re.findall(r'[,.?!:—]', t.rstrip('.?!')))
gl = [b2 - a2 for a2, b2 in gaps]
speech = speech_end - start0 - sum(gl)
rate = (speech - 0.0) / total_chars
# динамика: выбираем 12 пауз-границ из всех, минимизируя отклонение длительностей
import functools
G = len(gaps)
def exp_d(i): return len(PH[i]) * rate + inner_p(PH[i]) * 0.2
def cost(i, a, e, gap_len): d = e - a; x = exp_d(i); return (d - x) ** 2 / x - 1.5 * gap_len
@functools.lru_cache(None)
def best(i, gi):  # фраза i начинается после паузы gi (-1 = начало)
    a = start0 if gi < 0 else gaps[gi][1]
    if i == NP - 1: return (cost(i, a, speech_end, 0), ())
    r = (1e9, ())
    for gj in range(gi + 1, G):
        c = cost(i, a, gaps[gj][0], gl[gj]); rest = best(i + 1, gj)
        if c + rest[0] < r[0]: r = (c + rest[0], (gj,) + rest[1])
    return r
idx = best(0, -1)[1]
bounds = [gaps[j] for j in idx]
phr = []; s = start0
for i in range(NP):
    e = bounds[i][0] if i < NP - 1 else speech_end
    phr.append((s, e)); s = bounds[i][1] if i < NP - 1 else s
for i, (a, b) in enumerate(phr): print(f'{i:2d} {a:6.2f}-{b:6.2f}  {PH[i][:50]}')
# слова: распределяем по речи внутри фразы (без пауз)
res = []
for i, (a, b) in enumerate(phr):
    inner = [g for g in gaps if g[0] > a and g[1] < b]
    parts = []; p0 = a
    for g in inner: parts.append((p0, g[0])); p0 = g[1]
    parts.append((p0, b))
    tot = sum(y - x for x, y in parts)
    def at(f):
        need = f * tot
        for x, y in parts:
            if need <= y - x: return x + need
            need -= y - x
        return b
    words = [w for w in PH[i].split() if w != '—']
    total = sum(len(w) + 1 for w in words); acc = 0; wt = []
    for w in words: wt.append([round(M(at(acc / total)) + OFFSET, 3)]); acc += len(w) + 1
    res.append([round(M(a) + OFFSET, 3), round(M(b) + OFFSET, 3), wt])
# огибающая для рта (30 кадров/с) — по финальному голосу
SR, v = wavfile.read(FINAL); v = v.astype(float) / 32768; dur = len(v) / SR
fr = SR // 30; n = int((dur + OFFSET + 3) * 30); env = []
for k in range(n):
    i0 = int((k / 30 - OFFSET) * SR)
    seg = v[i0:i0 + fr] if i0 >= 0 else np.array([])
    env.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0)
env = np.array(env); env = np.clip(env / np.percentile(env[env > 0.01], 90), 0, 1.2)
open('voice_data.js', 'w').write('window.VOICE = ' + json.dumps({'phrases': res, 'env': [round(x, 3) for x in env]}) + ';\n')
# голосовая дорожка со сдвигом
track = np.concatenate([np.zeros(int(OFFSET * SR)), v])
wavfile.write('/tmp/claude-0/s/504424380147/scratchpad/v1_track.wav', SR, (track * 32767).astype(np.int16))
print('ok')
