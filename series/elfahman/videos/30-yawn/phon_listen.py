# Second free ear: the MMS aligner model read freely (greedy CTC, no script): prints the sounds it hears per line in Latin letters. usage: phon_listen.py <model.onnx> <voice> <words.json> <1,2,8|all> [boost]
import json, os, subprocess, sys
import numpy as np, onnxruntime as ort
D = os.path.dirname(os.path.abspath(__file__)); L = [l.strip() for l in open(D + '/script.txt') if l.strip()]
mo, v, spec, nums = sys.argv[1:5]; V = {i: c for c, i in json.load(open(mo.rsplit('/', 1)[0] + '/vocab.json')).items()}
N = list(range(1, 20)) if nums == 'all' else [int(x) for x in nums.split(',')]; W = json.load(open(spec)); W = W['words'] if isinstance(W, dict) else W
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
s = ort.InferenceSession(mo, providers=['CPUExecutionProvider']); nm = [i.name for i in s.get_inputs()]; k = 0
for n in N:
    q = len(L[n - 1].split()); t0, t1 = W[k].get('start', W[k].get('s')), W[k + q - 1].get('end', W[k + q - 1].get('e')); k += q
    x = a[int(max(0, t0 - .1) * 16000):int((t1 + .15) * 16000)]; x = (x - x.mean()) / (x.std() + 1e-7); f = {nm[0]: x[None].astype(np.float32)}
    if len(nm) > 1: f[nm[1]] = np.ones((1, len(x)), np.int64)
    o = s.run(None, f)[0][0]; p = o.argmax(1); r = ''; last = -1
    for i in p:
        if i != last and i > 3: r += V[int(i)].replace('|', ' ')
        elif i == 0 and last != 0: r += ''
        last = i
    print(n, L[n - 1]); print('   ', r)
