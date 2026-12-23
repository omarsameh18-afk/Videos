# Episode 27 (knuckles): QA report

- File: `elfahman-27-knuckles.mp4`, 62.4 s, 1080x1920, 60 fps, -14.0 LUFS, peak -1.4 dBFS. One full render.
- Credits: 79,216 used before -> 80,242 after = **1,026** (cap 1,900). Pictures 0, models 0.
- Watched words (independent transcript of the pre-tests; the full take was aligned, not transcribed): طرقع = first "ترقع", after the طَرْأَع fix "طرقع" · أنهي = "أنهي" · ميتين = "200" · خد = "خد".

| Check | Result | How |
|---|---|---|
| A layout | pass | vs `Elfahman26FuelV2` at rest: 0 px differ by more than 8/255 outside the board, captions and character (CAM0 and BASE); CS, CHAR_X / Y, CAP_Y 1385, x 460, size 92 unchanged |
| B frame 0 | pass | 360x640 with the app's buttons drawn on: 7 words readable, hand above the text and not touching it, moving in frame 1 |
| C INSIDE | pass | no board edge, desk or character at rest (also computed for every frame of the punch) |
| D hands | pass | stills of every main action |
| E movement | pass | no stretch over 1.0 s with a still board; camera at most 30 px per frame |
| F contact sheet | pass | `contact-sheet.png`; captions step aside for about 0.15 s in the 4 moments his face crosses them |
| App's buttons (`code/check27.mjs`, every 0.1 s) | pass | labels below y 220 and left of x 900; fingertips, joint and cup rim below y 130 |
| G audio | pass (numbers) | lines within -0.7..+3.2 dB of the median; gaps 0.37-0.49 s; mystery pause 0.82 s; crack about 9 dB under the voice. Not judged by ear |
| H loop | pass | board, camera, hand and hook card of the last frame = frame 0 |
| I duration | pass | 62.4 s (62-70) |

Known blemish (left in, because only one final render was allowed): at 26.5-27.9 s the backs of the 4 turning calendar pages are dark brown for about 0.15 s each.
By ear: every طرقع form (0.0, 3.0, 24.4, 32.3, 59.7 s), and "فجأة" (19.7 s) and "يطرقع" (24.4 s), where a crack lands on the word's first sound.
