# 1) line 15: the voice goes muffled for 0.6 s on "مسدودة" (low-passed copy, same loudness; still readable). 2) SFX base volumes: 18 dB under the voice (50 ms windows).
# reads audio/vo_level.mp3 (levelled voice) -> audio/vo.mp3, code/cotton.vol.json
import subprocess, numpy as np, json, glob, wave
D = 'series/elfahman/videos/28-cotton/'; SR = 48000
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + 'audio/vo_level.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
W = json.load(open(D + 'code/cotton.words.json')); t0 = W[125]['s'] - 0.02; t1 = t0 + 0.6
i0, i1, r = int(t0 * SR), int(t1 * SR), int(0.05 * SR); seg = a[i0 - r:i1 + r].copy()
X = np.fft.rfft(seg); f = np.fft.rfftfreq(len(seg), 1 / SR); lp = np.fft.irfft(X / np.sqrt(1 + (f / 850) ** 6), len(seg))
lp *= np.sqrt((seg ** 2).mean() / ((lp ** 2).mean() + 1e-12)); g = np.ones(len(seg)); g[:r] = np.linspace(0, 1, r); g[-r:] = np.linspace(1, 0, r)
a[i0 - r:i1 + r] = seg * (1 - g) + lp * g
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', D + 'audio/vo.mp3'], input=a.astype(np.float32).tobytes(), check=True)
lv = lambda x: [10 * np.log10((x[i:i + 2400] ** 2).mean() + 1e-12) for i in range(0, max(1, len(x) - 2400), 480)]
v = float(np.percentile([x for x in lv(a) if x > -40], 60)); out = {}
for p in sorted(glob.glob(D + 'audio/sfx/*.wav')) + sorted(glob.glob('public/elfahman/sfx/*.wav')):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; x = x[::w.getnchannels()]
    out[('' if 'public' in p else 'd:') + p.split('/')[-1][:-4]] = round(float(10 ** ((v - 18 - max(lv(x))) / 20)), 4)
json.dump(out, open(D + 'code/cotton.vol.json', 'w')); print('voice', round(v, 1), out)
