# Per-line loudness (RMS over each line's spoken words, dB) of a voice file + optional line gains (1-based line numbers, dB, 40 ms ramps at the
# sentence gaps; the voice is not regenerated). usage: python3 tools_lines29.py <vo_in> <scribe_words.json> <script.txt> [out.mp3 i:dB,i:dB]
import json, subprocess, sys, numpy as np
vo, wj, sc = sys.argv[1:4]
SR = 44100
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', vo, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
W = json.load(open(wj)); W = W['words'] if isinstance(W, dict) else W
lines = [l.split() for l in open(sc).read().strip().split('\n')]
k, spans = 0, []
for l in lines: spans.append((W[k]['start'], W[k + len(l) - 1]['end'])); k += len(l)
def db(x): return 10 * np.log10((x ** 2).mean() + 1e-12)
def line_db(sig, i):
    k0 = sum(len(l) for l in lines[:i]); ws = W[k0:k0 + len(lines[i])]
    seg = np.concatenate([sig[int(w['start'] * SR):int(w['end'] * SR)] for w in ws])
    return db(seg)
if len(sys.argv) > 5:
    g = {int(x.split(':')[0]): float(x.split(':')[1]) for x in sys.argv[5].split(',') if x}
    env = np.ones_like(a)
    for i, d in g.items():
        s, e = spans[i - 1]; s -= 0.12; e += 0.12
        r = int(0.04 * SR); i0, i1 = max(r, int(s * SR)), int(e * SR)
        gl = 10 ** (d / 20); env[i0:i1] = gl
        env[i0 - r:i0] = np.linspace(1, gl, r) if i > 1 else gl; q = len(env[i1:i1 + r]); env[i1:i1 + r] = np.linspace(gl, 1, r)[:q]
    a = a * env
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', sys.argv[4]], input=a.astype(np.float32).tobytes())
    json.dump({'gains': g}, open(sys.argv[4] + '.gains.json', 'w'))
L = [round(float(line_db(a, i)), 1) for i in range(len(lines))]
body = 10 * np.log10(np.mean([10 ** (x / 10) for x in L]))
print('body avg', round(body, 1))
for i, x in enumerate(L): print(i + 1, x, round(x - body, 1), ' '.join(lines[i])[:40])
json.dump({'line_db': L, 'body_db': round(float(body), 1)}, open('loudness_lines.json', 'w'))
