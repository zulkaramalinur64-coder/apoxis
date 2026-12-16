# Финальное сведение: голос + музыка/эффекты с приглушением под голос
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR, bed = wavfile.read('sfx_music.wav'); bed = bed.astype(np.float64) / 32768
_, v = wavfile.read('/tmp/claude-0/s/504424380147/scratchpad/voice_track.wav'); v = v.astype(np.float64) / 32768
n = min(len(bed), len(v)); bed = bed[:n]; v = v[:n]
# лёгкая обработка голоса: срез низа, компрессия
v = sosfilt(butter(2, 80, 'highpass', fs=SR, output='sos'), v)
v = np.tanh(v * 1.8) / np.tanh(1.8)
envv = np.convolve(np.abs(v), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode='same')
act = (envv > 0.01).astype(float)
act = np.convolve(act, np.ones(int(0.25 * SR)) / int(0.25 * SR), mode='same')
duck = 1 - 0.55 * np.clip(act * 1.5, 0, 1)
mix = bed * duck[:, None] * 0.75 + v[:, None] * 0.95
mix /= np.max(np.abs(mix)) / 0.93
wavfile.write('/tmp/claude-0/s/504424380147/scratchpad/final_mix.wav', SR, (mix * 32767).astype(np.int16))
print('ok')
