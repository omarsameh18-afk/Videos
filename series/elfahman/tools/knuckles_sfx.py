# Episode 27 sound effects, synthesized in code (0 credits), same approach as fuel_sfx.py. The signature is `crack`: a dry clean "tok"
# (two short filtered clicks 15 ms apart + a short low thump), a knuckle pop and never a breaking bone.
# usage: python3 series/elfahman/tools/knuckles_sfx.py -> series/elfahman/videos/27-knuckles/audio/sfx/*.wav
import os, shutil, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/27-knuckles/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(27)
T = lambda d: np.arange(int(d * SR)) / SR
def save(n, x, peak=0.7):
    x = x / (np.abs(x).max() + 1e-9) * peak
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
def tone(f, d, dec=0.0): tt = T(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * dec)
def sweep(f0, f1, d): tt = T(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * tt / d) / SR)
def click(d, lo, hi): return fade(bp(noise(d), lo, hi), 0.0006, d * 0.6)
shutil.copy('series/elfahman/videos/26-fuel-week/audio/sfx/low.wav', OUT + 'low.wav')
# signature crack
b = np.zeros(int(0.22 * SR)); place(b, click(0.007, 1400, 5200), 0); place(b, click(0.011, 900, 3600) * 0.8, 0.015)
place(b, tone(640, 0.05, 90) * 1.6, 0.001); place(b, tone(150, 0.12, 38) * 1.5, 0.002); save('crack', b, 0.8)
# finger tension: a soft rubbery creak that rises
d = 0.8; tt = T(d); p = np.cumsum(38 + 40 * tt / d) / SR; x = bp((np.mod(p, 1) < 0.12).astype(float) + 0.05 * noise(d), 350, 1500); save('creak', fade(x * (0.4 + 0.6 * tt / d), 0.12, 0.08), 0.4)
# dull tap (no crack): only a soft low bump
save('dull', fade(tone(135, 0.14, 32) + 0.25 * bp(noise(0.14), 120, 500) * np.exp(-T(0.14) * 45), 0.002, 0.04), 0.6)
# bubble pop
b = np.zeros(int(0.2 * SR)); place(b, fade(sweep(420, 1500, 0.06), 0.003, 0.02), 0); place(b, click(0.006, 1500, 6000) * 0.4, 0.055); save('bubblepop', b, 0.6)
# fluid gloop
b = np.zeros(int(0.7 * SR))
for at, f in [(0, 210), (0.16, 280), (0.3, 240)]: place(b, fade(sweep(f, f * 1.9, 0.13), 0.02, 0.05) * np.sin(np.pi * T(0.13) / 0.13), at)
save('gloop', bp(b, 100, 1400), 0.5)
# jar lid: vacuum "pop" + a light metal ring
b = np.zeros(int(0.6 * SR)); place(b, fade(sweep(260, 620, 0.05), 0.002, 0.02) * 1.3, 0); place(b, click(0.008, 900, 4000) * 0.7, 0)
for f, g in [(1870, 0.2), (2710, 0.12), (3650, 0.07)]: place(b, tone(f, 0.45, 11) * g, 0.03)
save('lid', b, 0.65)
save('tick', np.concatenate([click(0.005, 1800, 6000) + 0.7 * tone(1900, 0.005), tone(1100, 0.04, 110) * 0.35]), 0.5)
# calendar page flip, pages flying off
fl = lambda: fade(bp(noise(0.12), 900, 5200) * np.sin(np.pi * T(0.12) / 0.12) ** 2, 0.01, 0.03)
save('flip', fl(), 0.5); b = np.zeros(int(0.9 * SR))
for k in range(6): place(b, fl() * (1 - 0.1 * k), 0.09 * k)
save('pages', b, 0.5)
# scan hum
d = 1.1; tt = T(d); save('scan', fade((np.sin(2 * np.pi * 330 * tt) + 0.6 * np.sin(2 * np.pi * 495 * tt)) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * tt)), 0.2, 0.3), 0.4)
# soft ding on the check
b = np.zeros(int(0.9 * SR)); place(b, tone(1046, 0.8, 6), 0); place(b, tone(1568, 0.8, 7) * 0.6, 0.07); save('ding', fade(b, 0.004, 0.1), 0.5)
# x-ray plates locking in: soft taps
b = np.zeros(int(1.2 * SR))
for k in range(12): place(b, (tone(260 + 30 * (k % 4), 0.05, 70) + 0.35 * np.pad(click(0.006, 1200, 4000), (0, int(0.05 * SR) - int(0.006 * SR)))) * (0.5 + 0.5 * rng.random()), 0.03 + 0.085 * k)
save('plates', b, 0.5)
# small cheer + applause, from noise only
d = 2.6; x = np.zeros(int(d * SR))
for k in range(240): place(x, click(0.012, 900, 4200) * (0.3 + 0.7 * rng.random()), rng.random() * (d - 0.05))
tt = T(d); x = x + 0.5 * bp(noise(d), 500, 1300) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * tt)) * 0.5; save('cheer', fade(x, 0.25, 1.0), 0.5)
# paper plane, light air under the pushes, soft slide
def air(d, f0, f1):
    x = noise(d); o = np.zeros_like(x); n = 16
    for k in range(n):
        a, c = int(k * len(x) / n), int((k + 1) * len(x) / n); f = f0 + (f1 - f0) * k / n; s = bp(x, f * 0.6, f * 1.6); W = np.zeros_like(x); m = int(0.012 * SR); W[a:c] = 1; W = np.convolve(W, np.ones(m) / m, 'same'); o += s * W / (np.std(s) + 1e-9)
    return o * np.sin(np.pi * T(d)[:len(o)] / d) ** 1.5
save('plane', air(0.9, 700, 2400), 0.45); save('air', air(1.1, 250, 900), 0.45); save('slide', air(0.6, 300, 700), 0.45)
print('ok', sorted(os.listdir(OUT)))
