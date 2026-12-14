# Episode 23 QA: الدش السخن في الشتا… ممكن يكون آخر دش!

## Output
- `elfahman-23-gas-heater.mp4`: 1080x1920, **60 fps** (4,008 frames), H.264 yuv420p (tv), AAC, **66.80 s** (limit 68 s),
  **−14.0 LUFS** integrated, peak −1.3 dBFS, LRA 7.6 LU (`scripts/loudnorm.sh`, true-peak limit −1.5 dBTP).
- Render: `npx remotion render series/elfahman/videos/23-gas-heater/code/index.ts Elfahman23Gas ...` (Remotion yuvj420p/pc -> converted to yuv420p/tv as #21/#22).

## Reused files (found before any generation)
1. Character library + study/desk set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #22 render script: `series/elfahman/videos/22-leftover-rice/code/Rice.tsx` — `code/Gas.tsx` copies its layout block, camera framings, character size and HOOK CARD code.
3. حمادة: the ONE code drawing `Hamada` (`src/elfahman/Boards17.tsx`), unchanged; dizzy spirals / chattering teeth / bare-shoulder shower clip are overlays on it.
4. Caption font Cairo Black; voice eleven_v4, XFkxnO6GgzVSxqEN2NVq, 1 generation, tags inline (= #22).
5. `images/elfahman/credits.md`.

## Voice (ONE take, 1.0x, silence edited only)
- Take 70.56 s raw -> 66.80 s. No speed change. Starts at frame 0, 0.45 s tail.
- Hook 0.00–**3.29 s**, said in one go with one 0.23 s "…" beat; **gap after the hook 0.40 s**. (`scripts/hookcheck.py` reports 1.36 s because it takes the "…" beat as the end.)
- Body: 149 words / 62.66 s = **2.38 words/s** (below the 2.5–2.8 target — the take itself is that pace; no time-stretch allowed).
- `pacecheck.txt`: sentence gaps n=26 **0.35–0.47 s, avg 0.40**; commas n=13 0.17–0.24 (avg 0.21); "…" beats 0.26–0.34 (hook's 0.23);
  **mystery pause 0.81 s** after "والأغرب؟"; **longest other silence 0.47 s**.
- Whispered lines 10/12/17: Scribe word times corrected from the waveform (`tools_fix_whisper23.py`); the 0.6 s pause Scribe put after "تنس" is the comma after "عالمي".
- Line gain only (`loudness_lines.json`): hook +4 dB (came out quiet), line 11 +1.5, line 16 −4, line 18 −3.
  Lines: **line 11 −15.8 dB** vs line 12 −34.6, line 16 −20.8, line 17 −32.3, line 18 −21.9 (all quieter). Per second −38.5 … −14.9 dB (std 5.9) — not flat.
- Forced alignment (free): all 157 words + 11 tag tokens matched, incl. every word on the brief's list. (It matches the sent text; it does not prove pronunciation. No paid transcript of the full take.)
- Pre-test (lines 7+17, transcribed): all checked words right except كسب written "كاس"; acoustic check = "kiseb" (short /i/, /s/, /b/ closure) -> no 2nd pre-test.

## Picture checks
1. **Frame 0** (`frame0-phone.png`, 360x640 + YouTube UI mock, next to #22 frame 0): all 8 hook words, 2 lines, inside the board under the bathroom drawing,
   nothing below y 1000, nothing in the right 15%, clear of the bottom bar and button column. **Hook size 71 px**: line 1 is 1,108 px at 100 px; the 808 px box
   (x 110–918) allows 71 px — the 95–110 px in the brief cannot fit (same conflict as #21/#22). Colours: "الدش السخن" #FFD23F, "آخر دش" #FF5A4E. Card out 3.59→3.79 s; captions from line 2.
2. **Mute test**: frame 0 = white gas heater with a yellow-orange flame, closed frosted window with snow, حمادة's head above the shower curtain (happy, eyes closed, steam),
   3 grey CO ghosts drifting from the heater to him. Frame 1 moves (steam, flame flicker, water drops, ghosts) but only slightly: hookcheck diff **0.10** (its "moving" mark is 0.15).
3. **Layout** (`layout-check.png`, before the full render): #22 and #23 at 0 / 15 / 40 s on the same guides — board, desk, character identical.
4. **Contact sheet** (`contact-sheet.png`, 1 frame/s, 67 frames): الفهمان (orange hoodie, teal glasses, ف badge) behind the desk in every frame; set normally lit throughout
   (only the board dims: beat 12 night, 16 dark, 17–18 night); drawings fill the board; حمادة = the #17 drawing; one `Ghost` component everywhere; bathroom frames:
   حمادة only head + bare shoulders above an opaque curtain, or undershirt + pajamas / blanket.
5. **RESPECT RULE** (37.7–39.7 s, 54.3–61.0 s): empty bedroom (space heater, door, clock, lamp, made empty bed), racket/ball/trophy "أستراليا", guest house (light off),
   pool + pool heater + loose pipe ✗ + one ghost. No person, no figure, no silhouette, no name. الفهمان worried, no sweat drop, no laugh, no wink.
6. Captions: zero tashkeel (0 harakat in caption words and hook), no tag words, no "[MYSTERY PAUSE]"; "٢٥٠ مرة"; key words coloured; gold "الفهمان كسبان".
7. **TWIST** on "ميتين" (36.22 s): shocked + punch-in + shake + "٢٥٠×" stamp. **SECOND REVEAL** on "سخان حمام سباحة" (59.2 s): pan, ghost drifts to the window, no shake/punch.
   **Ending**: temple on "الفهمان" (65.42 s), wink on "كسبان" (65.98 s), gold caption to the last frame.
8. **Loop** (`loop-last-first.png`): last 0.4 s = frame-0 board + hook card; first-vs-last mean diff 6.2 (الفهمان's ending pose + gold caption).
9. **Pop scan**: flagged jumps are intended (hook card out, board changes, punch-in, the "مات" cut 56.6 s, CTA 61.4 s, ending pose 65.4 s, loop board 66.4 s).
- Substitutions (as #16–#22): no point-down pose -> finger up + bouncing ⬇ under the comment bubble; 🔔 drawn as a code bell (no emoji font).
  No music (SFX only, synthesized, `tools/gas_sfx.py`). No brands, no logos.

## Thumbnail
`images/elfahman/thumbs/elfahman-23-thumb.png` (1080x1920) + `.jpg` (264 KB): "ناره صفرا؟" white / "اطلع فورا!" red (1.6x), the #23 heater with a yellow-orange
flame + 3 CO ghosts on a dark gradient, الفهمان's library `shocked` pose. QA copies: `qa23-thumb-180x320.png`, `qa23-thumb-4x5.png`, `qa23-thumb-side-by-side.png`.

## Credits
Pre-test 82 + its transcript 50 + full take 625 + forced alignment 0 = **757**. Build/render/thumbnail: 0. Account 43,539 -> **44,296 used** (of 131,000), unchanged after the build.
