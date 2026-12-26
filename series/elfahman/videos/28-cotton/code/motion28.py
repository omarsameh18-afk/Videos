# QA D + F for episode 28 on a rendered video. usage: motion28.py <video> [t0]
# black frames, black side strips while INSIDE, stretches where the picture barely changes, frame-to-frame jumps (cuts and the landing punch listed apart)
import sys, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0; fps = cap.get(5); step = max(1, round(fps / 10)); win = cv2.createHanningWindow((270, 480), cv2.CV_32F)
CUTS = [5.12, 7.35, 9.79, 14.04, 17.47, 22.34, 23.69, 28.47, 32.01, 34.93, 38.6, 41.66, 48.61, 51.49, 52.15, 53.16]; INS = [(8.95, 9.75), (17.5, 22.3), (24.35, 28.4), (35, 38.55), (41.1, 41.6), (44.3, 48.55)]
pf = prev = None; d = []; jump = []; blk = []; side = []; n = 0
while True:
    ok, f = cap.read()
    if not ok: break
    t = t0 + n / fps; g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (270, 480), interpolation=cv2.INTER_AREA).astype(np.float32)
    if np.percentile(g, 99) < 22: blk.append(t)
    if any(a <= t <= b for a, b in INS):
        m = [g[:, :2].mean(), g[:, -2:].mean(), g[:2].mean(), g[-2:].mean()]; q = [g[:, 6:9].mean(), g[:, -9:-6].mean(), g[6:9].mean(), g[-9:-6].mean()]
        if any(a < 0.6 * b - 2 for a, b in zip(m, q)): side.append(round(t, 2))
    if pf is not None:
        (dx, dy), r = cv2.phaseCorrelate(pf, g, win); j = np.hypot(dx, dy) * 4
        if j > 40 and r > 0.08: jump.append((round(t, 2), round(j), 'cut' if min(abs(t - c) for c in CUTS) < 0.05 else ''))
    pf = g
    if n % step == 0:
        if prev is not None: d.append((t, float((np.abs(g[:330] - prev) > 7).mean() * 100)))
        prev = g[:330]
    n += 1
def runs(ts, gap):
    o = []
    for t in ts:
        if o and t - o[-1][1] < gap: o[-1][1] = t
        else: o.append([t, t])
    return [(round(a, 2), round(b - a + 1 / fps, 2)) for a, b in o]
still = [r for r in runs([t for t, v in d if v < 0.4], 0.15) if r[1] > 0.6]
print('frames', n, 'fps', round(fps, 2)); print('black (start, length):', runs(blk, 0.1)); print('dark side strips:', side); print('still stretches > 0.6 s:', still); print('jumps > 40 px:', jump)
print('moving share per second:', ' '.join(f"{s}:{np.mean([v for t, v in d if s <= t < s + 1]):.0f}" for s in range(int(d[0][0]), int(d[-1][0]) + 1)))
