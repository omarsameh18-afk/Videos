# الفهمان long video #1: DEMO (hook + chapter 1)

"عيلة سرقت 14 مليار من بنك… واتمسكت بسبب 32 بقرة". A 71.8 s, 1920x1080, 30 fps demo to judge the look, voice and pacing.
Not for publishing. Format: full-screen 2D story scenes, no desk, board or study set; الفهمان appears inside the scenes.

## Files
- `voice.txt`: the VOICE TEXT exactly as sent (one eleven_v4 call, voice "Fodoly" XFkxnO6GgzVSxqEN2NVq, same as the Shorts).
- `audio/take1.mp3` + `audio/take1.words.json`: the take and the ElevenLabs word times.
- `plan.audio.json`: added pauses (silence only, nothing reworded), sting, end-card time, music level.
- `src/words.json`, `src/env.json`: word times on the final timeline, lip-flap level (written by the tool below).
- `src/scenes.tsx`: every scene, drawn in SVG. `src/AlgiersDemo.tsx`: the 30 shots, one camera move per clause.
- `shotlist.json`: shot, time, move, target and clause (for the critic). `facts.md`: claim status.

## Rebuild
```
python3 longform/tools/build_audio.py longform/algiers-demo     # voice + pauses, synth music + sting, mix -14 LUFS
cp longform/algiers-demo/audio/mix.wav longform/public/algiers/mix.wav
REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell node longform/tools/stills.mjs AlgiersDemo /tmp/st 1 5 9   # review stills
REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell npx remotion render longform/remotion/index.ts AlgiersDemo out.mp4 --public-dir=longform/public --crf=18
```

## Shared long-form kit made here (`longform/`)
- `remotion/`: separate Remotion entry (does not touch `src/` or the Shorts kit). `lib/core.ts` camera + easing,
  `lib/people.tsx` generic cartoon people / silhouettes / cows / bags, `lib/ui.tsx` RTL labels, counters, end card,
  `lib/Fahman.tsx` the pose library with lip flap.
- `public/fahman/`: الفهمان poses copied from the Shorts kit (claude/quirky-shannon-paj4h8, read only), downscaled 50%.
  They are waist-up: a full-body rig does not exist yet.
- `tools/build_audio.py`, `tools/stills.mjs`, `tools/sheet.py`.
