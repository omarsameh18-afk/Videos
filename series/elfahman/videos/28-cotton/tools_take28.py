# word times returned free with the ElevenLabs generation HfCHuSJt5FwI4LZJqz51 (tags dropped) -> scribe_words_take1.json, edges snapped to the take's own silences
import json, re, subprocess
E = 'series/elfahman/videos/28-cotton/'
N = '''0 .16 .28 .453 .507 .88 .96 1.2 1.28 1.92 2.08 2.24 2.32 3.12 3.2 3.28 3.36 3.6 3.68 3.76 3.88 4.32 4.4 4.72 4.84 5.44 5.726 6 6.32 6.64 6.68 6.88 6.96 7.84
7.96 8.4 8.56 8.72 8.76 9.36 9.4 9.707 9.733 10.4 10.44 10.8 10.96 11.16 11.2 11.627 11.653 12 12.08 12.347 12.4 13.04 13.08 13.36 13.4 13.76 13.92 14.32 14.4 14.96
15 15.32 15.36 15.44 15.48 15.84 15.88 16.16 16.187 16.8 16.88 17.08 17.12 17.36 17.44 17.707 17.733 18.36 18.56 18.96 18.987 19.68 19.76 19.92 19.96 20.32 20.48 20.68 20.72 20.8 20.88 21.36 21.44 21.84 21.88 22.32 22.4 22.56 22.68 22.96 23.08 23.68
23.76 24.24 24.36 24.56 24.64 24.96 25.08 25.28 25.36 25.84 26.046 26.24 26.36 26.56 26.64 26.96 27.2 27.6 27.64 28.16 28.2 28.4 28.44 28.56 28.64 28.827 28.853 28.96 28.987 29.6
29.68 30.027 30.053 30.56 30.64 31.28 31.4 31.76 31.84 31.92 32.16 32.56 32.6 33.28 33.347 33.52 33.547 33.6 33.64 34 34.027 34.24 34.267 34.8 34.827 35.173 35.227 35.44 35.48 36.24
36.32 36.64 36.8 37.12 37.16 37.493 37.547 37.8 37.84 38.4 38.48 38.8 38.84 38.88 38.96 39.24 39.28 40 40.04 40.28 40.32 40.52 40.56 40.92 40.96 41.2 41.28 41.36 41.4 41.92 42 42.36 42.4 43.12
43.2 43.76 43.92 44.12 44.16 44.56 44.6 44.96 45 45.44 45.48 46.24 46.267 46.44 46.48 46.56 46.6 46.88 46.96 47.067 47.093 47.76 47.84 48.16 48.2 48.52 48.56 49.12 49.147 49.467 49.493 50.16
50.2 50.4 50.42 50.8 50.827 50.92 50.96 51.227 51.253 51.653 51.68 52.32 52.36 52.533 52.56 52.827 52.853 53.04 53.08 53.76 53.84 53.92 53.96 54.72 54.8 55.04 55.12 55.4 55.52 56 56.04 56.8'''
n = [float(x) for x in N.split()]; ws = open(E + 'script.txt').read().split(); assert len(n) == 2 * len(ws), (len(n), len(ws))
W = [{'text': w, 'type': 'word', 'start': n[2 * i], 'end': n[2 * i + 1]} for i, w in enumerate(ws)]
o = subprocess.run(['ffmpeg', '-i', E + 'audio/take1.mp3', '-af', 'silencedetect=n=-40dB:d=0.04', '-f', 'null', '-'], capture_output=True, text=True).stderr
R = list(zip([float(v) for v in re.findall(r'silence_start: ([\d.]+)', o)], [float(v) for v in re.findall(r'silence_end: ([\d.]+)', o)]))
m = []
for r in R:
    if m and r[0] - m[-1][1] < 0.07: m[-1] = (m[-1][0], r[1])
    else: m.append(r)
for i in range(len(W) - 1):   # at every . ! ، the aligner lets the word run into the pause: cut it at the real silence
    if re.search(r'[.!،…]$', ws[i]):
        c = [r for r in m if r[1] > W[i]['start'] + 0.1 and r[0] < W[i + 1]['start'] + 0.12]
        if c: r = max(c, key=lambda r: r[1] - r[0]); W[i]['end'] = round(r[0], 3); W[i + 1]['start'] = round(r[1], 3); print(i, ws[i], round(r[1] - r[0], 2), end=' | ')
        else: print('NO GAP', i, ws[i], end=' | ')
json.dump({'words': W}, open(E + 'scribe_words_take1.json', 'w'), ensure_ascii=False); print()
print('all runs > .1:', [(round(a, 2), round(b - a, 2)) for a, b in m if b - a > .1])
