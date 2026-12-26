# Episode 28 sound effects, synthesized in code (0 credits), same approach as knuckles_sfx.py. Soft and clean, nothing disgusting.
# usage: python3 series/elfahman/tools/cotton_sfx.py -> series/elfahman/videos/28-cotton/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/28-cotton/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(28)
T = lambda d: np.arange(int(d * SR)) / SR
def save(n, x, peak=0.6):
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
def air(d, f0, f1, shape=1.5):
    x = noise(d); o = np.zeros_like(x); n = 16
    for k in range(n):
        a, c = int(k * len(x) / n), int((k + 1) * len(x) / n); f = f0 + (f1 - f0) * k / n; s = bp(x, f * 0.6, f * 1.6); W = np.zeros_like(x); m = int(0.012 * SR); W[a:c] = 1; W = np.convolve(W, np.ones(m) / m, 'same'); o += s * W / (np.std(s) + 1e-9)
    return o * np.sin(np.pi * T(d)[:len(o)] / d) ** shape
# soft cotton rub: the swab turns with sin(7.2 t) -> the rub's strength follows |cos(7.2 t)| (its speed)
d = 2.7; tt = T(d); x = bp(noise(d), 700, 3600) + 0.8 * bp(noise(d), 250, 800); save('rub', fade(x * (0.1 + 0.9 * np.abs(np.cos(7.2 * tt)) ** 1.5), 0.01, 0.35), 0.4)
d = 0.75; tt = T(d); x = bp(noise(d), 500, 2600); save('rubshort', fade(x * np.abs(np.sin(2 * np.pi * 1.6 * tt)) ** 1.2, 0.05, 0.2), 0.4)
# body landing: low, dull, cloth
b = np.zeros(int(0.6 * SR)); place(b, fade(sweep(95, 42, 0.34), 0.002, 0.2) * 1.5, 0); place(b, click(0.05, 90, 700) * 0.9, 0); place(b, fade(bp(noise(0.25), 200, 1400), 0.005, 0.2) * 0.22, 0.03); place(b, fade(sweep(70, 45, 0.2), 0.004, 0.1) * 0.5, 0.13); save('thud', b, 0.8)
# low air into the ear
d = 1.25; lo = np.sin(2 * np.pi * np.cumsum(70 - 26 * T(d) / d) / SR) * np.sin(np.pi * T(d) / d) ** 1.4; a = air(d, 520, 150); save('airlow', fade(a / np.abs(a).max() + 0.6 * lo, 0.02, 0.2), 0.5)
# pain: a dull heartbeat-like double pulse
b = np.zeros(int(0.5 * SR)); place(b, fade(sweep(78, 50, 0.16), 0.006, 0.09), 0); place(b, fade(sweep(66, 44, 0.18), 0.006, 0.1) * 0.7, 0.17); save('pulse', b, 0.7)
# tags: letters scatter
b = np.zeros(int(0.7 * SR))
for k in range(9): place(b, np.pad(click(0.006, 1500, 5000), (0, 600)) * (0.4 + 0.6 * rng.random()) + 0, 0.045 * k + 0.02 * rng.random()); place(b, tone(500 + 60 * (k % 4), 0.05, 60) * 0.25, 0.045 * k)
save('scatter', b, 0.45)
# small soft pop (tags, pills)
b = np.zeros(int(0.16 * SR)); place(b, fade(sweep(330, 760, 0.07), 0.003, 0.03), 0); save('tagpop', b, 0.5)
# scanner hum
d = 1.2; tt = T(d); save('scan', fade((np.sin(2 * np.pi * 210 * tt) + 0.5 * np.sin(2 * np.pi * 315 * tt) + 0.25 * np.sin(2 * np.pi * 630 * tt)) * (0.75 + 0.25 * np.sin(2 * np.pi * 8 * tt)), 0.18, 0.35), 0.4)
# soft spread of the infection: a slow low swell
d = 1.3; tt = T(d); save('swell', fade((np.sin(2 * np.pi * 92 * tt) + 0.6 * np.sin(2 * np.pi * 97.5 * tt) + 0.3 * np.sin(2 * np.pi * 184 * tt)) * np.sin(np.pi * tt / d) ** 1.2, 0.05, 0.2), 0.5)
# THE warm deep hit on حتة قطن
b = np.zeros(int(1.7 * SR)); place(b, fade(sweep(88, 52, 1.2), 0.004, 0.8) * np.exp(-T(1.2) * 2.6) * 1.6, 0)
for f, g in [(130.8, 0.5), (196, 0.4), (261.6, 0.32), (329.6, 0.2)]: place(b, fade(tone(f, 1.6, 2.7), 0.012, 0.3) * g, 0.0)
place(b, click(0.02, 100, 900) * 0.4, 0); save('warmhit', b, 0.8)
# sticky soft push
d = 0.42; tt = T(d); x = bp(noise(d), 160, 900) * np.sin(np.pi * tt / d) ** 1.3 * (0.65 + 0.35 * np.sin(2 * np.pi * 21 * tt)); save('push', fade(x / np.abs(x).max() + 0.5 * sweep(120, 80, d) * np.sin(np.pi * tt / d), 0.02, 0.1), 0.5)
# the canal closes: a low soft stop
save('close', fade(sweep(150, 62, 0.5), 0.01, 0.3) + 0.3 * fade(bp(noise(0.5), 100, 420), 0.02, 0.35), 0.5)
# towel rub
d = 1.7; tt = T(d); x = bp(noise(d), 900, 5200) + 0.5 * bp(noise(d), 300, 900); save('towel', fade(x * (0.12 + 0.88 * np.abs(np.sin(2 * np.pi * 0.95 * tt)) ** 1.4), 0.04, 0.3), 0.35)
# soft chew squeeze (canal squeezes)
save('squeeze', fade(sweep(170, 115, 0.2) * np.sin(np.pi * T(0.2) / 0.2) + 0.2 * bp(noise(0.2), 200, 900) * np.sin(np.pi * T(0.2) / 0.2), 0.01, 0.05), 0.45)
# soft ding on the check
b = np.zeros(int(0.9 * SR)); place(b, tone(880, 0.8, 6), 0); place(b, tone(1318.5, 0.8, 7) * 0.55, 0.07); save('ding', fade(b, 0.004, 0.1), 0.5)
# warm shimmer for the clean canal
b = np.zeros(int(1.4 * SR))
for k, f in enumerate([523.3, 659.3, 784, 1046.5]): place(b, fade(tone(f, 1.0, 3.5), 0.03, 0.2) * (0.6 - 0.09 * k), 0.09 * k)
save('clean', fade(b, 0.01, 0.2), 0.4)
save('sway', air(0.8, 220, 420), 0.35); save('fallair', air(0.45, 300, 900), 0.4)
print('ok', sorted(os.listdir(OUT)))
