# Episode 21 QA: إيه اللي هيحصل لو الدنيا كلها نطت مرة واحدة؟

## Output
- `elfahman-21-everyone-jumps.mp4`: 1080x1920, **60 fps**, H.264 yuv420p (tv), AAC, **60.55 s**, **−14.1 LUFS**, peak −1.3 dBFS.
  (Remotion rendered yuvj420p / pc range; converted to yuv420p tv range like #20; then `scripts/loudnorm.sh`.)
- Render: `npx remotion render series/elfahman/videos/21-everyone-jumps/code/index.ts Elfahman21Jumps out/elfahman-21-raw.mp4 --public-dir=public ...`

## Reused files (found before any generation)
1. Character library + study set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #20 render script: `series/elfahman/videos/20-dig-through-earth/code/Dig.tsx`. `code/Jumps.tsx` copies its layout block unchanged.
3. حمادة: the ONE code drawing `Hamada` (`src/elfahman/Boards17.tsx`), face states only (legs redrawn only so the slippers can fly off).
4. #17's neighbours: `Person` (old / track / cap); crowd, scientists, insurance man = `Person` with colour overrides; schoolchildren drawn in code.
5. Caption font Cairo Black; voice eleven_v4, XFkxnO6GgzVSxqEN2NVq, 1 generation, tags inline (= #20).

## HOOK CARD
- Frame 0: "إيه اللي هيحصل لو" / "الدنيا كلها نطت مرة واحدة؟" in 2 lines inside the board, under the crowd drawing; white + black outline,
  "الدنيا كلها" #FFD23F, "نطت" #FF5A4E, Cairo Black. Text block x 110–918, y ≈ 700–890 (no word below y 1000 or in the right 15%).
- **Size conflict:** line 2 is 1,267 px wide at 100 px, so fitting inside x 110–918 needs **62 px**, not 95–110. The hard limits
  (inside the board, max width, not in the right 15%) were kept; the size was not. `frame0-phone.png` (360x640 + YouTube UI mock, next to #20):
  both lines readable at phone size, clear of the bottom bar and the button column.
- Hook voice 0.00–**2.71 s**; card slides up/fades 3.01→**3.21 s** (= hook end + 0.5 s); first caption from line 2 at 3.21 s. Gap after hook **0.40 s**.
- Frame 0→1 differs (crowd mid-jump, mean diff 2.2).

## Layout (= #20)
- `layout-check.png` (rendered BEFORE the full render): #20 and #21 at 0 / 15 / 40 s on the same guides: board, desk, character identical.
  Study set normally lit the whole video; only boards change colour.

## Voice and pacing (ONE eleven_v4 take, 1.0x, silence edited only)
- Take 63.28 s raw → **60.55 s** (`tools/pace.py`, silence only; no speed change). Starts at 0.00 s, **0.40 s** tail.
- ذرة: pre-test 1 said "darra" (no frication); pre-test 2 with زَرَّة = "zarra" (acoustic check). The full take used زَرَّة.
- Body 132 words / 56.9 s = **2.32 words/s** (below the 2.5–2.8 target: the take itself is slow; no time-stretch allowed).
- Sentence gaps 17: **0.33–0.42 s, avg 0.38**, except one 0.19 s after "واحدة." (line 2's laugh starts straight after it; set on purpose).
  Comma gaps 0.17–0.19. "…" beats 0.27–0.29. **Mystery pause 0.79 s** after "بجد؟". **Longest other silence 0.47 s.**
- Countdown onsets ٣ 11.87, ٢ 12.69, ١ 13.51, نطوا 14.23 s.
- Loudness (`loudness.json`): lines −18…−20 dB; the two [whispers] lines −32.2 / −31.4 dB; per second −40.3 … −14.7 dB (std 5.8).

## Picture checks
- `contact-sheet.png` (every 1 s): الفهمان behind the desk in every frame (library poses only); boards readable; حمادة = the #17 drawing.
- **TWIST** on "فعلا" (31.00 s): shocked stare + punch-in + shake; white flash to the Britain board.
- **٢٠٠١**: calendar lands big at the board centre on "ألفين" (32.55 s), full size **≈32.65 → 33.50 s (~0.85 s)**.
- **SECOND REVEAL** on "شخبطة صغيرة" (46.88 s): zoom on the seismograph squiggle, laughing, no shake/punch.
- **Ending**: temple on "الفهمان" (58.92 s), wink on "كسبان" (59.68 s), gold caption to the last frame.
- **Loop** (`loop-last-first.png`): last 0.4 s = frame-0 board + hook card. Last frame vs frame 0: hook/grass area diff 0.9, sky 0.6;
  crowd 10.6 = less than one frame of jump motion (frame 0→1 = 14.9), so the jump continues across the loop.
- **Pop scan**: flagged jumps are all intended: hook card out (3.0 s), sentence board changes, countdown numbers, twist flash (31.0 s),
  calendar (32.5 s), punch/zoom moves, loop board (60.15 s).
- Captions: 2–3 words per card except the countdown (٣… ٢… ١… ونطوا!) and four one-word sentence ends (بالظبط، ومستنيين، والأغرب؟، والنتيجة؟);
  zero tashkeel (stripped in code), no tag words, digits ٨ مليار / ١٢ / ٣… ٢… ١ / ٢٠٠١ / ١١, key words coloured, gold "الفهمان كسبان".
- No brands or logos. Substitutions: no point-down pose → finger up + bouncing ⬇ (as #16–#20); bell drawn as SVG;
  "اشترك عشان الجاية" label copied from #20.

## Credits
Pre-test 1 124 + its transcript 40 + pre-test 2 59 + full take 1,220 + forced alignment 0 = **1,443** (cap 1,500).
Account 31,744 → **33,187 used** (of 131,000): 99,256 → **97,813 left**. Logged in `images/elfahman/credits.md`.
