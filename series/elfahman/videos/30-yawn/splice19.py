# Line 19, first half ("ولو اتاوبت دلوقتي…"): taken from pretest3 (same voice, already paid), because the take's "اتاوبت" was heard unclearly. 0 credits. -> audio/take1s.wav
import json, subprocess, sys, numpy as np
SR = 44100; rd = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
def runs(a, thr=-42, mn=.05):
    h = 220; d = np.array([10 * np.log10((a[i:i + 441] ** 2).mean() + 1e-12) for i in range(0, len(a) - 441, h)]); o, i = [], 0
    while i < len(d):
        if d[i] < thr:
            j = i
            while j < len(d) and d[j] < thr: j += 1
            if (j - i) * h / SR >= mn: o.append((i * h / SR, j * h / SR))
            i = j
        else: i += 1
    return o
def f0(x):
    r = []
    for i in range(0, len(x) - 1764, 882):
        w = x[i:i + 1764] * np.hanning(1764)
        if (w ** 2).mean() < 1e-4: continue
        c = np.correlate(w, w, 'full')[1763:]; k = 110 + c[110:630].argmax()
        if c[k] > .5 * c[0]: r.append(SR / k)
    return round(float(np.median(r))) if r else 0
db = lambda x: round(float(10 * np.log10((x[np.abs(x) > .01] ** 2).mean() + 1e-12)), 1)
if __name__ == '__main__':
    t, p = rd('audio/take1.mp3'), rd('audio/pretest3.mp3'); rt, rp = runs(t), runs(p)
    print('take', [(round(a, 2), round(b, 2)) for a, b in rt if a > 63]); print('pre3', [(round(a, 2), round(b, 2)) for a, b in rp])
    if len(sys.argv) > 1:
        a0, a1, b0, b1 = map(float, sys.argv[1:5]); s = p[int(b0 * SR):int(b1 * SR)].copy(); old = t[int(a0 * SR):int(a1 * SR)]
        g = 10 ** ((db(old) - db(s)) / 20); print('level old/new', db(old), db(s), 'pitch old/new/rest', f0(old), f0(s), f0(t[int(a1 * SR):])); s *= g
        n = int(.01 * SR); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n)
        o = np.concatenate([t[:int(a0 * SR)], s, t[int(a1 * SR):]]); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', 'audio/take1s.wav'], input=o.astype(np.float32).tobytes(), check=True); print('ok', len(o) / SR)
