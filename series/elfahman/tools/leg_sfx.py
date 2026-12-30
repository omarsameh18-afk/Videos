# Episode 29 sound effects, synthesized in code (0 credits), same approach as cotton_sfx.py. Soft: felt, not heard over the voice.
# usage: python3 series/elfahman/tools/leg_sfx.py -> series/elfahman/videos/29-leg/audio/sfx/*.wav
import os, wave, numpy as np
SR = 48000; OUT = 'series/elfahman/videos/29-leg/audio/sfx/'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(29)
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
# soft shoe tap: rubber heel on the floor
b = np.zeros(int(0.16 * SR)); place(b, fade(bp(noise(0.05), 250, 1500), 0.001, 0.045) * np.exp(-T(0.05) * 70) * 2.2, 0); place(b, fade(sweep(150, 85, 0.11), 0.002, 0.07) * np.exp(-T(0.11) * 28) * 0.9, 0); save('tap', b, 0.5)
# lub-dub with a few overtones so a phone speaker still carries it
def beat(d, f0, f1, dec): e = np.exp(-T(d) * dec); return fade((sweep(f0, f1, d) + 0.45 * sweep(2 * f0, 2 * f1, d) + 0.22 * sweep(3 * f0, 3 * f1, d)) * e, 0.006, d * 0.5)
b = np.zeros(int(0.34 * SR)); place(b, beat(0.16, 82, 52, 16), 0); place(b, beat(0.14, 96, 62, 20) * 0.65, 0.13); save('lubdub', b, 0.6)
# one warm deep beat for the reveal
b = np.zeros(int(0.9 * SR)); place(b, beat(0.75, 92, 50, 5), 0); place(b, fade(tone(196, 0.8, 5) + 0.6 * tone(294, 0.8, 6), 0.012, 0.3) * 0.22, 0); save('deep', b, 0.75)
save('air', air(1.45, 260, 520), 0.35)                      # the flight
save('flow', fade(air(1.5, 900, 260) + 0.3 * sweep(170, 95, 1.5) * np.sin(np.pi * T(1.5) / 1.5), 0.05, 0.4), 0.35)   # blood runs down
d = 0.95; tt = T(d); f = 150 + 130 * np.sin(np.pi * np.minimum(1, tt / d)) ** 1.1; save('lift', fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 1.4 + 0.12 * air(d, 300, 500), 0.03, 0.2), 0.4)   # rises, falls back
d = 0.42; tt = T(d); x = bp(noise(d), 140, 800) * np.sin(np.pi * tt / d) ** 1.3 * (0.65 + 0.35 * np.sin(2 * np.pi * 19 * tt)); save('squeeze', fade(x / np.abs(x).max() + 0.6 * sweep(125, 78, d) * np.sin(np.pi * tt / d), 0.02, 0.1), 0.5)
save('up', air(0.6, 280, 1500, 1.2), 0.4)                    # the shot upwards
b = np.zeros(int(0.4 * SR)); place(b, fade(sweep(210, 88, 0.16), 0.004, 0.09), 0); place(b, fade(bp(noise(0.12), 300, 1300), 0.004, 0.09) * 0.16, 0.01); place(b, fade(sweep(130, 66, 0.22), 0.01, 0.14) * 0.5, 0.05); save('valve', b, 0.55)   # soft wet close, no metal
d = 2.4; tt = T(d); x = np.zeros(len(tt))
for k in range(16): place(x, fade(sweep(190 + 14 * k, 250 + 16 * k, 0.09), 0.01, 0.05) * (0.3 + 0.25 * rng.random()), 0.13 * k + 0.05 * rng.random())
x += 0.7 * sweep(78, 118, d) * (0.4 + 0.6 * tt / d); save('fill', fade(x, 0.25, 0.4), 0.4)     # slow filling
d = 0.75; tt = T(d); g = np.zeros(len(tt)); p = 0.0
while p < d - 0.03: place(g, fade(bp(noise(0.012), 380, 1700), 0.0008, 0.009), p); p += 0.011 + 0.02 * abs(np.sin(5 * p)) + 0.004 * rng.random()
save('creak', fade(g * np.sin(np.pi * tt / d) ** 0.8, 0.02, 0.15), 0.4)      # leather
b = np.zeros(int(0.06 * SR)); place(b, click(0.012, 1700, 4600), 0); place(b, tone(1250, 0.04, 110) * 0.22, 0); save('tick', b, 0.4)
save('dull', fade((sweep(118, 88, 0.9) + 0.4 * tone(176, 0.9, 2)) * np.exp(-T(0.9) * 3), 0.01, 0.35), 0.5)
print('ok', sorted(os.listdir(OUT)))

# ---------------------------------------------------------------- the mix: one file on the video's clock (out/t29.json from code/dump29.mjs), about 18 dB under the voice
# level of a sound = its loudest 50 ms, put 18 dB under the voice's own (60th percentile of its 50 ms windows), + the dB of its cue. Tails that pass END wrap to the start (loop).
import json, subprocess
D = 'series/elfahman/videos/29-leg/'; J = json.load(open('out/t29.json')); K, F, END, W = J['T'], J['F'], J['END'], J['words']
at = lambda line, n=0: [w for w in W if w['line'] == line - 1][n]['s']
sm = lambda t, a, b: (lambda u: u * u * u * (u * (6 * u - 15) + 10))(min(1, max(0, (t - a) / (b - a))))
lv = lambda x: [10 * np.log10((x[i:i + 2400] ** 2).mean() + 1e-12) for i in range(0, max(1, len(x) - 2400), 480)]
vo = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + 'audio/vo.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
V = float(np.percentile([x for x in lv(vo) if x > -40], 60)); S, base = {}, {}
for n in os.listdir(OUT):
    w = wave.open(OUT + n); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; S[n[:-4]] = x; base[n[:-4]] = V - 18 - max(lv(np.pad(x, (0, 2400))))
NN = round(END * SR); mix = np.zeros(NN); cues = []
def cue(t, n, db=0.0, g=1.0):
    if g < 0.02: return
    x = S[n] * 10 ** ((base[n] + db) / 20) * g; i = np.arange(len(x)) + round(t * SR); np.add.at(mix, i % NN, x); cues.append((round(t, 3), n, round(db + 20 * np.log10(g), 1)))
N = round(F * END); land, top = [(k + 0.5) / F for k in range(N)], [k / F for k in range(N)]      # heel down: down(t) = 1 · heel up, calf squeezed: k / F
TAP, HB = 0, 3
run = lambda t: 1 - sm(t, at(2, 1), at(2, 2) + 0.35)
for t in land:
    if t < at(2, 2) + 0.3: cue(t, 'tap', TAP, run(t))                                               # 1-2: dies away on "ساكتة"
    if K['c9'] <= t < K['c11']: cue(t, 'tap', TAP - 5 if t < K['legs'] - 0.2 or t > at(9, 11) else TAP - 1)   # 9: the free leg
    if t >= K['c13']: cue(t, 'tap', TAP, min(1, 0.6 + (t - K['c13']) * 0.5))                         # 13 = the hook
for t in top:
    if t < at(2, 1): cue(t, 'lubdub', HB)
    if K['c13'] <= t: cue(t, 'lubdub', HB, min(1, 0.6 + (t - K['c13']) * 0.5))
    if at(12, 2) - 0.05 <= t < K['c13']: cue(t, 'lubdub', HB)                                       # 12: the heart returns on "بتتهز"
t, gap, g = at(2, 1) + 0.12, 0.40, 1.0
while t < at(2, 6) - 0.05: cue(t, 'lubdub', HB, g); t += gap; gap *= 1.28; g *= 0.74                 # 2: slower, softer, then nothing on "بينام"
cue(K['in0'], 'air', 0)
cue(at(3, 5) - 0.05, 'flow', 1)                                                                     # 3: down, on "بينزل"
cue(at(4, 2), 'lift', 0); cue(at(4, 6) - 0.05, 'lift', -2)                                          # 4: two tries
for n in (2, 6, 7): cue(at(5, n), 'deep', 8 if n == 2 else 6)                                       # 5: سمانة · قلبك · التاني
cue(K['lift'], 'squeeze', 0); cue(K['sq'], 'squeeze', 3); cue(K['jump'] - 0.06, 'up', 2)            # 6
cue(K['shut'] + 0.02, 'valve', 4)                                                                   # 7
cue(K['pool'] - 0.1, 'fill', 0); cue(K['tight'] - 0.05, 'creak', 1)                                 # 8
t = K['hrs'] - 0.1
while t < K['legs'] - 0.02: cue(t, 'tick', -1); t += 0.085                                          # 9: three hours
cue(at(11, 4) - 0.02, 'dull', 3)                                                                    # 11: "ورمت"
cue(K['out0'], 'air', -3)
with wave.open(D + 'audio/sfx_mix.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump(sorted(cues), open(D + 'audio/sfx_cues.json', 'w'), ensure_ascii=False)
print('voice %.1f dB; %d cues; mix peak %.1f dBFS' % (V, len(cues), 20 * np.log10(np.abs(mix).max())))
L = lambda a, b: 10 * np.log10((mix[int(a * SR):int(b * SR)] ** 2).mean() + 1e-12) - V
print('mix vs voice per line, dB:', ' '.join('%d:%.0f' % (l, L(at(l), at(l + 1) if l < 13 else END)) for l in range(1, 14)), '| silence after بينام: %.0f' % L(at(2, 6) + 0.25, at(2, 8)))
