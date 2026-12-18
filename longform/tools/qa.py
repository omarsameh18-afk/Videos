"""Final-render QA for a long-form video.
python3 longform/tools/qa.py <video.mp4> <voice.txt> <outdir> [--every 3] [--freeze 1.0]
Writes: contact sheet (1 frame / N s), silence + freeze report, loudness, faster-whisper transcript and word diffs vs the voice text.
"""
import difflib, json, re, subprocess, sys
from pathlib import Path

video, voice, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
every = float(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 3.0
freeze_d = float(sys.argv[sys.argv.index('--freeze') + 1]) if '--freeze' in sys.argv else 1.0
out.mkdir(parents=True, exist_ok=True)
run = lambda c: subprocess.run(c, capture_output=True, text=True)
dur = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).stdout)
rep = {'duration': round(dur, 2)}
v = json.loads(run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', video]).stdout)['streams']
rep['streams'] = [{k: s.get(k) for k in ('codec_name', 'width', 'height', 'r_frame_rate', 'pix_fmt', 'sample_rate', 'channels')} for s in v]

# contact sheet
frames = []
t = 0.0
while t < dur:
    f = out / f'cs_{t:06.1f}.png'
    run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', video, '-frames:v', '1', '-vf', 'scale=640:-1', str(f)])
    frames.append(f); t += every
from PIL import Image, ImageDraw, ImageFont
ims = [Image.open(f) for f in frames]
cols = 6; rows = (len(ims) + cols - 1) // cols; tw, th = ims[0].size
S = Image.new('RGB', (cols * tw, rows * (th + 26)), (18, 18, 22)); d = ImageDraw.Draw(S)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
for k, (im, f) in enumerate(zip(ims, frames)):
    x, y = (k % cols) * tw, (k // cols) * (th + 26)
    S.paste(im, (x, y + 26)); d.text((x + 6, y + 2), f.stem[3:] + 's', fill=(255, 210, 63), font=font)
S.save(out / 'contact_sheet.png'); [f.unlink() for f in frames]

# silence (audio under -45 dBFS for 0.8 s+) and freezes (picture unchanged for 1 s+)
s = run(['ffmpeg', '-i', video, '-af', 'silencedetect=noise=-45dB:d=0.8', '-f', 'null', '-']).stderr
rep['silences'] = [(float(a), float(b)) for a, b in re.findall(r'silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)', s)]
s = run(['ffmpeg', '-i', video, '-vf', f'freezedetect=n=0.002:d={freeze_d}', '-map', '0:v', '-f', 'null', '-']).stderr
st = re.findall(r'freeze_start: ([\d.]+)', s); en = re.findall(r'freeze_end: ([\d.]+)', s)
rep['freezes'] = [(float(a), float(en[i]) if i < len(en) else round(dur, 2)) for i, a in enumerate(st)]
s = run(['ffmpeg', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
summ = s[s.rindex('Summary:'):]
rep['loudness'] = {'integrated_LUFS': float(re.search(r'I:\s+(-?[\d.]+)', summ).group(1)),
                   'LRA': float(re.search(r'LRA:\s+(-?[\d.]+)', summ).group(1)),
                   'true_peak_dBFS': float(re.search(r'Peak:\s+(-?[\d.]+)', summ).group(1))}

# transcript vs voice text
import numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
m = WhisperModel('medium', device='cpu', compute_type='int8')
segs, _ = m.transcribe(np.frombuffer(raw, np.float32), language='ar', word_timestamps=True, beam_size=5)
hyp = [{'w': w.word.strip(), 's': round(w.start, 2)} for sg in segs for w in sg.words]
(out / 'whisper.json').write_text(json.dumps(hyp, ensure_ascii=False, indent=0))


def norm(x):
    x = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', x)          # tashkeel, tatweel
    x = re.sub(r'[إأآٱ]', 'ا', x).replace('ى', 'ي').replace('ة', 'ه').replace('ؤ', 'و').replace('ئ', 'ي')
    return re.sub(r'[^\w]', '', x)


NUM = {'2000': ['الفين'], '32': ['اتنين', 'وتلاتين'], '14': ['اربعتاشر']}
ref = [norm(w) for w in Path(voice).read_text().split() if norm(w)]
hw = []
for h in hyp:
    n = norm(h['w'])
    hw += NUM.get(n, [n]) if n else []
sm = difflib.SequenceMatcher(a=ref, b=hw, autojunk=False)
diffs = [{'op': op, 'script': ' '.join(ref[a:b]), 'heard': ' '.join(hw[c:d])} for op, a, b, c, d in sm.get_opcodes() if op != 'equal']
rep['whisper'] = {'ref_words': len(ref), 'heard_words': len(hw), 'match_ratio': round(sm.ratio(), 3), 'diffs': diffs,
                  'text': ' '.join(h['w'] for h in hyp)}
(out / 'qa.json').write_text(json.dumps(rep, ensure_ascii=False, indent=1))
print(json.dumps({k: rep[k] for k in rep if k != 'whisper'}, ensure_ascii=False))
print('whisper match', rep['whisper']['match_ratio'], len(diffs), 'diffs')
for x in diffs: print(' ', x)
