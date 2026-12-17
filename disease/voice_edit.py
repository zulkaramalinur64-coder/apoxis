# Обработка голоса: сокращаем длинные паузы, ускоряем на 8%, EQ + компрессия
import re, subprocess, numpy as np
from scipy.io import wavfile
SRC = 'voice_nikolay.mp3'; SP = '/tmp/claude-0/s/504424380147/scratchpad'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-ac', '1', '-ar', '44100', f'{SP}/v_raw.wav'], check=True)
SR, v = wavfile.read(f'{SP}/v_raw.wav'); v = v.astype(float) / 32768
out = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{SP}/v_raw.wav', '-af', 'silencedetect=noise=-35dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
CAP = 0.26; pieces = []; pos = 0; fade = int(.01 * SR); cuts = []
for a, b in zip(ss, se):
    if b - a <= CAP: continue
    cut0 = int((a + CAP / 2) * SR); cut1 = int((b - CAP / 2) * SR)
    pieces.append(v[pos:cut0]); pos = cut1; cuts.append((a + CAP / 2, b - CAP / 2))
pieces.append(v[pos:])
y = pieces[0]
for p in pieces[1:]:
    r = np.linspace(0, 1, fade); y = np.concatenate([y[:-fade], y[-fade:] * (1 - r) + p[:fade] * r, p[fade:]])
wavfile.write(f'{SP}/v_cut.wav', SR, (y * 32767).astype(np.int16))
af = 'atempo=1.08,highpass=f=70,equalizer=f=200:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=9000:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,aecho=0.9:0.6:35:0.08,loudnorm=I=-15:TP=-1.5:LRA=7'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SP}/v_cut.wav', '-af', af, '-ar', '44100', f'{SP}/v1.wav'], check=True)
print('raw %.1fs -> cut %.1fs' % (len(v) / SR, len(y) / SR))
import json; json.dump({'cuts': cuts, 'tempo': 1.08, 'fade': fade / SR}, open(f'{SP}/v_map.json', 'w'))
