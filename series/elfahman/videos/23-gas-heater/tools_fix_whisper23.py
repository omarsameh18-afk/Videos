# Word onsets of the whispered lines 10/12/17 corrected by hand from the vo.mp3 energy (Scribe's forced alignment is loose on whispers).
import json
p = 'series/elfahman/videos/23-gas-heater/code/gas.words.json'
W = json.load(open(p))
FIX = {73: 31.95, 90: 38.36, 91: 38.62, 92: 39.05, 93: 39.16, 94: 39.3, 95: 39.4,
       126: 54.28, 127: 54.44, 128: 54.6, 129: 55.12, 130: 55.36, 131: 55.66, 132: 56.62, 133: 56.86, 134: 57.1, 135: 57.36, 136: 57.42, 137: 57.6}
for i, s in FIX.items():
    W[i]['s'] = s
for i in range(len(W) - 1):
    if W[i]['e'] > W[i + 1]['s'] and W[i]['sent'] == W[i + 1]['sent']: W[i]['e'] = W[i + 1]['s']
json.dump(W, open(p, 'w'), ensure_ascii=False, indent=0)
print('fixed', len(FIX))
