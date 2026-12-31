# Episode 30 sound effects, synthesized in code (0 credits), approach of leg_sfx.py. Soft: felt, about 18 dB under the voice, no music.
# usage (repo root): python3 series/elfahman/tools/yawn_sfx.py -> videos/30-yawn/audio/sfx_mix.wav + sfx_cues.json (times from code/words.json, same formulas as code/yawn.js)
import json, subprocess, wave, numpy as np
SR = 48000; D = 'series/elfahman/videos/30-yawn/'; rng = np.random.default_rng(30); pi2 = 2 * np.pi
T = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: rng.standard_normal(int(d * SR))
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def fade(x, a=0.01, b=0.05):
    x = x.copy(); ia, ib = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if ia: x[:ia] *= np.sin(np.linspace(0, np.pi / 2, ia)) ** 2
    if ib: x[-ib:] *= np.cos(np.linspace(0, np.pi / 2, ib)) ** 2
    return x
nm = lambda x: x / (np.abs(x).max() + 1e-9)
def put(b, x, at, g=1.0):
    i = int(at * SR); n = max(0, min(len(x), len(b) - i))
    if i >= 0: b[i:i + n] += x[:n] * g
def sweep(f0, f1, d, k=1.0): tt = T(d); return np.sin(pi2 * np.cumsum(f0 + (f1 - f0) * (tt / d) ** k) / SR)
def tone(f, d, dec=0.0): tt = T(d); return np.sin(pi2 * f * tt) * np.exp(-tt * dec)
def air(d, f0, f1, shape=1.5):
    x = noise(d); o = np.zeros_like(x); n = 12
    for k in range(n):
        f = f0 + (f1 - f0) * k / (n - 1); s = bp(x, f * 0.6, f * 1.6); c = (np.arange(len(x)) / len(x) * n - k - 0.5); o += s / (s.std() + 1e-9) * np.clip(1 - np.abs(c), 0, 1)
    return nm(o * np.sin(np.pi * T(d)[:len(o)] / d) ** shape)
# ---- one-shots
def pop(f=520, d=0.09): return nm(fade(sweep(f, f * 1.9, d, .6) * np.exp(-T(d) * 32), .002, .03))
def bub(f=300, d=0.13): return nm(fade(sweep(f, f * 1.7, d, 1.6) * np.sin(np.pi * T(d) / d) ** .7, .008, .05))
def beat(d=.55, f0=92, f1=50, dec=8): e = np.exp(-T(d) * dec); return nm(fade((sweep(f0, f1, d) + .45 * sweep(2 * f0, 2 * f1, d) + .22 * sweep(3 * f0, 3 * f1, d)) * e, .008, d * .5))
def lubdub(): b = np.zeros(int(.7 * SR)); put(b, beat(.3, 86, 54, 13), 0); put(b, beat(.28, 98, 62, 16), .17, .65); return b
def tick(f=1500): b = np.zeros(int(.06 * SR)); put(b, fade(bp(noise(.012), 1500, 4500), .0006, .008), 0, .5); put(b, tone(f, .045, 100), 0, .35); return nm(b)
def bong(): d = 1.1; return nm(fade(tone(262, d, 4) + .5 * tone(393, d, 5.5) + .3 * tone(131, d, 4), .006, .4))
def hiss(d, lo=3000, hi=7500): return nm(fade(bp(noise(d), lo, hi) * np.sin(np.pi * T(d) / d) ** .8, .03, .1))
def beep(): b = np.zeros(int(.3 * SR)); put(b, fade(tone(880, .1), .008, .03), 0); put(b, fade(tone(660, .13), .008, .05), .13); return b
def stamp(): b = np.zeros(int(.35 * SR)); put(b, fade(sweep(170, 58, .3) * np.exp(-T(.3) * 13), .002, .1), 0); put(b, fade(bp(noise(.07), 300, 2200), .001, .06), 0, .22); return nm(b)
def metal(): d = .5; b = sum(g * tone(f, d, q) for f, g, q in ((1870, .5, 16), (2790, .35, 20), (4110, .2, 28), (620, .5, 22))); put(b, fade(bp(noise(.02), 900, 5000), .0005, .015), 0, .4); return nm(fade(b, .001, .2))
def glass(): d = .6; return nm(fade(tone(2350, d, 11) + .6 * tone(3620, d, 14) + .3 * tone(5240, d, 20), .001, .3))
def key(): return nm(fade(bp(noise(.03), 700 + 300 * rng.random(), 3600), .001, .025))
def charge(d=.6): tt = T(d); return nm(fade((sweep(210, 780, d) + .4 * sweep(420, 1560, d)) * (.3 + .7 * tt / d) * (.8 + .2 * np.sin(pi2 * 22 * tt)), .05, .12))
def happy(): b = np.zeros(int(.7 * SR)); [put(b, fade(tone(f, .3, 9) + .3 * tone(2 * f, .3, 12), .006, .1), i * .1) for i, f in enumerate((523, 659, 784))]; return nm(b)
def spark(): d = .5; return nm(fade(sum(tone(f, d, 9 + i * 2) for i, f in enumerate((2100, 2800, 3500))), .004, .25))
def voiced(d, f0, sh, forms, br=.12):   # animal voice: harmonics under moving formants. f0(t), sh(t) = level 0..1, forms = [(f(t), width, gain)]
    tt = T(d) / d; F = f0(tt); ph = pi2 * np.cumsum(F) / SR; o = np.zeros(len(tt))
    for h in range(1, 22): f = F * h; o += np.sin(ph * h) / h ** .7 * sum(g * np.exp(-((f - c(tt)) / w) ** 2) for c, w, g in forms)
    return nm(fade(nm(o) + br * nm(bp(noise(d), 400, 2500)[:len(o)]), .06, .15) * sh(tt))
hump = lambda c, w: (lambda x: np.exp(-((x - c) / w) ** 2))
def lion(): return voiced(1.25, lambda x: 82 + 26 * np.sin(np.pi * x), lambda x: np.sin(np.pi * x) ** .8, [(lambda x: 380 + 260 * np.sin(np.pi * x), 210, 1), (lambda x: 950 - 150 * x, 220, .35)], .16)
def dogy(): return voiced(1.0, lambda x: 430 + 330 * np.sin(np.pi * np.clip(x * 1.05, 0, 1)) ** 1.4 - 90 * x, lambda x: np.sin(np.pi * x) ** .9, [(lambda x: 900 + 400 * np.sin(np.pi * x), 420, 1), (lambda x: 2100 + 0 * x, 500, .25)], .14)
# ---- beds (seconds d)
def hum(d, f, lo=80, hi=500, w=.25): tt = T(d); return nm(nm(np.sin(pi2 * f * tt) + .6 * np.sin(pi2 * 2 * f * tt + 1) + .35 * np.sin(pi2 * 3 * f * tt + 2)) * (1 + .12 * np.sin(pi2 * 1.3 * tt)) + w * nm(bp(noise(d), lo, hi)))
def crowd(d, lo, hi, r=2.5): tt = T(d); x = bp(noise(d), lo, hi); e = .7 + .3 * np.interp(tt, np.arange(0, d + 1 / r, 1 / r), rng.random(len(np.arange(0, d + 1 / r, 1 / r)))); return nm(x * e)
def bubbles(d, rate, f0, f1):
    b = np.zeros(int(d * SR)); t = .04
    while t < d - .14: put(b, bub(f0 + (f1 - f0) * rng.random(), .08 + .07 * rng.random()), t, .5 + .5 * rng.random()); t += (.5 + rng.random()) / rate
    return b
wind = lambda d: nm(crowd(d, 350, 1300, 2) + .5 * crowd(d, 1300, 2600, 3))
# ---------------------------------------------------------------- the mix on the video's clock
W = json.load(open(D + 'code/words.json')); END = round(round((W[-1]['e'] + .15) * 60) / 60, 4)
ln = [[w for w in W if w['line'] == i] for i in range(19)]; s0 = lambda i: 0 if i == 0 else ln[i][0]['s'] - .04
at = lambda i, n: ln[i][n - 1]['s']; e0 = lambda i: s0(i + 1) if i < 18 else END
lv = lambda x: [10 * np.log10((x[i:i + 2400] ** 2).mean() + 1e-12) for i in range(0, max(1, len(x) - 2400), 480)]
vo = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + 'audio/vo.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
V = float(np.percentile([x for x in lv(vo) if x > -40], 60)); NN = round(END * SR); mix = np.zeros(NN); cues = []
def cue(t, n, x, db=0.0):   # the loudest 50 ms of a sound sits 18 dB under the voice, + db. Nothing passes END.
    x = x * 10 ** ((V - 18 + db - max(lv(np.pad(x, (0, 2400))))) / 20); i = round(t * SR); j = max(0, -i); m = min(len(x), NN - i); x = x[j:m]
    if len(x): x = x if m == len(x) + j and i + m < NN else fade(x, 0, min(.08, len(x) / SR)); mix[i + j:i + j + len(x)] += x; cues.append((round(t, 3), n, round(db, 1)))
def bed(a, b, n, f, db=-5, fi=.12, fo=.15): cue(a - .04, n, fade(f(b - a + .1), fi, fo), db)
inn, out = s0(1), s0(18)
# 1 the hook: a soft breath in, air into the night sky
cue(at(0, 8) - .1, 'breath', air(.9, 700, 1500, 1.1), -2); cue(inn - .55, 'air', air(.75, 300, 900), 1)
# 2 the clock
a, b = s0(1), e0(1); d = b - a; t = a + .1
while t < b - .05: cue(t, 'tick', tick(1500 if int(round((t - a) / .25)) % 2 else 1250), -1); t += .25
for c in range(1, 10): cue(a + (c - 1) / 9.4 * (d - .25), 'pop', pop(430 + 38 * c), 1)
# 3 the lab
bed(s0(2), at(2, 6) - .1, 'lab', lambda d: bubbles(d, 9, 240, 520), -3)
cue(s0(2) + .25, 'pop', pop(480), 0); cue(s0(2) + 1.0, 'pop', pop(600), 0); cue(at(2, 6) - .1, 'bong', bong(), 3)
# 4 the womb
cue(at(3, 6) - .06, 'heart', lubdub(), 5); bed(at(3, 6) - .06, e0(3), 'womb', lambda d: bubbles(d, 4, 130, 260), -4)
# 5 fish, snake, scanner, lion
bed(s0(4), at(4, 3) - .05, 'fish', lambda d: bubbles(d, 12, 330, 700), -1); cue(at(4, 3), 'hiss', hiss(.55), -2)
s3, s4 = at(4, 5) - .05, at(4, 9) - .05; bed(s3, s4, 'scan', lambda d: hum(d, 150, 200, 700, .1), -4)
for i in range(23): cue(s3 + .15 + i / 23 * (s4 - s3 - .45), 'spine', tick(900 + 45 * i), -4)
cue(s4 - .02, 'lion', lion(), 3)
# 6 oxygen
t = s0(5) + .15
while t < at(5, 4) + .15: cue(t, 'beep', beep(), -2); t += .62
cue(at(5, 7) - .1, 'fill', air(max(.8, at(5, 9) + .3 - at(5, 7) + .1), 450, 1500, .9), 1)
# 7 wrong
cue(at(6, 4) - .02, 'stamp', stamp(), 6)
# 8 oxygen from the tank
bed(s0(7), e0(7), 'o2', lambda d: crowd(d, 2500, 6500, 3), -6, .2, .25)
# 9 heat, the tunnel, the brain
h = at(8, 4) - .12; bed(s0(8), h + .42, 'heat', lambda d: hum(d, 98, 100, 420, .3), -3); cue(h + .1, 'tunnel', air(1.15, 320, 1100, 1.2), 2); g2 = h + 1.02; cue(g2, 'pulse', beat(.9, 96, 52, 5), 5)
# 10 cold air; the pulse slows down while the blue climbs
bed(at(9, 3) - .1, e0(9), 'wind', wind, -3, .35, .3); t, gp = s0(9) + .05, .55
while t < e0(9) - .2: cue(t, 'pulse', beat(.5, 92, 52, 8), 2); t += gp; gp *= 1.22
for q in (3, 5, 6, 9): cue(at(9, q) + .1, 'ice', spark(), -5)
# 11 the car, the radiator
h = at(10, 5) - .08; bed(s0(10), h, 'engine', lambda d: hum(d, 62, 90, 700, .35), -2); bed(s0(10), h, 'fan', lambda d: crowd(d, 500, 1500, 9), -7); cue(h + .1, 'metal', metal(), 1)
# 12 the keyboard, then the lecture hall
h = at(11, 6) - .08; t = s0(11) + .12
while t < h - .1: cue(t, 'key', key(), -3); t += .1 + .13 * rng.random() + (.22 if rng.random() < .15 else 0)
bed(h, e0(11), 'hall', lambda d: crowd(d, 180, 900, 4), -7, .2, .2)
# 13 the stadium
bed(s0(12), e0(12), 'stadium', lambda d: nm(crowd(d, 300, 1100, 2) + .5 * crowd(d, 1100, 2600, 3)), -5, .25, .25); cue(at(12, 8) - .15, 'charge', charge(), 1)
# 14 a wave of pops running outwards, same formula as the picture
h = at(13, 6) - .05; R = sorted({round(float(np.hypot(q * 236 + (118 if r % 2 else 0), 210 + r * 232 - 674)), 1) for r in range(6) for q in range(-2, 3)})
for D_ in R: cue(h + D_ / 1150, 'pop', pop(max(300, 700 - D_ * .32)), 1 - D_ / 260)
# 15 the bus
bed(s0(14), e0(14), 'bus', lambda d: hum(d, 72, 90, 380, .4), -3, .2, .2)
# 16 the café
bed(s0(15), e0(15), 'cafe', lambda d: crowd(d, 220, 1200, 5), -8, .2, .2); cue(s0(15) + .12, 'pop', pop(500), 0); cue(at(15, 3), 'glass', glass(), -3)
# 17 bubbles and the child
t = s0(16) + .3
while t < at(16, 6) - .5: cue(t, 'soap', pop(700 + 400 * rng.random(), .06), -3); t += .4 + .35 * rng.random()
cue(at(16, 6) - .35, 'happy', happy(), -1); [cue(at(16, 6) + q, 'soap', pop(800 + 300 * rng.random(), .06), -3) for q in (.55, 1.0) if at(16, 6) + q < e0(16)]
# 18 the dog, then air on the flight out
cue(at(17, 4), 'dog', dogy(), 3); cue(out - .55, 'air', air(.95, 280, 850), 1)
with wave.open(D + 'audio/sfx_mix.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump(sorted(cues), open(D + 'audio/sfx_cues.json', 'w'), ensure_ascii=False)
print('voice %.1f dB; %d cues; END %.3f; mix peak %.1f dBFS' % (V, len(cues), END, 20 * np.log10(np.abs(mix).max())))
print('loudest 50 ms of the mix vs voice, dB, per line:', ' '.join('%d:%.0f' % (i + 1, max(lv(mix[int(s0(i) * SR):int(e0(i) * SR)])) - V) for i in range(19)))
