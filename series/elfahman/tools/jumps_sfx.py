# Episode 21 sound effects, synthesized in code (0 credits). Reused from earlier episodes (also synthesized): murmur, flip, tick, clink, cheer, stamp, boing, thud.
# usage: python3 series/elfahman/tools/jumps_sfx.py -> series/elfahman/videos/21-everyone-jumps/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/21-everyone-jumps/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(21)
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
# --- episode 21
# cards: a house of cards collapsing (quick paper flaps, slowing)
b = np.zeros(int(1.3 * SR))
for i in range(14):
    at = 0.03 + 1.0 * (i / 14) ** 1.4; f = bp(noise(0.05), 1500, 7000) * np.exp(-T(0.05) * 70) * rng.uniform(0.5, 1.0)
    place(b, f, at)
save('cards', fade(b, 0.001, 0.1))
# megaphone: a short feedback squeak
tt = T(0.45); save('megaphone', fade(np.sin(2 * np.pi * (2400 + 500 * np.sin(2 * np.pi * 7 * tt)) * tt) * np.sin(np.pi * tt / 0.45) ** 2, 0.01, 0.08))
# countdown beeps rising (3 tones)
for n, f in (('beep1', 660), ('beep2', 880), ('beep3', 1175)):
    tt = T(0.22); save(n, fade(np.sign(np.sin(2 * np.pi * f * tt)) * 0.4 * np.exp(-tt * 6) + np.sin(2 * np.pi * f * tt) * 0.6, 0.003, 0.04))
# tink: a tiny high tink
save('tink', fade(clink(5200, 0.3) * 0.7 + clink(7400, 0.3) * 0.3, 0.0005, 0.06))
# school bell: an electric bell ringing ~1.4 s
tt = T(1.4); hammer = (np.sin(2 * np.pi * 22 * tt) > 0).astype(float)
bell = sum(np.sin(2 * np.pi * f * tt) * a for f, a in ((1760, 1), (2370, 0.6), (3950, 0.35)))
save('bell', fade(bell * (0.6 + 0.4 * hammer) * np.minimum(1, (1.4 - tt) * 3), 0.005, 0.15))
# needle: a seismograph needle scratching on paper (soft, steady)
x = bp(noise(1.6), 2500, 9000) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * T(1.6)) ** 2)
save('needle', fade(x * 0.6, 0.1, 0.3))
# squiggle: the tiny scratch of the squiggle (short, wobbly)
tt = T(0.4); x = bp(noise(0.4), 3000, 9000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 14 * tt)))
save('squiggle', fade(x, 0.01, 0.08))
# crowd: the murmur of a big crowd that rises into the jump (babble)
x = babble(1.4, 14, seed=7) * np.linspace(0.5, 1.0, int(1.4 * SR))
save('crowd', fade(x, 0.15, 0.3))
