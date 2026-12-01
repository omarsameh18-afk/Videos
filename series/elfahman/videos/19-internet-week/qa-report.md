# Episode 19 QA: لو النت وقع عن الدنيا أسبوع

## Output
- `elfahman-19-internet-week.mp4`: 1080x1920, **60 fps**, H.264 yuv420p (tv), AAC, **63.72 s**, **−14.1 LUFS**, peak −1.4 dBFS.

## Reused files (found before any generation)
1. Character library + study set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #18 render script: `src/elfahman/videos/Water.tsx` (+ `Boards18.tsx`). `Internet.tsx` copies its layout block unchanged (diff of the board section: identical).
3. حمادة: in #17/#18 he is ONE code drawing (`Hamada`, `src/elfahman/Boards17.tsx`), not a picture file; reused unchanged with its face states.
4. #17's 3 neighbours: `Person` old / track / cap (`Boards17.tsx`), recoloured where they appear twice (new optional `tc`/`pc` props, defaults unchanged).
5. Caption font Cairo Black; #18 voice settings: eleven_v4, voice XFkxnO6GgzVSxqEN2NVq, 1 generation, tags inline, no instruction tag (no speed setting on this connector).

## Layout (= #18 = #17 = #14 v2)
- `layout-check.png` (rendered BEFORE the full render): #18 and #19 side by side at 0 s, 15 s, 40 s. At 0 s and 15 s board size/position, desk height,
  character size/position are identical on the guides. At 40 s #19 is inside its twist punch-in (فعلا at 39.08 s; #18's twist is at 40.08 s), so the
  framing differs only by that camera move; the camera keys are the same values as #18.
- The study set is never dimmed. Only the board changes colour: day 5 a little grey, day 7 warm, mystery dark, twist part light/sea-blue.

## Voice and pacing (ONE eleven_v4 take, 1.0x, silence edited only)
- Hook test (line 1, 58 cr) + independent Scribe transcript (23 cr): "لو النت وقع عن الدنيا كلها أسبوع كامل" — all words right. One hook test only.
- Full take 65.92 s raw → 63.67 s (`tools/pace.py`, + `--set` per gap after `pacecheck.py`). Voice starts at 0.00 s.
- Hook 0.00–**2.67 s**, in one go with a **0.20 s** beat at "…". **Gap after the hook: 0.45 s.**
- Body (144 words, 3.12 → 63.27 s): **2.39 words/s** — below the 2.5–2.8 target; the gaps already sit at the brief's natural minimums and speed may
  not be changed (same situation as #18, 2.42).
- Sentence gaps 16 at **0.39–0.45 s, avg 0.42**. Comma gaps 14 at 0.19–0.22 (avg 0.21). "…" beats 0.27–0.32 (plus the 0.20 hook beat).
- **Mystery pause 0.82 s** (after "بس تفتكر ده ممكن يحصل بجد؟"). **Longest gap elsewhere: 0.45 s.** No lead silence; 0.44 s after the last word.
- Loudness not flat (`loudness.json`, speech frames per line): [whispers] mystery question −37.4 dB, [whispers] "مصر قالت…" −35.3 dB, line 2
  (whispered end) −28.0; surprise lines −21.6 (brother taller), −21.9 (satellite / two ships), −22.5 (cables). Per-second range −36.8 … −15.3 dB (std 4.7).
- Pronunciation: FREE forced alignment matched all 152 words with no gaps or drift (it shows nothing was skipped; it cannot prove every vowel).
  "المية" (45.52 s) vowel after م measured F1 ≈ 350–440 Hz, F2 ≈ 2,400–2,600 Hz = front /i~e/ → **meyya (percent)** as required. Nothing clearly wrong
  was found, so no word is flagged. Tags: each gets a short slot with no speech; [laughs softly] is a soft chuckle (delivery), no tag word audible.

## Picture checks
- `contact-sheet.png` (1 s, 64 frames): (a) الفهمان with orange hoodie / teal glasses / ف badge behind the desk in every frame; (b) set = #18, normally lit;
  (c) boards fill the board, nothing important cut off, every person drawn whole (the twist punch-in crops the board edges for ~1.5 s, as in #18);
  (d) حمادة = the #17 drawing in every beat (same pajamas outside too).
- Frame 0: caption 1 "لو النت وقع" (النت yellow) over the globe with glowing wifi signals; they flicker from frame 1 (frame 1→2 diff 3.9) and are all out
  by 1.2 s; red no-wifi sign on "وقع"; caption 2 on "عن" (0.80 s).
- TWIST on "فعلا" (39.08 s): shocked + punch-in + shake, the board flashes back to light; Egypt map on "مصر"; calendar lands CENTRE with "٢٠٠٨" in big
  red on "ألفين" and is held big ~1.0 s (40.75 → 41.73 s).
- SECOND REVEAL on "مركبين" (55.43 s): the B/W satellite photo zooms in on two ships at the cable cut, red circle draws, finger up; no shake/punch.
  Padlock + chain on "اتحجزوا".
- Ending: temple on "الفهمان" (62.13 s), wink on "كسبان" (62.87 s), gold caption to the last frame; last board = frame-0 board
  (board-area diff last → frame 0 = 2.3; `loop-last-first.png`; #18 was 3.3).
- Pop scan: every flagged jump is an intended beat (board changes, the 70% card, easing out of the punch-in, the loop board).
- Captions: zero tashkeel (stripped in code), no tag words, no [MYSTERY PAUSE], 2–3 words (one card "وحوالي ٧٠٪" = 4 spoken words shown as 2),
  digits ١٠ / ٢٠٠٨ / ٧٠٪, days as words. No brands. No stock transition line.
- Substitutions: no point-down pose in the library → finger up + bouncing ⬇ under the comment icon (as #16–#18); 🔔 drawn as an SVG bell (no emoji font).
  The mother = خالتي سعاد's drawing with a beige scarf; father / old man / cash man / phone friend / coworkers / queue / ahwa = #17's Person drawings
  (recoloured). Small place labels مصر / الخليج / الهند on the beat-13 map.

## Credits
Hook test 58 + hook transcript 23 + full take 1,313 + forced alignment 0 = **1,394**. Account 17,944 → 19,338 used (of 131,000): 113,056 → 111,662 left.
