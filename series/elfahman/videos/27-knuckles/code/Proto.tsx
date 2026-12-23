import React from 'react';
import {AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import * as T from 'three';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, INK, clamp, easeInOut, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt} from '../../../../../src/elfahman/lib/camera';
import {DESK_SCREEN_Y, SetBack, SetFront} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character} from '../../../../../src/elfahman/lib/Character';
import {BOARD, Board3D, Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {loadHand, makeBurst, makeHand, hull, toon} from '../../../../../src/elfahman/lib3d/hand3d';
const CS = 0.42, CX = 540 - (CANVAS[0] * CS) / 2, CY = DESK_SCREEN_Y - 1450 * CS;
const CAM0: Cam = {x: 520, y: 860, z: 180}, BASE: Cam = {x: 512, y: 866, z: 125};
const INSIDE: Cam = {x: 520, y: 545, z: 556}, BPLUS: Cam = {x: 520, y: 790, z: 270}, HOST: Cam = {x: 540, y: 1075, z: 400};
const KEYS: CamKey[] = [[1, 1.5, BASE], [2, 3, INSIDE], [5, 6, BASE], [6.5, 7.2, BPLUS], [8, 8.7, HOST]];
const R = (t: number, a: number, b: number) => easeInOut(seg(t, a, b));
const build = async (): Promise<Stage> => {
  const S = await loadHand(staticFile('elfahman/3d/hand_right.glb')), s = new T.Scene(); s.background = new T.Color('#FBF6EA');
  s.add(new T.HemisphereLight(0xffffff, 0xc08a70, 0.95)); const l = new T.DirectionalLight(0xfff1dc, 2.6); l.position.set(-5, 3.5, 4); s.add(l);
  const A = makeHand(S, {sleeve: '#F97316'}), L = makeHand(S, {sleeve: '#F4F4F0', mirror: true}), M = makeHand(S, {sleeve: '#C2487E', bangle: true, skin: '#D99A6C'}); s.add(A.group, L.group, M.group); const B = makeBurst(); s.add(B.group);
  const cup = new T.Group(); { const q = [[0, 0], [0.34, 0], [0.34, 0.1], [0.12, 0.16], [0.07, 0.4], [0.3, 0.6], [0.42, 0.95], [0.44, 1.2], [0.38, 1.2], [0.34, 0.95], [0, 0.65]].map(([a, b]) => new T.Vector2(a, b)); const lg = new T.LatheGeometry(q, 48); cup.add(new T.Mesh(lg, toon('#F6C445', {side: T.DoubleSide})), new T.Mesh(lg, hull(0.022))); for (const d of [-1, 1]) { const tg = new T.TorusGeometry(0.2, 0.045, 14, 40), G = new T.Group(); G.position.set(d * 0.5, 0.95, 0); G.add(new T.Mesh(tg, toon('#F6C445')), new T.Mesh(tg, hull(0.02))); cup.add(G); } } s.add(cup);
  const c = new T.PerspectiveCamera(32, 1, 0.05, 60), j = new T.Vector3();
  return {scene: s, camera: c, update: (t) => {
    const x = R(t, 2.6, 3.4) * (1 - R(t, 4.8, 5.2)), k = R(t, 2.3, 3.6) * (1 - R(t, 4.9, 5.8)), two = t > 6;
    A.group.visible = !two; L.group.visible = M.group.visible = two;
    A.pose({curl: [0.1, 0.05, 0.12, 0.14, 0.16], xray: x, fluid: x, pull: R(t, 4, 4.15), cavity: 1.05 * R(t, 4.05, 4.2), t}); A.group.rotation.set(0.05, -0.4 * (1 - x), 0.05); A.group.position.y = 0; A.group.updateMatrixWorld(true);
    L.pose({curl: [0.8, 1, 1, 1, 1], t}); L.group.position.set(-1.25, 0, 0); L.group.rotation.set(0, 0.3, 0); M.pose({curl: [0.9, 0, 1, 1, 1], t}); M.group.position.set(1.25, 0, 0); M.group.rotation.set(0, Math.PI, 0.2 * Math.sin(t * 8));
    j.copy(A.joint).applyMatrix4(A.group.matrixWorld).multiplyScalar(k); c.position.set(j.x, j.y - 0.1 * (1 - k), T.MathUtils.lerp(7.6, 2.6, k)); c.lookAt(j.x, j.y - 0.1 * (1 - k), 0);
    cup.visible = false; B.set(-1, A.joint);
    if (t >= 10) {
      const sc = Math.floor(t - 10), u = t - 10 - sc; k; A.group.visible = sc === 0; L.group.visible = sc === 1 || sc === 2; M.group.visible = false; c.position.set(0, 0, 7.6); c.lookAt(0, 0, 0);
      if (sc === 0) { A.pose({curl: [0.15, 0.1 + 0.25 * (1 - R(u, 0.1, 0.25)), 0.75, 0.85, 0.9], pull: R(u, 0.2, 0.26), t}); A.group.scale.setScalar(0.8); A.group.rotation.set(0.25, 0, Math.PI / 2, 'ZYX'); A.group.position.set(0.2, 0.95, 0); A.group.updateMatrixWorld(true); B.set(u - 0.22, j.copy(A.joint).applyMatrix4(A.group.matrixWorld), 1); }
      if (sc === 1) { A.group.visible = true; A.group.scale.setScalar(0.72); L.group.scale.setScalar(0.72); L.pose({curl: [0.05, 0.05, 0.05, 0.08, 0.1], xray: u, t}); A.pose({curl: [0.05, 0.05, 0.05, 0.08, 0.1], xray: u, t}); L.group.position.set(-0.95, 0.1, 0); L.group.rotation.set(0, 0.1, 0.05); A.group.position.set(0.95, 0.1, 0); A.group.rotation.set(0, -0.1, -0.05); }
      if (sc === 2) { L.pose({curl: [0.55, 0.62, 0.62, 0.64, 0.66], t}); L.group.scale.setScalar(0.8); L.group.position.set(0, -0.6, 0); L.group.rotation.set(0, Math.PI, 0); cup.visible = true; cup.position.set(0.05, -0.1, 0.75); }
    }
  }};
};
const Proto: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, cam = t < 10 ? camAt(t, CAM0, KEYS) : CAM0, duck = R(t, 2, 2.9) * (1 - R(t, 5.1, 6)) * 460;
  return <AbsoluteFill style={{backgroundColor: '#140e0b'}}><Fonts /><SetBack cam={cam} dim={0.06} />
    <Layer cam={cam} z={1000}>
      <div style={{position: 'absolute', left: BOARD.x - 16, top: BOARD.y - 16, width: BOARD.w + 32, height: BOARD.h + 32, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, borderRadius: 14, border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} /></Layer>
    <Board3D t={t} cam={cam} build={build} />
    <Layer cam={cam} z={1000}><Character pose="explain" mouth={1} blink={false} x={CX} y={CY + duck} scale={CS} t={t} /></Layer>
    <SetFront cam={cam} dim={0.06} />
    <div style={{position: 'absolute', top: 1385 - 60, left: 60, width: 800, textAlign: 'center', font: '900 92px Cairo', color: '#fff', WebkitTextStroke: '18px #000', paintOrder: 'stroke fill', direction: 'rtl'}}>فراغ بيفتح فجأة</div>
  </AbsoluteFill>;
};
registerRoot(() => <Composition id="Proto" component={Proto} durationInFrames={840} fps={FPS} width={1080} height={1920} />);
void clamp;
