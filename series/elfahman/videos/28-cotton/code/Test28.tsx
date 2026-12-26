// Stills of every picture at the framing it is used in: node series/elfahman/videos/28-cotton/code/test28.mjs out/x.png 0 1 2 ...
import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {INK} from '../../../../../src/elfahman/lib/anim';
import {Cam, Layer} from '../../../../../src/elfahman/lib/camera';
import {DESK_SCREEN_Y, SetBack, SetFront} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, Pose} from '../../../../../src/elfahman/lib/Character';
import {BOARD, Board3D, Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {Kit28, build28} from './Stage28';
const CS = 0.42, BASE: Cam = {x: 512, y: 866, z: 125}, HO: Cam = {x: 540, y: 1075, z: 400}, BP: Cam = {x: 520, y: 830, z: 270}, IN: Cam = {x: 520, y: 561, z: 556};
const S: [Cam, Pose, (k: Kit28) => void][] = [
  [BP, 'shocked', (k) => { k.show('fall'); k.setFall(0); k.home(); }], [BP, 'shocked', (k) => { k.show('fall'); k.setFall(0.4); k.home(); }], [BP, 'shocked', (k) => { k.show('fall'); k.setFall(1); k.home(0, -0.02, 1.04); }],
  [BASE, 'worried', (k) => { k.show('pain'); k.home(); }], [BP, 'thinking', (k) => { k.show('head'); k.home(); }], [BP, 'explain', (k) => { k.show('doctor'); k.home(); }],
  [IN, 'explain', (k) => { k.show('section'); k.S.u.scan.value = 1; k.S.u.g.value.set(0, 0, 0); k.home(); }], [IN, 'explain', (k) => { k.show('section'); k.S.u.scan.value = 0; k.S.u.g.value.set(1, 0, 0); k.home(0, -0.02, 1.05); }], [IN, 'explain', (k) => { k.show('section'); k.S.u.scan.value = 0; k.S.u.g.value.set(1, 1, 1); k.home(-0.04, 0.09, 1.25); }],
  [IN, 'explain', (k) => { k.show('push'); k.T4.set({eye: [0, 0, 0], push: 0}, k.camera); }], [IN, 'explain', (k) => { k.show('push'); k.T4.set({eye: [0, 0, 0], push: 0.3}, k.camera); }],
  [BASE, 'explain', (k) => { k.show('ear'); k.setSwab(0.16, 0.6, true); k.home(0.1, 0.08, 1.7); }], [IN, 'explain', (k) => { k.show('plug'); k.T3.set({eye: [0, 0, -0.35]}, k.camera); }],
  [IN, 'explain', (k) => { k.show('clean'); k.T2.set({eye: [0, 0, 0], flow: 0.1}, k.camera); }], [IN, 'explain', (k) => { k.show('clean'); k.T2.set({eye: [0.04, 0, -0.45], flow: 0.6}, k.camera); }], [BASE, 'thumbs_up', (k) => { k.show('towel'); k.home(); }],
  [HO, 'temple', (k) => { k.show('ear'); k.setSwab(0.1, 0); k.home(0.02, 0.26, 1.5); }], [IN, 'explain', (k) => { k.show('doctor'); k.home(-0.056, 0.011, 3); }], [BP, 'explain', (k) => { k.show('pain'); k.home(0.06, 0.08, 1.2); }], [BASE, 'explain', (k) => { k.show('doctor'); k.home(-0.12, 0.06, 1.25); }]];
const build = async (): Promise<Stage> => { const k = await build28(); return {scene: k.scene, camera: k.camera, update: (t) => S[Math.min(S.length - 1, Math.round(t))][2](k)}; };
const C: React.FC = () => { const t = useCurrentFrame() / 60, [cam, pose] = S[Math.min(S.length - 1, Math.round(t))], ins = cam === IN;
  return <AbsoluteFill style={{backgroundColor: '#140e0b'}}><Fonts /><SetBack cam={cam} dim={0.06} />
    <Layer cam={cam} z={1000}><div style={{position: 'absolute', left: 94, top: 90, width: 852, height: 942, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} /><div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, borderRadius: 14, border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} /></Layer>
    <Board3D t={t} cam={cam} build={build} /><Layer cam={cam} z={1000}><Character pose={pose} mouth={0} blink={false} x={540 - (CANVAS[0] * CS) / 2} y={DESK_SCREEN_Y - 1450 * CS + (ins ? 460 : 0)} scale={CS} t={0} /></Layer><SetFront cam={cam} dim={0.06} /></AbsoluteFill>; };
registerRoot(() => <Composition id="Proto" component={C} durationInFrames={1200} fps={60} width={1080} height={1920} />);
