# Episode 22 sound effects, synthesized in code (0 credits). Reused from earlier episodes (also synthesized): tick, snore, pop, bubbles,
# twinkle, ding, thud, whoosh, swish.
# usage: python3 series/elfahman/tools/rice_sfx.py -> series/elfahman/videos/22-leftover-rice/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/22-leftover-rice/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(22)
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

# pot lid clink (aluminium): two light metallic taps
b = np.zeros(int(0.6 * SR)); place(b, metal(1650, 0.5, 14), 0); place(b, 0.6 * metal(1720, 0.4, 18), 0.11); save('lid', fade(b, 0.001, 0.05))
# soft steam hiss
x = bp(noise(1.6), 3500, 9000); env = np.minimum(1, T(1.6) / 0.25) * np.exp(-np.maximum(0, T(1.6) - 0.9) * 4); save('hiss', fade(x * env, 0.05, 0.3))
# light switch click
b = np.zeros(int(0.15 * SR)); place(b, bp(noise(0.012), 1500, 7000) * np.exp(-T(0.012) * 300), 0); place(b, 0.7 * bp(noise(0.01), 800, 4000) * np.exp(-T(0.01) * 300), 0.03); save('switch', b)
# gas burner "fwoomp": low noise swell then a soft roar tail
tt = T(1.2); x = bp(noise(1.2), 60, 700) * (np.minimum(1, tt / 0.06) * np.exp(-tt * 3.5)) + 0.3 * bp(noise(1.2), 300, 2500) * np.exp(-tt * 2)
save('fwoomp', fade(x, 0.005, 0.3))
# boiling bubbles: many short low "blubs" over 2.6 s
d = 2.6; b = np.zeros(int(d * SR))
for k in range(70):
    f0 = rng.uniform(180, 420); dd = rng.uniform(0.04, 0.09); t0 = T(dd)
    place(b, np.sin(2 * np.pi * (f0 + 500 * t0 / dd) * t0) * np.sin(np.pi * t0 / dd) * rng.uniform(0.3, 1), rng.uniform(0, d - 0.1))
b += 0.15 * bp(noise(d), 200, 1200)
save('boil', fade(b, 0.15, 0.4))
# whoosh dive (down-sweeping band)
d = 0.7; x = noise(d); out = np.zeros_like(x); n = 10
for k in range(n):
    a_, b_ = int(k * len(x) / n), int((k + 1) * len(x) / n); f = 3000 - 2600 * (k + 0.5) / n
    out[a_:b_] = bp(x, f * 0.6, f * 1.4)[a_:b_]
save('dive', fade(out * np.sin(np.pi * T(d) / d), 0.01, 0.1))
# armour crack: a sharp crack + two small metallic pings
b = np.zeros(int(0.7 * SR)); place(b, bp(noise(0.05), 1200, 9000) * np.exp(-T(0.05) * 90), 0); place(b, 0.6 * bp(noise(0.03), 800, 6000) * np.exp(-T(0.03) * 120), 0.06)
place(b, 0.35 * metal(2400, 0.4, 16), 0.02); place(b, 0.25 * metal(2900, 0.3, 20), 0.12); save('armor', b)
# split: a soft high "pop"
tt = T(0.12); save('split', np.sin(2 * np.pi * (900 + 1400 * tt / 0.12) * tt) * np.exp(-tt * 40))
# small march drum (4 snare-ish hits + a low tom)
b = np.zeros(int(1.2 * SR))
for k, at in enumerate([0, 0.18, 0.36, 0.54]):
    place(b, (bp(noise(0.12), 1500, 6000) * 0.7 + 0.8 * np.sin(2 * np.pi * 190 * T(0.12))) * np.exp(-T(0.12) * 35) * (0.7 + 0.1 * k), at)
place(b, np.sin(2 * np.pi * 110 * T(0.3)) * np.exp(-T(0.3) * 12), 0.72); save('march', b)
# drip (water drop "plip")
tt = T(0.25); save('drip', np.sin(2 * np.pi * (700 + 1100 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 20))
# microwave hum (mains hum + fan noise) 2.4 s
tt = T(2.4); x = 0.6 * np.sin(2 * np.pi * 100 * tt) + 0.3 * np.sin(2 * np.pi * 200 * tt) + 0.25 * bp(noise(2.4), 300, 1500)
save('hum', fade(x, 0.1, 0.25))
# sniff (two quick inhales)
b = np.zeros(int(0.8 * SR))
for at in (0, 0.28):
    tt = T(0.2); place(b, bp(noise(0.2), 1500, 6000) * np.sin(np.pi * tt / 0.2) ** 2, at)
save('sniff', b)
# quick footsteps (6 soft steps)
b = np.zeros(int(1.3 * SR))
for k in range(6):
    place(b, (bp(noise(0.06), 100, 900) + 0.4 * bp(noise(0.06), 1500, 4000)) * np.exp(-T(0.06) * 60), k * 0.19)
save('steps', b)
# low soft tone (very quiet, serious beats): a sine pad on D2/A2 with a slow swell, 3 s
tt = T(3.0); x = (np.sin(2 * np.pi * 73.4 * tt) + 0.5 * np.sin(2 * np.pi * 110 * tt) + 0.2 * np.sin(2 * np.pi * 146.8 * tt)) * np.sin(np.pi * tt / 3.0) ** 1.5
save('low', x, 0.5)
# alarm clock ring (short bell trill, 1.1 s)
tt = T(1.1); x = metal(2200, 1.1, 1.5) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * tt)))
save('alarm', fade(x, 0.005, 0.2))
# fridge door close: soft thump + rubber seal
b = np.zeros(int(0.6 * SR)); place(b, (np.sin(2 * np.pi * 70 * T(0.25)) + 0.5 * bp(noise(0.25), 80, 600)) * np.exp(-T(0.25) * 18), 0)
place(b, 0.25 * bp(noise(0.08), 1500, 5000) * np.exp(-T(0.08) * 40), 0.02); save('fridge', b)
# message send swoosh (up-sweep + soft blip)
d = 0.5; x = noise(d); out = np.zeros_like(x); n = 8
for k in range(n):
    a_, b_ = int(k * len(x) / n), int((k + 1) * len(x) / n); f = 800 + 3000 * (k + 0.5) / n
    out[a_:b_] = bp(x, f * 0.7, f * 1.3)[a_:b_]
out = out * np.sin(np.pi * T(d) / d); tt = T(0.12); bl = np.zeros(int(0.7 * SR)); place(bl, out, 0); place(bl, 0.5 * np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 30), 0.45)
save('send', bl)
print('ok', sorted(os.listdir(OUT)))
