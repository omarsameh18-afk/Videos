# lib3d: 3D pictures inside the board (tested Dec 23, 2026)

- `Board3D.tsx`: one full-frame canvas whose projection follows the board rectangle. The board keeps its size (x 110, y 106, 820 x 910).
  Put it BETWEEN the Layer that draws the board frame and the Layer that draws the character. `build` runs once per browser tab; `update(t)` must be a pure function of t.
- `hand3d.ts`: `loadHand`, `makeHand` (right hand, `mirror` = left hand, `sleeve`, `bangle`), `pose({curl, spread, pull, xray, fluid, cavity, t})`, `joint` (the cracking joint, in group space), `makeBurst`, `toon`, `hull`.
- Hand group space: about 3.3 units tall with the sleeve, fingers to +Y, back of the hand to +Z (toward the camera). Rotate y by PI to see the palm.
- 3D camera used in the test: PerspectiveCamera(32), z 7.6 for a whole hand, z 2.6 for the joint close-up. At z 7.6 the board shows about 3.9 x 4.36 units.
- Example with every framing: `series/elfahman/videos/27-knuckles/code/Proto.tsx` (`node series/elfahman/videos/27-knuckles/code/stills27proto.mjs out/p.png 0.5 2.4 4.3 6.3 9.5 10.3 11 12.5` with REBUNDLE=1).
- Dependency: `three` 0.180.0 only. WebGL runs in software (swangle, set in remotion.config.ts); node scripts that call renderStill need `chromiumOptions: {gl: 'swangle'}`.
- Hand model: generic-hand, npm @webxr-input-profiles/assets 1.0.20, MIT, `public/elfahman/3d/`.
