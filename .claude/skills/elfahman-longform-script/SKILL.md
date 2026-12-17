---
name: "elfahman-longform-script"
description: "Use when planning, writing or reviewing a long-form (3+ minute, 16:9) video for the الفهمان channel. Shorts stay with elfahman-script-writer."
---

# الفهمان long-form script

A long video is one story with one question, not a long Short and not several Shorts stitched together.

## Workflow (binding): project doc `claude/longform-workflow.md`
Read it first, every time. Gates in order, each ends with STOP and Omar's OK:
0. Our numbers via Windsor (read only).
1. Topic: youtube-agent `yt-viral` on 5 candidates in one comparison table (proof videos opened, outlier score, saturation, our angle, cost, risk) + the 4 depth questions for the top 2 + an independent second agent that recounts every number. Omar picks.
2. Package: youtube-agent `yt-package`, 10 titles → top 3 + thumbnail briefs. Omar approves.
3. Script (this skill + `yt-script` + independent video-critic agent + ✅/❌ double-check). Omar approves.
4. Claude Code prompt (depth-gate.md, live credit balance, critic checks prompt vs script). Omar approves.
5. Render review with video-critic. 6. 48h / 7-day numbers.

Never:
- Treat approval of a plan as approval of a topic, or of a topic as approval of a script.
- Present one topic alone, or keep writing when the evidence comes back weak: stop and say so.
- Skip a gate's skill. Every gate reply ends with "Skills/tools used:" and what was skipped and why.

## Before writing
1. Read project docs: `claude/longform-workflow.md`, `claude/longform-01-plan.md`, `claude/depth-gate.md`, and the docs of any Short the topic builds on.
2. The topic must have passed Gate 1 with Omar's pick. If not, stop.
3. Check every fact against a primary source. Never invent numbers.

## Build in this order
1. **The ending.** Write the answer first. It must be bigger than the title's promise.
2. **The central question.** One sentence the viewer cannot answer alone. It opens in the first 30 seconds and closes only in the last chapter.
3. **The chapters.** 5 to 7, each changing the situation. Join them with "but" or "so", never "and then". If two chapters can swap places, the story is a list: rewrite.
4. **The opening.** Write it last.

## Opening, 0:00 to 0:30
- Start inside a moment that happens to the viewer. No greeting, no channel intro, no subscribe line.
- 0 to 5s: confirm the title and thumbnail, in words and in picture.
- 5 to 15s: things get worse in a way they did not expect.
- 15 to 30s: ask the central question and hint that the obvious answer is wrong.

## Keeping people to the end
- Every chapter has Omar's three steps: open a loop, make them wait, give the answer.
- Open the next loop BEFORE closing the current one, so there is never a point with nothing pending.
- A small question or surprise about every 45 seconds; a real turn about every 90 seconds.
- The strongest reversal before the answer sits around the middle.
- Characters want something. حمادة has a goal in each chapter and something blocks him.
- Plant 3 small objects or lines early and pay them off late, most of them in the ending.
- Bridges: write the last line of each chapter first. It must cause the next chapter (no power, so the pump stops, so water becomes the problem).
- Change the kind of scene every 60 to 90 seconds: a small story, a fast run of 6 to 8 quick items, a calm moment, a reveal.
- Say "what we think happens" then show what really happens. Pairs of contrast are the fastest way to surprise.
- Facts carry their status: confirmed, reported or our imagination. Never state one more strongly than its source.

## Pace on screen
Count SHOTS, not drawings. One large drawing gives 2 to 3 shots: wide, close on a face or object, then a changed state (the lamp goes out, the shelf empties).
- First 30 seconds: a new shot every 2 to 3 seconds.
- After that: 3 to 4 seconds on average, cut on the clause of the voice.
- Deliberate holds of 8 to 12 seconds for an emotional line, a list or the ending.
- 8 minutes is about 70 drawings and 140 shots.
- Every shot must prove the words being said. A zoom with no new information does not count as new.
- The picture is fast; the voice stays relaxed. Never speed up the voice to match.
- These are starting targets. Replace them with what our own retention curve shows.

## Voice and language
- A friend telling a story at the café, in simple Egyptian. Relaxed pace, no dead air, no whispering.
- No forced jokes, no "عيال", no stock transition lines, no explaining what a term means unless the story needs it.
- Correct spelling; diacritics wherever the voice could misread. Settle pronunciation without sending Omar a list.
- About 145 words a minute.

## Layout, 16:9
1. Story scene full screen, about 70%.
2. الفهمان at the desk beside a large board, about 20%: questions, explanations, chapter turns.
3. الفهمان in the corner of the story scene, about 10%: reactions.
- A running status element (day counter, icons) shows how far the story has gone.
- Key words only, no word-by-word captions. Supply an SRT. Keep the bottom-right clear.

## Chapter map
The day counter and the map of the three systems return at every chapter turn. The map looks like separate points until the ending, where the lines between them light up: that picture is the answer.

## Sound
- Music sits about 20 dB under the voice and stays steady.
- Remove the music completely ONCE, for 4 to 8 seconds, under the answer. The voice keeps talking.
- One sound effect per idea, not per cut. Only music we have the right to use.

## Ending
Give the answer, show it in one strong picture, close in one or two natural lines, then point to one next video. No long goodbye and no engagement bait.

## Hand back
- One title with a thumbnail idea that adds to it rather than repeating it.
- The script by chapter, with time, spoken line and [ON SCREEN] for every beat.
- The loop map: where each question opens and where it closes.
- Word count, estimated length and ElevenLabs credit estimate.

## Check before sending
- Would a stranger understand and care within 5 seconds?
- Is at least one question open at every minute mark?
- Can any paragraph be cut without the story breaking? Cut it.
- Is the ending bigger than the promise?
- Is every fact sourced?
- Read only the first line of each chapter: does it still make someone want the next one?

## After publishing
Read retention at 48 hours and 7 days. Record the share still watching at 0:30, average percentage viewed, and the biggest drop with the line spoken there. Change one thing in the next video because of it.

## Building the video
1. Record the voice first and take real word times. Every cut sits on those times, never on an estimate.
2. Draw large scenes (at least 2560x1440 for stills, so close shots stay sharp) and short animated clips, one file each. Characters talk and move in clips; they are never only still pictures with a zoom.
3. Write the shot list as `edit.json` (fields are explained at the top of `scripts/assemble.py`, example in `templates/edit.example.json`).
4. Run `python3 scripts/assemble.py edit.json out.mp4 --check`, then `--preview` for a half-size version, look at frames from the opening, every chapter turn, the answer and the ending, then do the one final render.
5. Finished shots are kept and reused. To fix a fault, change that shot only and use a new output name.
- `scripts/cards.py` is needed by `assemble.py`. Its ready cards are laid out left to right with Western digits, so draw our own Arabic cards right to left as full-frame transparent PNGs and list them under "overlays".
- `assemble.py` warns about repeated shots and missing credits. Both are normal for our own drawings.

## Sessions
One phase per chat: script, then Claude Code prompt, then render review and publishing. At the end of each phase save the result in the project docs, then tell Omar to open a new chat and give him the exact sentence to paste. Say it earlier if the chat has become long or details start to slip.