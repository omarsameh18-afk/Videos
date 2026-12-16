# Episode 24 QA: صباع الهيتش هايكر

## Output
- `elfahman-24-hitchhiker-thumb.mp4`: 1080x1920, **60 fps** (4,072 frames), H.264 yuv420p (tv), AAC, **67.87 s** (limit 74 s),
  **−14.1 LUFS** integrated, peak −1.4 dBFS, LRA 3.1 LU (`scripts/loudnorm.sh`, true-peak limit −1.5 dBTP).
- Render: `npx remotion render series/elfahman/videos/24-hitchhiker-thumb/code/index.ts Elfahman24Hitch ...` (yuvj420p/pc -> yuv420p/tv as #21–#23).
  After the QA contact sheet, frames 2520–2669 (42.0–44.5 s, the "؟" -> door hand-over) were re-rendered picture-only with the fix and spliced in
  (the board was empty for ~0.2 s at 43.5 s). Audio untouched.

## Reused files (found before any generation)
1. Character library + study/desk set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #23 render script: `series/elfahman/videos/23-gas-heater/code/Gas.tsx` — `code/Hitch.tsx` copies its layout block, camera framings, character size and HOOK CARD code.
3. حمادة: the ONE code drawing `Hamada` (`src/elfahman/Boards17.tsx`), unchanged. His expressions map to its face states: confident = neutral, shocked = amazed,
   puzzled = confused, relieved/proud = happy.
4. Caption font Cairo Black; voice eleven_v4, XFkxnO6GgzVSxqEN2NVq, 1 generation, tags inline (= #23), NO whisper tag.
5. `images/elfahman/credits.md`; prop pictures model = gpt-image-2.5-sunburst on magenta, keyed.

## HAND pictures (2 generated, 459 credits)
- HAND A (169) and HAND B as an EDIT of A (290). Anatomy check on both: 1 thumb + 4 folded fingers, nail on the side away from the fingers, only the top
  joint bent in B, toward the nail side (tip bends left, away from the fingers on the right). Below the top joint B = A pixel for pixel.
- Rig (`tools_rig24.py`): both on one 500x910 canvas, split at the top-joint crease -> `hand_base` + `tip_a` / `tip_b` (30 px feathered overlap, no seam).
  A -> B is swapped inside a fast swing (A tip swings 22° in 0.1 s, B appears mid-swing, overshoots and springs back, speed arcs) — never a cross-fade.
  The picture's bend measured ~65°; the rig adds 10° -> ~75° (brief: 70–80°). Mirrored for the left hand (beat 12).
- X-ray (code): blue-tinted same thumb + two cream bones + ONE round joint in both A and B; red ligament bands only from beat 15 (draw on on "أربطة",
  loose/wavy on "مرخي"). Beat 9 has no bands.

## Voice (ONE take, 1.0x, silence edited only)
- Pre-test (lines 1, 5, 15, 16; 147 + transcript 95): every checked word right — "صباعك الكبير بيرجع لورا كده. جرب دلوقتي. ده اسمه صباع الـ Hitchhiker. مفصل صباعك
  زي مفصلة الباب، وحواليه أربطة شغالة زي ستوبر بتقول له لحد هنا وبس. وعند حمادة الستوبر ده مرخي شوية، فالباب فتح على الآخر." No 2nd pre-test.
- Full take 67.76 s raw (645). Free forced alignment: all 162 words + 7 tag tokens matched, incl. every word on the brief's list (alignment matches the sent
  text; it does not prove pronunciation — no paid transcript of the full take). Tag tokens last ~0.05 s (not spoken); [laughs softly] = a 0.6 s soft laugh.
- Pause edit (`tools/pace.py`): 67.87 s. Voice from frame 0 (hookcheck: 0.03 s encoder priming), 0.44 s tail.
- **Hook 0.00–2.76 s**, one question + "جرب دلوقتي!", with a 0.39 s breath after "كده؟" (the raw take had 0.47 s; squeezing it to 0.03 s sounded rushed and broke the
  sentence-gap rule); **gap after the hook 0.48 s** (0.37 s silence + a breath tail).
- Body: 155 words / 64.18 s = **2.41 words/s**. Sentence gaps n=22 **0.35–0.48 s, avg 0.40**; commas n=15 0.16–0.24 (avg 0.18); "…" beats 0.23–0.35;
  **mystery pause 0.79 s** after "أمال السر فين؟"; **longest other silence 0.48 s** (`pacecheck.txt`).
- Line gain only (`tools_lines24.py`, 40 ms ramps): line 13 +3, 8 +1.5, 10 +1.5, 19 +1.5, 9 +1, 16 +1, 7 −1.5 dB. Final mix per line vs body: −2.5 … +1.7 dB
  (no line more than 4 dB under; nothing whispered or hushed). Surprised lines 4 / 11 / 16: +1.1 / +1.7 / +0.7.

## Picture checks
1. **Frame 0** (`frame0-phone.png`, 360x640 + Shorts UI mock, next to #23 frame 0): all 7 hook words, 3 lines, inside the board under HAND B; measured ink box
   (`code/hookbox24.mjs`) **y 617–994, x 163–852**; nothing below y 1000, nothing in the right 15% (x > 918), nothing under the mock bar/buttons.
   Hook size **98 px** (the 95–110 range; 98 is the most that keeps the 3 lines' descenders above y 1000). "بيرجع لورا" #FFD23F, "جرب دلوقتي" #FF5A4E.
   Card out at 3.06→3.26 s; captions from line 2.
2. **Mute test**: frame 0 = one big thumbs-up whose top segment is hooked far back + a thick red curved arrow curling down around the back of the tip.
   Frame 1 moves: the tip wiggles (hookcheck frame 1→2 diff 0.15 = "moving").
3. **Layout** (`layout-check.png`, before the render): #23 and #24 at 0 / 15 / 40 s on the same guides — board, desk, character identical.
4. **Contact sheet** (`contact-sheet.png`, 1 frame/s, 68 frames): الفهمان (orange hoodie, teal glasses, ف badge) behind the desk in every frame; study set normally lit
   throughout; cream board drawings big and inside the board; حمادة = the #17 drawing (beats 7, 8, 16 peeking, 17).
5. **Hand check**: one picture pair everywhere (also the traveller's thumb, the family's small hands, the phone, the friend); 1 thumb + 4 fingers; tip bends to the
   nail side away from the fingers; only the top joint; x-ray = one top joint in both thumbs.
6. Captions: script.txt words, zero tashkeel (stripped in code), no tag words, no "[MYSTERY PAUSE]"; "هيتش هايكر" kept on one card; key words coloured; gold "الفهمان كسبان".
7. **TWIST** on "على الآخر" (54.21 s): shocked + punch-in (aimed at the board so door + thumb stay in view) + shake; door swings wide past the stopper and the
   thumb tip swings fully back at the same moment. **Ending**: temple on "الفهمان" (66.33), wink on "كسبان" (67.07), gold caption to the last frame.
8. **Loop** (`loop-last-first.png`): last 0.4 s = frame-0 board + hook card; first-vs-last mean diff 6.4 (الفهمان's ending pose + gold caption, as #23).
9. **Pop scan**: flagged jumps are intended (hook card out 3 s, board changes, beat-4 zoom 12 s, door drop 42–43 s, twist punch 54–55 s, CTA 61 s, ending 66 s, loop 67.5 s).
10. No stretch over ~3 s without board motion (hands breathe/bob, clouds, blinks; the only freeze is the 0.79 s mystery pause, where only the "؟" pulses).
- Door/stopper/red bands appear only from line 14/15 on (no spoiler). No brands, no logos, no blood/bandage/pulling, no crack or bone sounds. SFX synthesized
  (`tools/thumb_sfx.py`), ~18 dB under the voice; no music.
- Substitutions (as #16–#23): no point-at-board pose -> finger up next to the board in the CTA; 🔔 drawn as a code bell (no emoji font).

## Thumbnail
`images/elfahman/thumbs/elfahman-24-thumb.png` (1080x1920, 1.2 MB) + `.jpg` (252 KB): "صباعك كده؟" white / "مش صدفة!" red (1.6x), HAND B big on a dark gradient,
الفهمان's library `shocked` pose bottom-left. QA copies: `qa24-thumb-180x320.png`, `qa24-thumb-4x5.png`, `qa24-thumb-side-by-side.png` (with the video's frame 0).
HAND B is ~72% of the width (not 85%): at 85% the hand would be taller than its 620–1350 slot.

## Credits
HAND A 169 + HAND B 290 + pre-test 147 + its transcript 95 + full take 645 + forced alignment 0 = **1,346** (cap 3,300). Build/render/thumbnail: 0.
Account 48,208 -> **49,554 used** (of 131,000) -> 81,446 left; unchanged after the build.
