"""Long-form demo v2 audio: voice + added pauses, synthesized music bed, ticking clock, heartbeat, sting and SFX, final mix.

python3 longform/tools/build_audio_v2.py longform/algiers-v2            # full build
python3 longform/tools/build_audio_v2.py longform/algiers-v2 --timing   # only src/words.json + src/env.json

Reads  audio/take1.mp3, audio/take1.words.json, plan.audio.json, src/cues.json
Writes audio/vo.wav, audio/music.wav, audio/sfx.wav, audio/mix.wav, src/words.json, src/env.json
Every sound except the voice is generated here (0 credits, nothing downloaded).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

SR = 48000
D = Path(sys.argv[1]).resolve()
TIMING_ONLY = '--timing' in sys.argv
plan = json.loads((D / 'plan.audio.json').read_text())
rng = np.random.default_rng(11)


def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def save(p, x, ch=1):
    x = np.clip(x, -1, 1).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', str(ch), str(p)],
                   input=x.tobytes(), check=True)


# ---------------------------------------------------------------- voice + pauses (silence inserted inside measured gaps)
take = load(D / 'audio/take1.mp3')
words = json.loads((D / 'audio/take1.words.json').read_text())
cuts = sorted(plan['pauses'], key=lambda c: c['at'])
lead = plan.get('lead', 0)
parts, prev = [np.zeros(int(lead * SR))], 0
for c in cuts:
    i = int(c['at'] * SR)
    parts += [take[prev:i], np.zeros(int(c['add'] * SR))]
    prev = i
parts += [take[prev:], np.zeros(int((plan['tail'] + plan['black']) * SR))]
vo = np.concatenate(parts)


def shift(t):
    return t + lead + sum(c['add'] for c in cuts if c['at'] <= t)


out = [{'i': w['i'], 'text': w['text'], 'start': round(shift(w['start']), 3), 'end': round(shift(w['end']), 3)} for w in words]
dur = round(len(vo) / SR, 3)
black_at = round(dur - plan['black'], 3)
(D / 'src').mkdir(exist_ok=True)
(D / 'src/words.json').write_text(json.dumps({'duration': dur, 'black_at': black_at, 'words': out}, ensure_ascii=False, indent=0))
hop = SR // 30
fr = len(vo) // hop
lv = np.array([np.sqrt(np.mean(vo[k * hop:(k + 1) * hop] ** 2)) for k in range(fr)])
lv = np.clip(lv / (np.percentile(lv[lv > 1e-4], 95) + 1e-9), 0, 1)
(D / 'src/env.json').write_text(json.dumps([round(float(x), 3) for x in lv]))
print(f'duration {dur:.2f}s, black from {black_at:.2f}s')
if TIMING_ONLY:
    sys.exit(0)
save(D / 'audio/vo.wav', vo)

cues = json.loads((D / 'src/cues.json').read_text())
WS = {w['i']: w['start'] for w in out}
WE = {w['i']: w['end'] for w in out}


def at(c):  # cue = [word index, offset] or {"end": index, "off": x}
    if isinstance(c, dict):
        return WE[c['end']] + c.get('off', 0)
    return WS[c[0]] + (c[1] if len(c) > 1 else 0)


N = len(vo)
t = np.arange(N) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)


def lp(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** (2 * order)), len(x))


def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1 / np.sqrt(1 + (f / hi) ** 4) * (1 - 1 / np.sqrt(1 + (f / lo) ** 4))
    return np.fft.irfft(X * H, len(x))


def put(buf, s, x, g=1.0):
    i = int(s * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]; i = 0
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += g * x[:n]


def env_ar(n, a, r):
    e = np.ones(n); na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    return e * np.exp(-np.arange(n) / (r * SR))


sting_t = at(cues['sting'])
drop0, drop1 = at(cues['music_drop'][0]), at(cues['music_drop'][1])
build_t = at(cues['heartbeat_start'])
day0, day1 = at(cues['daylight'][0]), at(cues['daylight'][1])
creak_t = at(cues['creak'])

# ---------------------------------------------------------------- music: D minor suspense bed
music = np.zeros(N)
saw = lambda f: 2 * ((t * f) % 1) - 1
drone = sum(saw(hz(n) * (1 + d)) for n in (38, 45) for d in (-0.003, 0.003)) / 4
music += 0.5 * lp(drone, 380) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 9.0))
beat = 60 / 84
motif = [62, 65, 69, 72, 69, 65, 64, 65]
for k in range(int(dur / (beat * 2))):
    s = k * beat * 2 + beat * 0.5
    note = motif[k % len(motif)] + (-2 if s > drop1 and (k // 8) % 2 else 0)
    n = int(1.4 * SR); tt = np.arange(n) / SR
    tone = np.sin(2 * np.pi * hz(note) * tt) + 0.35 * np.sin(2 * np.pi * hz(note) * 4 * tt) * np.exp(-tt * 18)
    put(music, s, 0.13 * tone * env_ar(n, 0.004, 0.45))
# daylight (cows): the night bed thins out and a bright major figure plays instead
day = np.clip((t - day0) / 0.05, 0, 1) * np.clip((day1 + 0.8 - t) / 0.8, 0, 1)
music *= 1 - 0.75 * day
for k, n_ in enumerate([74, 78, 81, 86]):
    n = int(1.2 * SR); tt = np.arange(n) / SR
    put(music, sting_t + 0.9 + k * 0.16, 0.11 * np.sin(2 * np.pi * hz(n_) * tt) * env_ar(n, 0.003, 0.35))
# drop under "هو اللي هيدفع التمن" (the ticking takes over)
g = np.ones(N)
a, b = int(drop0 * SR), int(drop1 * SR)
g[a:a + int(0.3 * SR)] = np.linspace(1, 0.12, int(0.3 * SR)); g[a + int(0.3 * SR):b] = 0.12
g[b:b + int(0.6 * SR)] = np.linspace(0.12, 1, int(0.6 * SR))
music *= g
# duck into the sting
d = np.ones(N); a, b = int((sting_t - 0.6) * SR), int(sting_t * SR)
d[a:b] = np.linspace(1, 0.15, b - a); c = int((sting_t + 2.2) * SR); d[b:c] = np.linspace(0.15, 1, c - b)
music *= d
# sting: boom + dissonant stab, noise swell into it
n = int(3.5 * SR); tt = np.arange(n) / SR
boom = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-tt * 6) + 32) / SR) * np.exp(-tt * 2.2)
stab = sum(np.sin(2 * np.pi * hz(m) * tt) for m in (74, 75, 81)) / 3 * np.exp(-tt * 1.6)
put(music, sting_t, 0.9 * boom + 0.35 * stab)
rn = int(0.7 * SR)
put(music, sting_t - 0.7, 0.25 * lp(rng.standard_normal(rn), 3000) * np.linspace(0, 1, rn) ** 3)
# the end: music thins under the last line and is cut dead at the black
fade = np.clip((creak_t + 0.2 - t) / 2.5, 0.25, 1)
music *= fade
music[int(black_at * SR):] = 0
music /= np.max(np.abs(music)) + 1e-9
save(D / 'audio/music.wav', 0.8 * music)

# ---------------------------------------------------------------- SFX bus
sfx = np.zeros(N)
# ticking clock (tick / tock), low, from frame 1 to the black; louder under the guard push, ducked in daylight
tick_n = int(0.05 * SR); tt = np.arange(tick_n) / SR
tick = bp(rng.standard_normal(tick_n), 1800, 5000) * np.exp(-tt * 140) + 0.6 * np.sin(2 * np.pi * 1150 * tt) * np.exp(-tt * 90)
tock = bp(rng.standard_normal(tick_n), 900, 3000) * np.exp(-tt * 140) + 0.6 * np.sin(2 * np.pi * 820 * tt) * np.exp(-tt * 90)
k = 0; s = 0.0
while s < black_at - 0.1:
    lvl = 0.10
    if drop0 - 0.2 <= s <= drop1: lvl = 0.30
    if day0 <= s <= day1 + 0.6: lvl = 0.0
    put(sfx, s, (tick if k % 2 == 0 else tock) * lvl)
    k += 1; s += 0.5
# heartbeat: from "جملة هتغيّر كل حاجة", speeding up to the end (72 -> 128 bpm)
def lubdub():
    out_ = np.zeros(int(0.6 * SR))
    for off, amp in ((0.0, 1.0), (0.17, 0.7)):
        n = int(0.22 * SR); tt = np.arange(n) / SR
        f = 48 * np.exp(-tt * 8) + 38
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18) * amp
        i = int(off * SR); out_[i:i + n] += x
    return out_
hb = lubdub(); s = build_t
while s < black_at - 0.3:
    k = (s - build_t) / max(1e-6, black_at - build_t)
    lvl = 0.55 + 0.45 * k
    if day0 <= s <= day1: lvl = 0
    put(sfx, s, hb * lvl)
    s += 60 / (72 + 56 * k ** 1.3)


def whoosh(len_s=0.38):
    n = int(len_s * SR); tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    sweep = np.zeros(n)
    for j, fc in enumerate(np.linspace(400, 2600, 8)):
        seg = slice(j * n // 8, (j + 1) * n // 8)
        sweep[seg] = 1
    y = bp(x, 300, 3200)
    e = np.sin(np.pi * np.clip(tt / len_s, 0, 1)) ** 2
    return y * e / (np.max(np.abs(y * e)) + 1e-9)
for c in cues['whoosh']:
    put(sfx, at(c) - 0.12, 0.33 * whoosh())
# glass clink
for c in cues['clink']:
    n = int(0.6 * SR); tt = np.arange(n) / SR
    x = sum(a_ * np.sin(2 * np.pi * f_ * tt) * np.exp(-tt * r_) for f_, a_, r_ in ((2730, 1, 9), (4120, 0.6, 12), (5650, 0.35, 16)))
    x += 0.4 * bp(rng.standard_normal(n), 3000, 9000) * np.exp(-tt * 200)
    put(sfx, at(c), 0.22 * x / np.max(np.abs(x)))
    put(sfx, at(c) + 0.07, 0.12 * x / np.max(np.abs(x)))
# tea pour (inside the bank): filtered noise with gurgle
for c in cues.get('pour', []):
    n = int(1.4 * SR); tt = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 700, 2600) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt)) * np.clip(tt / 0.1, 0, 1) * np.clip((1.4 - tt) / 0.3, 0, 1)
    put(sfx, at(c), 0.09 * x / np.max(np.abs(x)))
# door closing (match cut) and calendar thud
def thump(f0=60, r=9, n_s=0.4):
    n = int(n_s * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(f0 * 1.6 * np.exp(-tt * 12) + f0) / SR) * np.exp(-tt * r)
for c in cues['door']:
    put(sfx, at(c), 0.55 * thump(70, 10))
    n = int(0.05 * SR); put(sfx, at(c) + 0.06, 0.18 * bp(rng.standard_normal(n), 2000, 6000) * np.exp(-np.arange(n) / SR * 80))
for c in cues['thud']:
    put(sfx, at(c), 0.7 * thump(52, 7, 0.6))
for c in cues['tear']:
    n = int(0.09 * SR)
    put(sfx, at(c), 0.16 * bp(rng.standard_normal(n), 1500, 7000) * np.exp(-np.arange(n) / SR * 30))
# footsteps (the four on the pavement)
for c in cues.get('steps', []):
    s0, s1, every = at(c[0]), at(c[1]), c[2]
    s = s0
    while s < s1:
        n = int(0.08 * SR); tt = np.arange(n) / SR
        put(sfx, s, 0.07 * (lp(rng.standard_normal(n), 900) * np.exp(-tt * 60)))
        s += every
# door-handle creak at the very end: latch click + irregular pulse train through two resonances
n = int(1.0 * SR); x = np.zeros(n); pos = 0.0
while pos < 0.95:
    i = int(pos * SR); m = int(0.03 * SR); tt = np.arange(m) / SR
    p = (np.sin(2 * np.pi * 820 * tt) + 0.6 * np.sin(2 * np.pi * 1530 * tt) + 0.3 * np.sin(2 * np.pi * 2900 * tt)) * np.exp(-tt * 160)
    x[i:i + m] += p[: max(0, min(m, n - i))] * (0.6 + 0.4 * rng.random())
    pos += 1 / (28 + 22 * np.sin(np.pi * pos) + 8 * rng.random())
x *= np.clip(np.arange(n) / (0.08 * SR), 0, 1)
m = int(0.03 * SR)
x[:m] += 0.8 * bp(rng.standard_normal(m), 2500, 8000) * np.exp(-np.arange(m) / SR * 120)
put(sfx, creak_t, 0.42 * x / np.max(np.abs(x)))
sfx[int(black_at * SR):] = 0
save(D / 'audio/sfx.wav', sfx)


# ---------------------------------------------------------------- mix: voice -16 LUFS, music plan dB under the voice, SFX at fixed gain
def lufs(p):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(p), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex('{'):])['input_i'])


gv = -16 - lufs(D / 'audio/vo.wav')
gm = -16 + plan['music_db'] - lufs(D / 'audio/music.wav')
gs = gv - 2.0  # synthesized SFX are scaled against the voice gain
pre = D / 'audio/premix.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(D / 'audio/vo.wav'), '-i', str(D / 'audio/music.wav'), '-i', str(D / 'audio/sfx.wav'),
                '-filter_complex', f'[0]volume={gv}dB[v];[1]volume={gm}dB[m];[2]volume={gs}dB[s];[v][m][s]amix=inputs=3:normalize=0:duration=first[o]',
                '-map', '[o]', '-c:a', 'pcm_f32le', str(pre)], check=True)
gx = -14 - lufs(pre)
for _ in range(3):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', f'volume={gx}dB,alimiter=limit=0.84:level=disabled:attack=2:release=60',
                    '-ar', str(SR), '-ac', '2', str(D / 'audio/mix.wav')], check=True)
    err = -14 - lufs(D / 'audio/mix.wav')
    if abs(err) < 0.3:
        break
    gx += err
pre.unlink()
# the last 0.5 s is digital silence (hard cut to black)
mix = load(D / 'audio/mix.wav'); mix[int(black_at * SR):] = 0
save(D / 'audio/mix.wav', mix, ch=2)
print(f'voice {gv:+.1f} dB, music {gm:+.1f} dB (music {plan["music_db"]} dB under the voice), sfx {gs:+.1f} dB, mix {gx:+.1f} dB')
print(f'sting {sting_t:.2f}s  heartbeat {build_t:.2f}s  creak {creak_t:.2f}s  black {black_at:.2f}s')
