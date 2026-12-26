// Episode 28: every time, camera value and label position of the video, as pure functions of t (no React, no three), so the scenes AND the checks
// (check28.mjs) read the same numbers. Word times = the alignment returned free with the ONE voice take, snapped to its silences, re-paced with pace.py.
import {FPS, clamp, lerp, popIn, seg} from '../../../../../src/elfahman/lib/anim';
import type {Cam, CamKey} from '../../../../../src/elfahman/lib/camera';
import {camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import WORDS from './cotton.words.json';
import TIMING from './cotton.timing.json';
import WW from './cotton.wordw.json';

export const words = WORDS as {w: string; s: number; e: number; sent: number; c?: string}[];
export const w = (i: number) => words[i].s;
export const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const END = Math.round(TIMING.duration * FPS) / FPS;
export const HOOK_OUT = SENT[0].e + 0.3;   // the hook card stays until the hook has been spoken + 0.3 s ...
export const HOOK_GONE = HOOK_OUT + 0.2;   // ... then slides up and out in 0.2 s
export const LOOP_IN = END - 0.3;          // the last 0.3 s = the exact frame-0 board, camera, swab and hook card
export const smoother = (u: number) => u * u * u * (u * (6 * u - 15) + 10);
export const E = (t: number, a: number, b: number) => smoother(seg(t, a, b));
const cut = (i: number) => (Math.floor((w(i) - 0.02) * FPS) - 0.5) / FPS; // hard cuts: just before a frame, up to 2 frames ahead of the word

// ---------------------------------------------------------------- the moments (seconds)
export const T = {
  slideOut: w(12), fallCut: cut(13), fall: w(14), land: w(14) + 0.42, conv: w(16),
  c3: cut(17), a3: w(18) - 0.14, b3: w(20) + 0.02,                        // 3  EAR PUSH -> the dark shape
  c4: cut(22), c5: cut(32), scatter: w(40) + 0.06, c6: cut(41),
  c7: cut(53), a7: w(55) - 0.03, m7: cut(56), b7: w(57) + 0.2, lit: w(59) - 0.02, // 7  push into the otoscope, match cut, dark, light
  c9: cut(68), check: w(70), rare: w(71) + 0.12, c10: cut(75),
  c11: cut(83), p1: w(85), p2: w(87), shut: w(91),
  c12: cut(92), a12: w(97) + 0.14, b12: w(99) + 0.05,                     // 12 EAR PUSH -> the closed canal
  c13: cut(100), a13: w(104) - 0.14, b13: w(104) + 0.80,                  // 13 EAR PUSH -> the clean canal
  c15: cut(116), c15b: cut(125), c15c: cut(126), c16: cut(128),
};

// ---------------------------------------------------------------- the 2.5D camera
export const CAM0: Cam = {x: 520, y: 860, z: 180}, BASE: Cam = {x: 512, y: 866, z: 125}, BPLUS: Cam = {x: 520, y: 830, z: 270},
  HOST: Cam = {x: 540, y: 1075, z: 400}, INSIDE: Cam = {x: 520, y: 561, z: 556};
export type Move = {line: number; from: number; to: number; cam: Cam; name: string; target: string};
const C = (line: number, at: number, cam: Cam, name: string, target: string): Move => ({line, from: at, to: at, cam, name, target});
export const MOVES: Move[] = [
  {line: 2, from: HOOK_OUT, to: HOOK_OUT + 0.7, cam: BASE, name: 'BASE', target: 'the swab in the ear'},
  C(2, T.fallCut, BPLUS, 'BOARD+', 'the man'),
  C(3, T.c3, BASE, 'BASE', 'the ear'), {line: 3, from: T.a3, to: T.b3 - 0.06, cam: INSIDE, name: 'INSIDE', target: "the ear's opening"},
  C(4, T.c4, BASE, 'BASE', 'his ear'), C(5, T.c5, BPLUS, 'BOARD+', 'his head'), C(6, T.c6, INSIDE, 'INSIDE', 'the canal and the membrane'),
  C(7, T.c7, BASE, 'BASE', "the otoscope's tip"), {line: 7, from: T.a7, to: T.b7 - 0.06, cam: INSIDE, name: 'INSIDE', target: "the otoscope's tip, then the ear's opening"},
  C(9, T.c9, BASE, 'BASE', 'his calm face'),
  {line: 10, from: T.c10, to: T.c10 + 0.75, cam: HOST, name: 'HOST', target: 'his face'},
  C(11, T.c11, INSIDE, 'INSIDE', 'the wax'),
  C(12, T.c12, BASE, 'BASE', "the swab's tip"), {line: 12, from: T.a12, to: T.b12 - 0.05, cam: INSIDE, name: 'INSIDE', target: "the ear's opening"},
  C(13, T.c13, HOST, 'HOST', 'his face'), {line: 13, from: T.a13, to: T.b13 - 0.02, cam: INSIDE, name: 'INSIDE', target: "the ear's opening"},
  C(15, T.c15, BASE, 'BASE', 'the towel'), C(15, T.c15b, BPLUS, 'BOARD+', 'his ear'), C(15, T.c15c, BASE, 'BASE', 'the doctor'),
  {line: 16, from: T.c16, to: T.c16 + 0.7, cam: CAM0, name: 'CAM0', target: 'the swab in the ear (loop)'},
];
export const KEYS: CamKey[] = MOVES.map((m) => [m.from, m.to, m.cam]);
// the ONE punch: z +30 in 4 frames when he lands, back over 0.35 s
const punch = (t: number) => (t < T.land ? 0 : 30 * Math.min(1, (t - T.land) * 15) * (1 - E(t, T.land + 4 / 60, T.land + 4 / 60 + 0.35)));
const drift = (t: number, z: number): Cam => { // 0 in the first 0.5 s, the last 0.6 s and whenever the camera is INSIDE (the 9:16 pictures need the exact framing)
  const e = smoother(seg(t, 0.5, 1.4)) * (1 - smoother(seg(t, END - 1.5, END - 0.62))) * (1 - smoother(seg(z, 270, 540))), p = 2 * Math.PI * t;
  return {x: 4 * e * Math.sin(p / 6.3), y: 4 * e * Math.sin(p / 7.7 + 1), z: 6 * e * Math.sin(p / 5.3 + 2)};
};
export const camera = (t: number, rest = false): Cam => {
  const c = camAt(t, CAM0, KEYS, smoother); if (rest) return c;
  const d = drift(t, c.z), s = shakeAt(t, t < T.land + 1.1 && t < T.c3 ? [[T.land, 6, 7]] : []);
  return {x: c.x + d.x - s.x, y: c.y + d.y - s.y, z: c.z + d.z + punch(t)};
};
// DUCK: الفهمان leaves on the way INSIDE (world px); every way out of INSIDE is a hard cut, so he is simply back
const D = (m: Move) => m.from + 0.9 * (m.to - m.from);
export const duck = (t: number) => {
  let v = 0;
  MOVES.forEach((m, i) => { if (m.name === 'INSIDE') v += 460 * (m.from === m.to ? (t > m.from ? 1 : 0) : E(t, m.from, D(m))) * (i + 1 < MOVES.length && t > MOVES[i + 1].from ? 0 : 1); });
  return v;
};
export const toScreen = (c: Cam, wx: number, wy: number) => { const k = 1000 / (1000 - c.z); return [540 + (wx - c.x) * k, 960 + (wy - c.y) * k]; };

// ---------------------------------------------------------------- the 3D camera for the flat pictures: where it stands and how close (1 = the tested framing)
export type View = {x: number; y: number; zoom: number};
export const HOLE = {x: (524 / 1024 - 0.5) * 1.1, y: (0.5 - 438 / 1024) * 1.1 + 0.046};
const mixV = (a: View, b: View, u: number): View => ({x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), u))});
// a slow life inside a shot that starts at a: x ±0.012, zoom +3 % over the shot (y only upwards, the ear picture ends right under the board)
const life = (v: View, t: number, a: number, len: number, k = 1): View => { const u = t - a, e = E(t, a, a + 0.6) * k; return {x: v.x + 0.012 * e * Math.sin(u * 1.3), y: v.y + 0.006 * e * (1 - Math.cos(u * 1.1)), zoom: v.zoom * (1 + 0.03 * k * clamp(u / len))}; };
// EAR PUSH: into the opening, distance x0.03 on a log scale (Look28c); dim -> 0 at the end so the picture ends fully dark
const push = (t: number, a: number, b: number, v0: View): View => { const e = E(t, a, a + 0.64 * (b - a)), z = E(t, a, b); return {x: lerp(v0.x, HOLE.x, e), y: lerp(v0.y, HOLE.y, e), zoom: v0.zoom * Math.exp(Math.log(1 / (0.03 * v0.zoom)) * z)}; };
const H: View = {x: 0, y: 0, zoom: 1};
export type Scene = 'ear' | 'canal' | 'clean' | 'plug' | 'push' | 'section' | 'fall' | 'pain' | 'head' | 'doctor' | 'towel';
export const SCENES: [number, Scene][] = [[-1, 'ear'], [T.fallCut, 'fall'], [T.c3, 'ear'], [T.b3, 'canal'], [T.c4, 'pain'], [T.c5, 'head'], [T.c6, 'section'], [T.c7, 'doctor'], [T.m7, 'ear'], [T.b7, 'canal'],
  [T.c9, 'doctor'], [T.c10, 'ear'], [T.c11, 'push'], [T.c12, 'ear'], [T.b12, 'plug'], [T.c13, 'ear'], [T.b13, 'clean'], [T.c15, 'towel'], [T.c15b, 'pain'], [T.c15c, 'doctor'], [T.c16, 'ear']];
export const shot = (t: number) => { let i = 0; while (i + 1 < SCENES.length && t > SCENES[i + 1][0]) i++; return {i, scene: SCENES[i][1], from: Math.max(0, SCENES[i][0]), to: SCENES[i + 1]?.[0] ?? END}; };
export const TIP: View = {x: -0.056, y: 0.011, zoom: 3};
const V3a = (t: number) => life(H, t, T.c3, 1.4, 0.5), V12a = (t: number) => life({x: 0.10, y: 0.08, zoom: 1.7}, t, T.c12, 2), V13a = (t: number) => life({x: 0.02, y: 0.26, zoom: 1.5}, t, T.c13, 1.8);
export const view = (t: number): View => {
  const {i} = shot(t);
  switch (i) {
    case 0: return mixV(H, {x: HOLE.x * 0.6, y: HOLE.y * 0.6, zoom: 1.12}, E(t, w(11) - 0.05, w(12) + 0.22));
    case 1: return mixV(life(H, t, T.fallCut, 2.2, 0.6), {x: 0.02, y: -0.02, zoom: 1.04}, E(t, T.fall, T.land + 0.3));
    case 2: return t < T.a3 ? V3a(t) : push(t, T.a3, T.b3, V3a(T.a3));
    case 4: return mixV(mixV(life(H, t, T.c4, 2.5), {x: 0, y: 0, zoom: 0.98}, E(t, w(28), w(28) + 0.6)), {x: 0.07, y: 0.05, zoom: 1.12}, E(t, w(30), w(31) + 0.15));
    case 5: return mixV(life(H, t, T.c5, 3), {x: 0, y: 0.03, zoom: 1.07}, E(t, w(34), w(36)));
    case 6: return mixV(mixV(life(H, t, T.c6, 1.8, 0.6), {x: -0.02, y: 0.05, zoom: 1.15}, E(t, w(45), w(47) + 0.12)), {x: -0.04, y: 0.09, zoom: 1.25}, E(t, w(48), w(49) + 0.5));
    case 7: { const a = mixV(H, {x: TIP.x, y: TIP.y, zoom: 1.2}, E(t, T.c7, T.a7 + 0.1)), u = seg(t, T.a7, T.m7); return mixV(a, TIP, u * u); }
    case 8: { const u = seg(t, T.m7, T.b7); return {x: HOLE.x, y: HOLE.y, zoom: 2.5 * Math.exp(Math.log(1 / (0.03 * 2.5)) * (u + 0.12 * Math.sin(Math.PI * u) * u))}; }
    case 10: return life({x: -0.12, y: 0.06, zoom: 1.25}, t, T.c9, 3.5);
    case 11: return life({x: 0.02, y: 0.26, zoom: 1.5}, t, T.c10, 3);
    case 13: return t < T.a12 ? V12a(t) : push(t, T.a12, T.b12, V12a(T.a12));
    case 15: return t < T.a13 ? V13a(t) : push(t, T.a13, T.b13, V13a(T.a13));
    case 17: return mixV({x: 0, y: 0, zoom: 1.05}, {x: -0.02, y: 0.02, zoom: 1.13}, E(t, w(118), w(120) + 0.3) + 0.12 * seg(t, w(122), T.c15b));
    case 18: return life({x: 0.06, y: 0.08, zoom: 1.2}, t, T.c15b, 0.7);
    case 19: return mixV(H, {x: -0.02, y: 0.01, zoom: 1.08}, smoother(seg(t, T.c15c, T.c16 + 0.3) * 0.5) * 2);
    default: return H;
  }
};
export const earDim = (t: number) => { const {i} = shot(t), d = (b: number, l: number) => 1 - 0.95 * E(t, b - l, b); return i === 2 ? d(T.b3, 0.3) : i === 8 ? d(T.b7, 0.22) : i === 13 ? d(T.b12, 0.28) : i === 15 ? d(T.b13, 0.26) : 1; };

// ---------------------------------------------------------------- the swab: how far out (0 = tip in the opening), twist, wax
const inOut = (t: number) => 0.5 - 0.5 * Math.cos(7.2 * t);
export const swab = (t: number): {out: number; twist: number; dirty: boolean} => {
  const {i} = shot(t);
  if (i === 0) return {out: -0.05 * inOut(t) * (1 - E(t, T.slideOut, T.slideOut + 0.2)) + 0.75 * E(t, T.slideOut - 0.02, T.fallCut + 0.05), twist: 0.9 * Math.sin(7.2 * t), dirty: false};
  if (i === 11) return {out: 0.75 - 0.65 * E(t, w(77), w(79)) - 0.03 * E(t, w(80), w(81)), twist: 0.9 * Math.sin(3.2 * (t - T.c10)), dirty: false};
  if (i === 13) return {out: 0.02 + 0.14 * E(t, w(93), w(95) + 0.1) + 0.5 * E(t, T.a12 + 0.1, T.b12), twist: 0.6 + 2.4 * E(t, w(93), w(97)), dirty: true};
  if (i === 20) return {out: 0.75 * (1 - E(t, T.c16 + 0.02, LOOP_IN - 0.02)), twist: 0.9 * Math.sin(3 * (LOOP_IN - Math.min(t, LOOP_IN))), dirty: false};
  return {out: 3, twist: 0, dirty: false};
};

// ---------------------------------------------------------------- flat labels. World px of the board's plane; 3D board units: 1 = the board's height
export const BU = 910;
export const unit = (x: number, y: number) => [520 + x * BU, 561 - y * BU];
export const inPic = (v: View, x: number, y: number) => unit((x - v.x) * v.zoom, (y - v.y) * v.zoom); // a point of the picture (z = 0) under the 3D camera
const tw = (s: string, size: number) => ((WW as Record<string, number>)[s] ?? 60 * s.length) * size / 200;
export type Lab = {k: string; kind: 'num' | 'tag' | 'pill' | 'check'; text: string; letters?: string[]; x: number; y: number; hw: number; hh: number; size: number; in: number; out: number; pic?: boolean};
const num = (n: number): Lab => ({k: 'n' + n, kind: 'num', text: '٠١٢٣٤٥'[n], x: -0.36, y: 0.33 - 0.0825 * (n - 1), hw: 34, hh: 25, size: 36, in: w(26) + 0.12 * (n - 1), out: T.c5});
const tag = (k: string, text: string, x: number, y: number, at: number): Lab => ({k, kind: 'tag', text, letters: [...text], x, y, hw: tw(text, 46) + 20, hh: 34, size: 46, in: at, out: T.c6});
export const LABELS: Lab[] = [
  ...[1, 2, 3, 4, 5].map(num),
  tag('ahmad', 'أحمد', -0.33, 0.21, w(38)), tag('mona', 'منى', 0.33, 0.21, w(38) + 0.12), tag('karim', 'كريم', -0.34, -0.03, w(38) + 0.24),
  {k: 'ghesha', kind: 'pill', text: 'الغشا', x: 0, y: 0, hw: tw('الغشا', 28) + 9, hh: 20, size: 28, in: w(49), out: T.c7, pic: true},
  {k: 'check', kind: 'check', text: '', x: -0.355, y: 0.16, hw: 50, hh: 44, size: 90, in: T.check, out: T.c10},
  {k: 'rare', kind: 'pill', text: 'حالة نادرة جدا', x: 0, y: 0.325, hw: tw('حالة نادرة جدا', 46) + 26, hh: 31, size: 46, in: T.rare, out: T.c10},
];
export const GHESHA = {x: (432 / 720 - 0.5) * (906 / 910) * 0.5625, y: (0.5 - 458 / 1280) * (906 / 910)};
export const labPos = (l: Lab, t: number) => { if (l.pic) return inPic(view(t), GHESHA.x, GHESHA.y);
  const [x, y] = unit(l.x, l.y), s = l.kind === 'num' && t > w(30) ? 9 * Math.exp(-6 * (t - w(30))) * Math.sin(2 * Math.PI * 9 * (t - w(30))) : 0; return [x + s, y]; };
export const labScale = (l: Lab, t: number) => (t < l.in || t > l.out ? 0 : popIn(t - l.in, 0.22));

// while الفهمان dives below the frame on the way INSIDE, his face crosses the caption's band for a moment: no caption in that instant
export const FACE_X: [number, number][] = (() => {
  const o: [number, number][] = []; let a = -1;
  for (let f = 0; f <= END * FPS; f++) {
    const t = f / FPS, c = camera(t, true), d = duck(t), h = d > 0 && toScreen(c, 0, 1087 + d)[1] > 1320 && toScreen(c, 0, 975 + d)[1] < 1450;
    if (h && a < 0) a = t; if (!h && a >= 0) { o.push([a - 1 / FPS, t + 1 / FPS]); a = -1; }
  }
  return o;
})();
