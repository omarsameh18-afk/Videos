# QA of the final file in one decode at low size: size/fps, dark or flat frames, still stretches, frame count. usage: qa30.py <final.mp4>
import json, subprocess, sys, numpy as np
f = sys.argv[1]; print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames,duration:format=size,duration', '-of', 'compact', f], capture_output=True, text=True).stdout)
W, H = 90, 160; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE); m, sd, df, org, prev = [], [], [], [], None
while (b := p.stdout.read(W * H * 3)) and len(b) == W * H * 3:
    x = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.int16); m.append(x.mean()); sd.append(x.std(axis=(0, 1)).mean()); df.append(0 if prev is None else np.abs(x - prev).mean()); prev = x
    r, g, bl = x[..., 0], x[..., 1], x[..., 2]; org.append(((r > 200) & (g > 70) & (g < 140) & (bl < 70)).mean())
m, sd, df, org = map(np.array, (m, sd, df, org)); w = json.load(open(f.rsplit('/', 1)[0] + '/code/words.json')) if '30-yawn' in f else json.load(open('series/elfahman/videos/30-yawn/code/words.json')); s = lambda i: next(q['s'] for q in w if q['line'] == i) - .04
print('frames', len(m), '| darkest mean %.1f at %.2f s' % (m.min(), m.argmin() / 60), '| flattest std %.1f at %.2f s' % (sd.min(), sd.argmin() / 60)); print('frames with std < 12:', [round(i / 60, 2) for i in np.where(sd < 12)[0]])
run = best = 0; at = 0
for i, d in enumerate(df[1:], 1):
    run = run + 1 if d < .03 else 0
    if run > best: best, at = run, i
print('longest still stretch %.2f s, ending at %.2f s' % (best / 60, at / 60))
a, b = int((s(1) - .5) * 60), int(np.ceil(s(18) * 60)); print('orange hoodie share: line 1 (before the flight) min %.3f, line 19 after the iris (0.42 s) min %.3f, first frame of line 19 %.4f' % (org[:a].min(), org[b + 25:].min(), org[b]))
