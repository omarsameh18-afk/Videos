// Shared helpers for الفهمان long-form scenes: easing, ramps, camera, deterministic random.
import {Easing} from 'remotion';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// elfahman-camera-motion easing: stay-on-screen moves, arrivals, departures
export const eio = Easing.bezier(0.65, 0, 0.35, 1);
export const eout = Easing.bezier(0.16, 1, 0.3, 1);
export const ein = Easing.bezier(0.7, 0, 0.84, 0);
export const ramp = (t: number, a: number, b: number, ease: (x: number) => number = eio) =>
  ease(clamp((t - a) / Math.max(1e-6, b - a)));
export const rand = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// blink: true for ~3 frames around deterministic times
export const blinkAt = (t: number, seed = 1, every = 3.1) => {
  const k = Math.floor(t / every);
  const off = 0.4 + rand(seed + k * 3.3) * (every - 0.8);
  const d = t - (k * every + off);
  return d >= 0 && d < 0.11;
};

// Camera: the scene point (x, y) sits at the frame centre, at scale s. Scenes are drawn in 1920x1080 units.
export type Cam = {s: number; x: number; y: number};
export const camLerp = (a: Cam, b: Cam, k: number): Cam => {
  // zoom around the subject: interpolate the scale in log space, the focus point linearly
  const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), k));
  return {s, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)};
};
export const camTransform = (c: Cam, W = 1920, H = 1080) => `translate(${W / 2 - c.x * c.s} ${H / 2 - c.y * c.s}) scale(${c.s})`;
