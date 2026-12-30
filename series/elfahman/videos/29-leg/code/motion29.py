# QA D + E on a rendered video. usage: motion29.py <video> [t0]  (cuts are read from out/t29.json)
# black frames, dark / empty edges while the board fills the screen, still stretches, frame-to-frame jumps over 40 px at 60 fps (cuts listed apart)
import sys, json, cv2, numpy as np
J = json.load(open('out/t29.json')); T = J['T']; CUTS = [a for a, _ in J['SCENES'][1:]] + [T['c10']]
cap = cv2.VideoCapture(sys.argv[1]); t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0; fps = cap.get(5); LIM = 40 * 60 / fps; step = max(1, round(fps / 10)); win = cv2.createHanningWindow((270, 480), cv2.CV_32F)
pf = prev = None; d = []; jump = []; blk = []; side = []; n = 0
while True:
    ok, f = cap.read()
    if not ok: break
    t = t0 + n / fps; g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (270, 480), interpolation=cv2.INTER_AREA).astype(np.float32)
    if np.percentile(g, 99) < 22: blk.append(round(t, 2))
    if T['in1'] + 0.05 < t < T['out0'] - 0.02:
        e = [(g[:, :2], g[:, 6:9]), (g[:, -2:], g[:, -9:-6]), (g[:2], g[6:9]), (g[-2:], g[-9:-6])]
        if any(np.abs(np.median(a) - np.median(b)) > 25 or a.mean() < 3 for a, b in e): side.append(round(t, 2))
    if pf is not None:
        (dx, dy), r = cv2.phaseCorrelate(pf, g, win); j = np.hypot(dx, dy) * 4
        if j > LIM and r > 0.08: jump.append((round(t, 2), round(j), 'cut' if min(abs(t - c) for c in CUTS) < 1.5 / fps + 0.02 else '!!'))
    pf = g
    if n % step == 0:
        if prev is not None: d.append((t, float((np.abs(g - prev) > 7).mean() * 100)))
        prev = g
    n += 1
def runs(ts, gap):
    o = []
    for t in ts:
        if o and t - o[-1][1] < gap: o[-1][1] = t
        else: o.append([t, t])
    return [(round(a, 2), round(b - a + step / fps, 2)) for a, b in o]
print('frames', n, 'fps', round(fps, 2)); print('black:', blk); print('odd edges:', side)
print('still stretches > 0.6 s:', [r for r in runs([t for t, v in d if v < 0.4], 0.15) if r[1] > 0.6]); print(f'jumps > {LIM:.0f} px:', jump)
print('moving share per second:', ' '.join(f"{s}:{np.mean([v for t, v in d if s <= t < s + 1]):.0f}" for s in range(int(d[0][0]), int(d[-1][0]) + 1)))
