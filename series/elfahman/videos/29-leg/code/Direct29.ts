// What happens in every scene at time t (called once per frame).
import {Kit29} from './Stage29';
import {E, END, F, T, V0, at, down, lerp, lineEnd, scene, seg} from './timeline29';
const S = Math.sin, pulse = (t: number, a: number, up: number, dn: number) => E(t, a, a + up) * (1 - E(t, a + up, a + up + dn));
export const PULL = [lineEnd(5) - 0.36, T.lift + 0.18], RISE = [T.jump - 0.04, T.shut - 0.10]; // the pull-back of line 6 · the blood's way up through the gate
export const direct = (k: Kit29, t: number) => {
  const n = scene(t); k.show(n); const d = down(t);
  if (n === 'leg' && t >= T.c5b && t < T.c6b) { // the reveal: the calf itself beats like a heart, twice, then keeps beating. Line 6, same shot: pull back to calf + whole shoe, and the heel LIFTS on "ترفع"
    const u = t - T.c5b, hb = Math.max(pulse(t, T.calf, 0.12, 0.4), pulse(t, at(5, 3), 0.1, 0.35), pulse(t, at(5, 5), 0.1, 0.35), pulse(t, at(5, 6), 0.1, 0.35), pulse(t, at(5, 7), 0.12, 0.5)), a = E(t, T.calf - 0.05, T.calf + 0.25);
    const v = seg(t, PULL[0], PULL[1]), z = 0.45 * E(t, PULL[0], PULL[1]) + 0.55 * v * v * (3 - 2 * v), up = E(t, T.lift, T.lift + 0.32);
    k.setLeg(t, {down: lerp(lerp(0.9 - 0.25 * hb, 1.62, z), 0, up), beat: Math.max(1.25 * hb, 1.2 * up), awake: a}); k.home(lerp(0.04, -0.03, z), lerp(0.13 - 0.01 * u, -0.292, z), (1.35 + 0.35 * E(t, T.c5b, T.c6) + 0.04 * hb) * Math.pow(0.78 / 1.7, z), 0.10 * S(u * 1.1 - 0.9) * (1 - z), 0.02); return; }
  if (n === 'leg') {
    if (t < T.c3) { const run = 1 - E(t, T.in0, at(2, 1) + 0.4), aw = 1 - E(t, T.sleep - 0.1, T.sleep + 0.9), z = E(t, T.in0, T.in1), pf = E(t, T.puff, T.puff + 0.9);
      k.setLeg(t, {down: d * run + 1.62 * (1 - run), beat: (1 - d) * run + 0.35 * (1 - run) * aw * (0.5 + 0.5 * S(t * 5)), awake: aw, swell: pf, ring: run * (1 - z), phase: t * F}); const q = t - T.in1, hold = E(t, T.in1, T.in1 + 0.8);
      k.home(lerp(V0.x, 0.012, z) + 0.01 * S(q * 0.8) * hold, lerp(V0.y, 0.05, z) - 0.30 * pf, V0.zoom * Math.pow(1.12 / V0.zoom, z) + 0.05 * seg(t, T.in1, T.c3) + 0.18 * pf, 0.10 * S(q * 0.9) * hold, 0.03 * hold); }
    else { const o = E(t, T.out0, T.out1), e = E(t, END - 0.7, END - 0.1), a = E(t, T.c13 - 0.1, T.c13 + 0.4); k.setLeg(t, {down: lerp(0.6, d, E(t, T.out1 - 0.55, T.out1 + 0.05)), beat: 1 - d, awake: Math.max(a, o), swell: 0, ring: o, phase: t * F}); k.home(lerp(0.012, V0.x, o), lerp(0.05, V0.y, o), 1.12 * Math.pow(V0.zoom / 1.12, o), 0.05 * S((t - T.out1) * 1.1) * (1 - e) * o, 0); }
  }
  if (n === 'body') { const a = at(3, 5), try2 = pulse(t, at(4, 2), 0.5, 0.45) + pulse(t, at(4, 6), 0.45, 0.45), pool = E(t, lineEnd(3) - 0.35, lineEnd(3) + 0.25), z = E(t, T.c4, T.c5b), go = 0.66 * seg(t, a, lineEnd(3) + 0.1) - 0.10 * try2, u = E(t, a, lineEnd(3)), i = E(t, T.c3, a); k.setBody(t, go, pool); /* line 4, same shot: the blood tries twice to climb and falls back, the camera drifts up from the foot to the calf */ k.home(lerp(lerp(0, 0.05, i), -0.10, u), lerp(lerp(0.02, 0.18, i), -0.185, u) + 0.055 * z, lerp(lerp(0.96, 1.5, i), 1.42, u) + 0.05 * z, 0.06 * S((t - T.c3) * 0.9), 0); }
  if (n === 'cutaway') {
    const u = t - T.c6b, sq = Math.max(0.8 * pulse(t, T.sq, 0.28, 0.4), E(t, T.jump - 0.1, T.jump + 0.25) * (1 - E(t, T.shut - 0.35, T.shut + 0.05))), op = Math.max(0.35 * Math.min(1, sq * 1.6), E(t, T.jump - 0.12, T.jump + 0.08)) * (1 - E(t, T.shut - 0.12, T.shut + 0.1)), hit = pulse(t, T.shut + 0.1, 0.05, 0.3), g = E(t, T.jump, T.shut + 0.1); // lines 6-7: squeeze, squeeze, shot up, gate shut
      k.setCut(t, {squeeze: 0.6 * sq, /* the vein narrows less than its muscles glow, so 3 lanes always fit */ open: op, glow: 0.25 + 0.75 * sq, up: 0.5 * seg(t, RISE[0], RISE[1]) + 0.5 * seg(t, RISE[1], T.shut + 0.55)});
    k.home(0, lerp(-0.055, 0.10, g) - 0.008 * hit, lerp(1.32, 1.12, E(t, T.c6b, T.jump)) + 0.58 * g, 0.05 * S(u * 0.9 - 0.5), 0.02);
  }
  if (n === 'shoe') { const p = E(t, T.pool - 0.2, T.tight), w = E(t, T.tight - 0.2, T.tight + 0.6), u = t - T.c8; k.SH.set({t, pool: 0.1 + 0.75 * p, swell: w}); k.home(lerp(0.08, 0.02, w), lerp(0.16, -0.05, w), lerp(1.45, 1.2, w) + 0.05 * w * S(u * 1.4), 0.07 * S(u * 0.9 - 0.4), 0.03); }
  if (n === 'chair') { const on = 1 - 0.85 * pulse(t, T.legs + 1.6, 0.3, 0.5), z = E(t, T.legs - 0.3, T.legs + 0.5), day = E(t, T.hrs - 0.3, T.legs + 0.1), z2 = E(t, T.c10 - 0.1, T.c10 + 0.6), r = E(t, at(9, 11) - 0.2, at(9, 11) + 0.4) * (1 - z2), l = E(t, T.legs, T.legs + 0.5) * (1 - r) * (1 - z2);
    k.setChair(t, {down: d * on, day}); k.home(0.09 * l - 0.09 * r, lerp(0.01, -0.12, z) + 0.13 * z2, lerp(0.94, 1.3, z) - 0.36 * z2 + 0.04 * seg(t, T.c10, T.c11), 0.05 * S((t - T.c9) * 0.7), 0); }
  if (n === 'ankles') { const s2 = E(t, T.c12 - 0.1, T.c12 + 0.5), u = t - T.c11, gl = E(t, at(12, 2), at(12, 2) + 0.4), all = E(t, at(12, 4), at(12, 4) + 0.6); k.A.set({t, puff: E(t, at(11, 4) - 0.1, at(11, 4) + 0.7), glow: gl * (0.45 + 0.55 * (1 - d)), dimR: (1 - s2), dimL: 0.8 * s2 * (1 - all)}); k.home(lerp(lerp(-0.075, 0.085, s2), 0, all), lerp(-0.03, 0.0, s2), lerp(1.4 + 0.2 * E(t, T.c11, T.c12), 1.35, s2) - 0.41 * all, 0.03 * S(u), 0.01); }
};
