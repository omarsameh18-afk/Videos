# Listens to a voice file line by line: cuts every line out alone and transcribes it with local faster-whisper "medium" (free). No prompt with the script is given, so it writes what it hears.
# usage: lines_listen.py <voice> <start:end,start:end,...  or  words.json> <first line number or list 1,2,5>
import json, re, subprocess, sys
from faster_whisper import WhisperModel
import numpy as np
v, spec, nums = sys.argv[1:4]
S = [l.strip() for l in open('/home/user/Videos/series/elfahman/videos/29-leg/script.txt')]
if spec.endswith('.json'):
    W = json.load(open(spec)); W = W['words'] if isinstance(W, dict) else W; k, R = 0, []
    for l in S: n = len(l.split()); R.append((W[k]['start'], W[k + n - 1]['end'])); k += n
else: R = [tuple(map(float, x.split(':'))) for x in spec.split(',')]
N = [int(x) for x in nums.split(',')] if ',' in nums else list(range(int(nums), int(nums) + len(R)))
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
m = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=4)
nz = lambda w: re.sub(r'[^\u0621-\u064a ]', '', re.sub(r'[\u064b-\u0652]', '', w)).replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ة', 'ه').replace('ى', 'ي').split()
for n, (s, e) in zip(N, R):
    x = np.concatenate([np.zeros(3200, np.float32), a[int(max(0, s - 0.08) * 16000):int((e + 0.12) * 16000)], np.zeros(4800, np.float32)])
    seg, _ = m.transcribe(x, language='ar', beam_size=5, word_timestamps=True, condition_on_previous_text=False, temperature=0); ws = [w for g in seg for w in g.words]
    t = ' '.join(w.word.strip() for w in ws); A, B = nz(S[n - 1]), nz(t); print(f'{n}. script: {S[n-1]}\n   heard : {t}\n   differs: script {[w for w in A if w not in B]} heard {[w for w in B if w not in A]} | least sure: {[(w.word.strip(), round(w.probability, 2)) for w in sorted(ws, key=lambda w: w.probability)[:3]]}', flush=True)
