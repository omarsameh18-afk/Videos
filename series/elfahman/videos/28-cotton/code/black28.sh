#!/bin/sh
# QA D: brightness (mean / 99th percentile of the frame) around the 4 EAR PUSHES, every 3 frames, no captions
T=$(python3 -c "
o=[]
for a,b in [(8.4,9.3),(23.85,24.75),(40.55,41.3),(43.75,44.5)]:
    f=round(a*60)
    while f<=b*60: o.append('%.2f'%(f/60)); f+=3
print(' '.join(o))")
SCALE=0.12 COLS=16 DIR=out/black28 PROPS='{"bare":true}' node series/elfahman/videos/28-cotton/code/stills28.mjs out/black28.png $T 2>&1 | grep wrote
python3 -c "
import sys; from PIL import Image; import numpy as np
for t in sys.argv[1:]:
    g=np.asarray(Image.open(f'out/black28/Elfahman28Cotton-{t}.png').convert('L')); print(t, 'mean %.1f p99 %.0f'%(g.mean(), np.percentile(g,99)), 'BLACK' if np.percentile(g,99)<22 else '', end=' | ')
" $T
