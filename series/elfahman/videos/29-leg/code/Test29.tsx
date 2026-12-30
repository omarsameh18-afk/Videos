// Stills of every picture at the framing it is used in: node series/elfahman/videos/29-leg/code/test29.mjs out/x.png 0 1 2 ...
import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {INK} from '../../../../../src/elfahman/lib/anim';
import {Cam, Layer} from '../../../../../src/elfahman/lib/camera';
import {DESK_SCREEN_Y, SetBack, SetFront} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, Pose} from '../../../../../src/elfahman/lib/Character';
import {BOARD, Board3D, Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {Kit29, build29} from './Stage29';
const CS = 0.42, IN: Cam = {x: 520, y: 561, z: 556};
const HK: Cam = {x: 520, y: 860, z: 180};
const S: [Cam, Pose, (k: Kit29) => void][] = [
  [HK, 'shocked', (k) => { k.show('leg'); k.setLeg(0, {down: 0, beat: 0}); k.home(); }], [HK, 'shocked', (k) => { k.show('leg'); k.setLeg(0.2, {down: 1, beat: 1}); k.home(0, 0, 1, 0.12, 0.04); }],
  [IN, 'shocked', (k) => { k.show('leg'); k.setLeg(0.2, {down: 1, awake: 0, swell: 1}); k.home(0, -0.04, 1); }], [IN, 'shocked', (k) => { k.show('body'); k.setBody(0.1, 0.5); k.home(0, 0.01, 0.94); }],
  [IN, 'shocked', (k) => { k.show('cutaway'); k.setCut(0.4, {}); k.home(); }], [IN, 'shocked', (k) => { k.show('cutaway'); k.setCut(0.6, {hop: 1}); k.home(0, 0, 1, 0.08); }],
  [IN, 'shocked', (k) => { k.show('cutaway'); k.setCut(0.8, {squeeze: 1, open: 1, glow: 1, up: 0.35}); k.home(); }], [IN, 'shocked', (k) => { k.show('cutaway'); k.setCut(1.8, {up: 1}); k.home(); }],
  [IN, 'shocked', (k) => { k.show('tunnel'); k.setTunnel(0.3, 0); }], [IN, 'shocked', (k) => { k.show('tunnel'); k.setTunnel(0.9, 0.8); }],
  [IN, 'shocked', (k) => { k.show('shoe'); k.SH.set({t: 0, swell: 0, pool: 0}); k.home(); }], [IN, 'shocked', (k) => { k.show('shoe'); k.SH.set({t: 0.5, swell: 1, pool: 0.75}); k.home(0, 0, 1, -0.1, 0.05); }],
  [IN, 'shocked', (k) => { k.show('chair'); k.setChair(0, {}); k.home(0, 0.01, 0.94); }], [IN, 'shocked', (k) => { k.show('chair'); k.setChair(0.3, {down: 1, day: 0.5}); k.home(); }], [IN, 'shocked', (k) => { k.show('chair'); k.setChair(0.3, {down: 0.4, day: 1}); k.home(0, -0.09, 1.12); }],
  [IN, 'shocked', (k) => { k.show('ankles'); k.A.set({t: 0, puff: 0, glow: 0, dimR: 0, dimL: 0}); k.home(); }], [IN, 'shocked', (k) => { k.show('ankles'); k.A.set({t: 0, puff: 1, dimR: 1, dimL: 0, glow: 0}); k.home(-0.1, -0.05, 1.45); }], [IN, 'shocked', (k) => { k.show('ankles'); k.A.set({t: 0, puff: 1, glow: 1, dimL: 1, dimR: 0}); k.home(0.1, 0, 1.35); }]];
const build = async (): Promise<Stage> => { const k = await build29(); return {scene: k.scene, camera: k.camera, update: (t) => S[Math.min(S.length - 1, Math.round(t))][2](k)}; };
const C: React.FC = () => { const t = useCurrentFrame() / 60, [cam, pose] = S[Math.min(S.length - 1, Math.round(t))], ins = cam === IN;
  return <AbsoluteFill style={{backgroundColor: '#140e0b'}}><Fonts /><SetBack cam={cam} dim={0.06} />
    <Layer cam={cam} z={1000}><div style={{position: 'absolute', left: 94, top: 90, width: 852, height: 942, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} /><div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, borderRadius: 14, border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} /></Layer>
    <Board3D t={t} cam={cam} build={build} /><Layer cam={cam} z={1000}><Character pose={pose} mouth={0} blink={false} x={540 - (CANVAS[0] * CS) / 2} y={DESK_SCREEN_Y - 1450 * CS + (ins ? 460 : 0)} scale={CS} t={0} /></Layer><SetFront cam={cam} dim={0.06} /></AbsoluteFill>; };
registerRoot(() => <Composition id="Proto" component={C} durationInFrames={1200} fps={60} width={1080} height={1920} />);
