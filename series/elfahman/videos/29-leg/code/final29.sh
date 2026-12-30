#!/bin/sh
# QA of the finished #29 file: numbers for D, E, I, J, K + contact sheet + sheets to look at (A, B, C, F, G, J). usage: final29.sh <video>
V="$1"; D=series/elfahman/videos/29-leg; mkdir -p out/qa29
( ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames -of compact "$V"
  ffmpeg -hide_banner -nostats -i "$V" -vn -filter_complex ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|LRA:|Peak:"
  ffmpeg -hide_banner -nostats -i "$V" -vn -af silencedetect=noise=-42dB:d=0.35 -f null - 2>&1 | grep silence_end ) > out/qa29/a.txt 2>&1 &
( node $D/code/check29.mjs | tail -1; python3 $D/code/motion29.py "$V" ) > out/qa29/b.txt 2>&1 &
ffmpeg -v error -y -i "$V" -vf "fps=2:start_time=0,scale=200:-1,tile=11x9:padding=4:color=white" -frames:v 1 $D/contact-sheet.png &
python3 - "$V" > out/qa29/c.txt 2>&1 <<'P' &
import cv2,sys,json,numpy as np
c=cv2.VideoCapture(sys.argv[1]); n=int(c.get(7)); T=json.load(open('out/t29.json'))['T']; F=json.load(open('out/t29.json'))['F']
r=lambda i:(c.set(1,int(i)),c.read()[1])[1]
def sheet(name,ts,w,cols,crop=None):
    ims=[]
    for t in ts:
        f=r(min(n-1,max(0,round(t*60)))); f=f if crop is None else f[crop[1]:crop[3],crop[0]:crop[2]]; f=cv2.resize(f,(w,f.shape[0]*w//f.shape[1]),interpolation=cv2.INTER_AREA); cv2.putText(f,'%.2f'%t,(6,22),0,0.6,(255,255,255),2); ims.append(f)
    while len(ims)%cols: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(f'out/qa29/{name}.png',np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]))
sheet('A',[0,1,2,3],360,4); sheet('B',np.arange(3,10.6,0.5),200,8); sheet('C',[1+k/6/F for k in range(7)],300,7,(420,500,860,820))
sheet('F',[T['shut']+k*0.07 for k in range(-3,5)],240,8); sheet('J',[48.0,48.5,49.0,49.4,49.7,49.88,49.95,0,0.05,0.2,0.6,1,1.5,2],220,7)
a,b=r(0).astype(int),r(n-1).astype(int); d=np.abs(a-b).max(2)>14; print('frames',n,'| loop, px differing last vs first frame:',int(d.sum()),'of',d.size); d=np.abs(r(1).astype(int)-a).max(2)>14; print('for scale, frame 1 vs frame 0:',int(d.sum()))
P
wait; cat out/qa29/a.txt out/qa29/b.txt out/qa29/c.txt
