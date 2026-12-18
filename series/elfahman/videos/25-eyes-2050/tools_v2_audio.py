# v2 voice: vo.mp3 (the approved #25 voice, line gains included) with line 2 cut out and the new line (take2_line.mp3) inserted after the hook.
# Silence-only joins: head = vo[0 .. hook end + 20 ms], 15 ms fade-out; new line speech (inner "…" pause trimmed to 0.32 s), 10 ms fades,
# gain-matched to the hook's RMS; tail = vo[line-3 onset - 20 ms ..], 15 ms fade-in. Digital silence between so each measured gap is ~0.40 s.
# Writes audio/vo_v2.mp3 and scribe_words_v2.json (words on the new timeline) + prints the offset of the tail.
import json, subprocess, numpy as np
SR = 44100
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
def db(x): return 10 * np.log10((x ** 2).mean() + 1e-12)
vo = load('audio/vo.mp3'); ln = load('audio/take2_line.mp3')
TM = json.load(open('code/eyes.timing.json'))['sentences']
HOOK_E, L3_S = TM[0]['e'], TM[2]['s']                     # 3.019 (silence start after "نضارة!"), 7.336 (onset of "والعدد")
W = json.load(open('scribe_words.json'))['words']
S = lambda t: int(round(t * SR))
def fade(x, a, b):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
M = 0.02
head = fade(vo[:S(HOOK_E + M)], 0, 0.015)
tail = fade(vo[S(L3_S - M):], 0.015, 0)
# new line: speech 0.044..0.899 ("والسبب…"), pause 0.899..1.271 -> 0.32 s, speech 1.271..2.410
p0, p1, p2, p3 = 0.044, 0.899, 1.271, 2.410
a1 = ln[S(p0 - M):S(p1 + 0.01)]; a2 = ln[S(p2 - 0.01):S(p3 + M)]
gap_in = 0.27  # measures ~0.32 s with the quiet word edges
line = np.concatenate([fade(a1, 0.01, 0.01), np.zeros(S(gap_in), np.float32), fade(a2, 0.01, 0.01)])
# loudness match: RMS over the spoken words (hook = words 0..7 of vo; line = its two speech runs)
hook_db = db(np.concatenate([vo[S(w['start']):S(w['end'])] for w in W[:8]]))
line_db = db(np.concatenate([ln[S(p0):S(p1)], ln[S(p2):S(p3)]]))
g = hook_db - line_db
line *= 10 ** (g / 20)
G = 0.40 - 2 * M                                      # digital silence so the measured gap (incl. the quiet 20 ms margins) is ~0.40 s
out = np.concatenate([head, np.zeros(S(G), np.float32), line, np.zeros(S(G), np.float32), tail])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', 'audio/vo_v2.mp3'], input=out.astype(np.float32).tobytes(), check=True)
t_line = (len(head) + S(G)) / SR                      # where the line segment starts (its first sample = p0 - M)
t_tail = (len(head) + 2 * S(G) + len(line)) / SR      # where the tail segment starts (= L3_S - M)
delta = (t_tail + M) - L3_S
on = lambda t: round(t_line + (t - (p0 - M)) if t < p1 + 0.01 else t_line + len(a1) / SR + gap_in + (t - (p2 - 0.01)), 3)
NEW = [{'text': 'والسبب…', 'start': on(p0), 'end': on(p1)}, {'text': 'مش', 'start': on(1.28), 'end': on(1.44)},
       {'text': 'الموبايل', 'start': on(1.52), 'end': on(1.92)}, {'text': 'بس!', 'start': on(1.96), 'end': on(p3)}]
NW = W[:8] + NEW + [{**w, 'start': round(w['start'] + delta, 3), 'end': round(w['end'] + delta, 3)} for w in W[19:]]
json.dump({'words': NW}, open('scribe_words_v2.json', 'w'), ensure_ascii=False)
print(f'hook {hook_db:.1f} dB, new line {line_db:.1f} dB -> gain {g:+.1f} dB; line at {t_line + M:.3f} s; tail shift {delta:+.4f} s; length {len(out) / SR:.3f} s; words {len(NW)}')
json.dump({'gain_db': round(float(g), 2), 'delta': round(float(delta), 4), 'hook_end': HOOK_E, 'line_start': round(t_line + M, 3), 'old_l3': L3_S}, open('audio/vo_v2.json', 'w'))
