"""Long-form demo audio: voice with added pauses, synthesized music bed + sting, final mix.

python3 longform/tools/build_audio.py longform/algiers-demo
Reads  audio/take1.mp3, audio/take1.words.json, plan.audio.json
Writes audio/vo.wav, audio/music.wav, audio/mix.wav, src/words.json (word times on the final timeline)
All sound is generated here (0 credits, no outside music).
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

SR = 48000
D = Path(sys.argv[1]).resolve()
plan = json.loads((D / "plan.audio.json").read_text())


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def save(p, x):
    x = np.clip(x, -1, 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(p)],
                   input=x.tobytes(), check=True)


# ---- voice: insert silence at the cut points (cut sits in measured silence between two words)
take = load(D / "audio/take1.mp3")
words = json.loads((D / "audio/take1.words.json").read_text())
cuts = sorted(plan["pauses"], key=lambda c: c["at"])
parts, prev = [], 0
for c in cuts:
    i = int(c["at"] * SR)
    parts += [take[prev:i], np.zeros(int(c["add"] * SR))]
    prev = i
parts += [take[prev:], np.zeros(int(plan["tail"] * SR))]
vo = np.concatenate(parts)
lead = int(plan.get("lead", 0) * SR)
vo = np.concatenate([np.zeros(lead), vo])


def shift(t):
    return t + plan.get("lead", 0) + sum(c["add"] for c in cuts if c["at"] <= t)


out = [{"i": w["i"], "text": w["text"], "start": round(shift(w["start"]), 3), "end": round(shift(w["end"]), 3)} for w in words]
dur = len(vo) / SR
save(D / "audio/vo.wav", vo)
(D / "src").mkdir(exist_ok=True)
(D / "src/words.json").write_text(json.dumps({"duration": round(dur, 3), "words": out}, ensure_ascii=False, indent=0))

# ---- music: D minor suspense bed (drone + soft pulse + sparse plucks), sting on the cue word
t = np.arange(int(dur * SR)) / SR
rng = np.random.default_rng(7)


def env_ar(n, a, r):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.arange(n) / (r * SR))
    return e


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s; y[i] = s
    return y


def lp_fast(x, fc, passes=2):
    # one-pole low-pass via cumulative filter in chunks (vectorised approximation using FFT)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1 / np.sqrt(1 + (f / fc) ** (2 * passes))
    return np.fft.irfft(X * H, len(x))


hz = lambda n: 440 * 2 ** ((n - 69) / 12)
music = np.zeros_like(t)
sting_t = shift(plan["sting_at"])
chap_t = shift(plan["chapter_at"])
end_t = shift(plan["end_card_at"])

# drone: D2 + A2 detuned saws, low-passed, slow swell
saw = lambda f, ph=0: 2 * ((t * f + ph) % 1) - 1
drone = sum(saw(hz(n) * (1 + d)) for n in (38, 45) for d in (-0.003, 0.003)) / 4
drone = lp_fast(drone, 380) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 9.0))
# chord colour by section: before the sting D minor, after it Bb then back to D minor for the build
music += 0.5 * drone

# pulse: soft low "heartbeat" every beat at 84 bpm, stronger in the final build
beat = 60 / 84
for k in range(int(dur / beat)):
    s = k * beat
    if s > end_t + 1.0: break
    n = int(0.35 * SR); i = int(s * SR)
    if i + n > len(t): break
    tt = np.arange(n) / SR
    f = 55 * np.exp(-tt * 9) + 42
    hit = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 11)
    lvl = 0.22 if s < sting_t else (0.12 if s < shift(plan["build_at"]) else 0.3)
    if (k % 2) == 1: lvl *= 0.55
    music[i:i + n] += lvl * hit

# plucks: sparse D-minor motif (marimba-ish), every half bar
motif = [62, 65, 69, 72, 69, 65, 64, 65]
for k in range(int(dur / (beat * 2))):
    s = k * beat * 2 + beat * 0.5
    if s > end_t: break
    note = motif[k % len(motif)] + (0 if s < chap_t else -2 if (k // 8) % 2 else 0)
    n = int(1.4 * SR); i = int(s * SR)
    if i + n > len(t): break
    tt = np.arange(n) / SR
    tone = (np.sin(2 * np.pi * hz(note) * tt) + 0.35 * np.sin(2 * np.pi * hz(note) * 4 * tt) * np.exp(-tt * 18))
    music[i:i + n] += 0.13 * tone * env_ar(n, 0.004, 0.45)

# music dips out just before the sting, comes back after it
duck = np.ones_like(t)
a, b = int((sting_t - 0.6) * SR), int((sting_t) * SR)
duck[a:b] = np.linspace(1, 0.15, b - a)
c = int((sting_t + 2.2) * SR)
duck[b:c] = np.linspace(0.15, 1, c - b)
music *= duck

# sting: low boom + bright dissonant stab + noise swell into it
n = int(3.5 * SR); i = int(sting_t * SR); tt = np.arange(n) / SR
boom = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-tt * 6) + 32) / SR) * np.exp(-tt * 2.2)
stab = sum(np.sin(2 * np.pi * hz(m) * tt) for m in (74, 75, 81)) / 3 * np.exp(-tt * 1.6)
sting = 0.9 * boom + 0.35 * stab
music[i:i + n] += sting[: len(music) - i]
rn = int(0.7 * SR); r0 = i - rn
noise = lp_fast(rng.standard_normal(rn), 3000) * np.linspace(0, 1, rn) ** 3
music[r0:i] += 0.25 * noise

# ending: everything fades into one held low D under the end card
fade = np.ones_like(t)
e0 = int(end_t * SR)
fade[e0:] = np.exp(-np.arange(len(t) - e0) / (1.2 * SR))
music *= fade
held = np.sin(2 * np.pi * hz(38) * t) * 0.35 * np.clip((t - end_t) / 0.3, 0, 1) * np.exp(-np.clip(t - end_t, 0, None) / 2.0)
music += held
music[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
music /= np.max(np.abs(music)) + 1e-9
save(D / "audio/music.wav", 0.8 * music)

# ---- mix (linear gains, no dynamic loudnorm, so nothing is trimmed): voice -16 LUFS, music at plan gain
# relative to the voice, then the whole mix to -14 LUFS with a -1.5 dBTP limiter
def lufs(p):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", str(p), "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex("{"):])["input_i"])


gv = -16 - lufs(D / "audio/vo.wav")
gm = -16 + plan["music_db"] - lufs(D / "audio/music.wav")
pre = D / "audio/premix.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(D / "audio/vo.wav"), "-i", str(D / "audio/music.wav"), "-filter_complex",
                f"[0]volume={gv}dB[v];[1]volume={gm}dB[m];[v][m]amix=inputs=2:normalize=0:duration=first[o]",
                "-map", "[o]", "-c:a", "pcm_f32le", str(pre)], check=True)
gx = -14 - lufs(pre)
for _ in range(3):  # the limiter lowers loudness a little: correct and redo
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(pre), "-af", f"volume={gx}dB,alimiter=limit=0.84:level=disabled:attack=2:release=60",
                    "-ar", str(SR), "-ac", "2", str(D / "audio/mix.wav")], check=True)
    err = -14 - lufs(D / "audio/mix.wav")
    if abs(err) < 0.3: break
    gx += err
pre.unlink()
print(f"voice {gv:+.1f} dB, music {gm:+.1f} dB, mix {gx:+.1f} dB")
print(f"duration {dur:.2f}s  sting {sting_t:.2f}s  chapter {chap_t:.2f}s  end card {end_t:.2f}s")

# ---- lip-flap level envelope, 30 fps, 0..1 (for الفهمان's mouth when he is on screen)
hop = SR // 30
fr = len(vo) // hop
lv = np.array([np.sqrt(np.mean(vo[k * hop:(k + 1) * hop] ** 2)) for k in range(fr)])
lv = np.clip(lv / (np.percentile(lv[lv > 1e-4], 95) + 1e-9), 0, 1)
(D / "src/env.json").write_text(json.dumps([round(float(x), 3) for x in lv]))
