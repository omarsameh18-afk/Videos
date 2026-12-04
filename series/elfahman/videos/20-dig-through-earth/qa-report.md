# Episode 20 QA: إيه اللي هيحصل لو حفرت لحد الناحية التانية من الأرض؟

## Output
- `elfahman-20-dig-through-earth.mp4`: 1080x1920, **60 fps**, H.264 yuv420p (tv), AAC, **64.83 s**, **−14.1 LUFS**, peak −1.4 dBFS.
  (The Remotion render came out yuvj420p / pc range; it was converted to yuv420p tv range to match #19, audio copied untouched.)

## Reused files (found before any generation)
1. Character library + study set: `public/elfahman/lib/` (`src/elfahman/lib/Character.tsx`, `Set.tsx`).
2. #19 render script: `src/elfahman/videos/Internet.tsx` (+ `Boards19.tsx`). `code/Dig.tsx` copies its layout block unchanged.
3. حمادة: the ONE code drawing `Hamada` (`src/elfahman/Boards17.tsx`), unchanged, face states only.
4. #17's neighbours: `Person` old / track / cap (`Boards17.tsx`); the mother = `Suad` (`Boards18.tsx`) with #19's beige scarf.
5. Caption font Cairo Black; #19 voice settings: eleven_v4, voice XFkxnO6GgzVSxqEN2NVq, 1 generation, tags inline, no speed setting on this connector.

Code entry for this episode lives in the episode folder (`code/Root20.tsx`, `code/index.ts`, `code/Dig.tsx`, `code/Boards20.tsx`) because
this session was only allowed to write in `series/elfahman` and `images/elfahman`. Render:
`npx remotion render series/elfahman/videos/20-dig-through-earth/code/index.ts Elfahman20Dig out/elfahman-20-raw.mp4 --public-dir=public ...`
then `scripts/loudnorm.sh`.

## Layout (= #19)
- `layout-check.png` (rendered BEFORE the full render): #19 and #20 side by side at 0 s, 15 s, 40 s. At 0 s and 15 s board size/position, desk
  height and character size/position are identical on the guides. At 40 s #19 is inside its own twist punch-in, so framing differs only by that camera move.
- The study set is never dimmed; only the board changes colour (core red, mystery dark, Russia snow white).

## Voice and pacing (ONE eleven_v4 take, 1.0x, silence edited only)
- Hook test (74 cr) + independent Scribe transcript (21 cr): "إيه اللي هيحصل لو حفرت لحد الناحية التانية من الأرض؟" — all 10 words right. One hook test only.
- Full take 64.80 s raw → **64.84 s** (`tools/pace.py` + `--set` per gap after `pacecheck.py`). Voice starts at 0.00 s, **0.40 s** tail. Under 66 s; no speed change.
- Hook 0.00–**2.57 s** in one go; gap after the hook **0.42 s**.
- Body 155 words in 61.41 s = **2.52 words/s**.
- Sentence gaps 16 at **0.37–0.46 s (avg 0.41)**. Comma gaps 11 at 0.20–0.24 (avg 0.22). "…" beats 0.26–0.30.
- **Mystery pause 0.79 s** (after "… حاول يحفرها بجد؟"). **Longest gap elsewhere 0.46 s.**
- Loudness not flat (`loudness.json`): whispered lines −28.6 / −26.5 dB, surprise line −17.0 dB; per second −32.0 … −14.4 dB (std 3.9).
- Pronunciation: FREE forced alignment matched all 165 words, no gaps or drift (it cannot prove every vowel). Formant checks: "مية" (45.94 s) and
  "المية" (51.82 s) front vowel, F1 ≈ 300–400 Hz, F2 rising to 2,000–2,600 Hz → **meyya** as required; "يقع" (26.56 s) back vowel, F2 ≈ 980 Hz
  → **yo2a3**. Nothing flagged.

## Picture checks
- `contact-sheet.png` (every 1 s, 65 frames): (a) الفهمان (orange hoodie, teal glasses, ف badge) behind the desk in every frame; (b) set = #19, normally
  lit; (c) boards readable, nothing important cut off (the twist punch-in crops board edges briefly, as in #17–#19); (d) حمادة = the #17 drawing in every beat.
- **Frame 0**: caption 1 "إيه اللي هيحصل لو" over the cut-away Earth with حمادة + shovel on top and the مصر label. Frame 0→1 differs (diff 4.9).
  Caption 2 "حفرت لحد الناحية التانية من الأرض؟" (حفرت yellow, الناحية التانية red) on "حفرت" (0.99 s → card at 1.00 s).
- **TWIST** on "فعلا" (35.80 s): shocked stare + punch-in + small shake; board flashes to the snowy Russia drill site.
- **١٩٧٠**: counter rolls in big, calendar lands at the board centre and is held big **36.82 → 38.17 s (1.35 s)**.
- **١٨٠ درجة**: card full size at the centre **~46.2 → 47.35 s (~1.1 s)**, then shrinks to the corner.
- **SECOND REVEAL** on "قد الطبق" (56.30 s): zoom to the welded cap next to the plate, finger up, no shake.
- **Ending**: temple on "الفهمان" (63.21 s), wink on "كسبان" (63.97 s), gold caption held to the last frame.
- **Loop**: last board = frame-0 board (board-area diff last → frame 0 = **0.79**; whole frame 11.5 only because of caption + pose). `loop-last-first.png`.
- **Pop scan** (`scripts/popscan.py`): every flagged jump is an intended beat: caption card 2 (1.00 s), board changes, twist flash (35.82 s),
  the year counter rolling (36.53–36.82 s), the depth counter, the ١٨٠ card, the cap/plate zoom, the loop board (63.2 s).
- Captions: 64 cards, zero tashkeel, no tag words, 2–3 words per card (hook excepted), digits ٤ / ٣٠٠٠ / ٤٠ / ١٩٧٠ / ٢٠ / ١٢ / ١٨٠ / ١٪, key words
  coloured, between y 1250 and 1500. No brands, no flags.
- Substitutions: no point-down pose in the library → finger up + bouncing ⬇ under the comment icon (as #16–#19); 🔔 drawn as an SVG bell (no emoji font).

## Credits
Hook test 74 + hook transcript 21 + full take 1,333 + forced alignment 0 = **1,428** (cap 1,450).
Account 25,002 → **26,430 used** (of 131,000): 105,998 → **104,570 left** (above the 16,000 BrainPump reserve). Logged in `images/elfahman/credits.md`
only (not `docs/budget.md`, which is outside the folders this session may write).
