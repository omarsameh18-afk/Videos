# Short #29 "الفهمان": your second heart is in your leg. Full brief for Claude Code

Work straight through without asking me anything; report choices and credits at the end. ONE final full render only. Do not add steps that are not here.

**NO GUESSING RULE.** The pictures, the 3D stage, the camera, the scene timing and the hook are ALREADY BUILT AND CHECKED. You make the voice, put its real word times in, finish the character, the captions and the sound, check, render and push. ZERO new pictures, ZERO downloads of models, no other voice, font or layout, no extra words on screen. If something cannot be done as written, STOP and report BEFORE generating audio or rendering.

## 0. Start
1. The repo must be omarsameh18-afk/Videos. If it is another one, STOP and report.
2. `git fetch origin claude/elfahman-29-leg-kit` and work from it (merge or fast-forward it into this session's own branch).
3. These must exist, else STOP: `src/elfahman/lib3d/relief3d.ts`, and in `series/elfahman/videos/29-leg/code/`: `Stage29.ts`, `Direct29.ts`, `timeline29.ts`, `Look29.tsx`, `look29.mjs`, `stills29.mjs`; 12 files in `public/elfahman/29/`.
4. READ FIRST, only these: the files of point 3, then `series/elfahman/videos/28-cotton/code/Cotton.tsx`, `timeline28.ts`, `check28.mjs`, `Root28.tsx`, `final28.sh` and the tools in `28-cotton/`. The scenes they draw are the approved picture; if `preview.mp4` is in the folder, watch it (4 frames per second). If a skill disagrees with this file, this file wins.
5. `npm ci`, then `REBUNDLE=1 SCALE=0.42 node series/elfahman/videos/29-leg/code/stills29.mjs out/s.png 0 0.5 1.2 3.4 7.4 12 21 24 30 34 43 48` and compare with the preview. If the browser path does not exist here, use the one in `remotion.config.ts`.

## 1. What is fixed
- Board x 110, y 106, 820 x 910, same desk, set and الفهمان CS 0.42 as #24-#28. The board is never resized.
- An independent critic already went through this picture and its fixes are in. Do not bring back a view from inside the vein (it can be misread) and do not cover the ankle on "تورم".
- الفهمان is seen ONLY in line 1 and line 13. Lines 2-12 live inside the board.
- ONE flight in (`T.in0`-`T.in1`) and ONE flight out (`T.out0`-`T.out1`). Every other change is a hard cut on a word. Never add a third big move and never repeat one.
- FRAME 0 IS THE MOST IMPORTANT PICTURE OF THE VIDEO. With no sound it must say: a bouncing leg sends blood to a heart. Whole leg with the shoe above the hook text, heel tapping, three small motion arcs, calf beating with rings, real heart beating in the same rhythm, blood cells running from the calf to the heart. Do not cover, shrink or slow any of it.
- Values in `Stage29.ts`, `Direct29.ts` and the constants of `timeline29.ts` stay as they are, except: a move that starts or ends more than 0.15 s away from its word after the real times are in, or a check of section 8 that fails. Report each change.

## 2. Real times
`timeline29.ts` uses estimated words. Replace ONLY the `words` constant with the aligned words of the voice take (`{w, s, e, line}`, line 0-12, the same words in the same order) from a JSON file, and `END` = last word's end + 0.12-0.2 s, rounded to a frame. All of `T`, the cuts, the bounce (`F` closes the loop by itself) and the captions follow. Then print every value of `T` beside its word and check section 8.

## 3. Script = caption text (exact, in `script.txt`; do not change, add or remove a word)
13 lines. No question to the viewer, no "الفهمان كسبان", no "send it": line 13 ends on "عشان…" and runs straight into line 1.

## 4. Voice
ElevenLabs voice XFkxnO6GgzVSxqEN2NVq, model eleven_v4, the settings and method of #28 (`images/elfahman/credits.md`, Episode 28), generations_count 1. Send exactly this:
```
رِجْلَك اللي بِتِتْهَزّ دي… بِتْشَغَّل قَلْبَك التّاني!
ولَوْ فِضْلِت ساكْتَة بِالسّاعات… القَلْب دَه بِيْنام، [surprised] ورِجْلَك مُمْكِن تِوْرَم!
أَصْل قَلْبَك اللي في صِدْرَك بِيْنَزِّل الدَّمّ لِرِجْلَك بِسُهولَة.
بَسّ وهُوَّ طالِع… مِحْتاج حَدّ يِزُقُّه مِن تَحْت.
[curious] واللي بِيْزُقُّه… [excited] سِمّانِةْ رِجْلَك! هُوَّ دَه قَلْبَك التّاني.
كُلّ ما كَعْبَك يِتْرِفِع، السِّمّانَة بِتُعْصُر عُروقَك، فَالدَّمّ يِنُطّ لِفوق.
ووَراه بَوّابَة بِتِقْفِل… فَما يِعْرَفْش يِرْجَع!
بَسّ وهِيَّ ساكْتَة، الدَّمّ بِيِرْكِن تَحْت… وجَزْمِتَك مُمْكِن تْضيق عَليك!
وفي عُلَما جَرَّبوها. قَعَّدوا ناس تَلات ساعات، رِجْل بِتِتْهَزّ كُلّ شْوَيَّة، والتّانْيَة مَمْنوع تِتْحَرَّك.
نَفْس البَني آدَم… ونَفْس الكُرْسي.
الرِّجْل السّاكْتَة وِرْمِت شْوَيَّة.
[surprised] أَمّا اللي كانِت بِتِتْهَزّ… زَيّ ما هِيَّ تَقْريبًا!
فَلَمّا اللي جَنْبَك يِقولَّك: بَطَّل هَزّ، وَتَّرْتِني… إِوْعى تْوَقَّفْها! عَشان…
```
- Tags in [ ] are delivery only: never spoken, never in captions. No whisper or quiet delivery anywhere: a full, clear, normal talking voice.
- Tone: a friend telling you something funny and true about your own body. Line 1 in one go, natural, not rushed, a small rise on "التاني". Line 5 is the reveal. Line 11 plain, line 12 bright. In line 13 "بطّل هز، وترتني" is said the way an annoyed person says it, then "إوعى توقفها" is firm and warm, and "عشان" stays open as if the sentence goes on.
- PRE-TEST before the full take: lines 1, 2, 5, 6, 7, 8 and 13 together. Listen to each risky word in its own line: رجلك (REG-lak, Egyptian ج = g) · قلبك / القلب (AL-bak / el-ALB, ق = glottal stop) · تتهز (tet-HAZZ) · بتشغل (bet-SHAGH-ghal) · تورم (TEW-ram) · سمانة (sem-MA-net) · كعبك (KA3-bak) · يترفع (yet-RE-fe3) · بيزقه (bi-ZO'-'o) · بتقفل (be-te'-FEL) · جزمتك (gaz-ME-tak) · تضيق (te-DII') · وترتني (wat-tar-TE-ni) · توقفها (te-WA'-'af-ha).
- If a word fails, use phonetic spelling in the voice text only (ق → أ, for example "أَلْبَك", "الأَلْب", "تْوَأَّفْها"; ج must be g), then ONE second pre-test of the failed lines. Captions keep the normal spelling. "قلبك" appears in lines 1, 3 and 5, "القلب" in 2: every one must be right.
- Then ONE full take, free local alignment (`series/elfahman/tools/align_local.py`), no paid transcript of the full take. One wrong word in the take = regenerate that line once and splice it.
- Pacing with `pace.py` at 1.0x (cut or add silence only, never stretch): after . ! 0.35-0.5 s; "…" 0.25-0.4 s; comma 0.15-0.25 s; nothing over 0.6 s. Voice starts on frame 0. Line 1 without its "…" pause over 0.25 s. After the last "عشان" 0.12-0.2 s.
- Per-line loudness as #28; no line more than 4 dB under the average.

**CREDITS.** On Dec 30, 2026 the pictures of this video took 3,839 (already logged). Read the balance first. Voice plan about 800. HARD CAP 1,250 for the voice: if you would pass it, STOP and report. `estimate_only` before each generation. No pictures, no video models. Log in `images/elfahman/credits.md` under Episode 29.

## 5. Finish the picture
Make `Leg.tsx` from `Look29.tsx`, with the parts of `Cotton.tsx` that the preview only fakes: real lip-sync, blinks, pose changes hidden in the squash, 60 fps.
- Poses: line 1 shocked. Line 13: "فلما اللي جنبك" explain, "وترتني" worried, "إوعى" point_up, then shocked again for the last 0.3 s so the last frame = frame 0. His shoulders keep the small bob of the bounce.
- HOOK CARD exactly as in `Look29.tsx` (3 lines, complete from frame 0, no typing effect). It leaves 0.15 s after the hook is spoken. In the last 0.15 s it is back, as in the preview.
- CAPTIONS: from line 2 on, 2-3 words, word-timed, y 1415, size 92, colours as in `Look29.tsx`, no tashkeel except the shadda in "بطّل". A caption never stands on his face: in the flight in, the first caption waits until he has left.
- No labels, no numbers, no arrows, no other text.

## 6. Sound
Synthesized in `leg_sfx.py` (approach of `cotton_sfx.py`), about 18 dB under the voice, no music.
- Hook: a soft shoe tap on every landing of the heel (`down(t)` = 1) and a low "lub-dub" heart beat with the calf, in time. It must be felt, not heard over the voice.
- Line 2: tap and heart slow down and STOP on "ساكتة" / "بينام": the silence is the effect. Flight in: soft air.
- Line 3 soft flow downwards. Line 4 two small lifts that fall back. Line 5 one warm deep beat on "سمانة", one on "قلبك" and one on "التاني" (the calf beats with them). Line 6 squeeze on "يترفع" and "بتعصر", whoosh on "ينط". Line 7 a soft wet close on "بتقفل" (never metal). Line 8 slow filling, leather creak on "تضيق". Line 9 clock ticking fast on "تلات ساعات", heel taps again. Line 11 low dull note. Line 12 heart beat returns. Line 13 taps and heart as in the hook, so the loop runs on.

## 7. Work order
1. Voice, alignment, pacing, words JSON, real `T` table.
2. Stills at scale 0.34: frame 0, last frame, start / middle / end of every shot and action.
3. Preview 0-12 s at half size, 30 fps; look at 4 frames per second; fix what fails section 8.
4. ONE full render: id `Elfahman29Leg`, 1080x1920, 60 fps, flags of `scripts/render.sh`, concurrency = CPU cores (max 4), in the background; loudnorm -14 LUFS.
5. Section 8 on the final file, thumbnail, then section 9.

## 8. QA gate
A. MUTE TEST, seconds 0, 1, 2 and 3 at 360x640: bouncing leg, beating calf, heart and blood stream are clear; the three hook lines are readable; nothing covers the shoe.
B. Seconds 3-10 on mute tell: the leg stops, the calf goes dark, the ankle swells, the heart sends blood down to the foot.
C. In line 5 the calf beats on "سمانة", "قلبك" and "التاني". In the hook the heel really goes up and down (6 different frames in one bounce) and never slides sideways.
D. No dark or empty edge in any frame, no black frame, no jump over 40 px between two frames except cuts.
E. Something new at least every 2 s. No big camera move used twice.
F. The gate closes ON "بتقفل" and the cells stay on top of it. Cells never leave the vein's walls by more than half a cell.
G. Still leg = the strapped one = the puffy ankle, always on the LEFT side. Moving leg on the RIGHT.
H. App buttons mock (top 220 px, right column, bottom 300 px) over one still per line.
I. Audio -14 LUFS ±0.5, peak under -1 dB, no gap over 0.6 s, no whispered line, every "قلب" with a glottal stop.
J. Loop: last 2 s followed by the first 2 s: picture, taps and sentence run on without a jump.
K. Duration 42-54 s. Outside that: report, do not change the speed.

## 9. Push it (required)
Commit and push to this session's branch: `series/elfahman/videos/29-leg/elfahman-29-leg.mp4` (final, under 95 MB), `contact-sheet.png` (2 frames per second), `qa-report.md` (A-K as ✅/❌, duration, fps, LUFS, credits before and after, how each risky word sounded), `voice.sent.txt`, the `T` table, the voice file and all code, `images/elfahman/thumbs/elfahman-29-thumb.png` and `.jpg`. Then push the same commit to `claude/elfahman-29-leg-final` and confirm with `git ls-remote origin`. No pull request, no merge, publish nothing.
Report in at most 12 lines: branch, file path, duration, credits, A-K, words to check by ear. Then stop.

## 10. Thumbnail (0 credits)
#28's `Thumb28` system, 1080x1920, everything important inside y 285-1635 and outside the right 15%. Three things only: (1) top text, two lines: "قلبك التاني" (white) / "في رجلك!" (red, about 1.4x bigger); (2) centre, big: the leg from `leg.png` (cut out with `leg_d.png`), calf glowing at full beat, one ring; (3) bottom: الفهمان shocked, looking at it. Check a 180x320 copy.
