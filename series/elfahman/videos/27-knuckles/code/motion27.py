# QA E for episode 27: movement on the board area of a rendered video. usage: motion27.py <video> <timeline boxes json|-> 
# Prints every stretch > 1.5 s whose board picture barely changes (mystery pause excepted) and every frame-to-frame jump of the whole picture.
import sys, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(5); W, H = int(cap.get(3)), int(cap.get(4)); step = max(1, round(fps / 10)); prev = None; pf = None; d = []; jump = []; n = 0
while True:
    ok, f = cap.read()
    if not ok: break
    g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (270, 480), interpolation=cv2.INTER_AREA).astype(np.float32)
    if pf is not None:
        (dx, dy), _ = cv2.phaseCorrelate(pf, g, cv2.createHanningWindow((270, 480), cv2.CV_32F)); j = np.hypot(dx, dy) * 4 * (60 / fps) ** 0  # px on the 1080 frame
        if j > 40: jump.append((n / fps, round(j)))
    pf = g
    if n % step == 0:
        b = g[70:270, 30:240]
        if prev is not None: d.append((n / fps, float((np.abs(b - prev) > 14).mean() * 100)))
        prev = b
    n += 1
run = None; still = []
for t, v in d:
    if v < 0.35: run = run if run is not None else t
    else:
        if run is not None and t - run > 1.0: still.append((round(run, 1), round(t, 1)))
        run = None
print('frames', n, 'fps', fps, 'size', W, H); print('low-motion stretches > 1.0 s:', still); print('jumps > 40 px:', [(round(a, 2), b) for a, b in jump])
print('share of moving board pixels per second:', ' '.join(f"{s}:{np.mean([v for t, v in d if s <= t < s + 1]):.1f}" for s in range(int(d[-1][0]) + 1)))
