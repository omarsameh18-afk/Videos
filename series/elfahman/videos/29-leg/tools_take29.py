# word times returned free with the ElevenLabs generation piLLdw62xP5WSYe6VREB (tags dropped) -> scribe_words_take1.json, edges snapped to the take's own silences
import json, re, subprocess
E = 'series/elfahman/videos/29-leg/'
N = '''0 .4 .44 .56 .6 1.12 1.24 1.68 1.76 2.24 2.32 2.56 2.64 3.44
3.52 3.68 3.72 3.76 3.92 4.32 4.4 5.12 5.24 5.52 5.6 5.68 5.8 6.48 6.69 6.96 7.04 7.2 7.28 8.08
8.12 8.32 8.4 8.64 8.68 8.8 8.84 8.88 9 9.36 9.48 9.76 9.8 10.08 10.12 10.48 10.56 11.2
11.32 11.44 11.52 11.68 11.72 12 12.04 12.56 12.6 12.88 12.96 13.2 13.32 13.6 13.68 13.76 13.84 14.48
14.68 14.96 15.04 15.52 15.589 16.16 16.187 16.88 16.933 17.2 17.227 17.36 17.44 17.72 17.76 18.48
18.507 18.68 18.72 18.8 18.84 19.12 19.2 19.76 19.84 20.32 20.373 20.8 20.827 21.44 21.467 22 22.04 22.373 22.4 22.96
23.04 23.48 23.52 24 24.027 24.4 24.427 24.88 24.907 25.04 25.08 25.44 25.52 25.76 25.8 26.48
26.507 26.72 26.747 26.853 26.88 26.92 26.96 27.76 27.84 28.2 28.24 28.76 28.8 29.28 29.36 29.72 29.76 30 30.08 30.48 30.56 30.84 30.88 31.68
31.8 31.92 31.96 32.24 32.28 33.04 33.067 33.36 33.48 33.6 33.68 33.92 33.96 34.48 34.6 34.88 34.92 35.12 35.2 35.44 35.48 35.92 35.96 36.56 36.6 36.88 36.96 37.76
37.88 38 38.04 38.24 38.32 38.72 38.8 39.04 39.12 39.68
39.76 40.08 40.107 40.16 40.2 40.24 40.32 40.88 40.96 41.28 41.32 41.92
42.06 42.16 42.24 42.36 42.4 43.2 43.32 43.6 43.72 43.84 43.88 43.92 44 44.16 44.24 45.04
45.12 45.28 45.32 45.44 45.48 45.76 45.8 46.4 46.56 46.72 46.84 47.04 47.12 47.6 47.64 47.84 48 48.72 48.76 49.04 49.16 49.76 49.88 50.59'''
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
