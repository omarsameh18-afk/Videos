# Episode 25 QA: نص الناس هيلبسوا نضارة سنة ٢٠٥٠

## Output
- `elfahman-25-eyes-2050.mp4`: 1080x1920, **60 fps** (3,796 frames), H.264 yuv420p (tv), AAC, **63.27 s** (limit 74 s), **−14.0 LUFS** integrated,
  peak −1.3 dBFS (true-peak limit −1.5 dBTP in `scripts/loudnorm.sh`), LRA 2.7 LU.
- Render: ONE full render `npx remotion render series/elfahman/videos/25-eyes-2050/code/index.ts Elfahman25Eyes ...` (yuvj420p/pc -> yuv420p/tv as #21–#24).
  After the QA contact sheet, three short picture-only segments (frames 1495–1564, 1803–1872, 3263–3332 = the first 1.15 s of boards 7, 8 and 13) were
  re-rendered with the fix and spliced in frame-exact (the board was empty / near-empty for ~0.1–0.2 s while the first drawing popped in). Audio untouched.

## Reused files (found before any generation)
1. Character library + study/desk set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #24 render script: `series/elfahman/videos/24-hitchhiker-thumb/code/Hitch.tsx` — `code/Eyes.tsx` copies its layout block, camera framings, character size,
   captions and HOOK CARD code; #24's x-ray code is `Hand`/`Bones` in `Boards24.tsx` (not needed here); per-line loudness fix `tools_lines24.py` -> `tools_lines25.py`.
3. حمادة: the ONE code drawing `Hamada` (`src/elfahman/Boards17.tsx`), unchanged (no raster picture of him exists). Faces: confident = neutral, worried = worried,
   proud = happy.
4. Son: the #08 code-drawn child `Kid` (`src/elfahman/videos/Screens.tsx`), copied as `Son` with a green T-shirt + shorts; same boy in beats 4, 5, 12, 14.
   Dad / mom icons = #24 `Portrait`.
5. Caption font Cairo Black; voice eleven_v4, XFkxnO6GgzVSxqEN2NVq, 1 generation, connector defaults, tags inline (= #24), NO whisper tag.
6. `images/elfahman/credits.md`.

## Voice (ONE take, 1.0x, silence edited only)
- Pre-test (lines 1, 7, 10, 13; 185 + transcript 107): every checked word right (`pretest1.transcript.txt`). No 2nd pre-test.
- Full take 63.20 s raw (615). Free forced alignment: all 159 words + 5 tag tokens matched, incl. every word on the brief's list (alignment matches the sent
  text; it does not prove pronunciation — no paid transcript of the full take). The pre-test already proved the risky words (سنة، نص، نضارة، كوريا، تسعتاشر،
  العاصمة، بتكبر، كفاية، بتطول، لقدام، البيضة، ما بتقعش، بتقعد، اكتبهالي).
- Pause edit (`tools/pace.py`): 63.27 s. Voice from frame 0, 0.44 s tail.
- **Hook 0.00–3.02 s** (one breath with a 0.23 s comma), **gap after the hook 0.41 s**.
- Body: 151 words / 59.39 s = **2.54 words/s**. Sentence gaps n=15 **0.38–0.43 s, avg 0.40**; commas n=11 0.16–0.23; "…" beats 0.28–0.34;
  **mystery pause 0.81 s** after "طب إيه اللي مشترك بينهم؟"; **longest other silence 0.43 s** (`pacecheck.txt`).
- Line gain only (`tools_lines25.py`, 40 ms ramps): line 8 +3.5, 10 +1.5, 9 +1, 7 +1, 6 +0.5 dB. Final mix per line vs body: −1.8 … +1.4 dB
  (`loudness_lines.txt`; nothing whispered or hushed; line 11 the brightest).

## Picture checks
1. **Frame 0** (`frame0-phone.png`, 360x640 + Shorts UI mock, next to #24 frame 0): all hook words, 3 lines, inside the board under the faces; measured ink
   box (`code/hookbox25.mjs`) **y 619–972, x 120–901**; nothing below y 1000, nothing in the right 15% (x > 918), nothing under the mock bar/buttons.
   Hook size **95 px** (the 95–110 range; the widest line "نص الناس هيبقوا" fills the 800 px box at 95 px, so it cannot go bigger). "٢٠٥٠" #FF5A4E, "نص الناس" #FFD23F.
   Card out at 3.32→3.52 s; captions from line 2.
2. **Mute test**: 10 faces, every second one in glasses (checkerboard 5/10), calendar "٢٠٥٠" -> "half of people in glasses". Frame 1 moves: a pair of glasses
   is mid-drop on the 4th face (hookcheck frame 1->2 diff 0.32 = moving); it pops on / off every 1.8 s (living loop).
3. **Layout** (`layout-check.png`): #24 and #25 at 0 / 15 / 40 s on the same guides — board, desk, character identical.
4. **Contact sheet** (`contact-sheet.png`, 1 frame/s): الفهمان (orange hoodie, teal glasses, ف badge) behind the desk in every frame; set normally lit
   throughout; drawings big and inside the board; حمادة = the #17 drawing (beats 4, 5, 12); the son the same green-shirt boy (4, 5, 12, 14).
5. **Eye check**: round eye: the three rays meet ON the back wall (focus dot inside the wall band, picture sharp); long egg eye (back wall moves back, cornea
   + lens stay at the front): the rays meet at the same point, now IN FRONT of the back wall, spread on the wall, picture blurs on "الصورة".
6. Captions = script.txt words, zero tashkeel (stripped in code), no tag words, no "[MYSTERY PAUSE]"; hook card has no tashkeel. No logos/brands/flags
   (plain phones, blank school sign, map outlines only). Nothing medical.
7. **TWIST** on "مش هي الحكاية كلها" (23.55): shocked + punch-in + shake; the ✗ cracks into two pieces that fall, a big "؟" stays.
   **ANSWER**: the eye stretches on "بتطول" with an elastic overshoot + "boing". **Ending**: temple on "الفهمان" (61.67), wink on "كسبان" (62.43), gold caption to the last frame.
8. **Loop** (`loop-last-first.png`): last 0.4 s = frame-0 board + hook card (mean diff 8.5 = الفهمان's ending pose + gold caption, as #23/#24).
9. **Pop scan**: flagged jumps are intended (hook card out 3 s, board changes, مليار 10 s, twist 23.5 s, eye stretch 39 s, ending 61.7 s, loop 62.9 s).
10. No stretch over ~3 s without board motion (faces breathe / blink, suns turn, globe spins, phone glow; the only freeze is the 0.81 s mystery pause, where only
    the "؟" pulses). No sun / outdoors / long eye before line 9.
- SFX synthesized (`tools/eyes_sfx.py` + #24 files), ~18 dB under the voice; no music.
- Substitutions (as #16–#24): no point-at-board pose -> finger up next to the board in the CTA; 🔔 drawn as a code bell (no emoji font);
  "tap his glasses" = the library `temple` pose (hand at the temple next to the glasses) on "بنضارة".
- "ساعتين" occurs twice in the script (both yellow); the brief's "all three times" has no third occurrence.

## Thumbnail
`images/elfahman/thumbs/elfahman-25-thumb.png` (1080x1920, 1.2 MB) + `.jpg` (0.3 MB): "نص الناس" white / "هيلبسوا نضارة!" red (115 px = 1.6x of 72 px,
the most that fits the width left of the right 15%), six frame-0 faces big (every second one in glasses) on a dark gradient, الفهمان's library `shocked` pose
bottom centre. QA copies: `qa25-thumb-180x320.png`, `qa25-thumb-4x5.png`, `qa25-thumb-side-by-side.png` (with the video's frame 0).

## Credits
Pre-test 185 + its transcript 107 + full take 615 + forced alignment 0 = **907** (cap 2,900). Pictures 0. Build/render/thumbnail: 0.
Account 57,157 -> **58,064 used** (of 131,000) -> 72,936 left; unchanged after the build.

## v2 fix round (2026-12-18): `elfahman-25-eyes-2050-v2.mp4`
- 1080x1920, 60 fps (3,721 frames), yuv420p (tv), AAC, **62.02 s**, **−14.0 LUFS**, peak −1.3 dBFS. Composition `Elfahman25EyesV2` (`code/EyesV2.tsx`, `code/Boards25v2.tsx`).
- Line 2 removed (voice, captions, two-friends board, its glasses pop). New line "والسبب… مش الموبايل بس!" = ONE eleven_v4 take (15 credits), free
  alignment matched والسبب / مش / الموبايل / بس. Joins (`tools_v2_audio.py`): cut on the measured silences, 10–15 ms fades only; gain −2.3 dB to the
  hook's RMS; inner "…" 0.32 s. **Hook -> new line gap 0.40 s; new line -> line 3 gap 0.40 s.** Final mix: new line −16.6 dB vs hook −17.2 dB (+0.6 dB).
- Longest gap 0.44 s (line 12, unchanged from v1); mystery pause 0.80 s. Everything from line 3 on = v1 shifted by −1.233 s.
- Hook card: stays until the new line + 0.3 s (6.00 s), out by 6.20 s. Line 4 pops exactly on "والسبب" (3.42 s); lines 1–3 shrink evenly 95 -> 80 px
  and move up. **Line 4 is 64 px, not ≥ 80**: it is 1,226 px wide at 100 px, so on one line inside the 800 px box (x 110–910) 64 px is the maximum.
  Measured ink (`hookbox_v2.txt`): x 114–903, y 620–996; nothing in the right 15%. `v2qa/hook4-phone.png` (360x640 + Shorts UI mock): all 4 lines readable, uncovered.
- Board during the new line: the frame-0 faces; on "الموبايل" a small plain phone + yellow "؟" beside the calendar (no ✗).
- `v2qa/frame0-v1-vs-v2.png`: frame 0 pixel-identical to v1 (mean diff 0.0). `v2qa/contact-0-12s.png`: no chairs board, no line-2 caption.
- `v2qa/tail-compare.txt`: v1 at t vs v2 at t − 1.233 s, board diff 0.5–3.3 (idle motion / the 0.02-frame sub-frame offset), 11 at 24.0 s (mid-twist: fast
  falling ✗ + shake, a few ms of offset). Same drawings and audio.
- Loop: last 0.4 s = frame-0 board + 3-line hook card (`v2qa/loop-last-first.png`, mean diff 8.7 = ending pose + gold caption, as v1).
