# Episode 18 sound effects, synthesized (0 credits): stream (tap water thinning out), plip (last drop into the sink), hiss (dry tap
# hissing air), crowd (shop murmur), gurgle (sad little flush-gurgle), shutter (bakery shutter rolling down), drip (slow AC drips),
# happy (staircase crowd + happy murmur), lock (padlock click), rain, squeak (tap handle), pour (bottles sliding out).
# usage: python3 series/elfahman/tools/water_sfx.py  -> public/elfahman/water/sfx/*.wav (48 kHz mono, peak -3 dBFS)
import os, wave, numpy as np
SR = 48000; OUT = 'public/elfahman/water/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(18)
T = lambda d: np.arange(int(d * SR)) / SR
def save(n, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.7
    with wave.open(OUT + n + '.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def place(buf, x, at):
    i = int(at * SR); n = max(0, min(len(x), len(buf) - i)); buf[i:i + n] += x[:n]
def fade(x, a=0.01, b=0.05):
    n = len(x); e = np.ones(n); ia, ib = int(a * SR), int(b * SR)
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ib: e[-ib:] = np.linspace(1, 0, ib)
    return x * e
def droplet(f0=1000, d=0.2, k=0.0):
    tt = T(d); return np.sin(2 * np.pi * (f0 + 900 * np.exp(-tt * 35) + 60 * k) * tt) * np.exp(-tt * 22)

# stream: running tap water that thins out over 1.3 s and breaks into 3 drips, then the last drop "plip" at 1.5 s
d = 1.8; t = T(d); body = bp(noise(d), 300, 6000) * 0.7 + bp(noise(d), 1500, 4000) * 0.5
gate = np.clip(1 - t / 1.3, 0, 1) ** 1.5
gurg = np.sin(2 * np.pi * (300 + 80 * np.sin(2 * np.pi * 7 * t)) * t) * 0.1
b = (body + gurg) * gate
for k, at in enumerate([1.05, 1.22, 1.36]): place(b, droplet(1100, 0.15, k) * 0.35, at)
place(b, droplet(950, 0.3) * 0.8, 1.5)
save('stream', fade(b, 0.003, 0.1))
# plip: one drop into a glass / sink
b = np.zeros(int(0.4 * SR)); place(b, droplet(1000, 0.3), 0); place(b, bp(noise(0.06), 2000, 7000) * np.exp(-T(0.06) * 80) * 0.15, 0.01); save('plip', b)
# hiss: a dry tap hissing air, with two coughs
d = 1.0; t = T(d); h = bp(noise(d), 2500, 9000) * np.sin(np.pi * t / d) ** 0.5 * 0.6
for at in [0.15, 0.5]: place(h, bp(noise(0.08), 150, 1500) * np.exp(-T(0.08) * 35), at)
save('hiss', fade(h, 0.02, 0.15))
# crowd: shop murmur of many voices (formant babble), 2.6 s
def babble(d, n, lo=110, hi=230, seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR))
    for v in range(n):
        tt = T(d); f0 = r.uniform(lo, hi) * (1 + 0.06 * np.sin(2 * np.pi * r.uniform(2, 5) * tt + r.uniform(0, 6)))
        ph = 2 * np.pi * np.cumsum(f0) / SR; src = sum(np.sin(k * ph) / k for k in range(1, 14))
        syl = (np.sin(2 * np.pi * r.uniform(3, 5.5) * tt + r.uniform(0, 6)) > r.uniform(-0.2, 0.4)).astype(float)
        syl = np.convolve(syl, np.ones(int(0.03 * SR)) / int(0.03 * SR), 'same')
        out += (bp(src, 400, 1000) + 0.5 * bp(src, 1100, 2400)) * syl * r.uniform(0.4, 1)
    return out
save('crowd', fade(babble(2.6, 9, seed=4), 0.3, 0.6))
# happy: staircase crowd + a happy murmur (higher, with two little "ooh!"s)
b = babble(2.6, 8, 140, 260, seed=7)
for at, f in [(0.6, 260), (1.1, 300)]:
    tt = T(0.35); ph = 2 * np.pi * np.cumsum(f * (1 + 0.25 * tt)) / SR; src = sum(np.sin(k * ph) / k for k in range(1, 12))
    place(b, bp(src, 300, 900) * np.sin(np.pi * tt / 0.35) * 3, at)
save('happy', fade(b, 0.3, 0.6))
# gurgle: a sad little flush-gurgle that gives up
d = 1.4; t = T(d); b = np.zeros(int(d * SR))
for k in range(9):
    at = 0.05 + k * 0.12 + rng.uniform(0, 0.04); tt = T(0.12)
    place(b, np.sin(2 * np.pi * (220 + 260 * np.exp(-tt * 18) - k * 12) * tt) * np.exp(-tt * 16) * (1 - k / 11), at)
b += bp(noise(d), 200, 1500) * np.exp(-t * 3) * 0.15
save('gurgle', fade(b, 0.01, 0.2))
# shutter: a metal shutter rolling down (rattling slats) + the bottom bang
d = 1.3; t = T(d); b = np.zeros(int(d * SR))
for k in range(18):
    at = k * 0.055; tt = T(0.06); place(b, bp(noise(0.06), 400, 4000) * np.exp(-tt * 60) * 0.5 + np.sin(2 * np.pi * 620 * tt) * np.exp(-tt * 50) * 0.3, at)
tt = T(0.35); place(b, (np.sin(2 * np.pi * 90 * tt) + bp(noise(0.35), 200, 3000) * 0.6) * np.exp(-tt * 12), 1.0)
save('shutter', fade(b, 0.005, 0.1))
# drip: slow drips (one every ~0.9 s) over 3 s
b = np.zeros(int(3.0 * SR))
for k, at in enumerate([0.0, 0.9, 1.8, 2.7]): place(b, droplet(950, 0.2, k), at)
save('drip', b)
# lock: a padlock snapping shut
t = T(0.25); save('lock', fade(bp(noise(0.25), 1500, 8000) * np.exp(-t * 90) + 0.8 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 60) + 0.4 * np.sin(2 * np.pi * 520 * t) * np.exp(-t * 30), 0.001, 0.05))
# rain: steady rain 3.2 s, fading in
d = 3.2; t = T(d); b = bp(noise(d), 800, 9000) * 0.25
for k in range(220): place(b, droplet(rng.uniform(1500, 3500), 0.05) * rng.uniform(0.05, 0.25), rng.uniform(0, d))
save('rain', fade(b, 0.6, 0.8))
# squeak: tap handle squeak
t = T(0.3); f = 950 + 450 * np.sin(np.pi * t / 0.3); ph = 2 * np.pi * np.cumsum(f) / SR
save('squeak', fade(sum(np.sin(k * ph) / k for k in range(1, 6)) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)), 0.02, 0.08))
# pour: plastic bottles sliding out on the floor + a slosh
d = 0.9; t = T(d); b = bp(noise(d), 300, 3000) * np.exp(-((t - 0.3) ** 2) / 0.03) * 0.5
for at in [0.1, 0.3, 0.5]: place(b, bp(noise(0.05), 600, 4000) * np.exp(-T(0.05) * 70), at)
tt = T(0.5); place(b, bp(noise(0.5), 200, 1200) * np.sin(np.pi * tt / 0.5) * 0.4, 0.35)
save('pour', fade(b, 0.01, 0.1))
print('ok', sorted(os.listdir(OUT)))
