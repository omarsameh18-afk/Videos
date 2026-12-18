# Episode 25 sound effects, synthesized in code (0 credits). Reused from earlier episodes (also synthesized): tick, snore, pop, bubbles,
# twinkle, ding, thud, whoosh, swish.
# usage: python3 series/elfahman/tools/eyes_sfx.py -> series/elfahman/videos/25-eyes-2050/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/25-eyes-2050/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(25)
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
def metal(f, d, dec=10):
    tt = T(d); return sum(a * np.sin(2 * np.pi * f * m * tt) for a, m in [(1, 1), (0.6, 1.47), (0.4, 2.09), (0.25, 2.76)]) * np.exp(-tt * dec)

def sweep(f0, f1, d, shape=lambda u: u):
    tt = T(d); f = f0 + (f1 - f0) * shape(tt / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
# (chime, send, cpop, low, tick, doorcreak, bounce are #24's files, copied unchanged)
# glasses pop: soft round pop (short up-chirp + click), and a lighter / quicker one for the Korea row
for n, d, f0, f1, pk in [('gpop', 0.14, 380, 900, 0.55), ('gpop2', 0.08, 600, 1300, 0.4)]:
    tt = T(d); x = sweep(f0, f1, d, lambda u: np.sqrt(u)) * np.exp(-tt * (28 if d > 0.1 else 45))
    b = np.zeros(int((d + 0.08) * SR)); place(b, bp(noise(0.008), 1500, 6000) * np.exp(-T(0.008) * 400) * 0.4, 0); place(b, x, 0.002); save(n, b, pk)
# globe whoosh (band-swept noise) and a low soft thud
d = 0.7; x = noise(d); o = np.zeros_like(x)
for k in range(10):
    a_, b_ = int(k * len(x) / 10), int((k + 1) * len(x) / 10); f = 300 + 1800 * np.sin(np.pi * (k + 0.5) / 10)
    o[a_:b_] = bp(x, f * 0.6, f * 1.4)[a_:b_]
save('gwhoosh', fade(o * np.sin(np.pi * T(d) / d), 0.02, 0.1), 0.5)
tt = T(0.5); save('lowthud', (np.sin(2 * np.pi * np.cumsum(90 - 40 * tt) / SR) + 0.3 * bp(noise(0.5), 60, 400)) * np.exp(-tt * 9), 0.6)
# phone notification blip (two soft sine notes)
b = np.zeros(int(0.45 * SR))
for k, f in enumerate([1175, 1568]): tt = T(0.16); place(b, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 22), k * 0.11)
save('blip', b, 0.45)
# quick snatch swoosh (short down-sweep noise) and a small sad "awww" tone (descending soft voice-like tone)
d = 0.25; x = noise(d); o = np.zeros_like(x)
for k in range(6):
    a_, b_ = int(k * len(x) / 6), int((k + 1) * len(x) / 6); f = 3500 - 2600 * (k + 0.5) / 6
    o[a_:b_] = bp(x, f * 0.7, f * 1.3)[a_:b_]
save('snatch', fade(o * np.sin(np.pi * T(d) / d) ** 0.5, 0.005, 0.05), 0.5)
tt = T(0.8); f = 520 - 200 * (tt / 0.8) ** 1.3; ph = np.cumsum(f) / SR
x = (np.sin(2 * np.pi * ph) + 0.45 * np.sin(4 * np.pi * ph) + 0.2 * np.sin(6 * np.pi * ph)) * (1 + 0.15 * np.sin(2 * np.pi * 5.5 * tt))
save('aww', fade(x * np.sin(np.pi * tt / 0.8) ** 0.6, 0.03, 0.15), 0.4)
# glass-crack tick (two bright short ticks + tiny tinkle)
b = np.zeros(int(0.5 * SR))
for k, at in enumerate([0, 0.045]): place(b, bp(noise(0.012), 2500, 9000) * np.exp(-T(0.012) * 300) * (1 - 0.3 * k), at)
tt = T(0.3); place(b, 0.25 * (np.sin(2 * np.pi * 4200 * tt) + np.sin(2 * np.pi * 5300 * tt)) * np.exp(-tt * 25), 0.06); save('crack', b, 0.5)
# page turn (soft filtered noise flick) + soft room hum (low warm drone, 2.6 s)
d = 0.35; tt = T(d); save('page', fade(bp(noise(d), 1200, 6000) * np.exp(-((tt - 0.12) / 0.07) ** 2) + 0.3 * bp(noise(d), 300, 1200) * np.exp(-((tt - 0.15) / 0.1) ** 2), 0.005, 0.05), 0.4)
d = 2.6; tt = T(d); save('hum', fade(np.sin(2 * np.pi * 110 * tt) + 0.5 * np.sin(2 * np.pi * 165 * tt) + 0.2 * np.sin(2 * np.pi * 220 * tt), 0.5, 0.8), 0.35)
# soft blur whoosh (very soft, low band)
d = 0.6; tt = T(d); save('blur', fade(bp(noise(d), 200, 1500) * np.sin(np.pi * tt / d) ** 2, 0.02, 0.1), 0.35)
# schoolyard bell (short, friendly: a few fast strikes of a small bell)
b = np.zeros(int(1.2 * SR))
for k in range(5):
    tt = T(0.5); place(b, sum(a * np.sin(2 * np.pi * 1850 * m * tt) for a, m in [(1, 1), (0.5, 2.0), (0.3, 2.9)]) * np.exp(-tt * 9) * (0.7 + 0.3 * (k % 2)), k * 0.08)
save('bell', fade(b, 0.001, 0.3), 0.45)
print('ok', sorted(os.listdir(OUT)))
