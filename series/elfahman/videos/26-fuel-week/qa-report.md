# Episode 26 QA: لو البنزين خلص من الدنيا أسبوع

## Output
- `elfahman-26-fuel-week.mp4`: 1080x1920, **60 fps** (4,042 frames), H.264 yuv420p (tv), AAC, **67.37 s** (limit 72 s), **−14.1 LUFS** integrated,
  peak −1.4 dBFS (true-peak limit −1.5 dBTP, `scripts/loudnorm.sh`), LRA 3.1 LU.
- Render: ONE full render `npx remotion render series/elfahman/videos/26-fuel-week/code/index.ts Elfahman26Fuel ...` (yuvj420p/pc -> yuv420p/tv as #21–#25).
  After QA, the pump-display blink was switched from cosine to sine (a cosine is at its slowest exactly at frame 0, so frame 1 barely moved); the frames that
  show the blinking pump (0–239, 660–730, 3940–4041) were re-rendered picture-only and spliced in frame-exact (as #24/#25). Audio untouched.

## Reused files (found before any generation)
1. Character library + study/desk set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #24 render script: `series/elfahman/videos/24-hitchhiker-thumb/code/Hitch.tsx` (HOOK CARD, layout, camera) as copied unchanged by #25 `Eyes.tsx` -> `code/Fuel.tsx`;
   per-line loudness fix `tools_lines24.py` -> `tools_lines26.py`.
3. #17 `src/elfahman/videos/Blackout.tsx` + `src/elfahman/Boards17.tsx`, #18 `src/elfahman/videos/Water.tsx` + `src/elfahman/Boards18.tsx`: DAY COUNTER = #17's
   `DayPill` look (yellow pill, ink outline, Cairo Black), here small in the board's top-left corner as the brief asks ("يوم ١/٣/٤/٥/٧", flips on the day words).
4. حمادة: the ONE code drawing `Hamada` (`src/elfahman/Boards17.tsx`), unchanged (no raster picture of him exists). Faces: confident = neutral, happy = happy,
   shocked = amazed, scared = worried. Walking = the same drawing moved with a bob. On the bike: legs hidden, the same striped pajama pattern + blue slippers drawn
   folded (knees up to his ears on "ودانه"). Pump worker = #17 `Person` ('cap', plain green uniform, no logo).
5. Caption font Cairo Black; voice eleven_v4, XFkxnO6GgzVSxqEN2NVq, 1 generation, connector defaults, tags inline (= #24/#25), NO whisper tag.
6. `images/elfahman/credits.md`.

## Voice (ONE take, 1.0x, silence edited only)
- Pre-test (lines 1, 3, 12, 14; 166 + transcript 94): every checked word right (`pretest1.transcript.txt`; هاكرز heard as the English "Hackers"). No 2nd pre-test.
- Full take 68.88 s raw (646). Free forced alignment: all 161 words + 4 tag tokens matched, incl. every word on the brief's list (alignment matches the sent
  text; it does not prove pronunciation — no paid transcript of the full take). No word reported wrong.
- Pause edit (`tools/pace.py`): 67.37 s. Voice from frame 0, 0.42 s tail.
- **Hook 0.00–3.11 s** (one breath, "…" beat 0.26 s inside), **gap after the hook 0.43 s**.
- Body: 152 words / 63.40 s = **2.40 words/s**. Sentence gaps n=17 **0.35–0.45 s, avg 0.41**; commas n=16 0.17–0.23 (avg 0.21); "…" beats 0.26–0.32;
  **mystery pause 0.79 s** after "خيال؟"; **longest other silence 0.45 s** (`pacecheck.txt`).
- Line gain only (`tools_lines26.py`, 40 ms ramps): line 11 +2.5, 3 +1, 4 +1, 12 +1, 17 +1 dB. Final mix per line vs body: **−1.2 … +1.5 dB**
  (`loudness_lines_final.txt`; nothing whispered or hushed).

## Picture checks
1. **Frame 0** (`frame0-phone.png`, 360x640 + Shorts UI mock, next to #24 frame 0): all 9 hook words, 3 lines, inside the board under the drawing; measured ink
   box (`hookbox.txt`) **y 617–979, x 114–903**; nothing below y 1000, nothing in the right 15% (x > 918), nothing under the mock bar/buttons.
   **Hook size: lines 1 and 3 = 98 px, line 2 = 75 px.** Line 2 "من الدنيا كلها أسبوع…" is 1,043 px wide at 100 px, so with the brief's exact 3-line break
   and the 800 px box, 75 px is the most it can be (the 90–105 px target is not reachable for that line). "البنزين خلص" #FF5A4E, "أسبوع" #FFD23F.
   Card out at 3.41→3.61 s; captions from line 2.
2. **Mute test**: gas-station pump, display "٠٠٠", big red ✗ on it, a row of cars bumper to bumper with honk lines -> "no fuel, street stuck". Frame 1 moves:
   the display brightens every frame from frame 0 (`frame0-motion.png`), honk lines flicker, cars bob. (hookcheck's whole-frame mean is 0.13, under its 0.15
   cut-off, because the moving parts are small.)
3. **Layout** (`layout-check.png`): #24 and #26 at 0 / 15 / 40 s on the same guides — board, desk, character identical.
4. **Contact sheet** (`contact-sheet.png`, 1 frame/s, 67 frames): الفهمان (orange hoodie, teal glasses, ف badge) behind the desk in every frame; set normally lit
   throughout; drawings big and inside the board; حمادة = the #17 drawing (beats 2–5, 9); day counter يوم ١ (4–16 s) / ٣ / ٤ / ٥ / ٧, gone from 39.3 s (line 10).
   "Real event" tint (desaturated + film grain + soft vignette) 41.2–58.0 s (lines 11–14).
5. Captions = script.txt words, zero tashkeel (stripped in code), no tag words, no "[MYSTERY PAUSE]"; year shown as "٢٠٢١"; key words coloured; gold "الفهمان كسبان".
   No logos/brands: generic blue canopy, plain pumps, unmarked cars/microbus/trucks, red crescent without text, plain map (no names), hooded figure without
   face/flag/name, warning card without logo/account. The bag in beat 14 is EMPTY next to a pump, nobody pours anything, ✗ stamped on it.
6. **TWIST** on "حصل بجد" (43.02): shocked + punch-in + shake; the year card bounces. **Year card** "٢٠٢١" big from 41.25 s, moves aside at 43.7 s (**2.4 s hold**).
   **PAYOFF** temple on "أكياس" (56.99) + short laugh after "بلاستيك". **Ending**: temple on "الفهمان" (65.80), wink on "كسبان" (66.53), gold caption to the last frame.
7. **Loop** (`loop-last-first.png`): last 0.4 s = frame-0 board + hook card; first-vs-last mean diff 6.45 (الفهمان's ending pose + gold caption, as #23–#25).
8. **Pop scan** (`popscan.txt`): 26 events, all intended (hook card out 3.4 s, board changes, queue pan 5.7–7.6 s, microbus 14.7 s, lights flicker 33.6 s, twist 43.0 s,
   map 43.8 s, stamp 57.0 s, dashboard 63.8 s, ending 65.7 s, loop 67.0 s).
9. **Still check** (`stillcheck.txt`): longest stretch with no board motion 0.8 s (limit ~3 s). Nothing from the 2021 story (map, pipeline, hacker, bag) before line 11.
- SFX synthesized (`series/elfahman/tools/fuel_sfx.py` + #24/#25 files), ~18 dB under the voice; no music; no explosion/fire/crash sounds.
- Substitutions (as #16–#25): no point-at-board pose -> finger up next to the board in beat 16; 🔔 drawn as a code bell (no emoji font).

## Thumbnail
`images/elfahman/thumbs/elfahman-26-thumb.png` (1080x1920, 1.07 MB) + `.jpg` (0.25 MB): "البنزين خلص" white 88 px / "أسبوع كامل!" red 140 px (1.6x), the frame-0
pump with "٠٠٠" + ✗ + stuck cars big on a dark gradient, الفهمان's library `shocked` pose bottom right. QA copies: `qa26-thumb-180x320.png`, `qa26-thumb-4x5.png`,
`qa26-thumb-side-by-side.png` (with the video's frame 0).

## Credits
Pre-test 166 + its transcript 94 + full take 646 + forced alignment 0 = **906** (cap 2,800). Pictures 0. Build/render/thumbnail: 0.
Account 68,046 -> **68,952 used** (of 131,000) -> 62,048 left; unchanged after the build.
