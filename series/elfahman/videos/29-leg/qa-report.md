# Episode 29 (bouncing leg): QA report

- File: `elfahman-29-leg.mp4`, 49.20 s (2,952 frames), 1080x1920, 60 fps, H.264 + AAC, 61.3 MB, -14.0 LUFS, peak -1.4 dBFS. One full render.
- Credits: 17,260 used before, 18,207 after = **947** (cap 1,250): pre-test 258, its transcript 166, second pre-test 41, its transcript 32, full take 450. Pictures 0, model downloads 0.
- Checked by numbers and by eye (frames, contact sheet). **Nothing was judged by ear.**

| Check | Result | How |
|---|---|---|
| A mute test 0-3 s | ✅ | at 360x640: leg, beating calf, heart, blood stream and 3 lines all clear; line 1 sits right under the toe, not on it |
| B mute 3-10 s | ✅ | leg stops 4.5, calf dark 5.5-6.0, ankle thicker 6.6-7.4, heart sends blood to the foot 9.0-10.5. The swelling is the weakest of the four: the camera pushes in at the same moment, which hides part of it |
| C beats and heel | ✅ | calf beats on سمانة, قلبك, التاني; 6 different heel heights in one bounce, no sideways slide |
| D edges, jumps | ✅ | no black frame, no empty edge (every flagged edge is picture content: shorts, arm, the darkened other leg). Objects move at most 39 px a frame. Only the hook text goes faster (it flies out in 0.2 s, as built in the kit) |
| E new every 2 s | ✅ | no still stretch over 0.6 s; the flight in and the flight out are one move and its reverse. Calmest parts: 26-29 s and 30.4-32.4 s |
| F gate | ✅ | starts closing just before "بتقفل" (23.60), shut at 23.67; cells rest on it, inside the walls |
| G left / right | ✅ | still, strapped and puffy = left; moving = right |
| H app buttons | ✅ | mock over one still per line: nothing needed under the buttons |
| I audio | ⚠️ numbers ✅, glottal stop not proven | -14.0 LUFS, peak -1.4 dBFS, longest pause 0.42 s in the final mix (0.47 s in the voice alone), every line within -0.4..+0.3 dB. The glottal stop in قلبك / القلب needs an ear |
| J loop | ✅ | last frame to first frame is an ordinary bounce step; taps are on the loop's clock; "عشان…" runs into "رجلك". Ear check advised |
| K duration | ✅ | 49.20 s (42-54) |

## Risky words
Transcripts of the pre-tests (lines 1, 2, 5, 6, 7, 8, 13) wrote every word right except وترتني, heard as "واترطني". It was spelled وَتَّرْتيني for the voice and came back right in the second pre-test. A transcript cannot tell a hard ق from the Egyptian one, and the full take was not transcribed (the brief forbids paying for it).

| Word | Pre-test transcript | Listen at (s) |
|---|---|---|
| رجلك | correct | 0.0 |
| قلبك / القلب | correct | 2.16, 5.06, 8.09, 16.91 |
| تورم | correct | 7.13 |
| يزقه / بيزقه | بيزقه correct, يزقه not tested | 12.83, 14.19 |
| سمانة | correct | 14.95 |
| كعبك يترفع | correct | 18.43 |
| عروقك | correct | 20.59 |
| بتقفل | correct | 23.60 |
| جزمتك | correct | 28.31 |
| تضيق | correct | 29.32 |
| يقولك | correct | 44.71 |
| وترتني | wrong, then correct with the new spelling | 46.21 |
| توقفها | correct | 47.74 |

## Kit values changed (check D failed)
The flight in and the flight out moved the shoe and his face 50-60 px a frame. In `timeline29.ts`: `in1` +1.15 -> +1.5 s, `out1` +1.05 -> +1.5 s, his ducking 0.55 -> 0.85 s. Same path, same easing. Now 39 px at most. Nothing else in `Stage29.ts`, `Direct29.ts` or the constants was touched.

## Where this differs from the brief
- Alignment: `align_local.py` needs a model download, which the brief forbids. Used the word times that came free with the take, snapped to the measured silences.
- No lip-sync in line 1 and in the last 0.3 s: the `shocked` pose has no mouth pictures. Lip-sync runs in line 13 (his only other time on screen).
- Captions: commas, dots and "…" are not shown (as in #28). They step aside for about 0.3 s when his face crosses them (44.9 s). One-word cards: عروقك, والتانية, وترتني, عشان.
