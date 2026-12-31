# scribe_words.json (paced voice) -> code/words.json (161 items, w exactly as in script.txt) and code/env.json (mouth 0..1, 60 a second, smoothed). 0 credits.
import json, subprocess, numpy as np
L = [l.split() for l in open('script.txt').read().split('\n') if l.strip()]; W = json.load(open('scribe_words.json'))['words']; o, k = [], 0
for i, l in enumerate(L):
    for w in l: o.append({'w': w, 's': W[k]['start'], 'e': W[k]['end'], 'line': i}); k += 1
assert len(o) == len(W) == 161 and len(L) == 19 and all(o[i]['s'] < o[i]['e'] <= o[i + 1]['s'] + .02 for i in range(160))
json.dump(o, open('code/words.json', 'w'), ensure_ascii=False, indent=0)
SR = 48000; a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/vo.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
n = int(np.ceil(len(a) / 800)); a = np.pad(a, (400, 1600)); r = np.array([np.sqrt((a[i * 800:i * 800 + 1600] ** 2).mean()) for i in range(n)]); d = 20 * np.log10(r + 1e-9); hi = np.percentile(d, 90)
m = np.clip((d - (hi - 26)) / 26, 0, 1) ** 1.3; g = np.array([1, 2, 3, 2, 1.]); m = np.convolve(np.pad(m, 2, 'edge'), g / g.sum(), 'valid'); m[d < -45] *= .3
json.dump([round(float(x), 3) for x in m], open('code/env.json', 'w')); print(len(o), 'words, end', o[-1]['e'], '| env', n, 'values, mean', round(float(m.mean()), 2))
