---
name: elfahman-camera-motion
description: Use when planning or building the shots and camera moves of a الفهمان long video (16:9) in Claude Code, so every spoken line gets one camera action that shows exactly what is being said.
---

# الفهمان camera and motion, 1 to 1 with the voice

Works with `elfahman-longform-script` (story, pace, layout) and its `scripts/assemble.py` (shot list).
This skill decides HOW each shot moves. Taken and rewritten from MIT/Apache skills (see NOTICE.md).

## The 1-to-1 rule (the core)
- Every spoken clause gets exactly ONE camera action, and its target is the thing the clause names.
  "فتح الحنفية" → close on the tap. "مفيش مية" → hold on the dry tap, the last drop falls.
- The camera starts moving on the first word of the clause and lands before its last word (real word times from the recorded voice, never estimates).
- One move per beat. Never two moves at once (no zoom + pan together).
- If you cannot name what a move shows, it is not a move: cut it or hold.
- A zoom with no new information does not count as a new shot.

## The menu (pick one per clause)
| Move | Use it when the line… | Numbers to start from |
|---|---|---|
| Push-in | focuses on one thing or feeling | scale 1.00→1.12 over the clause, focus point on the subject |
| Punch-in (cut to close) | names a detail or a surprise | cut to 1.8–2.2x on the detail, no animation |
| Pull-out | reveals scale or "and everyone else too" | 1.6→1.0, lands on the wide |
| Pan | moves from cause to effect inside one big drawing | ≤ 1/3 of the frame per clause, ease-in-out |
| Tilt | reveals height (pyramid, wall, sky) | bottom→top, ease-in-out |
| Parallax slide | opens a chapter or a place | 3 layers at 0.35x / 0.7x / 1.4x, background blurred and less saturated, never more than 4 layers |
| Hold | emotional line, a list, the answer | 8–12 s, only tiny life inside (flame, blink, dust) |
| Whip / crash zoom | a reversal ("بس الحقيقة…") | max once per chapter, 6–8 frames |

## Easing
- Moves that stay on screen: ease-in-out `cubic-bezier(0.65,0,0.35,1)`.
- Things arriving: ease-out `cubic-bezier(0.16,1,0.3,1)`. Leaving: ease-in `cubic-bezier(0.7,0,0.84,0)`.
- Never linear except loops (fire, water, clouds).
- Zoom always around the subject: translate as you scale, never from the corner.

## Three layers of motion in every shot
- Primary: the camera move or the character's action the eye follows.
- Secondary: a reaction that lands a few frames late (حمادة's head turns, dust settles).
- Ambient: slow background life (smoke, flicker, birds). Low contrast, never steals the eye.
Characters are never still pictures with a zoom: they act in short clips (gesture, look, react).

## Composition
- Subject on a third, not dead centre, unless the line is about symmetry or stillness.
- New things enter from the right (Arabic reading direction), going back in time from the left.
- Keep key text in the title-safe area and the bottom-right corner clear (YouTube time).

## In the shot list (edit.json)
Each shot gets a `cam` note: `{"move": "push", "target": "tap", "from": 1.0, "to": 1.12, "ease": "inout"}`,
plus the clause it serves (`"line": "..."`) and its word times. A shot without `line` and `target` is refused.

## Check before render
- Read the shot list against the script: every clause has one move, every move has a target.
- No two neighbouring shots use the same move (except holds).
- Contact sheet at the start, middle and end of each move: the target is in focus and on a third.
- Count whips and crash zooms: at most one per chapter.
