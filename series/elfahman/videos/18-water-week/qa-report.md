# Episode 18 QA: لو المية قطعت عن الدنيا أسبوع

## Output
- `elfahman-18-water-week.mp4`: 1080x1920, **60 fps**, H.264 yuv420p (tv), AAC, **63.68 s**, **−14.0 LUFS**, peak −1.4 dBFS.

## Layout (= #17 = #14 v2, copied exactly)
- Water.tsx keeps every layout value of Blackout.tsx: set, CAM0 / BASE / NEAR framings, board x 110 y 106 820 x 910 with the wood frame, الفهمان 0.42
  sitting behind the desk, captions y 1385 (hook cards x 500, max width 820).
- `layout-check.png` (rendered BEFORE the full render): #17 and #18 side by side at 0 s, 15 s, 40 s: board size and position, desk height,
  character size and position are identical. Passed.
- The study set is never dimmed. Only the board changes colour: days 2–3 warm/dry (+ a light warm wash), the mystery board dark, Cape Town normal.

## Voice and pacing (ONE eleven_v4 take, 1.0x, silence edited only)
- Hook test (line 1 only, 62 cr) + independent Scribe transcript (26 cr): "لو المية قطعت عن الدنيا كلها أسبوع كامل" — all 8 words right. One hook test only.
- Full take 64.80 s raw → 63.69 s (`tools/pace.py`). The voice starts at 0.00 s.
- Hook 0.00–**2.86 s**, said in one go with a **0.20 s** beat at "…". **Gap after the hook: 0.43 s.**
- Body (145 words, 3.29 → 63.26 s): **2.42 words/s**. That is below the 2.5–2.8 target: the gaps already sit near the minimums the brief allows,
  and the speed may not be changed.
- Sentence gaps: 16 at **0.41–0.47 s, average 0.43 s**. Comma gaps: 9 at 0.18–0.22 s (average 0.20). "…" beats: 13 at 0.25–0.31 s
  (average 0.29, plus the 0.20 s hook beat).
- **Mystery pause 0.79 s** (after "بس تفتكر ده ممكن يحصل بجد؟"). **Longest gap anywhere else: 0.47 s.** No lead silence; 0.42 s after the last word.
- Loudness is not flat (`loudness.json`, speech frames per line): [whispers] day-3 line −27.2 dB, [whispers] mystery question −30.4 dB,
  night line ([laughs softly]) −21.5 dB. Surprise/story lines −17.3 to −18.0 dB ("لقى السوبر ماركت… والإزاز خلص" −17.5; "كان هيحصل فعلا…" −18.0),
  ending −16.5 dB. Per-second range −38.1 … −15.6 dB (std 4.9).
- Tags: forced alignment gives each tag a 0.05–0.15 s slot with no speech; [laughs softly] is a short chuckle before "وبص للسيفون". No tag word is audible.
- After-take word check: the full take was NOT transcribed independently (~360 credits would have put the video at ~1,700, over the 1,400 stop line).
  Forced alignment matched all 153 words with no gaps or drift, which only shows nothing was skipped. A formant measurement of the vowel after م in
  each "مية" reads open /a/ (= mayya) at 8.89 s, 22.27 s, 26.39 s and 58.95 s. It is inconclusive at **0.16 s** (hook "المية") and **36.04 s**
  ("مخزنة مية"): please listen to those two. Nothing was clearly wrong, so no second take was considered.

## Picture checks
- `contact-sheet.png` (1 s, 64 frames): passed (a)–(d): الفهمان with orange hoodie / teal glasses / ف badge behind the desk in every frame; set normally lit;
  boards fill the board, nothing cut off at the edges; حمادة = the #17 drawing (imported component) in every beat.
- Frame 0: caption 1 "لو المية قطعت" (المية yellow), big tap + full stream over a Cairo skyline. The stream thins from frame 1 (frame 1→2 diff 3.0)
  and stops by 1.5 s, when the last drop plips into the sink. Caption 2 "عن الدنيا كلها… أسبوع كامل؟" appears on "عن" (0.88 s).
- TWIST: shocked stare + punch-in + shake exactly on "فعلا" (40.08 s); the calendar flips to ٢٠١٨ with a red stamp; city on "مدينة كاملة";
  Africa map + pin "كيب تاون" on "كيب تاون" (the pin label is the only text on that board).
- Ending: temple on "الفهمان" (62.28 s), wink on "كسبان" (62.78 s), gold caption to the last frame; the last board is the frame-0 board
  (board-area diff last → frame 0 = 3.3, `loop-last-first.png`; #17 was 3.4).
- Pop scan: every flagged jump is an intended beat (board changes, the map fade, the twist punch-in, the loop board).
- Captions: 67 cards, zero tashkeel (stripped in code), no tag words, no [MYSTERY PAUSE], at most 3 words outside the hook cards,
  numbers as digits (٣ أيام، ٢٠١٨، ٥٠ لتر).
- No brands: plain shop (no name), unlabelled bottles, generic AC unit. No stock transition line.
- Substitutions: the library has no point-down pose, so the CTA uses finger up + a bouncing ⬇ under the comment icon (as #16/#17). The 🔔 emoji is drawn
  as an SVG bell (the render has no emoji font).

## Credits
Hook test 62 + hook transcript 26 + full take 1,246 + word timing 0 = **1,334**. Account 12,147 → 13,481 used (of 131,000): 118,853 → 117,519 left.
