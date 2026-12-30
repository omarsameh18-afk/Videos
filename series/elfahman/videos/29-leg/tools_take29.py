# word times returned free with the ElevenLabs generation mUqUoiBSxZkVJE3SGAGy (tags dropped) -> scribe_words_take1.json, edges snapped to the take's own silences
import json, re, subprocess
E = 'series/elfahman/videos/29-leg/'
N = '''0 .4 .44 .56 .64 1.04 1.12 1.6 1.68 2.16 2.24 2.48 2.6 3.28
3.36 3.52 3.64 3.92 3.96 4.213 4.267 5.04 5.16 5.44 5.52 5.6 5.72 6.32 6.4 6.8 6.84 7.12 7.28 7.92
7.96 8.16 8.24 8.48 8.52 8.64 8.68 8.72 8.84 9.12 9.28 9.68 9.72 9.92 10 10.32 10.4 11.12
11.24 11.36 11.4 11.68 11.8 12.32 12.36 12.72 12.84 12.96 13.08 13.36 13.44 13.52 13.6 14.16
14.24 14.4 14.48 15.28 15.349 15.88 15.9 16.64 16.68 16.96 17 17.12 17.2 17.52 17.6 18.32
18.347 18.52 18.56 18.64 18.72 19 19.04 19.76 19.84 20.36 20.4 20.88 20.92 21.6 21.627 22.16 22.24 22.56 22.6 23.2
23.28 23.6 23.68 24.027 24.053 24.72 24.747 24.88 24.96 25.28 25.32 26
26.04 26.32 26.4 26.64 26.72 27.2 27.28 27.68 27.72 28.12 28.16 28.64 28.72 29.36 29.52 29.8 29.84 30.16 30.2 30.96
31.08 31.2 31.24 31.52 31.56 32.4 32.427 32.72 32.8 32.96 33.04 33.28 33.32 33.92 34 34.24 34.36 34.72 34.8 35.04 35.08 35.6 35.64 36.32 36.36 36.72 36.8 37.6
37.72 37.84 37.88 38.08 38.16 38.64 38.72 38.96 39.04 39.68
39.76 40.08 40.12 40.64 40.72 40.96 41.04 41.6
41.68 41.84 41.88 42 42.04 42.24 42.36 43.04 43.12 43.36 43.44 43.52 43.64 43.76 43.84 44.64
44.72 44.88 44.92 45.04 45.08 45.36 45.4 46.08 46.24 46.4 46.48 46.96 47.12 47.92 47.96 48.373 48.507 49.04 49.16 49.84'''
n = [float(x) for x in N.split()]; ws = open(E + 'script.txt').read().split(); assert len(n) == 2 * len(ws), (len(n), len(ws))
W = [{'text': w, 'type': 'word', 'start': n[2 * i], 'end': n[2 * i + 1]} for i, w in enumerate(ws)]
o = subprocess.run(['ffmpeg', '-i', E + 'audio/take1.mp3', '-af', 'silencedetect=n=-40dB:d=0.04', '-f', 'null', '-'], capture_output=True, text=True).stderr
R = list(zip([float(v) for v in re.findall(r'silence_start: ([\d.]+)', o)], [float(v) for v in re.findall(r'silence_end: ([\d.]+)', o)]))
m = []
for r in R:
    if m and r[0] - m[-1][1] < 0.07: m[-1] = (m[-1][0], r[1])
    else: m.append(r)
for i in range(len(W) - 1):   # at every . ! ، … : the aligner lets the word run into the pause: cut it at the real silence
    if re.search(r'[.!،…:]$', ws[i]):
        c = [r for r in m if r[1] > W[i]['start'] + 0.1 and r[0] < W[i + 1]['start'] + 0.12]
        if c: r = max(c, key=lambda r: r[1] - r[0]); W[i]['end'] = round(r[0], 3); W[i + 1]['start'] = round(r[1], 3); print(i, ws[i], round(r[0], 2), round(r[1] - r[0], 2), end=' | ')
        else: print('NO GAP', i, ws[i], end=' | ')
json.dump({'words': W}, open(E + 'scribe_words_take1.json', 'w'), ensure_ascii=False); print()
print('all runs > .1:', [(round(a, 2), round(b - a, 2)) for a, b in m if b - a > .1])
