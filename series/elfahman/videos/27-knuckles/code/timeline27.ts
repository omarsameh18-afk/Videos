// Episode 27: every time, camera value and label position of the video, as pure functions of t (no React, no three), so the scenes AND the checks
// (check27.mjs) read the same numbers. Word times = free local forced alignment (tools/align_local.py) of the ONE voice take.
import {FPS, clamp, popIn, seg} from '../../../../../src/elfahman/lib/anim';
import type {Cam, CamKey} from '../../../../../src/elfahman/lib/camera';
import {camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import WORDS from './knuckles.words.json';
import TIMING from './knuckles.timing.json';
import WW from './knuckles.wordw.json';

export const words = WORDS as {w: string; s: number; e: number; sent: number; c?: string}[];
export const w = (i: number) => words[i].s;
export const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const END = Math.round(TIMING.duration * FPS) / FPS;
export const HOOK_OUT = SENT[0].e + 0.3;   // the hook card stays until the hook has been spoken + 0.3 s ...
export const HOOK_GONE = HOOK_OUT + 0.2;   // ... then slides up and out in 0.2 s
export const LOOP_IN = END - 0.4;          // the last 0.4 s = the exact frame-0 board + hook card
export const MYST: [number, number] = [SENT[11].e, SENT[12].s];
export const smoother = (u: number) => u * u * u * (u * (6 * u - 15) + 10);
export const E = (t: number, a: number, b: number) => smoother(seg(t, a, b));

// ---------------------------------------------------------------- cracks (seconds)
export const T = {
  hook: words[2].e + 0.035,            // 1  the "…" after دلوقتي
  tug1: w(9) + 0.1, tug2: w(11) + 0.02, // 2  two dull tugs on "نفس الصباع تاني"
  gone: w(22),                          // 3  "وراحت"
  boom: w(51),                          // 6  "فجأة" (the ONE punch + shake)
  jar: w(54), lid: w(55),               // 6  match cut on "زي", lid on "غطا"
  c7: w(62),                            // 7  "يطرقع"
  beats: [0, 1, 2, 3].map((k) => w(66) + 0.72 + k * 0.4), // 8  opens / closes
  c9: w(85), c9b: w(87) + 0.02, c9c: w(87) + 0.32,         // 9  "إيد واحدة", "مرتين"
  tiny: [35.5, 35.82, 36.14, 36.44],    // 9  silent mini cracks while the counter holds
  phone: w(152) + 0.02,                 // 16 "تطرقع" on the phone
};

// ---------------------------------------------------------------- the 2.5D camera
export const CAM0: Cam = {x: 520, y: 860, z: 180}, BASE: Cam = {x: 512, y: 866, z: 125}, BPLUS: Cam = {x: 520, y: 830, z: 270},
  HOST: Cam = {x: 540, y: 1075, z: 400}, INSIDE: Cam = {x: 520, y: 561, z: 556};
export type Move = {line: number; from: number; to: number; cam: Cam; name: string; target: string};
export const MOVES: Move[] = [
  {line: 2, from: HOOK_OUT, to: HOOK_OUT + 0.7, cam: BASE, name: 'BASE', target: 'the hand turning upright'},
  {line: 3, from: w(19) - 0.05, to: w(19) + 0.68, cam: BPLUS, name: 'BOARD+', target: 'the index joint'},
  {line: 4, from: w(27) - 0.05, to: w(27) + 0.7, cam: BASE, name: 'BASE', target: "the mother's hand"},
  {line: 5, from: w(34) - 0.05, to: w(34) + 0.55, cam: HOST, name: 'HOST', target: 'his face (the question)'},
  {line: 6, from: w(38), to: w(41) - 0.05, cam: INSIDE, name: 'INSIDE', target: 'the index joint'},
  {line: 7, from: w(57) - 0.05, to: w(57) + 0.95, cam: BASE, name: 'BASE', target: 'the clock'},
  {line: 8, from: w(66) - 0.05, to: w(66) + 0.67, cam: BPLUS, name: 'BOARD+', target: 'the bubble in the joint'},
  {line: 9, from: w(75) - 0.05, to: w(75) + 0.65, cam: BASE, name: 'BASE', target: "the doctor's two hands"},
  {line: 9, from: w(90) - 0.05, to: w(90) + 0.55, cam: BPLUS, name: 'BOARD+', target: 'the ٥٠ counter'},
  {line: 10, from: w(92) - 0.05, to: w(92) + 0.57, cam: HOST, name: 'HOST', target: 'his face (the joke)'},
  {line: 11, from: w(97) - 0.05, to: w(97) + 0.62, cam: BASE, name: 'BASE', target: 'the two labelled hands'},
  {line: 12, from: w(110) - 0.05, to: w(114), cam: BPLUS, name: 'BOARD+', target: 'both hands side by side'},
  {line: 14, from: w(122) - 0.05, to: w(122) + 1.0, cam: INSIDE, name: 'INSIDE', target: 'the x-ray wall'},
  {line: 15, from: w(134) - 0.05, to: w(134) + 0.95, cam: BASE, name: 'BASE', target: 'the gold cup'},
  {line: 15, from: w(142) - 0.05, to: w(142) + 0.6, cam: BPLUS, name: 'BOARD+', target: "the mother's finger"},
  {line: 16, from: w(147) - 0.05, to: w(147) + 0.62, cam: BASE, name: 'BASE', target: 'the phone'},
  {line: 17, from: w(154) - 0.05, to: w(154) + 0.65, cam: CAM0, name: 'CAM0', target: 'the first hand (loop)'},
];
export const KEYS: CamKey[] = MOVES.map((m) => [m.from, m.to, m.cam]);
// the ONE punch: z 556 -> 590 in 4 frames on "فجأة", back over 0.35 s
const punch = (t: number) => (t < T.boom ? 0 : 34 * Math.min(1, (t - T.boom) * 15) * (1 - E(t, T.boom + 4 / 60, T.boom + 4 / 60 + 0.35)));
const drift = (t: number): Cam => {
  const e = smoother(seg(t, 0.5, 1.4)) * (1 - smoother(seg(t, END - 1.5, END - 0.62))), p = 2 * Math.PI * t;
  return {x: 4 * e * Math.sin(p / 6.3), y: 4 * e * Math.sin(p / 7.7 + 1), z: 6 * e * Math.sin(p / 5.3 + 2)};
};
export const camera = (t: number, rest = false): Cam => {
  const c = camAt(t, CAM0, KEYS, smoother); if (rest) return c;
  const d = drift(t), s = shakeAt(t, t < T.boom + 1.2 ? [[T.boom, 5, 7]] : []);
  return {x: c.x + d.x - s.x, y: c.y + d.y - s.y, z: c.z + d.z + punch(t)};
};
// DUCK: الفهمان leaves / comes back during the two INSIDE excursions (world px)
const D = (m: Move) => m.from + 0.9 * (m.to - m.from);
export const duck = (t: number) => {
  let v = 0;
  MOVES.forEach((m, i) => { if (m.name === 'INSIDE') v += 460 * E(t, m.from, D(m)) * (1 - E(t, MOVES[i + 1].from, D(MOVES[i + 1]))); });
  return v;
};
// world px -> final screen px, and "3D units on the plane z = 0 seen from 7.6" -> world px (the board shows 4.3586 units in 910 px)
export const U = 910 / (2 * 7.6 * Math.tan((16 * Math.PI) / 180));
export const toScreen = (c: Cam, wx: number, wy: number) => { const k = 1000 / (1000 - c.z); return [540 + (wx - c.x) * k, 960 + (wy - c.y) * k]; };
export const unit = (x: number, y: number) => [520 + x * U, 561 - y * U];
export const BU = U / (820 / 1080); // 3D unit -> board space (1080 x 1200, centre 540, 600)

// ---------------------------------------------------------------- flat labels: position in 3D units, half sizes in board px, in / out times
export type Lab = {k: string; kind: 'text' | 'q' | 'pill' | 'check' | 'eq' | 'counter' | 'note'; text?: string; x: number; y: number; hw: number; hh: number; size: number; in: number; out: number; color?: string};
const tw = (s: string, size: number) => ((WW as Record<string, number>)[s] ?? 60 * s.length) * size / 200 + size * 0.1;
export const NOTE = 'بتوجعك أو وارمة؟ اكشف';
export const LABELS: Lab[] = [
  {k: 'khoshona', kind: 'text', text: 'خشونة', x: -0.95, y: 1.36, size: 84, hw: tw('خشونة', 84), hh: 50, in: w(32), out: w(33) + 0.12, color: '#FF5A4E'},
  {k: 'q8', kind: 'q', text: '؟', x: -1.05, y: 0.86, size: 170, hw: 50, hh: 85, in: w(73) + 0.12, out: w(75) - 0.12, color: '#FF5A4E'},
  {k: 'counter', kind: 'counter', x: 0, y: 1.05, size: 62, hw: 150, hh: 44, in: w(90), out: w(90) + 1.37},
  {k: 'left', kind: 'text', text: 'الشمال', x: -0.8, y: -1.2, size: 72, hw: tw('الشمال', 72), hh: 44, in: w(97) + 0.2, out: w(122) - 0.2, color: '#fff'},
  {k: 'right', kind: 'text', text: 'اليمين', x: 0.8, y: -1.2, size: 72, hw: tw('اليمين', 72), hh: 44, in: w(97) + 0.32, out: w(122) - 0.2, color: '#fff'},
  {k: 'q12a', kind: 'q', text: '؟', x: -0.92, y: 1.06, size: 104, hw: 32, hh: 54, in: w(119), out: 99, color: '#FFD23F'},
  {k: 'q12b', kind: 'q', text: '؟', x: 0.92, y: 1.06, size: 104, hw: 32, hh: 54, in: w(119) + 0.07, out: 99, color: '#FFD23F'},
  {k: 'pill200', kind: 'pill', text: '٢٠٠+', x: 0, y: 1.3, size: 58, hw: 100, hh: 40, in: w(127) + 0.1, out: w(131) - 0.02},
  {k: 'eq', kind: 'eq', x: 0, y: 0.62, size: 60, hw: 60, hh: 34, in: w(131) + 0.28, out: w(134) - 0.02},
  {k: 'note', kind: 'note', text: NOTE, x: 0, y: 1.08, size: 44, hw: tw(NOTE, 44) + 26, hh: 34, in: w(147) + 0.02, out: w(154) - 0.28},
];
export const FLIP = w(120); // "؟" -> ✔ on "ولا"
export const labScale = (l: Lab, t: number) => {
  if (l.k.startsWith('q12')) return t < w(119) ? 0 : popIn(t - l.in, 0.24) * (1 + (t < FLIP ? 0.05 * Math.sin((t - l.in) * 9) : 0)) * (1 - seg(t, w(122) - 0.2, w(122) - 0.06));
  return popIn(t - l.in, 0.24) * (1 - clamp((t - l.out) / 0.12));
};

// while الفهمان dives below the frame / comes back (INSIDE moves), his face crosses the caption's band for ~0.15 s: no caption is shown in that instant
// (captions never move, and never cover his eyes or mouth)
export const FACE_X: [number, number][] = (() => {
  const o: [number, number][] = []; let a = -1;
  for (let f = 0; f <= END * FPS; f++) {
    const t = f / FPS, c = camera(t, true), d = duck(t), h = d > 0 && toScreen(c, 0, 1087 + d)[1] > 1320 && toScreen(c, 0, 975 + d)[1] < 1450;
    if (h && a < 0) a = t; if (!h && a >= 0) { o.push([a - 1 / FPS, t + 1 / FPS]); a = -1; }
  }
  return o;
})();
