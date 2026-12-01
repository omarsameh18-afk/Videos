# Episode 19 sound effects, synthesized (0 credits): powerdown (electric power-down whoosh as the wifi signals go out), sent (soft "sent" pop),
# click + beep (router button + its beep), street (street murmur + a far car), error (card machine error beep), cash (cash rustle), ticking
# (office clock), cutlery (dinner clinks), murmur (bank-queue crowd), ahwa (domino clacks + tea glass clinks + crowd + chuckles), snap (cable
# snap under water), zoom (camera zoom click). usage: python3 series/elfahman/tools/internet_sfx.py -> public/elfahman/internet/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'public/elfahman/internet/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(19)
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
# powerdown: a falling electric hum + crackle, 1.2 s
d = 1.25; t = T(d); f = 520 * np.exp(-t * 1.6) + 50; ph = 2 * np.pi * np.cumsum(f) / SR
b = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sign(np.sin(ph))) * np.clip(1 - t / d, 0, 1) ** 1.2 * 0.6
for k in range(10): place(b, bp(noise(0.03), 2000, 7000) * np.exp(-T(0.03) * 120) * 0.25, 0.1 + k * 0.11)
save('powerdown', fade(b, 0.01, 0.15))
# sent: a soft up-pop
tt = T(0.18); save('sent', fade(np.sin(2 * np.pi * (500 + 900 * tt / 0.18) * tt) * np.sin(np.pi * tt / 0.18), 0.002, 0.03))
# click: plastic button click
save('click', fade(bp(noise(0.05), 1500, 7000) * np.exp(-T(0.05) * 160) + 0.5 * tone(1800, 0.05, 120), 0.0005, 0.01))
# beep: a short router beep
tt = T(0.1); save('beep', fade(np.sin(2 * np.pi * 1320 * tt) * 0.8, 0.005, 0.03))
# street: murmur of passers-by + traffic rumble + one far horn-less car pass
d = 3.0; t = T(d); b = babble(d, 6, seed=3) * 0.7 + bp(noise(d), 60, 400) * 0.5 * (0.6 + 0.4 * np.sin(np.pi * t / d))
save('street', fade(b, 0.3, 0.6))
# error: a card machine error (two low buzzy beeps)
b = np.zeros(int(0.7 * SR))
for at in [0.0, 0.3]: tt = T(0.22); place(b, np.sign(np.sin(2 * np.pi * 320 * tt)) * 0.5 * np.exp(-tt * 3), at)
save('error', fade(bp(b, 200, 3000), 0.002, 0.05))
# cash: paper rustle / bills fanned
d = 0.8; b = np.zeros(int(d * SR))
for k in range(9): place(b, bp(noise(0.07), 2000, 9000) * np.exp(-T(0.07) * 40) * rng.uniform(0.4, 1), 0.03 + k * 0.075)
save('cash', fade(b, 0.003, 0.1))
# ticking: office clock, 3 s
b = np.zeros(int(3.0 * SR))
for k in range(12): place(b, tone(2200 if k % 2 else 1700, 0.04, 140), k * 0.25); place(b, bp(noise(0.02), 3000, 8000) * np.exp(-T(0.02) * 200) * 0.3, k * 0.25)
save('ticking', b)
# cutlery: fork/plate clinks over a soft room
d = 2.6; b = bp(noise(d), 200, 1200) * 0.03
for at, f in [(0.1, 3100), (0.5, 2600), (0.8, 3600), (1.3, 2900), (1.7, 3300), (2.2, 2500)]: place(b, clink(f, 0.3) * rng.uniform(0.4, 0.8), at)
save('cutlery', fade(b, 0.05, 0.3))
# murmur: an anxious queue murmur
save('murmur', fade(babble(3.0, 10, 100, 200, seed=11), 0.4, 0.6))
# ahwa: crowd + domino clacks + tea-glass clinks + a few chuckles, 4.5 s
d = 4.5; b = babble(d, 12, 110, 240, seed=21) * 0.8
for k in range(9): at = 0.2 + k * 0.45 + rng.uniform(0, 0.15); place(b, bp(noise(0.04), 1200, 6000) * np.exp(-T(0.04) * 150) * 1.2 + tone(900, 0.04, 140) * 0.6, at)
for at in [0.6, 1.9, 3.1, 4.0]: place(b, clink(rng.uniform(2400, 3400), 0.35) * 0.7, at)
for at in [1.2, 2.6, 3.6]:
    for j in range(4):
        tt = T(0.1); ph = 2 * np.pi * np.cumsum(np.full(len(tt), rng.uniform(170, 230))) / SR
        place(b, bp(sum(np.sin(k * ph) / k for k in range(1, 10)), 300, 1500) * np.sin(np.pi * tt / 0.1) * 1.4, at + j * 0.13)
save('ahwa', fade(b, 0.3, 0.6))
# snap: a muffled cable snap under water + bubbles
d = 1.0; b = np.zeros(int(d * SR)); tt = T(0.25)
place(b, (bp(noise(0.25), 150, 1500) * 1.2 + np.sin(2 * np.pi * 70 * tt)) * np.exp(-tt * 18), 0.0)
for k in range(12): place(b, droplet(rng.uniform(500, 1100), 0.08, k) * 0.25, 0.1 + rng.uniform(0, 0.7))
save('snap', fade(b, 0.001, 0.2))
# zoom: a camera zoom whirr + shutter click
d = 0.5; t = T(d); f = 600 + 900 * t / d; ph = 2 * np.pi * np.cumsum(f) / SR
b = np.sin(ph) * 0.15 * np.sin(np.pi * t / d); place(b, bp(noise(0.06), 1500, 8000) * np.exp(-T(0.06) * 90) + tone(2000, 0.06, 90)[:int(0.06 * SR)] * 0.5, 0.4)
save('zoom', fade(b, 0.01, 0.05))
print('ok', sorted(os.listdir(OUT)))
