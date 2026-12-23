# FREE forced alignment on this machine (0 credits), used from episode 27: MMS CTC forced aligner (ONNX, huggingface onnx-community/mms-300m-1130-forced-aligner-ONNX).
# Emissions -> Viterbi over the known script -> word start / end, snapped to the measured -40 dB silences; score = mean posterior per word (low = doubtful).
# usage: python3 series/elfahman/tools/align_local.py <model.onnx> <audio> <script.txt> <out_words.json>
import json, re, subprocess, sys
import numpy as np, onnxruntime as ort
model, au, sc, out = sys.argv[1:5]
V = json.load(open(model.rsplit('/', 1)[0] + '/vocab.json'))
MAP = {'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'a', 'ء': "'", 'ئ': 'y', 'ؤ': 'w', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'd', 'ر': 'r', 'ز': 'z', 'س': 's',
       'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': "'", 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a'}
words = open(sc, encoding='utf-8').read().split()
rom = [''.join(MAP.get(c, '') for c in w) for w in words]
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', au, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
x = (a - a.mean()) / (a.std() + 1e-7)
s = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
CH, OV = 16000 * 20, 16000 * 2; H = 320; lp = []
names = [i.name for i in s.get_inputs()]; N = len(x); pos = 0
E = None
while pos < N:
    i0, i1 = max(0, pos - OV), min(N, pos + CH + OV); seg = x[i0:i1]
    f = {names[0]: seg[None]}
    if len(names) > 1: f[names[1]] = np.ones((1, len(seg)), np.int64)
    o = s.run(None, f)[0][0]; o = o - np.log(np.exp(o - o.max(1, keepdims=True)).sum(1, keepdims=True)) - o.max(1, keepdims=True)
    k0 = (pos - i0) // H; k1 = k0 + (min(N, pos + CH) - pos) // H; lp.append(o[k0:k1]); pos += CH
lp = np.concatenate(lp); T = len(lp)
tok, own = [], []
for i, r in enumerate(rom):
    for c in r: tok.append(V[c]); own.append(i)
S = len(tok); B = 0  # states: blank, tok, blank, tok ... (2S+1)
st = [B]; 
for t in tok: st += [t, B]
M = len(st); st = np.array(st); D = np.full((T, M), -1e9, np.float64); P = np.zeros((T, M), np.int8)
D[0, 0] = lp[0, B]; D[0, 1] = lp[0, st[1]]
skip = np.zeros(M, bool); skip[3::2] = st[3::2] != st[1:-2:2]
for t in range(1, T):
    p = D[t - 1]; c = np.stack([p, np.r_[-1e9, p[:-1]], np.where(skip, np.r_[-1e9, -1e9, p[:-2]], -1e9)])
    k = c.argmax(0); D[t] = c[k, np.arange(M)] + lp[t, st]; P[t] = k
m = M - 1 if D[-1, -1] > D[-1, -2] else M - 2; path = []
for t in range(T - 1, -1, -1): path.append(m); m -= int(P[t, m])
path = np.array(path[::-1]); W = []
for i, w in enumerate(words):
    ids = [2 * k + 1 for k in range(S) if own[k] == i]; fr = np.where((path >= ids[0]) & (path <= ids[-1]))[0]; tf = fr[path[fr] % 2 == 1]
    W.append({'text': w, 'type': 'word', 'start': fr[0] * 0.02, 'end': fr[-1] * 0.02 + 0.03, 'score': round(float(np.exp(lp[tf, st[path[tf]]].mean())), 2)})
# ends: CTC spikes fire late / short -> each word runs to the next word's start, unless a silence (-40 dB, >= 40 ms) lies between: then to the silence
o = subprocess.run(['ffmpeg', '-i', au, '-af', 'silencedetect=n=-40dB:d=0.04', '-f', 'null', '-'], capture_output=True, text=True).stderr
R = list(zip([float(v) for v in re.findall(r'silence_start: ([\d.]+)', o)], [float(v) for v in re.findall(r'silence_end: ([\d.]+)', o)]))
for i in range(len(W)):
    nx = W[i + 1]['start'] if i + 1 < len(W) else len(a) / 16000
    mid = [r for r in R if r[1] > W[i]['end'] - 0.06 and r[0] < nx and r[1] - r[0] > 0.07 and r[0] > W[i]['start'] + 0.08]
    if mid and i + 1 < len(W): r = max(mid, key=lambda r: r[1] - r[0]); W[i]['end'] = r[0]; W[i + 1]['start'] = max(W[i + 1]['start'] - 0.12, r[1]) if r[1] < W[i + 1]['start'] + 0.05 else W[i + 1]['start']
    elif mid: W[i]['end'] = mid[0][0]
    else: W[i]['end'] = nx - 0.01
W[0]['start'] = 0.0
for w in W: w['start'] = round(w['start'], 3); w['end'] = round(w['end'], 3)
json.dump({'words': W}, open(out, 'w'), ensure_ascii=False)
print(len(W), 'words; mean score', round(np.mean([w['score'] for w in W]), 2)); print('low:', [(w['text'], w['start'], w['score']) for w in W if w['score'] < 0.35])
