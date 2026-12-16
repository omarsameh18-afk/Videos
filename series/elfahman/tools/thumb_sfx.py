# Episode 24 sound effects, synthesized in code (0 credits). Reused from earlier episodes (also synthesized): tick, snore, pop, bubbles,
# twinkle, ding, thud, whoosh, swish.
# usage: python3 series/elfahman/tools/thumb_sfx.py -> series/elfahman/videos/24-hitchhiker-thumb/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/24-hitchhiker-thumb/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(24)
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


# message send swoosh (up-sweep + soft blip)
d = 0.5; x = noise(d); out = np.zeros_like(x); n = 8
for k in range(n):
    a_, b_ = int(k * len(x) / n), int((k + 1) * len(x) / n); f = 800 + 3000 * (k + 0.5) / n
    out[a_:b_] = bp(x, f * 0.7, f * 1.3)[a_:b_]
out = out * np.sin(np.pi * T(d) / d); tt = T(0.12); bl = np.zeros(int(0.7 * SR)); place(bl, out, 0); place(bl, 0.5 * np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 30), 0.45)
save('send', bl)
def sweep(f0, f1, d, shape=lambda u: u):
    tt = T(d); f = f0 + (f1 - f0) * shape(tt / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
# 1 soft rubbery stretch (a gliding, slightly wobbly low tone, like a rubber band slowly pulled)
tt = T(0.6); x = sweep(180, 330, 0.6) * (1 + 0.25 * np.sin(2 * np.pi * 18 * tt)); save('stretch', fade(x * np.sin(np.pi * tt / 0.6) ** 0.7, 0.02, 0.1), 0.5)
# 2 small tick
b = np.zeros(int(0.12 * SR)); place(b, bp(noise(0.01), 2500, 8000) * np.exp(-T(0.01) * 300), 0); save('tick', b, 0.45)
# 3 tiny creak + spring back (boing)
tt = T(0.35); cr = np.sin(2 * np.pi * np.cumsum(300 + 80 * np.sin(2 * np.pi * 37 * tt)) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 29 * tt))
b = np.zeros(int(1.0 * SR)); place(b, fade(cr, 0.02, 0.08) * 0.6, 0)
tt = T(0.45); place(b, np.sin(2 * np.pi * np.cumsum(320 + 140 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 6)) / SR) * np.exp(-tt * 7), 0.36); save('creakspring', b, 0.5)
# 4 metal "ting" (the hook)
save('ting', metal(2350, 1.2, 5), 0.5)
# 5 bright chime (three soft bell notes)
b = np.zeros(int(1.6 * SR))
for k, f in enumerate([1568, 1976, 2349]): place(b, metal(f, 1.2, 4.5) * 0.7, k * 0.09)
save('chime', b, 0.5)
# 6 car passing + short brake + car door
d = 2.0; tt = T(d); x = bp(noise(d), 80, 900) * np.exp(-((tt - 0.8) / 0.45) ** 2) + 0.4 * sweep(140, 95, d) * np.exp(-((tt - 0.8) / 0.4) ** 2)
place(x, 0.35 * sweep(2600, 2200, 0.35) * np.sin(np.pi * T(0.35) / 0.35) * (1 + 0.4 * np.sin(2 * np.pi * 50 * T(0.35))), 1.0)
place(x, (np.sin(2 * np.pi * 110 * T(0.15)) + 0.6 * bp(noise(0.15), 300, 2500)) * np.exp(-T(0.15) * 35) * 0.8, 1.6); save('car', fade(x, 0.2, 0.1), 0.6)
# 7 comic pop (cork)
tt = T(0.25); x = sweep(500, 1400, 0.25, lambda u: np.sqrt(u)) * np.exp(-tt * 18); b = np.zeros(int(0.4 * SR)); place(b, bp(noise(0.02), 500, 4000) * np.exp(-T(0.02) * 200), 0); place(b, x, 0.005); save('cpop', b, 0.55)
# 8 soft "hmm" tone (two gentle low notes, curious)
b = np.zeros(int(1.0 * SR))
for k, f in enumerate([330, 392]): tt = T(0.45); place(b, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * np.sin(np.pi * tt / 0.45), k * 0.4)
save('hmm', b, 0.4)
# 9 stamp + ding
b = np.zeros(int(0.4 * SR)); place(b, (np.sin(2 * np.pi * 85 * T(0.2)) + 0.6 * bp(noise(0.2), 200, 2500)) * np.exp(-T(0.2) * 30), 0); save('stamp', b)
save('ding', metal(1760, 1.2, 4), 0.55)
# 10 puzzle click that misses (a hollow plastic click + a little wobble)
b = np.zeros(int(0.5 * SR)); place(b, bp(noise(0.012), 1200, 5000) * np.exp(-T(0.012) * 260), 0); place(b, 0.4 * sweep(600, 420, 0.25) * np.exp(-T(0.25) * 12), 0.03); save('click', b, 0.5)
# 11 record-like soft stop (a short down-glide, soft, no scratch)
tt = T(0.5); save('recstop', fade(sweep(520, 110, 0.5, lambda u: u ** 0.6) * (1 - tt / 0.5), 0.01, 0.05), 0.4)
# 12 flat tap
b = np.zeros(int(0.2 * SR)); place(b, (np.sin(2 * np.pi * 180 * T(0.08)) + 0.5 * bp(noise(0.08), 300, 2000)) * np.exp(-T(0.08) * 45), 0); save('tap', b, 0.5)
# 13 one low soft tone
tt = T(1.6); save('low', fade((np.sin(2 * np.pi * 98 * tt) + 0.3 * np.sin(2 * np.pi * 147 * tt)) * np.minimum(1, tt / 0.2) * np.exp(-tt * 1.2), 0.05, 0.4), 0.45)
# 14 wooden thud (the door lands)
b = np.zeros(int(0.6 * SR)); place(b, (np.sin(2 * np.pi * 70 * T(0.35)) + 0.5 * bp(noise(0.35), 120, 900)) * np.exp(-T(0.35) * 14), 0); save('woodthud', b, 0.6)
# 15 door creak + rubber bump
tt = T(0.7); cr = np.sin(2 * np.pi * np.cumsum(240 + 70 * np.sin(2 * np.pi * 2.3 * tt) + 40 * np.sin(2 * np.pi * 41 * tt)) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 27 * tt))
save('doorcreak', fade(cr, 0.05, 0.15), 0.35)
b = np.zeros(int(0.4 * SR)); place(b, (np.sin(2 * np.pi * 95 * T(0.15)) * 1.0 + 0.4 * sweep(260, 160, 0.15)) * np.exp(-T(0.15) * 25), 0); save('bump', b, 0.55)
# 16 fast door swing + wide satisfying whoosh
d = 0.8; x = noise(d); out = np.zeros_like(x); n = 12
for k in range(n):
    a_, b_ = int(k * len(x) / n), int((k + 1) * len(x) / n); f = 500 + 2200 * (k + 0.5) / n
    out[a_:b_] = bp(x, f * 0.6, f * 1.4)[a_:b_]
save('wide', fade(out * np.sin(np.pi * T(d) / d) ** 0.6, 0.01, 0.15), 0.6)
# 17 rubber bounce (two little boings)
b = np.zeros(int(0.9 * SR))
for k in range(2): tt = T(0.3); place(b, np.sin(2 * np.pi * np.cumsum(260 + 220 * np.exp(-tt * 14)) / SR) * np.exp(-tt * 9) * (1 - 0.35 * k), k * 0.3)
save('bounce', b, 0.5)
# 18 send swoosh = 'send' above
