import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR, bed = wavfile.read('bed.wav'); bed = bed.astype(float) / 32768
_, v = wavfile.read('/tmp/claude-0/s/504424380147/scratchpad/v1_track.wav'); v = v.astype(float) / 32768
n = len(bed); v = np.pad(v, (0, max(0, n - len(v))))[:n]
v = sosfilt(butter(2, 80, 'highpass', fs=SR, output='sos'), v); v = np.tanh(v * 1.8) / np.tanh(1.8)
k = int(.05 * SR); env = np.convolve(np.abs(v), np.ones(k) / k, 'same')
act = np.convolve((env > .01).astype(float), np.ones(int(.25 * SR)) / int(.25 * SR), 'same')
duck = 1 - .5 * np.clip(act * 1.5, 0, 1)
mix = bed * duck[:, None] * .7 + v[:, None] * .95
mix /= np.max(np.abs(mix)) / .93
wavfile.write('/tmp/claude-0/s/504424380147/scratchpad/dance_mix.wav', SR, (mix * 32767).astype(np.int16)); print('ok')
