# Cuts every line out alone and transcribes it with local faster-whisper "medium" (free). No prompt with the script is given, so it writes what it hears.
# usage: lines_listen.py <voice> <words.json of the lines in it> <1-based line numbers 1,2,8 or "all">
import json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); S = [l.strip() for l in open(D + '/script.txt') if l.strip()]
nz = lambda w: re.sub(r'[^\u0621-\u064a ]', '', re.sub(r'[\u064b-\u0652]', '', w)).replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ة', 'ه').replace('ى', 'ي').split()
def job(a):
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=2); o = []
    for n, x in a:
        seg, _ = m.transcribe(x, language='ar', beam_size=5, word_timestamps=True, condition_on_previous_text=False, temperature=0); ws = [w for g in seg for w in g.words]
        t = ' '.join(w.word.strip() for w in ws); A, B = nz(S[n - 1]), nz(t)
        o.append((n, f'{n}. script: {S[n-1]}\n   heard : {t}\n   differs: script {[w for w in A if w not in B]} heard {[w for w in B if w not in A]} | least sure: {[(w.word.strip(), round(w.probability, 2)) for w in sorted(ws, key=lambda w: w.probability)[:3]]}'))
    return o
if __name__ == '__main__':
    v, spec, nums = sys.argv[1:4]; N = list(range(1, 20)) if nums == 'all' else [int(x) for x in nums.split(',')]
    W = json.load(open(spec)); W = W['words'] if isinstance(W, dict) else W; k, J = 0, []
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    for n in N:
        q = len(S[n - 1].split()); s, e = (W[k].get('start', W[k].get('s')), W[k + q - 1].get('end', W[k + q - 1].get('e'))); k += q
        J.append((n, np.concatenate([np.zeros(3200, np.float32), a[int(max(0, s - 0.06) * 16000):int((e + 0.12) * 16000)], np.zeros(4800, np.float32)])))
    with ProcessPoolExecutor(2) as ex: r = [y for z in ex.map(job, [J[::2], J[1::2]]) for y in z]
    print('\n'.join(x[1] for x in sorted(r)))
