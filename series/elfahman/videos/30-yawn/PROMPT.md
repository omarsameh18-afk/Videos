# Short #30 "الفهمان": yawning. Full brief for Claude Code

Work straight through without asking anything. Report at the end. The whole picture is ALREADY DRAWN AND CHECKED in code (`code/yawn.js`). You make the voice, put its real word times in, add the sound, render ONCE, check, push. NO new pictures, NO redesign, NO Remotion, NO extra text on screen. Publish nothing. If something cannot be done as written, STOP and report before spending or rendering.

## 0. Start
1. Repo omarsameh18-afk/Videos, else STOP. Work from `claude/elfahman-30-yawn-kit`. D = `series/elfahman/videos/30-yawn/`.
2. `pip install playwright faster-whisper opencv-python-headless numpy`. The browser: any installed chrome; if none, `python3 -m playwright install chromium`.
3. `python3 D/code/render30.py stills out/s.png 0.34 0 1:.5 2:.4 2:.95 3:.2 3:.85 4:.55 4:.95 5:.9 6:.9 7:.9 8:.2 8:.7 8:.95 9:.6 9:1 10:.5 10:.95 11:.97 12:.95 13:.95 14:.6 15:.95 16:.9 17:.75 18:.9` and look at it: this is the approved look.

## 1. Fixed by Omar
- Cartoon, clean lines, one boy as the hero of the whole video. الفهمان is seen only in lines 1 and 19, in his normal pointing pose, and he NEVER yawns.
- Hook card complete from frame 0. Flights: line 1 ends in the night sky of the big card; line 9 goes into the boy's mouth, through the tunnel, to the brain; line 18 ends in the dog's mouth. Most yawns are hidden behind a hand on purpose: Omar does not want an open mouth in every shot. Never add one. The last line runs into the first.
- `script.txt` = captions, exact. 19 lines, 160 words. Never change a word.

## 2. Voice
ElevenLabs voice XFkxnO6GgzVSxqEN2NVq, eleven_v4, the same settings as Episode 29 (`images/elfahman/credits.md`), generations_count 1. Send `voice.txt` exactly. Tags in [ ] are never spoken or captioned. A full, clear, normal talking voice, a friend telling you something funny about your own body. No whisper, no advert tone. Line 1 in one go. The last "مِن" stays open, as if the sentence goes on.
- PRE-TEST lines 1, 2, 8, 10, 11, 14, 17, 18, 19. Cut each line out alone and transcribe it with local faster-whisper "medium" (free).
- Must be heard: te-TTAA-web / bi-te-TTAA-web, double t (never "titawwab" or "tatawub") · yet-TAW-bu (8) · mo-KHAK (9, 10, 11) · bo'-'ak, glottal stop (10) · rad-ya-TEER (11) · bi-YE3-di = "spreads", not "bi-3ad-di" (14) · yet-3E-du and yet-3E-di (17, 18) · et-TAW-bt (19).
- A wrong word: change only its phonetic spelling in the voice text and retest that line, twice at most. Captions never change.
- Then ONE full take. Transcribe EVERY line alone. A wrong line: regenerate that line alone and splice it.
- CREDITS: read the balance first, estimate before each call. The two pictures already cost 550 (in_hot.jpg = generation xZ4YL9TVuUpaLTumEEA6, in_mouth.jpg = Sy9DCEEIRdainLqX3mIf, 275 each, gpt-image-2.5-sunburst). HARD CAP for the voice 1,250. If you would pass it, STOP and report. Log all of it in `images/elfahman/credits.md` as Episode 30.
- Pacing at 1.0x with `series/elfahman/tools/pace.py` (cut or add silence only): after . ! 0.35-0.45 s; "…" 0.25-0.4 s; comma 0.15-0.25 s; nothing over 0.6 s. Voice starts on frame 0, line 1 has no pause over 0.25 s. After the last word 0.12-0.2 s. No line more than 4 dB under the average.

## 3. Real times
Write `D/code/words.json`: 160 items `{"w","s","e","line"}`, line 0-18, `w` exactly as in `script.txt`, same order (free alignment: `tools/align_local.py`, as in #29). Write `D/code/env.json`: mouth opening 0..1, 60 values a second, from the paced voice, smoothed. Every cut, action and caption follows the words by itself. Do not edit timings by hand.

## 4. Sound (0 credits, `series/elfahman/tools/yawn_sfx.py`, approach of `leg_sfx.py`)
About 18 dB under the voice, no music. Take times from `words.json`.
1 soft breath in, air on the flight into the night sky · 2 clock ticking, a light pop on each new number · 3 lab bubbling, small pops with the two speech bubbles, a round "bong" on the question mark · 4 one warm heartbeat, soft bubbles in the womb · 5 bubbles for the fish, short hiss for the snake, a scanner hum with ticks along the spine, low soft lion yawn (not a roar) · 6 low-battery beeps, then a long breath filling up · 7 stamp on "غلط!" · 8 soft oxygen hiss · 9 heat hum, air rushing through the tunnel, a deep warm pulse when the brain appears · 10 cold wind, ice sparkle, the pulse slows down as the blue climbs · 11 car engine and fan, then a clean metal click when the radiator closes on the brain · 12 a few keyboard taps, then a quiet lecture hall · 13 stadium crowd, small charge-up on "مخهم" · 14 a wave of soft pops running outwards on "بيعدي!" · 15 bus hum · 16 café, a glass on a saucer, pop with the speech bubble · 17 bubbles popping, small happy sound with the child · 18 cute dog yawn, then air on the flight out. No human yawn louder than the voice, nothing disgusting.

## 5. Check with stills, then render once
1. Stills with the real times: start, middle and end of every line, frame 0, last frame, and 0.1 s steps through both flights. Look at them. Fix only a real fault (something cut off, a caption covering a face, an action more than 0.15 s from its word) and report each change.
2. ONE full render: `python3 D/code/render30.py video out/pic.mp4 60 1 <CPU cores, max 4>` (about 5-10 minutes on one core). Then add voice + sound with `-c:v copy`, AAC 192k, loudness -14 LUFS ±0.5, peak under -1 dB, `+faststart`.
3. QA on the final file, ✅/❌ each: 1080x1920 at 60 fps · 58-72 s (outside that: report, do not change the speed) · no blank or black frame, الفهمان and his room present in every frame of lines 1 and 19 · mute test at 0, 1, 2, 3 s · captions match the script and never cover a mouth · loop: last 2 s then first 2 s · no gap over 0.6 s · local transcript of every line of the final file.

## 6. Push
Same folder: `elfahman-30-yawn.mp4` (under 95 MB), `contact-sheet.png` (2 frames a second), `qa-report.md`, `voice.sent.txt`, audio, code. The thumbnail is ready: `images/elfahman/thumbs/elfahman-30-thumb.jpg`, do not change it. Push to `claude/elfahman-30-yawn-final`, confirm with `git ls-remote origin`. No pull request, no merge.
Report in 10 lines at most: length, credits, what the transcript heard for any line that differs, anything changed or not done. Then stop.
