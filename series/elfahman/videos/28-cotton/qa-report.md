# Episode 28 (cotton): QA report

- File: `elfahman-28-cotton.mp4`, 54.97 s (3,298 frames), 1080x1920, 60 fps, H.264 + AAC, 56.2 MB, -14.1 LUFS, peak -1.4 dBFS. One full render.
- Credits: 105,108 used before, 105,929 after = **821** (cap 1,250): pre-test 183, its transcript 96, full take 542. Pictures 0, video models 0.
- Checked by numbers and by eye (stills, contact sheet). **Nothing was judged by ear.**

| Check | Result | How |
|---|---|---|
| A layout | ✅ | vs #27 at rest (CAM0, BASE): outside board and character only a 1 px column at the test mask's edge and his shadow on the desk (another pose) differ |
| B frame 0 | ✅ | at 360x640 the swab in the ear reads at once, 3 lines readable, swab above the text, not under it |
| C cotton hidden before line 7 | ✅ | line 3 shows only a dark grey blob |
| D no black sides / frames | ✅ | black for 0.28 s (8.63), 0.27 s (24.08), 0.20 s (44.10), limit 0.35; no dark side strip in any INSIDE frame |
| E red glow, five years | ✅ | glow stays in canal, bone and membrane, never on the brain; no years or "since when" label on the cotton |
| F movement | ❌ (partly) | no still stretch over 0.6 s: pass. Over 40 px per frame: the camera and the ear opening stay at 40 or less, but the skin around the opening moves 40-75 px per frame for about 0.1-0.3 s in the 4 pushes into the ear (8.2, 23.6, 40.4, 43.6 s); one reading of 110 at 8.38 s is on an almost black frame. A smooth zoom, not a jump. #27 measures up to 62 the same way |
| G app buttons | ✅ | mock over 16 stills: labels at y 225 or lower, nothing needed behind the right column or the bottom 300 px |
| H audio | ✅ (numbers) | -14.1 LUFS, peak -1.4 dBFS, longest pause 0.48 s (before "ولقوا"), every line within -0.4..+0.7 dB of the average |
| I loop | ✅ | last frame = first frame for board, camera, swab and hook card; only his pose differs (pointing vs shocked); 0.16 s after the last word |
| J duration | ✅ | 54.97 s (50-62) |

## Risky words
The pre-test transcript (lines 1, 2, 7, 11, 12) wrote all 42 words correctly, so no phonetic fix was used. A transcript cannot tell a hard ق from the Egyptian one, and the full take was not transcribed (the brief forbids paying for it).

| Word | Pre-test transcript | Listen at (s) |
|---|---|---|
| القطن / قطن | correct | 1.28, 25.46, 34.97 |
| بطّل | correct | 1.89 |
| بينضفها | correct | 3.75 |
| وقع | correct | 5.82 |
| بيتشنج | correct | 6.46 |
| حتة | correct | 25.18 |
| يزق | correct | 35.89 |
| تتسد | correct | 37.92 |
| القطنة | correct | 40.00 |
| نضفت | correct | 40.98 |
| مسدودة | not in the pre-test; muffled on purpose for 0.6 s | 51.53 |

## Where this differs from the brief
- Alignment: `align_local.py` needs a model download, which the brief forbids. Used the word times that came free with the take, snapped to the measured silences.
- `src/elfahman/lib3d/Board3D.tsx` (shared file) changed: the board's rounded corners are square when they are off screen. Without it cream paper showed in the 4 screen corners INSIDE.
- Pill "حالة نادرة جدا" enters on "والحالة" (30.25), not on "نادرة", to be readable for 1.7 s; it sits at y 0.325 instead of 0.33 to stay below 220 px.
- Towel picture at zoom 1.05-1.13 so its sway never shows an edge; second push in line 11 ends at 0.33 instead of 0.35; push of line 13 lasts 0.94 s instead of 0.8 s; clean canal 22% brighter.
- Captions step aside for about 0.15 s in the 4 ear pushes, when his face crosses them.
