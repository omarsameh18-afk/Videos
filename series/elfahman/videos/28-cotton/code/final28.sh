#!/bin/sh
# QA of the finished #28 file: numbers for A-J, contact sheet. usage: final28.sh <video>
V="$1"; D=series/elfahman/videos/28-cotton
( ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames -of compact "$V"
  ffmpeg -hide_banner -nostats -i "$V" -filter_complex ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|LRA:|Peak:"
  ffmpeg -hide_banner -nostats -i "$V" -af silencedetect=noise=-42dB:d=0.4 -f null - 2>&1 | grep silence_end ) > out/qa_a.txt 2>&1 &
( python3 $D/code/motion28.py "$V" ) > out/qa_b.txt 2>&1 &
( ffmpeg -v error -y -i "$V" -vf "fps=2:start_time=0,scale=200:-1,tile=11x10:padding=4:color=white" -frames:v 1 $D/contact-sheet.png
  python3 - "$V" <<'P'
import cv2,sys,numpy as np
c=cv2.VideoCapture(sys.argv[1]); n=int(c.get(7)); r=lambda i:(c.set(1,i),c.read()[1])[1].astype(int)
a,b=r(0),r(n-1); d=np.abs(a-b).max(2)>14; print('loop: last vs first frame, px differing above y 960:',int(d[:960].sum()),'below (his pose, raised finger):',int(d[960:].sum()))
P
) > out/qa_c.txt 2>&1 &
wait; cat out/qa_a.txt out/qa_b.txt out/qa_c.txt
