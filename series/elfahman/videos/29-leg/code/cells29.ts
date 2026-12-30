// The 24 blood cells of lines 6-7 as a pure function: 3 lanes x 8 rows that never change order. Used by Stage29.ts (the picture) and check29.mjs (the proof), so both see the same numbers.
// Unit = scene units (1 = the board's height). z: all in front of the vein's relief, so no cell is cut by it.
export const CN = 24, CR = 0.021, CS1 = 1.06 / 2048, PERSP = 1.3737387 / (1.3737387 - 0.11); // PERSP = how much bigger things look at the cells' depth
const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const soft = (u: number) => { const k = 0.22, m = 1 / (1 - k); return u <= 0 ? 0 : u >= 1 ? 1 : u < k ? m * u * u / (2 * k) : u > 1 - k ? 1 - m * (1 - u) * (1 - u) / (2 * k) : m * (u - k / 2); }; // soft start and stop, even speed between them
export const VY = (1024 - 872) * CS1; // where the gate closes
// inner half width of the vein as drawn (flat view), at height y, with the squeeze of the picture's own warp
export const wall = (y: number, squeeze: number) => { const py = 1024 - y / CS1; return 128 * CS1 * (1 - 0.46 * squeeze * Math.exp(-Math.pow((py - 1420) / 420, 2))); };
export type CutIn = {t: number; squeeze: number; up: number}; // up 0 = all below the gate · 0.5 = all shot through it · 1 = settled on the closed gate
export const cellPos = (i: number, {t, squeeze, up}: CutIn): [number, number, number] => {
  const row = Math.floor(i / 3), lane = i % 3 - 1, go = soft(Math.min(1, up * 2)), set = sm(0.5, 1, up), fly = Math.sin(Math.PI * go) * (up < 0.5 ? 1 : 0);
  const gap = 0.0455 * (1 + 0.42 * squeeze + 0.35 * fly), y0 = -0.445, bottom = y0 + (VY + 0.115 - y0) * go - 0.065 * set;
  const y = bottom + (row + (lane === 0 ? 0 : lane < 0 ? 0.54 : 0.44)) * gap + 0.0035 * Math.sin(t * 2.1 + row * 0.5) * (1 - 0.6 * fly);
  const gate = up > 0 && up < 0.5 ? Math.exp(-Math.pow((y - VY) / 0.06, 2)) : 0, half = Math.min(wall(y, squeeze), 128 * CS1 - (128 - 106) * CS1 * gate) / PERSP - CR - 0.0022;
  return [lane * half + 0.0014 * Math.sin(t * 1.6 + row * 0.6), y, lane === 0 ? 0.125 : 0.098];
};
