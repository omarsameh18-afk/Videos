# Short #28 "الفهمان": cotton in the ear. Full brief for Claude Code

Work straight through without asking me anything; report choices and credits at the end. ONE final full render only. Do not add steps that are not here.

**NO GUESSING RULE.** Everything you need is in this file or in the files it names. ZERO new pictures (all 11 are ready in `public/elfahman/28/`, checked), ZERO downloads of models, no other voice, font or layout, no extra words on screen except the labels named in the shot table. If something cannot be done as written, STOP and report BEFORE generating audio or rendering.

## 0. Start
1. This session must be in the GitHub repo omarsameh18-afk/Videos (الفهمان). If it is another repo (e.g. brainpump), STOP and report.
2. `git fetch origin claude/elfahman-28-cotton-kit` and work from it (newest #27 plus the tested kit for #28). If this session has its own working branch, merge or fast-forward the kit branch into it.
3. These must exist, else STOP: `src/elfahman/lib3d/pic3d.ts`, `src/elfahman/lib3d/ear3d.ts`, `src/elfahman/lib3d/Board3D.tsx`, `series/elfahman/videos/28-cotton/code/Stage28.ts`, `Look28c.tsx`, `Test28.tsx`, `series/elfahman/videos/27-knuckles/code/Knuckles.tsx`, `timeline27.ts`.
4. READ FIRST, only these: `Stage28.ts`, `pic3d.ts`, `Look28c.tsx`, `Test28.tsx`, `Knuckles.tsx`, `timeline27.ts`, `check27.mjs`, `Root27.tsx`, and `.claude/skills/elfahman-3d-director/SKILL.md` + `.claude/skills/elfahman-camera-motion/SKILL.md`. If a skill disagrees with this file, this file wins.
5. `npm ci`, then `REBUNDLE=1 SCALE=0.27 node series/elfahman/videos/28-cotton/code/test28.mjs out/t.png 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19`. Look at the result: it shows every picture at its tested framing. (The scripts name a browser path; if it does not exist here, use the one in `remotion.config.ts`.)

## 1. The layout does not change (most important rule)
Copy `Knuckles.tsx` to `series/elfahman/videos/28-cotton/code/Cotton.tsx` and `timeline27.ts` to `timeline28.ts`, and keep every layout number: board x 110, y 106, 820 x 910, same frame; الفهمان CS 0.42 at the same place behind the same desk; same set; captions CAP_Y 1385, x 460, size 92, maxW 780, Cairo Black with outline; hook card system at x 510. The board is NEVER resized, moved or tilted. Only the 2.5D camera travels, and it always comes home. Remove everything of #27 (hands, labels, sounds, words, health note, ending line).

## 2. The kit (tested: use it, do not rebuild it)
One `<Board3D/>` for the whole video, `build` = `build28()`. Every frame: call `k.show(name)` for ONE group, then set its pose and its camera. Pure function of t, nothing carried between frames, no Math.random.
- Unit: 1 = the board's height. Board view: x -0.45..0.45, y -0.5..0.5.
- `k.home(x, y, zoom)`: the 3D camera for flat pictures. zoom 1 = the tested framing.
- `ear`: big ear picture + 3D swab. `k.setSwab(out, twist, dirty)`: out 0 = the tip in the opening, 0.75 = gone past the board's right edge. `k.hole` = the ear's opening.
- `canal` (T1): the cotton. `lit` 0 = dark unknown shape, 1 = lit cotton. `clean` (T2): healthy canal, `flow` = the skin sliding outward (one full cycle per 1 of flow). `plug` (T3): canal closed by wax. `push` (T4): from inside, looking out, the swab pushes the wax at us, `push` 0..0.35.
- Tunnel cameras: `eye [x, y, z]`, z 0 = the original picture, negative = deeper. Limits: total z never below -0.55, x and y within ±0.05, z never above 0 (black edges).
- `section` (`k.S.u`): `scan` 1 = blue scan look, 0 = colours; `g` (a, b, c) = red glow at the canal / through the bone / along the membrane. The brain itself is never tinted.
- `fall`: `k.setFall(u, shake)`. `pain`, `head`, `doctor`, `towel`: cut-out or full pictures.
- **canal, clean, plug, push and section are 9:16: show them ONLY while the 2.5D camera rests exactly at INSIDE (or its punch). At any other framing black sides appear.** Come in and out by a hard cut on the word, or by the EAR PUSH below.
- EAR PUSH (the signature move, exact numbers in `Look28c.tsx`, 2.7-5.6 s there): 2.5D camera goes to INSIDE while the 3D camera flies into `k.hole` (distance x0.03, log scale), the picture ends fully dark, then the tunnel lights up out of the dark (`on` 0→1). No fade, no cross-dissolve.

## 3. 2.5D camera
CAM0 {520,860,180} · BASE {512,866,125} · BOARD+ {520,830,270} · HOST {540,1075,400} · INSIDE {520,561,556}. Same rules as #27: smootherstep in log zoom, one move per clause, starts on its word and lands before the clause ends, 0.6-0.9 s (0.9-1.2 s for INSIDE), DUCK +460 on the way to INSIDE and back to 0 before landing, tiny drift (max ±4 px, z ±6) that is 0 in the first 0.5 s and last 0.6 s. No fades to black, no whip pans.
A cut may change the picture and the framing together. ONE punch + shake in the whole video: the landing of the fall (line 2), shake [T, 6, 7].
Something new (move, cut, action, label) at least every 2 seconds. While a picture is on screen it is never a frozen photo: 3D camera drift (home x/y ±0.012, zoom +3% over the shot) plus the action in the table. الفهمان lip-syncs, blinks and changes pose as in #27.

## 4. Script = caption text (exact; do not change, add or remove a word)
1. لو لسه بتنضف ودنك بالقطن، بطّل النهارده!
2. في راجل كان بينضفها زيك بالظبط، وفجأة وقع وهو بيتشنج!
3. والسبب كان مستخبي جوه ودنه.
4. ودنه كانت بتوجعه بقالها خمس سنين، تهدى شوية وترجع تاني.
5. لحد ما الصداع مسك دماغه، وبقى ينسى أسامي الناس!
6. عملوله أشعة، لقوا العدوى خرجت من ودنه، ووصلت للغشا اللي حوالين المخ.
7. الدكاترة دخلوا يشوفوا جوه ودنه، ولقوا حتة قطن!
8. محشورة هناك، وهو مش عارف من إمتى.
9. الراجل اتعالج وخف، والحالة دي نادرة جدا.
10. أما اللي بيحصل لناس كتير، فحاجة تانية خالص.
11. القطن ممكن يزق الشمع لجوه، لحد ما ودنك تتسد.
12. وإنت شايف شوية شمع على القطنة، وفاكرها نضفت!
13. والأغرب إن ودنك أصلا بتنضف نفسها!
14. كل ما تاكل أو تتكلم، الشمع القديم بيتحرك لبره لوحده.
15. يعني امسحها من بره بالفوطة وبس، ولو حاسس إنها مسدودة، روح لدكتور.
16. وعشان كده الفهمان بيقولك…
Never write "عود قطن" anywhere (nobody says it). There is no "الفهمان كسبان", no question, no "send it to a friend": line 16 runs straight into line 1 when the Short loops.

## 5. Voice
ElevenLabs voice XFkxnO6GgzVSxqEN2NVq, model eleven_v4, the settings and method of #27's full take (`images/elfahman/credits.md`, Episode 27), generations_count 1. Send exactly this (no line numbers):
```
لَوْ لِسَّه بِتْنَضَّف وِدْنَك بِالقُطْن، بَطَّل النَّهارْدَه!
في راجِل كان بِيْنَضَّفْها زَيَّك بِالظَّبْط، [surprised] وفَجْأَة وِقِع وهُوَّ بِيِتْشَنِّج!
والسَّبَب كان مِسْتَخَبّي جُوَّه وِدْنُه.
وِدْنُه كانِت بِتِوْجَعُه بَقالْها خَمَس سِنين، تِهْدى شْوَيَّة وتِرْجَع تاني.
لِحَدّ ما الصُّداع مِسِك دِماغُه، وبَقى يِنْسى أَسامي النّاس!
عَمَلولُه أَشِعَّة، لَقوا العَدْوى خَرَجِت مِن وِدْنُه، ووِصْلِت لِلغِشا اللي حَوالين المُخّ.
الدَّكاتْرَة دَخَلوا يِشوفوا جُوَّه وِدْنُه، [excited] ولَقوا حِتِّةْ قُطْن!
مَحْشورَة هِناك، وهُوَّ مِش عارِف مِن إِمْتَى.
الرّاجِل اِتْعالِج وخَفّ، والحالَة دي نادْرَة جِدًّا.
[curious] أَمّا اللي بِيِحْصَل لِناس كِتير، فَحاجَة تانْيَة خالِص.
القُطْن مُمْكِن يِزُقّ الشَّمْع لِجُوَّه، لِحَدّ ما وِدْنَك تِتْسَدّ.
وإِنْتَ شايِف شْوَيِّةْ شَمْع على القُطْنَة، وفاكِرْها نِضْفِت!
[surprised] والأَغْرَب إِنّ وِدْنَك أَصْلًا بِتْنَضَّف نَفْسَها!
كُلّ ما تاكُل أَوْ تِتْكَلِّم، الشَّمْع القَديم بِيِتْحَرَّك لِبَرَّه لِوَحْدُه.
يَعْني اِمْسَحْها مِن بَرَّه بِالفوطَة وبَسّ، ولَوْ حاسِس إِنَّها مَسْدودَة، روح لِدُكْتور.
وعَشان كِدَه الفَهْمان بِيْقولَّك…
```
- Tags in [ ] are delivery only: never spoken, never in captions. No whisper, quiet or hushed delivery anywhere: a full, clear, normal talking voice.
- Tone: a friend telling a true story. Hook in one go, natural, not rushed. Line 2 rises on "وفجأة". Lines 4-6 build. Line 7 lands bright on "حتة قطن". Line 9 calm and honest. Line 13 smiling. Line 16 rises, unfinished, as if the next sentence is coming.
- PRE-TEST before the full take: lines 1, 2, 7, 11 and 12 together, transcribe once. Check: القطن (el-OTN, Egyptian ق = glottal stop) · القطنة (el-OT-na) · بطّل (BAT-tal) · بينضفها (bi-ye-nad-DAF-ha) · وقع (WE-e3) · بيتشنج (bi-yet-SHAN-neg) · حتة (HET-tet) · يزق (ye-ZO2) · تتسد (tet-SADD) · نضفت (NED-fet). Listen to each risky word in its own line, not in the whole file.
- If a word fails use ONLY these fixes, then one 2nd pre-test of the failed line: قطن → "أُطْن" / القطن → "الأُطْن" / القطنة → "الأُطْنَة" · وقع → "وِئِع" · يزق → "يِزُءّ" · any other word: phonetic spelling, voice text only. Captions keep the normal spelling.
- Then ONE full take. Free local alignment (`series/elfahman/tools/align_local.py`), no paid transcript of the full take. If one word in the take is wrong, regenerate only that line once and splice it.
- Pacing as #27 with `pace.py` at 1.0x (cut or add silence only, never stretch): after . ! 0.35-0.5 s; after a comma 0.15-0.25 s; nothing over 0.6 s. Before "ولقوا" in line 7: 0.45-0.55 s. Voice starts on frame 0. After line 16's last word only 0.12-0.2 s, so the loop is heard as one sentence.
- Per-line loudness fix as #27; no line more than 4 dB under the average.

**CREDITS.** I read 105,108 used of 131,000 (25,892 left) on Dec 26, 2026, before you start. Read it again first. Plan about 950. HARD CAP 1,250 for this video's voice: if you would pass it, STOP and report. `estimate_only` before each generation. No pictures, no video models. Log everything in `images/elfahman/credits.md` under Episode 28 (the pictures are already logged there).

## 6. Shot table (framing · picture · what happens on which word · الفهمان's pose)
1 HOOK · CAM0, HOLD · `ear`, `home()`. The swab goes in and out and twists from frame 0: out = -0.05*p, twist = 0.9*sin(7.2t), as in Look28c. Hook card in full from frame 0. Pose shocked.
2 · to BASE as the card leaves · still `ear`, zoom 1→1.12 toward the hole on "زيك بالظبط", swab slides out on "بالظبط". On "وفجأة": hard cut to `fall`, BOARD+, u 0, he sways (shake ±0.02, slow). On "وقع": u 0→1 in 0.42 s, accelerating (u = x²), landing = the ONE punch + shake + thud. On "بيتشنج": shake ±0.012 rad at 9 Hz fading over 0.7 s. Serious: no gore, no comedy, no close-up of the face. Pose explain, shocked on "وقع".
3 · hard cut to `ear` without swab at BASE on "والسبب", then the EAR PUSH during "كان مستخبي"; on "جوه ودنه" `canal` with lit 0: a dark shape nobody can name. Never lit here. (الفهمان leaves by DUCK.)
4 · hard cut to BASE, `pain` on "ودنه" · three red rings pulse from his ear (0.13, 0.10) with each stress. On "خمس سنين" five small yellow pills ١ to ٥ stack at the left (x -0.36, y from 0.34 down to 0.0) one after the other. On "تهدى شوية": the rings stop, the light warms up, zoom 1→0.98+drift. On "وترجع تاني": the rings come back bigger, zoom →1.12 toward the ear, pills shake once. Pose worried.
5 · hard cut to BOARD+, `head` on "لحد ما" · a dull dark pulse from the picture's edges on "الصداع". On "ينسى أسامي الناس": three white name tags pop beside his head, "أحمد" (-0.33, 0.21), "منى" (0.33, 0.21), "كريم" (-0.34, -0.03), and on "الناس" their letters fall apart and turn into "؟". Pose thinking.
6 · hard cut to INSIDE, `section` on "عملوله" · scan 1 with a thin light line passing down once on "أشعة". On "لقوا العدوى": scan→0, g.a 0→1. On "خرجت من ودنه": g.b 0→1 while the 3D camera moves to home(-0.02, 0.05, 1.15). On "ووصلت للغشا": g.c 0→1 and home(-0.04, 0.09, 1.25); a small white pill "الغشا" beside the membrane, on the bone's side. The brain stays clean pink.
7 · hard cut to BASE, `doctor` on "الدكاترة" · 3D push toward the otoscope's tip (-0.056, 0.011). On "يشوفوا": 2.5D to INSIDE while the 3D zoom goes 1→3 on that point (never above 3: the picture gets soft). On "جوه ودنه": match cut to `ear` without swab, already at zoom 2.5 on `k.hole`, which carries straight on as the end of the EAR PUSH until dark; `canal` appears, lit 0, the same dark shape as line 3. Hold the dark through the pause. On "حتة قطن": lit 0→1 in 0.25 s, eye z -0.34→-0.5, a warm hit sound. THE biggest moment of the video. Caption "حتة قطن!" red.
8 · HOLD INSIDE, `canal` lit · on "محشورة" the eye circles ±0.04; on "مش عارف من إمتى" it backs out slowly to z -0.15. No number of years anywhere.
9 · hard cut to BASE, `doctor`, home(-0.12, 0.06, 1.25) on his calm face on "الراجل" · green ✔ (drawn) pops on "وخف". On "نادرة جدا" a white pill "حالة نادرة جدا" at the board's top (y 0.33), readable at least 1.6 s. Pose explain.
10 · to HOST on "أما" · `ear` behind him at home(0.02, 0.26, 1.5) (tested: the ear sits above his head), the clean swab comes in from the right. Pose temple, then point_up on "حاجة تانية".
11 · hard cut to INSIDE, `push` on "القطن" · two thrusts: push 0→0.18 on "يزق", 0.18→0.35 on "لجوه", each 0.3 s with a small settle back. On "تتسد": `on` 1→0.45 as the light behind closes.
12 · hard cut to BASE, `ear`, home(0.10, 0.08, 1.7), setSwab dirty on "وإنت شايف" · out 0.02→0.16, turning, so the little wax on the tip is seen on "شمع على القطنة". On "وفاكرها": the EAR PUSH. On "نضفت": `plug` lights up, the canal is closed. Pose thumbs_up on "شايف".
13 · hard cut to HOST on "والأغرب", `ear` without swab, home(0.02, 0.26, 1.5). Pose thinking→hero. On "بتنضف نفسها": EAR PUSH (0.8 s) into `clean`, bright.
14 · INSIDE, `clean`, eye z -0.45 · flow runs 0.35 per second. On "تاكل" and "تتكلم" the canal squeezes twice each (mesh scale x 1→0.95→1, 0.28 s), like chewing. On "بيتحرك لبره لوحده" flow 0.6 per second and the eye glides out to z 0, so the wax smears travel outward with the wall. No big piece of wax pops out.
15 · hard cut to BASE, `towel` on "يعني" · the picture sways ±1° around the ear (-0.02, 0.0) as he wipes; the ear's opening stays free. On "مسدودة": hard cut to BOARD+, `pain`, home(0.06, 0.08, 1.2), sound goes muffled for 0.6 s. On "روح لدكتور": hard cut to BASE, `doctor`, home(), slow push. Pose explain, thumbs_up on "دكتور".
16 · to CAM0 on "وعشان كده" · `ear`, home(), the clean swab returns from the right. Pose temple on "الفهمان", point_up on "بيقولك". In the last 0.3 s: board, camera, swab position and hook card = frame 0 exactly; captions are gone before the card returns.

## 7. Hook card, captions, labels
HOOK CARD, all words from frame 0, no typing effect, as in Look28c: "لو لسه بتنضف" (white, 88, y 730) / "ودنك بالقطن" (yellow #FFD23F, 98, y 842) / "بطّل النهارده!" (red #FF5A4E, 98, y 962). Leaves 0.3 s after the hook is spoken, sliding up in 0.2 s.
CAPTIONS: 2-3 words, word-timed, no tashkeel except the shadda in "بطّل", no tags. Yellow: زيك بالظبط · جوه ودنه · خمس سنين · أشعة · للغشا · نادرة جدا · ناس كتير · يزق الشمع · القطنة · بتنضف نفسها · لوحده · بالفوطة · الفهمان. Red: وقع · بيتشنج · الصداع · العدوى · حتة قطن · محشورة · تتسد · مسدودة.
Captions stay at y 1385 and never cover his eyes or mouth, nor the cotton (move the picture's 3D camera, never the caption).
LABELS: only ١ ٢ ٣ ٤ ٥ · أحمد · منى · كريم · ؟ · الغشا · ✔ · حالة نادرة جدا. Final screen position fully below y 220, and nothing needed at x > 900 below y 850.

## 8. Sound
Synthesized in `cotton_sfx.py` (approach of `knuckles_sfx.py`), about 18 dB under the voice, no music. Soft cotton rub in the hook, body thud (line 2), low air as the camera enters the ear (3, 7, 12, 13), dull heartbeat-like pulse on the pain, name tags pop and scatter, scanner hum, warm deep hit on "حتة قطن" (10 dB under the voice, in the gap before the word or on its onset), sticky soft push (11), towel rub, soft ding on ✔. Nothing disgusting, nothing that hides a word.

## 9. Work order
1. Voice (balance, pre-test, take, alignment, pacing, words / env / timing / widths as #27's tools).
2. Print the filled shot table with real times. No empty cell.
3. Build. Stills at scale 0.34: frame 0, last frame, and start / middle / end of every move and action.
4. Preview 0-22 s at half size, 30 fps; look at 4 frames per second; fix what fails section 10.
5. ONE full render: id `Elfahman28Cotton`, 1080x1920, 60 fps, flags of `scripts/render.sh`, concurrency = CPU cores (max 4), in the background; loudnorm -14 LUFS.
6. Section 10 on the final file, thumbnail, then section 11.

## 10. QA gate (fix before the full render)
A. Layout: board frame, desk, الفهمان and captions identical to #27 at BASE and CAM0 rest.
B. Frame 0 at 360x640, no sound: a swab in an ear is understood at once; the three lines are readable; the swab is not under the text.
C. The cotton is NOT recognisable before line 7. Check stills of line 3.
D. No black sides, no black edge, no black frame longer than 0.35 s (except the held dark shape in line 7).
E. The red glow never touches the brain. No label or picture suggests the cotton was inside for five years.
F. No stretch over 2 s without something new; no jump over 40 px between two frames except cuts and the punch.
G. App buttons mock (top 220 px, right column, bottom 300 px) over one still per line.
H. Audio: -14 LUFS ±0.5, peak under -1 dB, no gap over 0.6 s, no whispered line.
I. Loop: play the last 2 s followed by the first 2 s: picture and sentence run on without a jump.
J. Duration 50-62 s. Outside that: report, do not change the speed.

## 11. Push it, so it can be reviewed from the repo (required)
Commit and push to this session's branch:
- `series/elfahman/videos/28-cotton/elfahman-28-cotton.mp4` (final, under 95 MB)
- `contact-sheet.png` (2 frames per second, readable), `qa-report.md` (A-J as ✅/❌, duration, fps, LUFS, credits before and after, how each risky word sounded), `script.txt`, `voice.sent.txt`, the shot table with real times, the voice file and all code
- `images/elfahman/thumbs/elfahman-28-thumb.png` and `.jpg`
Then also push the same commit to the fixed name: `git push origin HEAD:refs/heads/claude/elfahman-28-cotton-final`. If that is refused, say so. Confirm with `git ls-remote origin` that the push arrived. Do not open a pull request, do not merge, do not publish anything.
Report in at most 12 lines: the branch name, file path, duration, credits, A-J, and the words I should check by ear. Then stop.

## 12. Thumbnail (0 credits)
Copy #27's `Thumb27` system, 1080x1920, everything important inside y 285-1635 and outside the right 15%. Three things only: (1) top text, two lines: "بطّل" (white) / "القطن!" (red, about 1.6x bigger); (2) centre, big: the lit cotton from `canal.png` inside a round opening with a thick dark edge; (3) bottom: الفهمان shocked, upper body, looking at it. Check a 180x320 copy.
