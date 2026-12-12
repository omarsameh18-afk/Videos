# Episode 22 QA: رز امبارح ممكن يسممك… حتى لو سخنته!

## Output
- `elfahman-22-leftover-rice.mp4`: 1080x1920, **60 fps** (4,476 frames), H.264 yuv420p (tv), AAC, **74.60 s** (approved limit for this video: 76 s),
  **−14.3 LUFS** integrated, peak −1.4 dBFS (`scripts/loudnorm.sh`, true-peak limit −1.5 dBTP).
- Render: `npx remotion render series/elfahman/videos/22-leftover-rice/code/index.ts Elfahman22Rice ...` (Remotion yuvj420p/pc -> converted to yuv420p/tv as #21).
  Frames 3560–3690 (59.3–61.5 s) re-rendered after QA (the rules board opened empty for 1.6 s; now a steaming rice dish) and spliced in.

## Reused files (found before any generation)
1. Character library + study/desk set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #21 render script: `series/elfahman/videos/21-everyone-jumps/code/Jumps.tsx` — `code/Rice.tsx` copies its layout block, camera framings, character size and HOOK CARD code.
3. حمادة: the ONE code drawing `Hamada` (`src/elfahman/Boards17.tsx`), face states only (happy = confident/proud, amazed, worried = scared, sleepy, neutral).
4. Caption font Cairo Black; voice eleven_v4, XFkxnO6GgzVSxqEN2NVq, 1 generation, tags inline (= #21).
5. `images/elfahman/credits.md`.

## Voice (ONE take, 1.0x, silence edited only; Omar approved the natural-gap version)
- Take 75.28 s raw -> 74.57 s voice (+0.03 s mp3 padding). No speed change. Starts at frame 0, **0.40 s** tail.
- Edits: `tools/pace.py` natural gaps; one missing sentence gap after "نفس الميكروب ده." filled with 0.305 s digital silence; 4 sentence gaps that
  measured < 0.35 s as heard (بالميكروويف، كلهم، صحيش، الغدا) lengthened to 0.38 s. Line gain only: line 11 +1.5 dB, lines 14–16 −3 dB (serious, quiet).
- Hook 0.00–**2.88 s**, said in one go with one 0.23 s "…" beat; **gap after the hook 0.47 s**. (`scripts/hookcheck.py` reports 1.75 s because it takes the "…" beat as the end.)
- Body: 167 words / 70.83 s = **2.36 words/s** (below the 2.5–2.8 target — the take itself is that pace; no time-stretch allowed).
- `pacecheck.txt`: sentence gaps n=22 **0.35–0.47 s, avg 0.39**; commas n=9 0.17–0.24 (avg 0.21); "…" beats 0.23–0.35; **mystery pause 0.78 s**
  after "طب ما حمادة سخنه؟"; **longest other silence 0.47 s**.
- Loudness (`loudness.json`, voice): lines −18.4…−22.6 dB; whispered line 10 −29.6 dB; **line 11 −19.1 dB vs lines 14/15/16 −22.1 / −24.3 / −24.1 dB**;
  per second −35.0 … −14.0 dB (std 4.2) — not flat.
- Forced alignment (free): all 174 words matched, incl. امبارح، يسممك، سخنته، حلة، البوتاجاز، غلت، بتموت، نبص، باسيلس سيريوس، الغليان، سليمة، تصحى، بيتضاعف،
  عشرين دقيقة، سم، غليته، بيتأثر، بالميكروويف، ترجيع، مغص، بيخفوا، ألفين وتمانية، بلجيكا، مكرونة، بايتة، التلاجة، صحيش، يتاكل، يتسخن، يدخل، بتبات، الغدا، كسبان.
  (Forced alignment matches the sent text; it does not prove pronunciation. No paid transcript of the full take, as the brief says.)

## Picture checks
1. **Frame 0** (`frame0-phone.png`, 360x640 + YouTube UI mock, next to #21 frame 0): all 7 hook words, 2 lines, inside the board under the pot drawing;
   text block x ≈ 122–906, y ≈ 705–900 (nothing below y 1000, nothing in the right 15%), clear of the bottom bar and button column.
   **Hook size: 66 px** (line 1 is 1,189 px at 100 px; the 808 px box allows 66 px — the 95–110 px in the brief cannot fit, same conflict as #21).
   Colours: "رز امبارح" #FFD23F, "يسممك" #FF5A4E, "سخنته" #FFD23F, white + black outline, Cairo Black. Card out 3.18→3.38 s; captions from line 2 at 3.38 s.
2. **Mute test**: frame 0 reads as a pot of rice on a stove with a germ peeking over the rim; frame 1 already moves (steam curl + germ peek; diff 0.44).
3. **Layout** (`layout-check.png`, rendered before the full render): #21 and #22 at 0 / 15 / 40 s on the same guides — board, desk, character identical.
4. **Contact sheet** (`contact-sheet.png`, 1 frame/s, 75 frames): الفهمان (orange hoodie, teal glasses, ف badge) behind the desk in every frame; set normally
   lit throughout (only the board dims: mystery, beat 14 "بس مش كلهم", beats 15–16 night); boards fill the board, nothing cut off, people drawn whole;
   حمادة = the #17 drawing; the germ = one `Germ` component everywhere.
5. **RESPECT RULE** (49.7–59.4 s, checked frame by frame in code + sheet): calendar ٢٠٠٨, Belgian stripes flag, spaghetti plate, 5 crossed days, microwave light,
   bedroom window (light off), morning + alarm clock alone, the germ small in the window corner. No person, no body, no skull, nothing sick. الفهمان worried, no sweat drop.
6. Captions: zero tashkeel (checked in code: 0 harakat), no tag words, no "[MYSTERY PAUSE]"; digits ٢٠ دقيقة / لـ٦ ساعات / ٢٠٠٨ / ٢٠ سنة / ٥ أيام; key words coloured; gold "الفهمان كسبان".
7. **TWIST** on "مش" (39.56 s): shocked + punch-in + shake. **SECOND REVEAL** on "نفس الميكروب ده" (58.2 s): germ fades in small, no shake/punch, board brightens.
   **Ending**: temple on "الفهمان" (72.97 s), wink on "كسبان" (73.77 s), gold caption to the last frame.
8. **Loop** (`loop-last-first.png`): last 0.4 s = frame-0 board + hook card; board area diff last vs first 3.2 (germ/steam motion), the rest is الفهمان's ending pose + gold caption.
9. **Pop scan**: flagged jumps are intended (hook card out, board changes, punch-in, morning cut at "وما صحيش", ending pose/camera, loop board at 74.2 s).
- Substitution (as #16–#21): no point-down pose -> finger up + bouncing ⬇ under the comment icon. No music (SFX only, synthesized). No brands, no logos.

## Credits
Pre-test 95 + its transcript 55 + full take 698 + forced alignment 0 = **848**. Build/render: 0. Account 39,563 -> **40,411 used** (of 131,000), unchanged after the build.
