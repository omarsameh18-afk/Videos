# Episode 26 v2 QA (fix round): lines 7, 8, 9 replaced

- `elfahman-26-fuel-week-v2.mp4`: 1080x1920, 60 fps (4,092 frames), yuv420p (tv), AAC, **68.20 s** (limit 72 s), **−14.1 LUFS**, peak −1.4 dBFS, LRA 3.2 LU.
  One full render of composition `Elfahman26FuelV2` (`code/FuelV2.tsx`, `code/Boards26v2.tsx` = v1 copies; word indices after line 9 +2).
- Voice: ONE eleven_v4 generation of the 3 new lines (143 credits, `voice_v2_lines.sent.txt`), same voice / model / connector defaults / inline [laughs] as v1.
  The connector has no previous_text / next_text, so no context was passed. Free alignment (returned with the generation): all 35 words + [laughs] matched.
  Checked words (final timeline): جبل 26.29 · واقفة. 28.89 · الموتور… 31.37 · والموتور 32.17 · قرب 33.09 · يفصل! 33.53 · ورجليه 38.32 · بتخبط 38.80 · دقنه! 39.44.
- Edit (`audio/vo_v2.mp3`, `audio/vo_v2.json`): old lines 7–9 cut on the measured silences, new lines paced at 1.0x (`tools/pace.py`), 15 ms fades at the joins,
  per-line gain −1.8 / −1.1 / −1.4 dB -> new lines vs body **+0.1 / +0.1 / +0.6 dB** (`loudness_lines_v2.txt`). Everything after line 9 = v1 shifted by **+0.839 s**.
  Gaps (`gaps_v2.txt`): line 6→7 0.40, 7→8 0.44, 8→9 0.38, 9→10 0.43; "…" 0.31 / 0.31; commas 0.18–0.22; **longest gap 0.44 s**; mystery pause **0.79 s**.
- Board: beat 7 = bags grow into a tall mountain on "جبل", garbage truck parks, gauge on E + grey exhaust puff on "واقفة" (no tongue); SFX bag flops + engine that coughs
  and dies (no gulp). Beat 8 = same hospital/generator, rumble on "الموتور", needle to E + one light flicker on "قرب يفصل". Beat 9 = same حمادة on the tiny bike, from
  "بتخبط" his knees bob up and hit his chin 3 times (a tiny "tok" each), wobbling. Poses: temple (7), worried + sweat (8), laughing (9).
- `contact-sheet-v2-lines6-10.png` (1 frame/s, 20.9–41.9 s from the MP4): new captions right, no "عطشانة / المولد / يتمون / ودانه", no tongue, day counter يوم ٤ / ٥ / ٧.
- Loop: frame 0 v1 vs v2 mean diff 0.04 (unchanged); last frame v1 vs v2 1.6 (same picture, sub-pixel camera settle); `loop-last-first-v2.png`.
- Credits: 143. Account 68,952 -> 69,095 used (of 131,000) -> 61,905 left.
