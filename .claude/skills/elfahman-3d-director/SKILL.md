---
name: "elfahman-3d-director"
description: "Use when planning, prompting or reviewing the visuals of any الفهمان Short: 3D drawings on the board (Three.js) and natural camera moves that follow the words."
---

# الفهمان: 3D board + directing (Shorts, 9:16)

Omar, Dec 23, 2026: people leave because they watch a man in front of a board. The board stays, but what is on it is 3D and always moving, and the camera is directed.
The script comes from elfahman-script-writer. Move names and the 1-to-1 rule come from elfahman-camera-motion. Working example code: project doc claude/video-27-3d-camera-test.html.

## The layout never changes (Omar, Dec 23, 2026)
Board size and place, desk, الفهمان's size, captions and hook card keep the exact numbers of videos #24-#26. Only the 2.5D CAMERA moves. The board is never resized: going INSIDE is a camera push until its frame leaves the screen, and every excursion comes home to BASE.
Tested camera values (Cam x, y, z): CAM0 520,860,180 | BASE 512,866,125 | INSIDE 520,545,556 | BOARD+ 520,790,270 | HOST 540,1075,400. On INSIDE, الفهمان also slides down 460 px (world) during the push, so he leaves the frame.

## Shot types
- TWO-SHOT: board on top, الفهمان at the desk. Hook and returns.
- INSIDE: the board fills the whole screen, no الفهمان. Explanations and details.
- HOST: close on الفهمان. A question, a reaction, a joke.
- BOARD+: board big, only his head and shoulders at the bottom.
Never the same shot type twice in a row. Pick the type from what the line says, not from a fixed rotation.

## Camera
- One move per spoken clause, and the target is the thing being said. It starts on the first word and lands before the last word.
- Write each move as: target, start frame, end frame, start and end time, what stays still.
- Going INSIDE is one continuous move: the camera pushes until the board fills the screen while the desk and الفهمان slide down and out faster than the wall (they are closer to us). Then the 3D camera keeps travelling to the detail. No fade in the middle.
- Ease in and out (smootherstep or cubic-bezier(0.65,0,0.35,1)). Never linear, never a sudden start.
- Zoom around the target, never around the corner of the frame.
- Between moves the camera drifts very slightly (1-3%). It is never frozen.
- Hard cuts are fine on a new thought. A fade only for a jump in time.
- One shake or punch per video, on the biggest reveal.

## 3D on the board (Three.js)
- Look: toon material with 3 light steps, thick dark outline (inverted hull), warm key light plus a cool rim, light board background. It must sit next to the 2D الفهمان without looking like another video.
- Always moving in 3 layers: main action (what the line says), a small reaction a few frames later, ambient life (slow turn, floating dots).
- No stretch over 1.5 s where only the ambient layer moves.
- X-ray: draw bones first, then the skin at low opacity over them, then the outline. Do not turn off depth writing on the skin, or the hand turns black during the fade.
- Hand model: npm @webxr-input-profiles/assets, generic-hand (MIT, 25 joints). hand3d.ts already smooths it.
- Other models: free and commercially usable licence only (CC0, MIT, CC-BY with credit). Log the source and licence. Build simple things in code first. No paid models, no credits.
- Use the ready code: src/elfahman/lib3d/Board3D.tsx and hand3d.ts (branch claude/elfahman-27-3d-kit; plain three.js, no @react-three/fiber, no @remotion/three). Every value is a function of the frame number, never useFrame or clock time.

## Captions and safe zones
- Captions never cover الفهمان's eyes or mouth or the 3D detail: move them per shot type.
- Nothing important in the right 15% or the bottom 20%.

## Skills Claude Code needs in the repo
Not assumed to be there: check .claude/skills first, read each SKILL.md before using it, install only what is missing.
- CloudAI-X/threejs-skills: fundamentals, geometry, materials, lighting, animation (written for three r186; the repo pins 0.180.0)
- AustinZ21/cinematic-skills: shot-director
- elfahman-camera-motion (branch claude/elfahman-longform-skills)
Our character, colours and layout win over any style rule inside them.

## Before the full render
1. Shot table: line, shot type, move, target, main 3D action. Any empty cell is fixed first.
2. A still at the start, middle and end of every move.
3. A short low-resolution preview of the hook and the first INSIDE shot.
4. Check: no frozen stretch, no black frame during the x-ray fade, bends in the anatomically correct direction, captions clear of faces.