# Episode 26 sound effects, synthesized in code (0 credits). Reused unchanged: #25 bell, page, low, tick, send, cpop; #24 stamp;
# series library: pop, whoosh, swish, step, gulp, ding, twinkle. No explosion / fire / crash sounds.
# usage: python3 series/elfahman/tools/fuel_sfx.py -> series/elfahman/videos/26-fuel-week/audio/sfx/*.wav
import os, shutil, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/26-fuel-week/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(26)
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
def tone(f, d, dec=0.0, wave_='sin'):
    tt = T(d); ph = 2 * np.pi * f * tt
    x = np.sin(ph) if wave_ == 'sin' else np.sign(np.sin(ph)) * 0.6 + 0.4 * np.sin(ph)
    return x * np.exp(-tt * dec)
for src, n in [('25-eyes-2050', 'bell'), ('25-eyes-2050', 'page'), ('25-eyes-2050', 'low'), ('25-eyes-2050', 'tick'), ('25-eyes-2050', 'send'),
               ('25-eyes-2050', 'cpop'), ('24-hitchhiker-thumb', 'stamp')]:
    shutil.copy(f'series/elfahman/videos/{src}/audio/sfx/{n}.wav', OUT + n + '.wav')
# 1 pump beep + low error buzz
b = np.zeros(int(0.9 * SR)); place(b, fade(tone(1760, 0.09), 0.003, 0.02) * 0.6, 0); place(b, fade(tone(1760, 0.09), 0.003, 0.02) * 0.6, 0.15)
place(b, fade(bp(tone(110, 0.45, 0, 'sq'), 60, 900), 0.01, 0.08) * 0.8, 0.33); save('pumpbuzz', b, 0.6)
# 2 far car horns (two soft detuned honks, low-passed)
b = np.zeros(int(1.4 * SR))
for at, f in [(0, 392), (0.5, 349), (0.7, 415)]:
    h = fade(tone(f, 0.3, 0, 'sq') + tone(f * 1.26, 0.3, 0, 'sq'), 0.02, 0.06); place(b, bp(h, 150, 1200) * 0.5, at)
save('horns', b, 0.5)
# 3 sad empty-pump "beep-beep" (falling)
b = np.zeros(int(0.7 * SR)); place(b, fade(tone(880, 0.16), 0.004, 0.04), 0); place(b, fade(tone(660, 0.26), 0.004, 0.08), 0.22); save('sadbeep', b, 0.55)
# 4 door thud + dust puff
tt = T(0.35); th = (np.sin(2 * np.pi * 70 * tt) + 0.5 * bp(noise(0.35), 80, 500)) * np.exp(-tt * 18)
pf = bp(noise(0.5), 400, 3000) * np.sin(np.pi * T(0.5) / 0.5) ** 2 * 0.25
b = np.zeros(int(0.8 * SR)); place(b, th, 0); place(b, pf, 0.12); save('doorthud', b, 0.65)
# 5 wind over an empty street (swelling band noise)
d = 2.6; x = noise(d); o = np.zeros_like(x)
for k in range(20):
    a_, b_ = int(k * len(x) / 20), int((k + 1) * len(x) / 20); f = 500 + 500 * np.sin(k * 0.7)
    o[a_:b_] = bp(x, f * 0.7, f * 1.5)[a_:b_]
save('wind', fade(o * np.sin(np.pi * T(d) / d), 0.2, 0.4), 0.45)
# 6 truck stopping (low engine winding down + air-brake hiss) and a thin whistle through the shelves
tt = T(1.1); eng = bp(np.sin(2 * np.pi * np.cumsum(60 - 30 * tt / 1.1) / SR) + 0.4 * noise(1.1), 40, 500) * (1 - tt / 1.1)
b = np.zeros(int(1.5 * SR)); place(b, eng, 0); place(b, fade(bp(noise(0.45), 2500, 8000), 0.01, 0.2) * 0.3, 1.0); save('truckstop', b, 0.55)
tt = T(1.2); f = 1300 + 250 * np.sin(2 * np.pi * 0.9 * tt); wh = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + bp(noise(1.2), 900, 2200) * 0.6
save('whistle', fade(wh * np.sin(np.pi * tt / 1.2), 0.1, 0.2), 0.4)
# 7 soft bag "flops" (3)
b = np.zeros(int(1.0 * SR))
for i, at in enumerate([0, 0.22, 0.42]):
    tt = T(0.18); place(b, (bp(noise(0.18), 100, 900) + 0.4 * np.sin(2 * np.pi * (95 - i * 10) * tt)) * np.exp(-tt * 30), at)
save('flops', b, 0.6)
# 8 generator rumble that sputters (chugging, then gaps)
d = 2.4; tt = T(d); chug = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * tt))) * bp(noise(d) + np.sin(2 * np.pi * 48 * tt), 35, 400)
gate = np.ones_like(tt)
for a, e in [(1.5, 1.62), (1.8, 1.98), (2.1, 2.4)]: gate[(tt > a) & (tt < e)] = 0.08
gate = np.convolve(gate, np.ones(400) / 400, 'same'); save('genrumble', fade(chug * gate, 0.15, 0.2), 0.5)
# 9 squeaky small bike (two squeaks)
b = np.zeros(int(0.9 * SR))
for at in [0, 0.42]:
    d = 0.18; tt = T(d); sq = np.sin(2 * np.pi * np.cumsum(1900 + 700 * np.sin(np.pi * tt / d)) / SR) * np.sin(np.pi * tt / d); place(b, sq * 0.5, at)
save('squeak', b, 0.4)
# 11 film-reel click (fast clicks) + soft thud on the year
b = np.zeros(int(0.8 * SR))
for k in range(8): place(b, bp(noise(0.006), 2000, 7000) * np.exp(-T(0.006) * 500) * 0.6, k * 0.045)
tt = T(0.4); place(b, (np.sin(2 * np.pi * 80 * tt) + 0.3 * bp(noise(0.4), 60, 300)) * np.exp(-tt * 12), 0.38); save('filmthud', b, 0.6)
# 12 keyboard clicks and a valve squeak
b = np.zeros(int(1.0 * SR)); t0 = 0
for k in range(9):
    t0 += 0.06 + 0.06 * rng.random(); place(b, bp(noise(0.012), 1500, 6000) * np.exp(-T(0.012) * 300) * (0.5 + 0.5 * rng.random()), t0)
save('keys', b, 0.5)
d = 0.5; tt = T(d); save('valve', fade(np.sin(2 * np.pi * np.cumsum(700 - 300 * tt / d + 40 * np.sin(2 * np.pi * 23 * tt)) / SR) * 0.6 + bp(noise(d), 600, 2000) * 0.3, 0.02, 0.1), 0.45)
# 13 small "off" click
b = np.zeros(int(0.2 * SR)); place(b, bp(noise(0.01), 1000, 5000) * np.exp(-T(0.01) * 300), 0); place(b, fade(tone(300, 0.1), 0.002, 0.06) * 0.5, 0.005); save('offclick', b, 0.45)
# 14 phone ping
b = np.zeros(int(0.7 * SR)); place(b, tone(1318, 0.5, 8) * 0.6, 0); place(b, tone(1760, 0.5, 8) * 0.5, 0.09); save('ping', b, 0.55)
# 16 fuel-light ding (soft low two-tone)
b = np.zeros(int(0.8 * SR)); place(b, tone(988, 0.6, 7), 0); place(b, tone(740, 0.6, 7) * 0.8, 0.14); save('fueldin', b, 0.5)
print('ok', sorted(os.listdir(OUT)))
# ---- v2 fix round (appended; the files above are unchanged): 7 a truck engine that coughs twice and dies, 9 a tiny comic "tok" (knee on chin)
b = np.zeros(int(1.6 * SR))
for k, at in enumerate([0, 0.34]):
    tt = T(0.26); place(b, bp(noise(0.26) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * tt))) + np.sin(2 * np.pi * 52 * tt), 40, 700) * np.exp(-tt * 9) * (1 - 0.3 * k), at)
tt = T(0.9); place(b, bp(np.sin(2 * np.pi * np.cumsum(55 - 35 * tt / 0.9) / SR) + 0.3 * noise(0.9), 30, 400) * (1 - tt / 0.9) ** 2 * 0.7, 0.66)
save('cough', b, 0.55)
tt = T(0.12); save('tok', (np.sin(2 * np.pi * 820 * tt) + 0.6 * np.sin(2 * np.pi * 1640 * tt)) * np.exp(-tt * 55) + bp(noise(0.12), 1500, 5000) * np.exp(-tt * 300) * 0.3, 0.5)
