# Episode 20 sound effects, synthesized in code (0 credits): dig (shovel bites + dirt), mud (squishy mud), clank (pipe clank),
# scrape (rock scrape), rumble (low earth rumble), lava (lava bubbling), sizzle (hot sizzle hum), fall (falling whoosh), tick (timer tick),
# splash (big splash), waves (soft waves), wind (cold wind), drill (drill hum), counter (fast counter clicks), creak (metal creak),
# powerdown (machines powering down), clink (small metallic clink).
# usage: python3 series/elfahman/tools/dig_sfx.py -> series/elfahman/videos/20-dig-through-earth/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/20-dig-through-earth/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(20)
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

def babble(d, n, lo=110, hi=230, seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR))
    for v in range(n):
        tt = T(d); f0 = r.uniform(lo, hi) * (1 + 0.06 * np.sin(2 * np.pi * r.uniform(2, 5) * tt + r.uniform(0, 6)))
        ph = 2 * np.pi * np.cumsum(f0) / SR; src = sum(np.sin(k * ph) / k for k in range(1, 14))
        syl = (np.sin(2 * np.pi * r.uniform(3, 5.5) * tt + r.uniform(0, 6)) > r.uniform(-0.2, 0.4)).astype(float)
        syl = np.convolve(syl, np.ones(int(0.03 * SR)) / int(0.03 * SR), 'same')
        out += (bp(src, 400, 1000) + 0.5 * bp(src, 1100, 2400)) * syl * r.uniform(0.4, 1)
    return out

def tone(f, d, dec=20, h=1):
    tt = T(d); return sum(np.sin(2 * np.pi * f * k * tt) / k for k in range(1, h + 1)) * np.exp(-tt * dec)
def clink(f=2600, d=0.35):
    tt = T(d); return (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 1.51 * tt) + 0.3 * np.sin(2 * np.pi * f * 2.3 * tt)) * np.exp(-tt * 14)
def lp_sweep(d, f0, f1):  # noise whoosh with a moving band
    t = T(d); x = noise(d); out = np.zeros_like(x); n = 8
    for k in range(n):
        a, b = int(k * len(x) / n), int((k + 1) * len(x) / n); f = f0 + (f1 - f0) * (k + 0.5) / n
        out[a:b] = bp(x, f * 0.6, f * 1.4)[a:b]
    return out
# dig: 3 shovel bites (scrape + thud) + dirt patter
d = 2.4; b = np.zeros(int(d * SR))
for k in range(3):
    at = 0.05 + k * 0.75
    place(b, bp(noise(0.18), 1500, 6000) * np.exp(-T(0.18) * 18) * 0.8, at)
    place(b, (bp(noise(0.12), 80, 500) + 0.6 * np.sin(2 * np.pi * 90 * T(0.12))) * np.exp(-T(0.12) * 30), at + 0.12)
    for j in range(10): place(b, bp(noise(0.02), 2000, 7000) * np.exp(-T(0.02) * 200) * rng.uniform(0.1, 0.35), at + 0.25 + rng.uniform(0, 0.35))
save('dig', fade(b, 0.002, 0.1))
# mud: squishy mud (low gurgle with wobbling band)
d = 0.9; t = T(d); x = bp(noise(d), 150, 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / d)
for k in range(5): place(x, droplet(rng.uniform(250, 450), 0.12, k) * 0.6, 0.05 + k * 0.16)
save('mud', fade(x, 0.01, 0.1))
# clank: a hollow metal pipe clank
tt = T(0.9); x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * dk) * a for f, dk, a in [(420, 6, 1), (1130, 9, 0.6), (2210, 14, 0.4), (3350, 20, 0.25)])
x[:int(0.01 * SR)] += bp(noise(0.01), 1000, 8000) * 0.8
save('clank', fade(x, 0.0005, 0.2))
# scrape: rock scrape
d = 1.1; t = T(d); x = bp(noise(d), 600, 3000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * t))) * np.sin(np.pi * t / d) ** 0.5
save('scrape', fade(x, 0.02, 0.15))
# rumble: low earth rumble, 2.5 s
d = 2.5; t = T(d); x = bp(noise(d), 25, 140) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * t)) * np.sin(np.pi * t / d)
save('rumble', fade(x, 0.2, 0.4))
# lava: thick bubbling (low blobs)
d = 3.0; x = bp(noise(d), 60, 250) * 0.25
for k in range(22):
    tt = T(0.18); f = rng.uniform(90, 220); place(x, np.sin(2 * np.pi * (f + 300 * tt) * tt) * np.exp(-tt * 14) * rng.uniform(0.5, 1), rng.uniform(0, d - 0.2))
save('lava', fade(x, 0.2, 0.5))
# sizzle: hot sizzle + hum
d = 2.4; t = T(d); x = bp(noise(d), 3000, 9000) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t)) + 0.35 * np.sin(2 * np.pi * 110 * t) * (1 + 0.3 * np.sin(2 * np.pi * 3 * t))
save('sizzle', fade(x * np.sin(np.pi * t / d) ** 0.4, 0.15, 0.4))
# fall: a long falling whoosh (band sweeps down)
save('fall', fade(lp_sweep(1.6, 2400, 300) * np.sin(np.pi * T(1.6) / 1.6), 0.05, 0.2))
# tick: a timer tick
save('tick', fade(tone(2600, 0.04, 150), 0.0005, 0.01))
# splash: a big splash + droplets
d = 1.4; b = np.zeros(int(d * SR)); tt = T(0.5)
place(b, bp(noise(0.5), 200, 5000) * np.exp(-tt * 7) * 1.2 + np.sin(2 * np.pi * 80 * tt) * np.exp(-tt * 12) * 0.6, 0)
for k in range(16): place(b, droplet(rng.uniform(700, 1500), 0.1, k) * 0.3, 0.2 + rng.uniform(0, 1.0))
save('splash', fade(b, 0.002, 0.2))
# waves: soft waves, 3 s
d = 3.0; t = T(d); x = bp(noise(d), 150, 1500) * (0.35 + 0.65 * np.sin(np.pi * t / 1.5) ** 2)
save('waves', fade(x, 0.3, 0.5))
# wind: cold whistling wind, 3 s
d = 3.0; t = T(d); x = lp_sweep(d, 500, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.5 * t)) + 0.08 * np.sin(2 * np.pi * (700 + 120 * np.sin(2 * np.pi * 0.4 * t)) * t)
save('wind', fade(x, 0.4, 0.6))
# drill: a steady drill hum with a grinding edge, 2.5 s
d = 2.5; t = T(d); ph = 2 * np.pi * 95 * t
x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * 0.5 + bp(noise(d), 300, 1200) * 0.3 * (0.6 + 0.4 * np.sin(2 * np.pi * 8 * t))
save('drill', fade(x, 0.15, 0.3))
# counter: fast counter clicks, 1.6 s
b = np.zeros(int(1.6 * SR))
for k in range(26): place(b, tone(3000 + (k % 3) * 200, 0.02, 250), k * 0.06)
save('counter', fade(b, 0.001, 0.05))
# creak: a slow metal creak (scratchy pitch bend)
d = 1.0; t = T(d); f = 260 + 120 * np.sin(np.pi * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
x = np.sign(np.sin(ph)) * (0.5 + 0.5 * (rng.random(len(t)) > 0.5)) * np.sin(np.pi * t / d)
save('creak', fade(bp(x, 300, 3000), 0.02, 0.15))
# powerdown: machines powering down (falling hum)
d = 1.3; t = T(d); f = 180 * np.exp(-t * 1.4) + 30; ph = 2 * np.pi * np.cumsum(f) / SR
save('powerdown', fade((np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.clip(1 - t / d, 0, 1) ** 1.3, 0.01, 0.2))
# clink: a small metallic clink
save('clink', fade(clink(3400, 0.4) * 0.8 + clink(5100, 0.4) * 0.2, 0.0005, 0.08))
print('ok', sorted(os.listdir(OUT)))
