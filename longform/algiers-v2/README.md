# الفهمان long video #1: DEMO v2 (hook + chapter 1)

"عيلة سرقت 14 مليار من بنك… واتمسكت بسبب 32 بقرة". 85.0 s, 1920x1080, 30 fps. Rebuilt from demo v1 + the critic's review. Not for publishing.
Core rule: no shot holds more than 2.5 s without a new camera move or a cut; every character breathes, blinks and acts.

## Files
- `voice.txt`: the VOICE TEXT exactly as sent (ONE eleven_v4 call, voice "Fodoly" XFkxnO6GgzVSxqEN2NVq, connector defaults, as v1). 499 credits.
- `audio/take1.mp3`, `audio/take1.words.json`: the take + word times (ElevenLabs Scribe forced alignment wired to the voice node, 0 credits).
- `plan.audio.json`: added pauses (silence inserted inside measured gaps, nothing reworded), tail, final black, music level.
- `src/cues.json`: sound cues by word index (sting, heartbeat, whooshes, clink, pour, door, calendar, steps, creak). Shared by picture and sound.
- `src/scenes.tsx`: every scene (parallax layers: background / mid / foreground). `src/AlgiersV2.tsx`: 39 shots with camera keys.
- `shotlist.json`: shot, time, move, target and clause. `review/`: QA report, contact sheet, whisper transcript, critic verdict.
- `src/CastSheet.tsx`: review sheet for the cast (not in the video).

## Shared kit added (`longform/remotion/lib/cast.tsx`)
One style for every character and prop, matched to الفهمان's art: thin dark-brown ink, flat colour + one cel shadow tone.
Guard, friend, the family (one silhouette design: orange-lit outside, rim-lit at home), bags, tea, cows,
and الفهمان FULL BODY: his Shorts torso art + drawn legs, hands, sneakers, chair, sitting pose and a hands-on-head pose.

## Rebuild
```
python3 longform/tools/build_audio_v2.py longform/algiers-v2          # voice + pauses, synth music + SFX, mix -14 LUFS
cp longform/algiers-v2/audio/mix.wav longform/public/algiers-v2/mix.wav
REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell node longform/tools/stills.mjs AlgiersV2 /tmp/st 1 5 9
npx remotion render longform/remotion/index.ts AlgiersV2 longform/algiers-v2/out/algiers-v2-demo.mp4 --public-dir=longform/public \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell --codec=h264 --pixel-format=yuv420p --audio-codec=aac --crf=18
python3 longform/tools/qa.py longform/algiers-v2/out/algiers-v2-demo.mp4 longform/algiers-v2/voice.txt longform/algiers-v2/review --every 2 --freeze 2.5
```
