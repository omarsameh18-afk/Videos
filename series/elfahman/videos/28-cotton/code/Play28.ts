// Episode 28: what every picture does at time t (the kit itself is Stage28.ts, unchanged). Every value is set on every frame.
import type {Group, Object3D} from 'three';
import type {Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {seg} from '../../../../../src/elfahman/lib/anim';
import {D0} from '../../../../../src/elfahman/lib3d/pic3d';
import {Kit28, build28} from './Stage28';
import {E, T, earDim, shot, swab, view, w} from './timeline28';

// tunnel eye: wanders less near z = 0, where the picture has no spare edge
const eye = (t: number, a: number, z: number, k = 1): [number, number, number] => { const u = t - a, m = k * Math.min(1, -z / 0.22) * Math.min(1, u / 0.5); return [0.034 * m * Math.sin(u * 1.5), 0.026 * m * Math.sin(u * 1.1 + 0.5), z]; };
const rot = (t: number, a: number, z: number): [number, number, number] => { const u = t - a, m = Math.min(1, -z / 0.3) * Math.min(1, u / 0.5); return [0.015 * m * Math.sin(u * 1.2), 0.02 * m * Math.sin(u * 1.5 + 0.4), 0.03 * m * Math.sin(u * 0.9)]; };
const squeeze = (t: number) => { let s = 0; for (const a of [w(108), w(108) + 0.28, w(110), w(110) + 0.28]) if (t > a && t < a + 0.28) s = Math.sin(((t - a) / 0.28) * Math.PI) ** 2; return 1 - 0.05 * s; };
// one thrust: up in 0.3 s, then a small settle back
const thrust = (t: number, a: number, v0: number, v1: number) => v0 + (v1 - v0) * (1.08 * E(t, a, a + 0.3) - 0.08 * E(t, a + 0.3, a + 0.55));
export const update = (k: Kit28 & {TWm: Object3D}, t: number) => {
  const {i, scene, from} = shot(t), v = view(t); k.show(scene);
  k.camera.position.set(v.x, v.y, D0 / v.zoom); k.camera.rotation.set(0, 0, 0);
  const s = swab(t); k.setSwab(s.out, s.twist, s.dirty); k.E.u.dim.value = earDim(t);
  // the fall: a slow sway, u = x^2 in 0.42 s, then a short tremble at 9 Hz
  const x = seg(t, T.fall, T.land), sway = 0.02 * Math.sin((t - T.fallCut) * 5.2) * (1 - seg(t, T.fall - 0.05, T.fall + 0.1)), c = t - T.conv;
  k.setFall(x * x, sway + (c > 0 ? 0.012 * Math.sin(2 * Math.PI * 9 * c) * (1 - seg(c, 0, 0.7)) : 0));
  // the light warms up while the pain is gone
  const warm = E(t, w(28), w(28) + 0.5) * (1 - E(t, w(30) - 0.05, w(30) + 0.2)); k.P.u.tint.value.setRGB(1 + 0.08 * warm, 1 + 0.02 * warm, 1 - 0.08 * warm); k.P.u.dim.value = 1;
  k.S.u.t.value = t; k.S.u.scan.value = 1 - E(t, w(43), w(43) + 0.35); k.S.u.g.value.set(E(t, w(44), w(44) + 0.4), E(t, w(45), w(47) + 0.12), 0.999 * E(t, w(48) - 0.15, w(51) + 0.2) + 0.001 * E(t, w(48), w(49)));
  // the towel picture turns ±1° around the ear while he wipes
  const a = 0.0175 * Math.sin(2 * Math.PI * 0.95 * (t - T.c15)), m = k.TWm, px = -0.02, py = 0; m.rotation.z = a; const ox = 0 - px, oy = -0.18 - py; m.position.set(px + ox * Math.cos(a) - oy * Math.sin(a), py + ox * Math.sin(a) + oy * Math.cos(a), 0);
  k.T2.mesh.scale.x = squeeze(t);
  if (i === 3) { const z = -0.27 * E(t, from, from + 1.3); k.T1.set({on: E(t, from - 0.1, from + 0.3), lit: 0, eye: eye(t, from, z), rot: rot(t, from, z)}, k.camera); }
  if (i === 9) {
    const back = E(t, w(63) + 0.1, T.c9 + 0.2), z = -0.3 * E(t, from, T.lit) - 0.04 * seg(t, from, T.lit) - 0.16 * E(t, T.lit, T.lit + 0.4) + 0.35 * back, cr = E(t, w(61) - 0.1, w(61) + 0.3) * (1 - back), th = 5.2 * (t - w(61));
    // from the light on the eye sits low and looks slightly down, so the whole cotton stays above the caption; in the circle the tilt follows the eye
    const up = E(t, T.lit - 0.05, T.lit + 0.35) * (1 - 0.9 * E(t, w(63) + 0.1, T.c9 - 0.15)), e = eye(t, from, z, 1 - up), x = e[0] + 0.04 * cr * Math.sin(th), y = e[1] - 0.045 * up + 0.035 * cr * (1 - Math.cos(th)) * 0.9, r = rot(t, from, z);
    k.T1.set({on: E(t, from, from + 0.35), lit: E(t, T.lit, T.lit + 0.25), aim: [0.05 * Math.sin((t - from) * 2), 0.03 * Math.cos((t - from) * 1.7)], eye: [x, y, z], rot: [r[0] * (1 - up) - 0.05 * up - 0.7 * (y + 0.045) * up, r[1] - 0.5 * 0.04 * cr * -Math.sin(th), r[2]]}, k.camera);
  }
  if (i === 12) { const p = t < T.p2 ? thrust(t, T.p1, 0, 0.18) : thrust(t, T.p2, 0.18, 0.33), z = -0.05 * E(t, from, from + 0.9); k.T4.set({on: 1 - 0.55 * E(t, T.shut, T.shut + 0.28), push: p, eye: eye(t, from, z), rot: rot(t, from, z)}, k.camera); }
  if (i === 14) { const z = -0.34 * E(t, from, from + 1.0); k.T3.set({on: E(t, from - 0.03, from + 0.24), eye: eye(t, from, z), rot: rot(t, from, z)}, k.camera); }
  if (i === 16) { const z = -0.45 * E(t, from, from + 1.3) * (1 - E(t, w(113), w(115) + 0.3)); k.T2.set({on: 1.22 * E(t, from - 0.03, from + 0.26), flow: 0.35 * (t - from) + 0.25 * Math.max(0, t - w(113)), eye: eye(t, from, z), rot: rot(t, from, z)}, k.camera); }
};
export const buildStage = async (): Promise<Stage> => { const k0 = await build28(); k0.show('towel'); const g = k0.scene.children.find((o) => (o as Group).isGroup && o.visible)!, k = {...k0, TWm: g.children[0]}; return {scene: k.scene, camera: k.camera, update: (t) => update(k, t)}; };
