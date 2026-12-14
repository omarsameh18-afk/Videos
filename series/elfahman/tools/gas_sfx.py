# Episode 23 sound effects, synthesized in code (0 credits). Reused from earlier episodes (also synthesized): tick, snore, pop, bubbles,
# twinkle, ding, thud, whoosh, swish.
# usage: python3 series/elfahman/tools/gas_sfx.py -> series/elfahman/videos/23-gas-heater/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/23-gas-heater/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(23)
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


# shower water: steady pink-ish spray noise with tiny droplet ticks, 4 s (loops are not needed: placed once under beat 1 / 3)
d = 4.0; x = bp(noise(d), 900, 7000) * 0.6 + bp(noise(d), 200, 900) * 0.25
for k in range(160): place(x, 0.4 * np.sin(2 * np.pi * rng.uniform(2500, 5000) * T(0.01)) * np.exp(-T(0.01) * 400), rng.uniform(0, d - 0.02))
save('shower', fade(x, 0.25, 0.6))
# soft steam hiss
x = bp(noise(1.6), 3500, 9000); env = np.minimum(1, T(1.6) / 0.25) * np.exp(-np.maximum(0, T(1.6) - 0.9) * 4); save('hiss', fade(x * env, 0.05, 0.3))
# window slam: wood/glass thump + a short glass rattle
b = np.zeros(int(0.7 * SR)); place(b, (np.sin(2 * np.pi * 90 * T(0.2)) + 0.8 * bp(noise(0.2), 150, 1500)) * np.exp(-T(0.2) * 25), 0)
for k in range(5): place(b, 0.25 * metal(3100 + 200 * k, 0.12, 40), 0.04 + 0.03 * k)
save('slam', b)
# gas "whoosh" lighting the heater (low swell + roar tail)
tt = T(1.0); x = bp(noise(1.0), 60, 700) * (np.minimum(1, tt / 0.05) * np.exp(-tt * 4)) + 0.3 * bp(noise(1.0), 300, 2500) * np.exp(-tt * 2.5)
save('gaswhoosh', fade(x, 0.005, 0.25))
# dizzy wobble tone (a sine bending up and down)
tt = T(1.2); f = 520 + 120 * np.sin(2 * np.pi * 3.2 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
save('wobble', fade(np.sin(ph) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.5 * tt)), 0.05, 0.3), 0.5)
# stamp thud (rubber stamp on paper)
b = np.zeros(int(0.4 * SR)); place(b, (np.sin(2 * np.pi * 85 * T(0.2)) + 0.6 * bp(noise(0.2), 200, 2500)) * np.exp(-T(0.2) * 30), 0); save('stamp', b)
# whoosh dive (down-sweeping band)
d = 0.7; x = noise(d); out = np.zeros_like(x); n = 10
for k in range(n):
    a_, b_ = int(k * len(x) / n), int((k + 1) * len(x) / n); f = 3000 - 2600 * (k + 0.5) / n
    out[a_:b_] = bp(x, f * 0.6, f * 1.4)[a_:b_]
save('dive', fade(out * np.sin(np.pi * T(d) / d), 0.01, 0.1))
# gulp + bubble pops
b = np.zeros(int(1.2 * SR))
for k in range(3):
    tt = T(0.1); place(b, np.sin(2 * np.pi * (220 + 260 * tt / 0.1) * tt) * np.sin(np.pi * tt / 0.1), k * 0.32)
    tt = T(0.08); place(b, 0.6 * np.sin(2 * np.pi * (900 + 1500 * tt / 0.08) * tt) * np.exp(-tt * 40), k * 0.32 + 0.14)
save('gulp', b)
# soft drain tone (slow down-glide)
tt = T(1.4); f = 660 * np.exp(-tt * 0.9); ph = 2 * np.pi * np.cumsum(f) / SR; save('drain', fade(np.sin(ph) * np.exp(-tt * 0.8), 0.05, 0.3), 0.45)
# small cough puffs (3)
b = np.zeros(int(1.0 * SR))
for k, at in enumerate([0, 0.28, 0.52]):
    tt = T(0.14); place(b, (bp(noise(0.14), 300, 2500) + 0.5 * np.sin(2 * np.pi * 160 * tt)) * np.exp(-tt * 22) * (1 - 0.2 * k), at)
save('cough', b)
# sniff (two quick inhales)
b = np.zeros(int(0.8 * SR))
for at in (0, 0.28):
    tt = T(0.2); place(b, bp(noise(0.2), 1500, 6000) * np.sin(np.pi * tt / 0.2) ** 2, at)
save('sniff', b)
# drip (water drop "plip")
tt = T(0.25); save('drip', np.sin(2 * np.pi * (700 + 1100 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 20))
# heartbeat (lub-dub x3)
b = np.zeros(int(2.2 * SR))
for k in range(3):
    for dd, a in ((0, 1), (0.22, 0.7)):
        tt = T(0.16); place(b, a * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 28), k * 0.7 + dd)
save('heart', b)
# stamp hit (bigger, for "٢٥٠×")
b = np.zeros(int(0.8 * SR)); place(b, (np.sin(2 * np.pi * 60 * T(0.5)) + 0.7 * bp(noise(0.5), 100, 3000)) * np.exp(-T(0.5) * 12), 0); save('hit', b)
# clear "ding" (flame window close-up)
tt = T(1.2); save('dingc', metal(1760, 1.2, 4), 0.55)
# ✔ ping / ⚠ buzz
tt = T(0.4); save('ping', np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 9) + 0.4 * np.sin(2 * np.pi * 1980 * tt) * np.exp(-tt * 12), 0.5)
tt = T(0.35); save('buzz', np.sign(np.sin(2 * np.pi * 140 * tt)) * 0.5 * np.exp(-tt * 4) * np.minimum(1, tt / 0.01), 0.35)
# knob click / window creak / footsteps out
b = np.zeros(int(0.2 * SR)); place(b, bp(noise(0.015), 1500, 7000) * np.exp(-T(0.015) * 250), 0); place(b, 0.6 * bp(noise(0.012), 900, 5000) * np.exp(-T(0.012) * 250), 0.05); save('knob', b)
tt = T(0.7); f = 330 + 90 * np.sin(2 * np.pi * 1.4 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
save('creak', fade(np.sign(np.sin(ph)) * 0.3 * (1 + 0.5 * np.sin(2 * np.pi * 23 * tt)) * bp(noise(0.7), 200, 3000) * 0 + np.sin(ph) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * tt)), 0.03, 0.15), 0.35)
b = np.zeros(int(1.2 * SR))
for k in range(5): place(b, (bp(noise(0.06), 100, 900) + 0.4 * bp(noise(0.06), 1500, 4000)) * np.exp(-T(0.06) * 60), k * 0.17)
save('steps', b)
# teeth chatter + wind
b = np.zeros(int(1.6 * SR))
for k in range(22): place(b, 0.5 * bp(noise(0.012), 2000, 6000) * np.exp(-T(0.012) * 300), k * 0.055 + rng.uniform(0, 0.01))
save('chatter', b)
d = 3.0; x = bp(noise(d), 200, 1400); env = 0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * T(d)); save('wind', fade(x * env, 0.4, 0.8), 0.5)
# racket "pock" + ball bounces
b = np.zeros(int(1.4 * SR)); tt = T(0.08); place(b, (np.sin(2 * np.pi * 900 * tt) + 0.6 * bp(noise(0.08), 800, 4000)) * np.exp(-tt * 70), 0)
for k, at in enumerate([0.38, 0.7, 0.92, 1.06]): place(b, (0.7 - 0.13 * k) * (np.sin(2 * np.pi * 300 * tt) + 0.3 * bp(noise(0.08), 300, 2000)) * np.exp(-tt * 60), at)
save('pock', b)
# soft light-switch click
b = np.zeros(int(0.15 * SR)); place(b, bp(noise(0.012), 1500, 7000) * np.exp(-T(0.012) * 300), 0); place(b, 0.7 * bp(noise(0.01), 800, 4000) * np.exp(-T(0.01) * 300), 0.03); save('switch', b, 0.4)
# low soft tone (very quiet, serious beats)
tt = T(3.0); x = (np.sin(2 * np.pi * 73.4 * tt) + 0.5 * np.sin(2 * np.pi * 110 * tt) + 0.2 * np.sin(2 * np.pi * 146.8 * tt)) * np.sin(np.pi * tt / 3.0) ** 1.5
save('low', x, 0.5)
# message send swoosh (up-sweep + soft blip)
d = 0.5; x = noise(d); out = np.zeros_like(x); n = 8
for k in range(n):
    a_, b_ = int(k * len(x) / n), int((k + 1) * len(x) / n); f = 800 + 3000 * (k + 0.5) / n
    out[a_:b_] = bp(x, f * 0.7, f * 1.3)[a_:b_]
out = out * np.sin(np.pi * T(d) / d); tt = T(0.12); bl = np.zeros(int(0.7 * SR)); place(bl, out, 0); place(bl, 0.5 * np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 30), 0.45)
save('send', bl)
print('ok', sorted(os.listdir(OUT)))
