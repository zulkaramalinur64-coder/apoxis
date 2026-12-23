# python3 sound14/voice.py music.wav voice.mp3 out.wav : cut the voice-over into phrases, place them on the scene beats, duck the music under them
import sys, subprocess, numpy as np
SR = 48000; N = SR * 14
def load(f, ch, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').reshape(-1, ch).astype(float)
m = load(sys.argv[1], 2)[:N]; v = load(sys.argv[2], 1, 'highpass=f=95,equalizer=f=3200:t=q:w=1:g=3,acompressor=threshold=0.06:ratio=3:attack=4:release=90:makeup=2')[:, 0]
CUT = [(.05, .85, .04), (.96, 1.78, 1.0), (1.88, 4.40, 2.33), (4.52, 5.30, 5.02), (5.41, 6.55, 5.68), (6.72, 7.68, 7.0), (7.84, 8.95, 8.55), (9.08, 10.24, 9.68), (10.35, 11.55, 10.84), (11.68, 12.95, 12.0), (13.12, 13.86, 13.15)]  # from, to, place
o = np.zeros(N)
for a, b, t in CUT:
    s = v[int(a * SR):int(b * SR)].copy(); s /= np.sqrt(np.mean(s[np.abs(s) > .15 * np.abs(s).max()] ** 2)); k = 480; s[:k] *= np.linspace(0, 1, k); s[-4 * k:] *= np.linspace(1, 0, 4 * k); i = int(t * SR); s = s[:N - i]; o[i:i + len(s)] += s
e = np.zeros(N)
for a, b, t in CUT: e[max(0, int((t - .03) * SR)):int((t + b - a - .12) * SR)] = 1
w = np.hanning(int(.12 * SR)); e = np.convolve(e, w / w.sum(), 'same')
x = m * (1 - .70 * e)[:, None] + (o * .21)[:, None]; x = np.tanh(x * 1.1) * .92; x[-480:] *= np.linspace(1, 0, 480)[:, None]
print('voice/music dB under voice: %.1f' % (20 * np.log10(np.sqrt((o[e > .9] ** 2).mean()) * .21 / np.sqrt(((m * (1 - .70 * e)[:, None])[e > .9] ** 2).mean()))))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', sys.argv[3]], input=x.astype('<f4').tobytes(), check=True)
