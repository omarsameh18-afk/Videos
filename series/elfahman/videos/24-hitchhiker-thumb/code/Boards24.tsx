// The boards of الفهمان #24 "صباع الهيتش هايكر". Clean white / cream explainer board: ONE big clear drawing per sentence, thick dark
// outlines, flat colours, lots of empty space, one short label at most.
// THE HAND (the star): two generated pictures (gpt-image-2.5-sunburst, keyed): HAND A "normal" thumbs-up and HAND B "hitchhiker" (an edit of
// A: only the top segment bent back toward the nail side). tools_rig24.py puts both on ONE 500 x 910 canvas and splits them at the top-joint
// crease into hand_base + tip_a / tip_b, so the tip can wiggle and the A -> B swap happens INSIDE a fast swing (never a cross-fade).
// The x-ray view (two cream bones, one round joint, and from beat 15 on two red ligament bands) is drawn in code on top of the same thumb.
// حمادة is the SAME code drawing as videos #17-#23 (imported unchanged from Boards17: `Hamada` with its face states).
// Everything else (road, car, traveller from the back, metal hook, family portraits, puzzle pieces, door + hinge + stopper, phone, icons)
// is drawn here in code. No brands, no logos, no pain: no broken bone, no blood, no pulling.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). الفهمان's head covers about x 420..720, y > 990.
import React from 'react';
import {staticFile} from 'remotion';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from '../../../../../src/elfahman/lib/anim';
import {Scene} from '../../../../../src/elfahman/Boards14';
import {Cross, Glow, Hamada, QMark, T, YEL, RED, INK, hand as hamadaHand} from '../../../../../src/elfahman/Boards17';
import type {ArmT} from '../../../../../src/elfahman/Boards17';
import WORDS from './thumb.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;
const GREEN = '#43C463';
const SKIN = '#C98D5E';
const PAPER = 'linear-gradient(180deg,#FFFDF8 0%,#FBF6EA 100%)';
const SKY = 'linear-gradient(180deg,#DFF1FB 0%,#F4FAFD 46%,#FFFDF8 100%)';

// ================================================================== THE HAND RIG
const RW = 500, RH = 910, PX = 217, PY = 227; // rig canvas + the top-joint pivot (tools_rig24.py)
const BEXTRA = -10; // the rig bends HAND B's tip 10° further (picture ~65° -> ~75°, the brief's 70-80°)
export const BROT = -65 + BEXTRA; // HAND B's top segment vs A's straight tip
const IMG = (n: string) => staticFile(`elfahman/24-hitchhiker/${n}.png`);
export type TipK = {b: boolean; rot: number; smear?: number};
export const TIP_A: TipK = {b: false, rot: 0};
export const TIP_B: TipK = {b: true, rot: 0};
// A -> B: tip A starts swinging back (0.1 s), the swap happens mid-swing, B overshoots a little further and springs back (wobble)
export const swingK = (t: number, t0: number): TipK => {
  const dt = t - t0;
  if (dt < 0) return TIP_A;
  if (dt < 0.1) return {b: false, rot: -22 * easeIn(dt / 0.1), smear: dt / 0.1};
  return {b: true, rot: -10 * wobble(dt - 0.1, 2.2, 5), smear: Math.max(0, 1 - (dt - 0.1) / 0.12)};
};
// a living tip: a few degrees back and forth (frame 1 already moves)
export const wiggleK = (t: number, b: boolean, amp = 6, f = 1.5): TipK => ({b, rot: -amp * Math.sin(2 * Math.PI * f * t)});
const rotP = (x: number, y: number, a: number): [number, number] => {
  const r = (a * Math.PI) / 180, dx = x - PX, dy = y - PY;
  return [PX + dx * Math.cos(r) - dy * Math.sin(r), PY + dx * Math.sin(r) + dy * Math.cos(r)];
};
// a band (ligament) from the proximal side to the distal side of the joint; loose = longer, wavy
const bandPath = (side: number, total: number, loose: number) => {
  const p0: [number, number] = [PX + side * 42, PY + 62];
  const p1 = rotP(PX + side * 40, PY - 60, total);
  const n = 18, pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const mx = PX + side * (54 + 26 * loose), my = PY;
    const x = (1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * mx + u * u * p1[0];
    const y = (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * my + u * u * p1[1];
    const w = loose * 11 * Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI);
    pts.push(`${i ? 'L' : 'M'} ${(x + side * w).toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};
const Bones: React.FC<{total: number; b: boolean}> = ({total, b}) => {
  const len = b ? 118 : 138;
  const bone = (x0: number, y0: number, x1: number, y1: number, w: number) => (
    <g>
      <path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={INK} strokeWidth={w + 10} strokeLinecap="round" />
      <path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke="#F6EBD0" strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${x0 + 9} ${y0} L ${x1 + 9} ${y1}`} stroke="#E2D2AE" strokeWidth={w * 0.25} strokeLinecap="round" opacity={0.8} />
    </g>
  );
  return (
    <g>
      {bone(178, 432, 212, 268, 54)}
      <g transform={`rotate(${total} ${PX} ${PY})`}>
        {bone(PX, PY - 40, PX + 2, PY - len, 50)}
        <ellipse cx={PX + 2} cy={PY - len - 4} rx={30} ry={20} fill="#F6EBD0" stroke={INK} strokeWidth={5} />
      </g>
      <circle cx={PX} cy={PY} r={27} fill="#FFF6DE" stroke={INK} strokeWidth={6} />
      <circle cx={PX} cy={PY} r={12} fill="#EAD9B0" />
    </g>
  );
};
export const Hand: React.FC<{
  x: number; y: number; s: number; id: string; k?: TipK; flip?: boolean; t?: number; xray?: number; bands?: number; loose?: number;
  dark?: number; glowJ?: number; fakeJ?: number; circleJ?: number; bob?: number; o?: number; sy?: number; ghost?: number;
}> = ({x, y, s, id, k = TIP_A, flip = false, t = 0, xray = 0, bands = 0, loose = 0, dark = 0, glowJ = 0, fakeJ = 0, circleJ = 0, bob = 1, o = 1, sy = 1, ghost = 0}) => {
  if (s <= 0 || o <= 0) return null;
  const total = k.rot + (k.b ? BROT : 0);
  const by = bob * 4 * Math.sin(t * 2.2 + x * 0.01);
  const imgs = (
    <>
      <image href={IMG('hand_base')} width={RW} height={RH} />
      <g transform={`rotate(${k.rot + (k.b ? BEXTRA : 0)} ${PX} ${PY})`}><image href={IMG(k.b ? 'tip_b' : 'tip_a')} width={RW} height={RH} /></g>
    </>
  );
  const sm = k.smear ?? 0;
  const arc = (r: number) => {
    const a0 = -90 * Math.PI / 180, a1 = (-90 + BROT * 0.9) * Math.PI / 180;
    return `M ${PX + r * Math.cos(a0)} ${PY + r * Math.sin(a0)} A ${r} ${r} 0 0 0 ${PX + r * Math.cos(a1)} ${PY + r * Math.sin(a1)}`;
  };
  return (
    <g transform={`translate(${x} ${y + by}) scale(${flip ? -s : s} ${s * sy}) translate(${-RW / 2} ${-RH / 2})`} opacity={o}>
      <defs>
        <filter id={`xr-${id}`}><feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.33  0 0 0 0 0.52  0 0 0 1 0" /></filter>
        <filter id={`dk-${id}`}><feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.13  0 0 0 0 0.12  0 0 0 1 0" /></filter>
      </defs>
      {glowJ > 0 && <circle cx={PX} cy={PY} r={110} fill={YEL} opacity={0.55 * glowJ} />}
      {ghost > 0 && <g opacity={ghost}><image href={IMG('tip_a')} width={RW} height={RH} style={{filter: 'grayscale(1) brightness(1.5)'}} /></g>}
      {imgs}
      {dark > 0 && <g opacity={dark} filter={`url(#dk-${id})`}>{imgs}</g>}
      {xray > 0 && <g opacity={xray}>
        <g opacity={0.88} filter={`url(#xr-${id})`}>{imgs}</g>
        {glowJ > 0 && <circle cx={PX} cy={PY} r={78} fill={YEL} opacity={0.6 * glowJ} />}
        <Bones total={total} b={k.b} />
        {bands > 0 && [-1, 1].map((sd) => (
          <g key={sd}>
            <path d={bandPath(sd, total, loose)} pathLength={1} strokeDasharray={`${bands} 1`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
            <path d={bandPath(sd, total, loose)} pathLength={1} strokeDasharray={`${bands} 1`} stroke={loose > 0.5 ? '#FF8A80' : RED} strokeWidth={15} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {fakeJ > 0 && <circle cx={196} cy={340} r={26 * fakeJ} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="10 9" />}
      </g>}
      {circleJ > 0 && <circle cx={PX} cy={PY} r={52} fill="none" stroke={GREEN} strokeWidth={11} pathLength={1} strokeDasharray={`${circleJ} 1`} transform={`rotate(-90 ${PX} ${PY})`} />}
      {sm > 0 && [190, 225, 260].map((r, i) => <path key={r} d={arc(r)} stroke={INK} strokeWidth={7 - i * 1.5} fill="none" strokeLinecap="round" opacity={0.55 * sm} />)}
    </g>
  );
};
// where a rig point (canvas px) lands on the board for a hand at (x, y, s)
const hp = (x: number, y: number, s: number, cx: number, cy: number, flip = false): [number, number] => [x + (flip ? -1 : 1) * (cx - RW / 2) * s, y + (cy - RH / 2) * s];

// ================================================================== small parts
const Label: React.FC<{x: number; y: number; s: number; text: string; w: number; size?: number; bg?: string; color?: string}> = ({x, y, s, text, w, size = 60, bg = YEL, color = INK}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2 + 6} y={-42} width={w} height={92} rx={46} fill="#000" opacity={0.18} />
    <rect x={-w / 2} y={-48} width={w} height={92} rx={46} fill={bg} stroke={INK} strokeWidth={7} />
    <T x={0} y={-2} size={size} color={color}>{text}</T>
  </g>
));
const Check: React.FC<{x: number; y: number; s: number; r?: number}> = ({x, y, s, r = 48}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r} fill={GREEN} stroke={INK} strokeWidth={r * 0.16} />
    <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.36} L ${r * 0.5} ${-r * 0.38}`} stroke="#fff" strokeWidth={r * 0.24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
));
// thick red curved arrow around a pivot, from angle a0 to a1 (deg, SVG: -90 = up), head at a1
const CurvedArrow: React.FC<{cx: number; cy: number; r: number; a0: number; a1: number; w?: number; o?: number; draw?: number}> = ({cx, cy, r, a0, a1, w = 24, o = 1, draw = 1}) => {
  if (o <= 0 || draw <= 0) return null;
  const e = a0 + (a1 - a0) * draw;
  const P = (a: number): [number, number] => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = P(a0), [x1, y1] = P(e - Math.sign(a1 - a0) * 6);
  const sweep = a1 > a0 ? 1 : 0;
  const d = `M ${x0} ${y0} A ${r} ${r} 0 ${Math.abs(e - a0) > 180 ? 1 : 0} ${sweep} ${x1} ${y1}`;
  const [hx, hy] = P(e);
  const tan = ((e + (a1 > a0 ? 90 : -90)) * Math.PI) / 180;
  const nx = Math.cos(tan), ny = Math.sin(tan), px = -ny, py = nx;
  const L = w * 2.1, B = w * 1.5;
  const head = `M ${hx + nx * L * 0.6} ${hy + ny * L * 0.6} L ${hx - nx * L * 0.5 + px * B} ${hy - ny * L * 0.5 + py * B} L ${hx - nx * L * 0.5 - px * B} ${hy - ny * L * 0.5 - py * B} Z`;
  return (
    <g opacity={o}>
      <path d={d} stroke={INK} strokeWidth={w + 12} fill="none" strokeLinecap="round" />
      <path d={head} fill={INK} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <path d={d} stroke={RED} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={head} fill={RED} />
    </g>
  );
};
const DottedRing: React.FC<{x: number; y: number; r: number; s: number; c?: string}> = ({x, y, r, s, c = RED}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${s * 40})`}>
    <circle r={r} fill="none" stroke={c} strokeWidth={10} strokeDasharray="20 14" strokeLinecap="round" />
  </g>
));
const Shine: React.FC<{x: number; y: number; u: number; h?: number}> = ({x, y, u, h = 420}) => (u <= 0 || u >= 1 ? null : (
  <g opacity={Math.sin(u * Math.PI)}>
    <path d={`M ${x - 220 + 440 * u} ${y - h / 2} l 46 0 l -70 ${h} l -46 0 Z`} fill="#fff" opacity={0.7} />
    {[0, 1].map((i) => <path key={i} transform={`translate(${x + 120 - 60 * i} ${y - h / 2 + 30 + 60 * i}) scale(${0.6 + 0.4 * Math.sin(u * Math.PI)})`} d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill={YEL} stroke={INK} strokeWidth={4} />)}
  </g>
));
const Phone: React.FC<{x: number; y: number; s: number; children?: React.ReactNode}> = ({x, y, s, children}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={400} rx={34} fill="#2D2A28" stroke={INK} strokeWidth={8} />
    <rect x={-94} y={-170} width={188} height={340} rx={16} fill="#EAF4FB" />
    {children}
  </g>
));
const SendArrow: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BE0" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
));
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${12 * Math.sin(t * 10)}) scale(${s})`}>
    <path d="M -34 20 Q -34 -34 0 -38 Q 34 -34 34 20 L 42 30 L -42 30 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={38} r={9} fill={YEL} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-42} r={6} fill={YEL} stroke={INK} strokeWidth={4} />
  </g>
));

// ================================================================== family portraits (head and shoulders on purpose; flat, same style as the side characters)
type PV = 'dad' | 'mom' | 'son' | 'friend';
const Portrait: React.FC<{x: number; y: number; s: number; v: PV; t: number; face?: 'smile' | 'shock'; frame?: boolean}> = ({x, y, s, v, t, face = 'smile', frame = true}) => {
  if (s <= 0) return null;
  const skin = v === 'dad' ? '#B47D52' : v === 'mom' ? '#C99067' : v === 'son' ? '#BF8A5E' : '#A97650';
  const top = v === 'dad' ? '#6F9BC8' : v === 'mom' ? '#B65C6B' : v === 'son' ? '#E9A23B' : '#4FA37A';
  const blink = (t * 0.7 + rand(v.length)) % 3 < 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {frame && <>
        <rect x={-118} y={-138} width={236} height={276} rx={18} fill="#000" opacity={0.15} transform="translate(8 10)" />
        <rect x={-118} y={-138} width={236} height={276} rx={18} fill="#D8A658" stroke={INK} strokeWidth={8} />
        <rect x={-96} y={-116} width={192} height={232} rx={8} fill="#EAF2F6" stroke={INK} strokeWidth={5} />
      </>}
      <clipPath id={`pc-${v}`}><rect x={-96} y={-116} width={192} height={232} rx={8} /></clipPath>
      <g clipPath={frame ? `url(#pc-${v})` : undefined}>
        <path d="M -92 120 Q -90 40 0 34 Q 90 40 92 120 Z" fill={top} stroke={INK} strokeWidth={6} />
        {v === 'dad' && <path d="M -16 38 L 0 64 L 16 38" fill="#fff" stroke={INK} strokeWidth={4} />}
        <rect x={-16} y={8} width={32} height={34} fill={skin} stroke={INK} strokeWidth={4.5} />
        {v === 'mom' && <path d="M -64 -10 Q -70 -96 0 -100 Q 70 -96 64 -10 Q 66 40 30 52 L -30 52 Q -66 40 -64 -10 Z" fill="#5E7F4E" stroke={INK} strokeWidth={6} />}
        <ellipse cx={-52} cy={-30} rx={10} ry={15} fill={skin} stroke={INK} strokeWidth={4.5} opacity={v === 'mom' ? 0 : 1} />
        <ellipse cx={52} cy={-30} rx={10} ry={15} fill={skin} stroke={INK} strokeWidth={4.5} opacity={v === 'mom' ? 0 : 1} />
        <ellipse cx={0} cy={-32} rx={v === 'mom' ? 44 : 50} ry={56} fill={skin} stroke={INK} strokeWidth={5.5} />
        {v === 'dad' && <><path d="M -50 -46 Q -50 -96 0 -96 Q 50 -96 50 -46 Q 36 -72 0 -72 Q -36 -72 -50 -46 Z" fill="#26201C" stroke={INK} strokeWidth={4.5} />
          <path d="M -50 -50 L -44 -36 M 50 -50 L 44 -36" stroke="#B9B9B9" strokeWidth={7} strokeLinecap="round" />
          <path d="M -22 -6 Q 0 -16 22 -6 Q 0 2 -22 -6 Z" fill="#26201C" stroke={INK} strokeWidth={3} /></>}
        {v === 'son' && <path d="M -50 -44 Q -46 -98 0 -98 Q 46 -98 50 -44 Q 40 -78 6 -74 Q -28 -84 -50 -44 Z" fill="#1E1714" stroke={INK} strokeWidth={4.5} />}
        {v === 'friend' && <><path d="M -52 -46 Q -48 -100 0 -100 Q 48 -100 52 -46 Z" fill="#2E5C8A" stroke={INK} strokeWidth={5} /><path d="M -52 -46 L 74 -46 Q 82 -36 70 -34 L -52 -36 Z" fill="#244A70" stroke={INK} strokeWidth={5} /></>}
        {[-20, 20].map((ex) => face === 'shock'
          ? <g key={ex}><circle cx={ex} cy={-34} r={11} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={ex} cy={-34} r={4.5} fill={INK} /></g>
          : blink ? <path key={ex} d={`M ${ex - 8} -32 L ${ex + 8} -32`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            : <circle key={ex} cx={ex} cy={-33} r={5.5} fill={INK} />)}
        <path d={face === 'shock' ? 'M -34 -56 Q -22 -66 -10 -58 M 10 -58 Q 22 -66 34 -56' : 'M -32 -50 Q -20 -56 -8 -50 M 8 -50 Q 20 -56 32 -50'} stroke="#2A1C14" strokeWidth={5} fill="none" strokeLinecap="round" />
        {face === 'shock' ? <ellipse cx={0} cy={4} rx={9} ry={12} fill="#5a1d14" stroke={INK} strokeWidth={3.5} />
          : <path d={v === 'dad' ? 'M -14 8 Q 0 16 14 8' : 'M -16 2 Q 0 16 16 2'} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
      </g>
    </g>
  );
};
const PUZ = 'M -50 -50 L -12 -50 Q -14 -74 0 -74 Q 14 -74 12 -50 L 50 -50 L 50 -12 Q 74 -14 74 0 Q 74 14 50 12 L 50 50 L -50 50 Z';
const Piece: React.FC<{x: number; y: number; s: number; rot: number; c: string}> = ({x, y, s, rot, c}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d={PUZ} fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
));

// ================================================================== the road scene
const Car: React.FC<{x: number; y: number; door: number; t: number; moving: number}> = ({x, y, door, t, moving}) => {
  const spin = t * 900 * moving;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={170} ry={14} fill="#000" opacity={0.12} />
      <path d="M -165 -20 L -160 -70 Q -150 -86 -120 -88 L -80 -90 L -40 -142 Q -30 -150 -10 -150 L 80 -150 Q 100 -150 112 -138 L 140 -90 Q 168 -86 170 -64 L 172 -20 Z" fill="#3FA7B5" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -30 -136 L 0 -136 L 0 -92 L -64 -92 Z" fill="#CFEAF2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <g transform={`translate(10 -92) rotate(${-38 * door}) translate(-10 92)`}>
        <path d="M 10 -138 L 76 -138 Q 92 -138 102 -126 L 124 -92 L 124 -26 L 10 -26 Z" fill="#46B4C2" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 18 -130 L 74 -130 Q 86 -130 94 -120 L 112 -94 L 18 -94 Z" fill="#CFEAF2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={90} y={-82} width={22} height={8} rx={4} fill={INK} />
      </g>
      <rect x={158} y={-70} width={14} height={18} rx={4} fill={YEL} stroke={INK} strokeWidth={4} />
      <rect x={-166} y={-66} width={12} height={16} rx={4} fill={RED} stroke={INK} strokeWidth={4} />
      {[-100, 106].map((wx) => (
        <g key={wx} transform={`translate(${wx} -14) rotate(${spin})`}>
          <circle r={36} fill="#2B2B2B" stroke={INK} strokeWidth={6} /><circle r={15} fill="#C9CED4" stroke={INK} strokeWidth={4} />
          <path d="M -15 0 L 15 0" stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};
// a generic traveller seen from the back (backpack, arm out, thumb up = a small HAND A); not a stick figure, no face
const Traveller: React.FC<{x: number; y: number; h: number; t: number}> = ({x, y, h, t}) => {
  const k = h / 700, sway = Math.sin(t * 2) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-150 0)`}>
      {[-1, 1].map((sd) => <rect key={sd} x={150 + sd * 38 - 26} y={420} width={52} height={230} rx={16} fill="#3D5A80" stroke={INK} strokeWidth={6} />)}
      {[-1, 1].map((sd) => <path key={sd} d={`M ${150 + sd * 38 - 32} 646 h 64 q 10 0 10 12 v 10 h -84 v -10 q 0 -12 10 -12 Z`} fill="#4A3426" stroke={INK} strokeWidth={5} />)}
      <path d="M 78 196 Q 150 172 222 196 L 232 440 L 68 440 Z" fill="#E07A5F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* left arm hanging */}
      <path d="M 86 214 Q 64 320 74 420" stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" />
      <path d="M 86 214 Q 64 320 74 420" stroke="#E07A5F" strokeWidth={31} fill="none" strokeLinecap="round" />
      <circle cx={74} cy={426} r={18} fill={SKIN} stroke={INK} strokeWidth={4.5} />
      {/* right arm out to the side (toward the road), thumb up */}
      <g transform={`rotate(${sway} 214 214)`}>
        <path d="M 214 214 Q 300 206 380 196" stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" />
        <path d="M 214 214 Q 300 206 380 196" stroke="#E07A5F" strokeWidth={31} fill="none" strokeLinecap="round" />
        <path d="M 372 196 L 404 192" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M 372 196 L 404 192" stroke={SKIN} strokeWidth={22} strokeLinecap="round" />
        <Hand x={440} y={160} s={0.17} id="trv" flip t={t} bob={0} />
      </g>
      {/* backpack */}
      <rect x={92} y={206} width={116} height={176} rx={30} fill="#5E8C4A" stroke={INK} strokeWidth={7} />
      <rect x={106} y={300} width={88} height={60} rx={14} fill="#6FA35A" stroke={INK} strokeWidth={5} />
      <path d="M 104 210 Q 92 190 112 186 M 196 210 Q 208 190 188 186" stroke={INK} strokeWidth={6} fill="none" />
      {/* head from the back: neck, ears, short hair */}
      <rect x={132} y={150} width={36} height={40} fill={SKIN} stroke={INK} strokeWidth={4.5} />
      <ellipse cx={86} cy={108} rx={11} ry={16} fill={SKIN} stroke={INK} strokeWidth={4.5} /><ellipse cx={214} cy={108} rx={11} ry={16} fill={SKIN} stroke={INK} strokeWidth={4.5} />
      <ellipse cx={150} cy={104} rx={64} ry={70} fill="#2A1C14" stroke={INK} strokeWidth={5.5} />
      <path d="M 104 150 Q 150 170 196 150" stroke={SKIN} strokeWidth={8} fill="none" />
    </g>
  );
};
const MetalHook: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={210} r={26} fill="none" stroke={INK} strokeWidth={22} />
    <circle cx={0} cy={210} r={26} fill="none" stroke="#A9B2BC" strokeWidth={12} />
    <path d="M 0 184 L 0 30 Q 0 -60 -80 -60 Q -150 -60 -150 0 L -150 14" stroke={INK} strokeWidth={44} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 0 184 L 0 30 Q 0 -60 -80 -60 Q -150 -60 -150 0 L -150 14" stroke="#A9B2BC" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 8 170 L 8 34 Q 8 -46 -74 -50" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
    <path d="M -166 10 L -150 40 L -134 10 Z" fill="#A9B2BC" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
));

// ================================================================== the apartment door (front view, hinge on the left, opens away from us)
// open = angle in degrees (0 shut .. 85 wide); the free edge moves toward the hinge and gets a little shorter (perspective)
const Door: React.FC<{x: number; y: number; w: number; h: number; open: number; glow?: number; stopper?: number; stopX?: number; t: number}> = ({x, y, w, h, open, glow = 0, stopper = 0, stopX = 0.5, t}) => {
  const a = (open * Math.PI) / 180, fx = x + w * Math.cos(a), sh = -h * 0.07 * Math.sin(a); // opens toward us: the free edge grows
  const shade = 0.25 * Math.sin(a);
  return (
    <g>
      {/* frame + dark inside */}
      <rect x={x - 26} y={y - 26} width={w + 52} height={h + 26} fill="#C98F55" stroke={INK} strokeWidth={8} />
      <rect x={x} y={y} width={w} height={h} fill="#3A2A22" stroke={INK} strokeWidth={6} />
      <rect x={x} y={y + h - 60} width={w} height={60} fill="#6B4C3A" />
      {/* floor line */}
      <rect x={x - 120} y={y + h} width={w + 240} height={16} fill="#BFA98C" stroke={INK} strokeWidth={5} />
      {/* the door leaf */}
      <path d={`M ${x} ${y} L ${fx} ${y + sh} L ${fx} ${y + h - sh} L ${x} ${y + h} Z`} fill="#A0612F" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {(() => {
        const px = (u: number) => x + (fx - x) * u, py = (u: number, v: number) => y + sh * u + (h - 2 * sh * u) * v;
        const panel = (u0: number, u1: number, v0: number, v1: number) => `M ${px(u0)} ${py(u0, v0)} L ${px(u1)} ${py(u1, v0)} L ${px(u1)} ${py(u1, v1)} L ${px(u0)} ${py(u0, v1)} Z`;
        return <>
          <path d={panel(0.15, 0.85, 0.07, 0.45)} fill="#B8743C" stroke={INK} strokeWidth={5} />
          <path d={panel(0.15, 0.85, 0.53, 0.93)} fill="#B8743C" stroke={INK} strokeWidth={5} />
          <circle cx={px(0.86)} cy={py(0.86, 0.5)} r={14} fill="#E8C35A" stroke={INK} strokeWidth={5} />
          <circle cx={px(0.5)} cy={py(0.5, 0.2)} r={8} fill="#2B2B2B" stroke={INK} strokeWidth={3} opacity={open < 60 ? 1 : 0} />
          <path d={`M ${x} ${y} L ${fx} ${y + sh} L ${fx} ${y + h - sh} L ${x} ${y + h} Z`} fill="#000" opacity={shade} />
        </>;
      })()}
      {/* rubber door stopper on the floor, in the leaf's path (visible in front) */}
      {stopper > 0 && <g transform={`translate(${x + w * stopX} ${y + h + 12}) scale(${stopper})`}>
        <path d="M -34 0 Q -34 -44 0 -46 Q 34 -44 34 0 Z" fill="#4A4A4A" stroke={INK} strokeWidth={6} />
        <rect x={-40} y={-6} width={80} height={12} rx={5} fill="#8A8A8A" stroke={INK} strokeWidth={4} />
      </g>}
      {/* metal hinges on the hinge side */}
      {[0.18, 0.8].map((v) => (
        <g key={v}>
          {glow > 0 && <circle cx={x} cy={y + h * v} r={62} fill={YEL} opacity={0.6 * glow} />}
          <rect x={x - 14} y={y + h * v - 34} width={28} height={68} rx={7} fill="#B9C0C8" stroke={INK} strokeWidth={6} />
          <circle cx={x} cy={y + h * v} r={6} fill={INK} />
        </g>
      ))}
      {void t}
    </g>
  );
};

// ================================================================== 1 — the frame-0 / hook board (also the ending + loop board)
// hk = 1: HAND B in the board's upper part (board y ~40..610) with the hook card under it; hk = 0: the same drawing grown to the full board.
export const HookBoard: React.FC<{t: number; hk: number}> = ({t, hk}) => {
  const sc = lerp(1.36, 1, hk), ty = lerp(110, 0, hk);
  const s = 0.74;
  const hx = 575, hy = 282; // screen (frame 0): tip y ~62, wrist y ~605; the hook card ink sits at y 617..994
  const [pvx, pvy] = hp(hx, hy, s, PX, PY);
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(${540 * (1 - sc)} ${ty}) scale(${sc})`}>
        <CurvedArrow cx={pvx} cy={pvy} r={150} a0={-128} a1={-205} w={26} />
        <Hand x={hx} y={hy} s={s} id="hk" k={wiggleK(t, true)} t={t} bob={0} />
        {[0, 1, 2].map((i) => {
          const a = ((-150 + i * 14) * Math.PI) / 180, r0 = 150 + 8 * Math.sin(t * 9 + i);
          return <path key={i} d={`M ${pvx + Math.cos(a) * r0} ${pvy + Math.sin(a) * r0} l ${Math.cos(a) * 34} ${Math.sin(a) * 34}`} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.0} />;
        })}
      </g>
    </Scene>
  );
};

// ================================================================== 2 — "ارفعه كأنك بتعمل لايك": HAND A rises, pops on "لايك"; red dotted ring on the top segment on
// "العقلة اللي فوق"; a curved arrow shows the backward direction on "لورا"
const B1: React.FC<BoardProps> = ({t, b0}) => {
  const eRise = wi(7) - b0, eLike = wi(10) - b0, eTop = wi(13) - b0, eBack = wi(16) - b0;
  const rise = easeOut(seg(t, eRise - 0.1, eRise + 0.45));
  const pop = t > eLike ? 1 + 0.12 * wobble(t - eLike, 3, 7) : 1;
  const s = 0.8 * pop, hx = 560, hy = lerp(1100, 580, rise);
  const [tx, ty] = hp(hx, hy, s, PX + 4, PY - 100);
  const [pvx, pvy] = hp(hx, hy, s, PX, PY);
  return (
    <Scene bg={PAPER}>
      {t > eLike && <g opacity={1 - seg(t, eLike, eLike + 0.5)}>{[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 - 0.3, r = 300 + 120 * seg(t, eLike, eLike + 0.5);
        return <path key={i} d={`M ${hx + Math.cos(a) * r} ${hy - 80 + Math.sin(a) * r} l ${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke={YEL} strokeWidth={14} strokeLinecap="round" />;
      })}</g>}
      <Hand x={hx} y={hy} s={s} id="b1" t={t} k={TIP_A} />
      <DottedRing x={tx} y={ty} r={92} s={popIn(t - eTop)} />
      <CurvedArrow cx={pvx} cy={pvy} r={250} a0={-80} a1={-150} w={22} draw={easeOut(seg(t, eBack, eBack + 0.4))} />
    </Scene>
  );
};

// ================================================================== 3 — most people: the tip strains, moves only a few degrees on "يا دوب" and springs back; label "يا دوب"
const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eTry = wi(17) - b0, eYa = wi(20) - b0;
  const strain = seg(t, eTry + 0.1, eYa) * 5 + seg(t, eYa, eYa + 0.25) * 4;
  const back = t > eYa + 0.35 ? (strain) * (1 - easeOut(seg(t, eYa + 0.35, eYa + 0.5))) + 4 * wobble(t - eYa - 0.5, 3, 6) : strain;
  const jit = t > eTry && t < eYa + 0.35 ? 0.8 * Math.sin(t * 70) : 0;
  const s = 0.8, hx = 560, hy = 580;
  const [tx, ty] = hp(hx, hy, s, PX - 120, PY - 110);
  return (
    <Scene bg={PAPER}>
      <Hand x={hx} y={hy} s={s} id="b2" t={t} k={{b: false, rot: -(back + jit)}} />
      {t > eTry && t < eYa + 0.35 && [0, 1, 2].map((i) => <path key={i} d={`M ${tx - 40 - i * 4} ${ty - 30 + i * 40} q -24 -8 -40 4`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />)}
      <Label x={250} y={250} s={popIn(t - eYa)} text="يا دوب" w={250} />
    </Scene>
  );
};

// ================================================================== 4 — four hands in a row (three A, one that swings into B on "بيلف"); a yellow glow on the fourth on
// "واحد من كل أربعة"; then the camera zooms on it and a metal hook slides in with the same curve on "زي الخطاف"
const B3: React.FC<BoardProps> = ({t, b0}) => {
  const eBas = wi(23) - b0, eOne = wi(24) - b0, eLaf = wi(30) - b0, eZay = wi(31) - b0, eHook = wi(32) - b0;
  const xs = [870, 630, 390, 160]; // read right to left: the 4th is on the left
  const zoom = easeInOut(seg(t, eZay - 0.05, eZay + 0.4));
  const z = lerp(1, 1.75, zoom), cx = lerp(540, 240, zoom), cy = lerp(520, 480, zoom);
  const glow = seg(t, eOne, eOne + 0.3);
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(540 520) scale(${z}) translate(${-cx} ${-cy})`}>
        {glow > 0 && <Glow x={xs[3]} y={470} r={200} c={YEL} o={0.75 * glow} id="b3g" />}
        {xs.map((x, i) => (
          <Hand key={i} x={x} y={500} s={0.4 * popIn(t - eBas - i * 0.18)} id={`b3h${i}`} t={t + i} k={i === 3 ? swingK(t, eLaf) : TIP_A} o={i === 3 ? 1 : 1 - zoom} />
        ))}
        <MetalHook x={lerp(-260, 360, easeOut(seg(t, eHook - 0.05, eHook + 0.35)))} y={390} s={0.5} />
      </g>
    </Scene>
  );
};

// ================================================================== 5 — big title "هيتش هايكر" over HAND B, which gets a small shine
const B4: React.FC<BoardProps> = ({t, b0}) => {
  const eName = wi(35) - b0;
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(540 170) scale(${popIn(t - eName)})`}>
        <T x={0} y={0} size={128} color={YEL} stroke={16}>هيتش هايكر</T>
      </g>
      <Hand x={560} y={620} s={0.74} id="b4" t={t} k={wiggleK(t, true, 3, 1.2)} />
      <Shine x={560} y={560} u={seg(t, eName + 0.5, eName + 1.2)} />
    </Scene>
  );
};

// ================================================================== 6 — the road: a traveller from behind with his thumb out; a small car comes, brakes and opens its door on
// "يوصله"; a small tag "ببلاش" pops on "ببلاش"
const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eDoor = wi(49) - b0, eFree = wi(50) - b0;
  const arrive = eDoor - 0.15;
  const u = seg(t, arrive - 1.6, arrive);
  const carX = lerp(-260, 420, 1 - Math.pow(1 - u, 2.2));
  const moving = u < 1 ? 1 - u : 0;
  return (
    <Scene bg={SKY}>
      <circle cx={150} cy={150} r={56} fill="#FFE07A" stroke={INK} strokeWidth={6} />
      {[[300, 140], [720, 110]].map(([cx, cy], i) => <g key={i} transform={`translate(${cx + Math.sin(t * 0.4 + i) * 10} ${cy})`}><ellipse rx={70} ry={26} fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={-30} cy={-14} rx={36} ry={24} fill="#fff" /></g>)}
      <rect x={-20} y={440} width={1120} height={60} fill="#A6D38A" stroke={INK} strokeWidth={6} />
      <rect x={-20} y={500} width={1120} height={200} fill="#8E949B" stroke={INK} strokeWidth={6} />
      {Array.from({length: 7}, (_, i) => <rect key={i} x={i * 170 - 20} y={594} width={90} height={14} rx={7} fill="#fff" />)}
      <rect x={-20} y={700} width={1120} height={520} fill="#E8D3A6" stroke={INK} strokeWidth={6} />
      <Car x={carX} y={650} door={easeOut(seg(t, eDoor, eDoor + 0.35))} t={t} moving={moving} />
      <Traveller x={800} y={400} h={560} t={t} />
      <Label x={420} y={320} s={popIn(t - eFree)} text="ببلاش" w={240} />
    </Scene>
  );
};

// ================================================================== 7 — حمادة tries: his big hand next to him (a call-out from his raised fist): A, then the tip swings back
// into B on "وطلع منهم"; his face goes from confident to shocked
const HX = 250, HY = 330, HH = 680;
const HR: ArmT = {tx: 300, ty: 120};
const HamadaWithHand: React.FC<{t: number; k: TipK; face: 'neutral' | 'amazed' | 'confused' | 'happy'; q?: number; id: string}> = ({t, k, face, q = 0, id}) => {
  const [fx, fy] = hamadaHand(HX, HY, HH, HR as {tx: number; ty: number});
  const bx = 735, by = 470, r = 270;
  return (
    <g>
      <path d={`M ${fx} ${fy} L ${bx - r * 0.75} ${by - r * 0.66} M ${fx} ${fy} L ${bx - r * 0.86} ${by + r * 0.5}`} stroke={INK} strokeWidth={5} strokeDasharray="14 12" opacity={0.55} />
      <circle cx={bx} cy={by} r={r} fill="#FFF4D6" stroke={INK} strokeWidth={7} />
      <circle cx={fx} cy={fy} r={36} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={0.6} />
      <Hamada x={HX} y={HY} h={HH} t={t} face={face} id={id} r={HR} look={0.8} />
      <Hand x={bx + 20} y={by + 20} s={0.52} id={`${id}hand`} t={t} k={k} />
      <QMark x={fx + 120} y={fy - 60} s={q} size={190} />
    </g>
  );
};
const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eOut = wi(53) - b0;
  return (
    <Scene bg={PAPER}>
      <HamadaWithHand t={t} k={swingK(t, eOut)} face={t > eOut + 0.08 ? 'amazed' : 'neutral'} id="b6" />
    </Scene>
  );
};
// ================================================================== 8 — حمادة looking at his own big hand, one yellow "؟" between them
const B7: React.FC<BoardProps> = ({t}) => (
  <Scene bg={PAPER}>
    <HamadaWithHand t={t} k={TIP_B} face="confused" q={popIn(t - 0.1)} id="b7" />
  </Scene>
);

// ================================================================== 9 — x-ray of two thumbs, labels "حمادة" / "إنت": a fake dotted extra joint on حمادة's on "مفصل زيادة",
// a red ✗ stamps it away on "لأ", a green circle lands on the SAME single top joint in both on "نفس المفصل". NO red bands here.
const B8: React.FC<BoardProps> = ({t, b0}) => {
  const eFake = wi(61) - b0, eNo = wi(63) - b0, eSame = wi(65) - b0;
  const xin = seg(t, 0, 0.35);
  const fake = popIn(t - eFake) * (1 - seg(t, eNo + 0.15, eNo + 0.4));
  const circ = easeOut(seg(t, eSame, eSame + 0.4));
  const hs = 0.6;
  const [fjx, fjy] = hp(790, 560, hs, 196, 340);
  return (
    <Scene bg={PAPER}>
      <T x={790} y={92} size={74} color={INK}>حمادة</T>
      <T x={300} y={92} size={74} color={INK}>إنت</T>
      <Hand x={790} y={560} s={hs} id="b8a" t={t} k={TIP_B} xray={xin} fakeJ={fake} circleJ={circ} />
      <Hand x={300} y={560} s={hs} id="b8b" t={t} k={TIP_A} xray={xin} circleJ={circ} />
      <Cross x={fjx} y={fjy} dt={t - eNo} r={52} />
    </Scene>
  );
};

// ================================================================== 10 — inheritance? Father and mother send two puzzle pieces to the son on "وراثة"; on "مش بالبساطة دي"
// the pieces don't fit and wobble
const DAD: [number, number] = [790, 270], MOM: [number, number] = [290, 270], SON: [number, number] = [540, 700];
const PS = 1.25;
const B9: React.FC<BoardProps> = ({t, b0}) => {
  const eInh = wi(72) - b0, eNot = wi(75) - b0;
  const fly = easeInOut(seg(t, eInh, eInh + 0.7));
  const miss = t > eNot ? 1 : 0;
  const wob = miss * 14 * wobble(t - eNot, 2.5, 2.2) + miss * 6 * Math.sin(t * 9) * (1 - seg(t, eNot + 1.2, eNot + 2));
  const p1: [number, number] = [lerp(DAD[0] - 20, SON[0] + 190, fly), lerp(DAD[1] + 200, SON[1] - 10, fly) - Math.sin(fly * Math.PI) * 90];
  const p2: [number, number] = [lerp(MOM[0] + 20, SON[0] - 190, fly), lerp(MOM[1] + 200, SON[1] - 10, fly) - Math.sin(fly * Math.PI) * 90];
  return (
    <Scene bg={PAPER}>
      <Portrait x={DAD[0]} y={DAD[1]} s={PS} v="dad" t={t} />
      <Portrait x={MOM[0]} y={MOM[1]} s={PS} v="mom" t={t} />
      <Portrait x={SON[0]} y={SON[1]} s={PS} v="son" t={t} face={miss && t < eNot + 1.2 ? 'shock' : 'smile'} />
      <Piece x={p1[0] + miss * 30} y={p1[1] - miss * 20} s={popIn(t - eInh + 0.1)} rot={-20 * fly + wob + miss * 24} c={YEL} />
      <Piece x={p2[0] - miss * 30} y={p2[1] - miss * 30} s={popIn(t - eInh + 0.05)} rot={180 + 20 * fly - wob - miss * 30} c="#6CC3D5" />
    </Scene>
  );
};

// ================================================================== 11 — father with a small HAND B, mother with a small HAND B; on "وابنهم" the son appears with a small
// HAND A (straight), and a red "؟!" on "مستقيم"
const B10: React.FC<BoardProps> = ({t, b0}) => {
  const eBoth = wi(82) - b0, eRet = wi(84) - b0, eSon = wi(85) - b0, eStr = wi(87) - b0;
  return (
    <Scene bg={PAPER}>
      <Portrait x={DAD[0]} y={DAD[1]} s={PS} v="dad" t={t} />
      <Portrait x={MOM[0]} y={MOM[1]} s={PS} v="mom" t={t} />
      <Hand x={DAD[0] + 205} y={DAD[1] + 60} s={0.3 * popIn(t - eBoth)} id="b10d" t={t} k={swingK(t, eRet)} />
      <Hand x={MOM[0] - 205} y={MOM[1] + 60} s={0.3 * popIn(t - eBoth - 0.12)} id="b10m" t={t} k={swingK(t, eRet + 0.05)} flip />
      <g transform={`translate(0 ${lerp(60, 0, easeOut(seg(t, eSon - 0.05, eSon + 0.3)))})`} opacity={seg(t, eSon - 0.05, eSon + 0.15)}>
        <Portrait x={SON[0]} y={SON[1]} s={PS} v="son" t={t} />
        <Hand x={SON[0] + 230} y={SON[1] + 20} s={0.32} id="b10s" t={t} k={TIP_A} />
      </g>
      <g transform={`translate(${SON[0] - 250} ${SON[1] - 140}) scale(${popIn(t - eStr)}) rotate(-10)`}>
        <T x={0} y={0} size={150} color={RED} stroke={14}>؟!</T>
      </g>
    </Scene>
  );
};

// ================================================================== 12 — two big hands, mirrored, "شمال" (left on screen) / "يمين" (right on screen): on "بيرجع" the left one
// swings back (HAND B); on "والتاني لأ" the other tries and stays straight (HAND A)
const B11: React.FC<BoardProps> = ({t, b0}) => {
  const eRet = wi(96) - b0, eOther = wi(97) - b0;
  const tryR = t > eOther ? -5 * Math.sin(Math.PI * seg(t, eOther, eOther + 0.4)) : 0;
  return (
    <Scene bg={PAPER}>
      <T x={300} y={110} size={74} color={INK}>شمال</T>
      <T x={790} y={110} size={74} color={INK}>يمين</T>
      <Hand x={300} y={580} s={0.62} id="b11l" t={t} flip k={swingK(t, eRet)} />
      <Hand x={790} y={580} s={0.62} id="b11r" t={t + 1} k={{b: false, rot: tryR}} />
    </Scene>
  );
};

// ================================================================== 13 — the mystery: one big "؟" pulsing over a dark silhouette of HAND B; nothing else moves in the pause
export const B12: React.FC<BoardProps & {tq?: number}> = ({t, tq = t}) => (
  <Scene bg={PAPER}>
    <Hand x={540} y={590} s={0.7} id="b12" t={0} bob={0} k={TIP_B} dark={0.92} />
    <g transform={`translate(560 520) scale(${popIn(t) * (1 + 0.07 * Math.sin(tq * 7))})`}>
      <T x={0} y={0} size={420} color={YEL} stroke={22}>؟</T>
    </g>
  </Scene>
);

// ================================================================== 14 — "السر… في باب بيتك": the "؟" leaves; on "باب بيتك" a wooden apartment door drops in and lands with a soft bounce
const DOORF = {x: 330, y: 170, w: 420, h: 820};
const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eDoor = wi(104) - b0;
  // the falling door pushes the "؟" out (no empty board in between)
  const drop = seg(t, eDoor - 0.12, eDoor + 0.3);
  const dy = lerp(-1050, 0, easeIn(drop));
  const gone = easeIn(seg(t, eDoor + 0.02, eDoor + 0.24));
  const land = t > eDoor + 0.3 ? 1 - 0.06 * wobble(t - eDoor - 0.3, 3, 7) : 1;
  return (
    <Scene bg={PAPER}>
      {gone < 1 && <g opacity={1 - gone} transform={`translate(0 ${520 * gone})`}><B12Inner t={t} /></g>}
      {drop > 0 && <g transform={`translate(540 ${990 + dy}) scale(1 ${land}) translate(-540 -990)`}>
        <Door x={DOORF.x} y={DOORF.y} w={DOORF.w} h={DOORF.h} open={0} t={t} />
      </g>}
    </Scene>
  );
};
const B12Inner: React.FC<{t: number}> = ({t}) => (
  <g>
    <Hand x={540} y={590} s={0.7} id="b13q" t={0} bob={0} k={TIP_B} dark={0.92} />
    <g transform={`translate(560 520) scale(${1 + 0.07 * Math.sin(t * 7)})`}><T x={0} y={0} size={420} color={YEL} stroke={22}>؟</T></g>
  </g>
);

// ================================================================== 15/16 — split board: right = the door on its hinge, left = the x-ray thumb on its joint
const SD = {x: 650, y: 250, w: 300, h: 640, stopX: 0.42};
const STOP_ANGLE = 58; // the door's free edge reaches the stopper
const SplitThumb = {x: 290, y: 560, s: 0.64};
const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eHinge = wi(109) - b0, eBands = wi(112) - b0, eStop = wi(115) - b0, eLim = wi(117) - b0, eBas = wi(119) - b0;
  const glow = seg(t, eHinge, eHinge + 0.25) * (1 - 0.5 * seg(t, eHinge + 1.2, eHinge + 1.6));
  const bands = easeInOut(seg(t, eBands, eBands + 0.55));
  const stop = popIn(t - eStop);
  // the door opens on "لحد هنا" and hits the stopper on "وبس" with a small bump; the thumb tip stops at the same moment
  const op = easeIn(seg(t, eLim, eBas));
  const bump = t > eBas ? 1 - 0.08 * Math.abs(wobble(t - eBas, 3, 7)) : 1;
  const ang = STOP_ANGLE * op * bump;
  const tipRot = -14 * op * bump;
  const enter = easeOut(seg(t, 0, 0.35));
  return (
    <Scene bg={PAPER}>
      <line x1={540} y1={130} x2={540} y2={940} stroke="#E6DCC6" strokeWidth={6} strokeDasharray="18 16" />
      <g transform={`translate(${lerp(260, 0, enter)} 0)`} opacity={enter}>
        <Door x={SD.x} y={SD.y} w={SD.w} h={SD.h} open={ang} glow={glow} stopper={stop} stopX={SD.stopX} t={t} />
      </g>
      <Hand x={SplitThumb.x} y={SplitThumb.y} s={SplitThumb.s} id="b14" t={t} k={{b: false, rot: tipRot}} xray={1} glowJ={glow} bands={bands} />
    </Scene>
  );
};
const B15: React.FC<BoardProps> = ({t, b0}) => {
  const eLoose = wi(124) - b0, eWide = wi(128) - b0, eDoorGo = wi(126) - b0;
  const loose = easeInOut(seg(t, eLoose, eLoose + 0.6));
  const stopAway = easeIn(seg(t, eLoose + 0.4, eLoose + 0.9));
  const pre = easeInOut(seg(t, eDoorGo, eWide)) * 8;
  const wide = easeOut(seg(t, eWide, eWide + 0.28));
  const ang = STOP_ANGLE + pre + (84 - STOP_ANGLE - pre) * wide + (t > eWide + 0.28 ? 3 * wobble(t - eWide - 0.28, 2.5, 6) : 0);
  const k: TipK = t < eWide ? {b: false, rot: -14 - pre * 0.6} : swingK(t, eWide - 0.1);
  const peek = easeOut(seg(t, 0.1, 0.6));
  return (
    <Scene bg={PAPER}>
      <line x1={540} y1={130} x2={540} y2={940} stroke="#E6DCC6" strokeWidth={6} strokeDasharray="18 16" />
      <g transform={`translate(${lerp(-200, 0, peek)} 0)`}>
        <Hamada x={40} y={600} h={440} t={t} face={t > eWide ? 'amazed' : 'neutral'} id="b15h" legsHidden />
      </g>
      <Door x={SD.x} y={SD.y} w={SD.w} h={SD.h} open={ang} stopper={1} stopX={SD.stopX + 0.9 * stopAway} t={t} />
      <Hand x={SplitThumb.x} y={SplitThumb.y} s={SplitThumb.s} id="b15" t={t} k={k} xray={1} bands={1} loose={loose} />
      {t > eWide && t < eWide + 0.5 && [0, 1, 2].map((i) => <path key={i} d={`M ${SD.x + 40 + i * 30} ${SD.y + 120 + i * 180} q ${120} ${-30} ${200} ${20}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 * (1 - seg(t, eWide, eWide + 0.5))} />)}
    </Scene>
  );
};

// ================================================================== 17 — three clean marks: extra joint ✗ on "مفصل زيادة", cracked-bone icon ✗ on "صباع مكسور", then HAND B
// bouncing like rubber with a green ✔ on "مرن زيادة"; حمادة relieved and proud
const ExtraJointIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={120} fill="#EEF5FA" stroke={INK} strokeWidth={7} />
    {[[0, 70, 0, 25], [0, -25, 0, -75]].map(([a, b, c, d], i) => <g key={i}><path d={`M ${a} ${b} L ${c} ${d}`} stroke={INK} strokeWidth={40} strokeLinecap="round" /><path d={`M ${a} ${b} L ${c} ${d}`} stroke="#F6EBD0" strokeWidth={30} strokeLinecap="round" /></g>)}
    <circle cx={0} cy={0} r={20} fill="#FFF6DE" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={48} r={16} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="7 6" />
  </g>
));
const BoneIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={120} fill="#EEF5FA" stroke={INK} strokeWidth={7} />
    <g transform="rotate(-35)">
      <path d="M -70 -14 L 70 -14 L 70 14 L -70 14 Z" fill="#F6EBD0" stroke={INK} strokeWidth={7} />
      {[-1, 1].map((sd) => <g key={sd}><circle cx={sd * 78} cy={-16} r={20} fill="#F6EBD0" stroke={INK} strokeWidth={7} /><circle cx={sd * 78} cy={16} r={20} fill="#F6EBD0" stroke={INK} strokeWidth={7} /></g>)}
      <path d="M -70 -10 L 70 -10 L 70 10 L -70 10 Z" fill="#F6EBD0" />
      <path d="M -8 -16 L 6 -4 L -6 4 L 8 16" stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
  </g>
));
const B16: React.FC<BoardProps> = ({t, b0}) => {
  const e1 = wi(132) - b0, e2 = wi(135) - b0, e3 = wi(139) - b0;
  const ib = Math.max(0, wobble(t - e3, 2.4, 2.2));
  const sq = t > e3 ? 1 + 0.12 * Math.sin((t - e3) * 14) * Math.exp(-(t - e3) * 1.2) + 0.03 * Math.sin(t * 6) : 1;
  return (
    <Scene bg={PAPER}>
      <ExtraJointIcon x={800} y={250} s={popIn(t - e1 + 0.3) * 1.05} />
      <Cross x={900} y={150} dt={t - e1} r={50} />
      <BoneIcon x={500} y={250} s={popIn(t - e2 + 0.3) * 1.05} />
      <Cross x={600} y={150} dt={t - e2} r={50} />
      <Hamada x={190} y={500} h={560} t={t} face={t > e3 ? 'happy' : 'neutral'} id="b16h" r={t > e3 ? {tx: 250, ty: 60} : null} />
      <g transform={`translate(0 ${-60 * ib})`}>
        <Hand x={720} y={720} s={0.56 * popIn(t - e3 + 0.25)} sy={1 / sq} id="b16" t={t} k={wiggleK(t, true, 6, 2)} />
      </g>
      <Check x={900} y={520} s={popIn(t - e3 - 0.15)} r={56} />
    </Scene>
  );
};

// ================================================================== 18 — CTA: the four hands return, the fourth glowing, green ✔ on "عرفت السبب"; on "ابعتله الفيديو" a phone
// slides in and a send arrow flies to a friend holding up a small HAND B; "اشترك عشان الجاي" + bell in the top corner from "ولو صاحبك"
const B17: React.FC<BoardProps> = ({t, b0, d}) => {
  const eKnow = wi(153) - b0, eFriend = wi(155) - b0, eSend = wi(158) - b0;
  const xs = [870, 650, 430, 210];
  const ph = easeOut(seg(t, eSend - 0.55, eSend - 0.1));
  const fly = easeInOut(seg(t, eSend + 0.05, eSend + 0.6));
  const label = popIn(t - eFriend) * (1 - seg(t, d - 0.3, d - 0.08));
  return (
    <Scene bg={PAPER}>
      <Glow x={xs[3]} y={370} r={150} c={YEL} o={0.7} id="b17g" />
      {xs.map((x, i) => <Hand key={i} x={x} y={380} s={0.3 * popIn(t - i * 0.1)} id={`b17h${i}`} t={t + i} k={i === 3 ? TIP_B : TIP_A} />)}
      <Check x={xs[3] + 90} y={200} s={popIn(t - eKnow)} r={46} />
      <Phone x={lerp(-200, 280, ph)} y={760} s={0.85}>
        <Hand x={0} y={0} s={0.28} id="b17p" t={t} k={TIP_B} bob={0} />
      </Phone>
      <SendArrow x={lerp(380, 700, fly)} y={lerp(720, 700, fly) - Math.sin(fly * Math.PI) * 110} s={(t > eSend ? 1 : 0) * (1 - seg(fly, 0.9, 1)) * 0.9} rot={-8} />
      <g transform={`translate(830 760) scale(${popIn(t - eSend + 0.3) * 0.8})`}>
        <circle r={150} fill="#EAF6EE" stroke={INK} strokeWidth={7} />
        <Portrait x={0} y={30} s={0.95} v="friend" t={t} frame={false} />
        <Hand x={118} y={-40} s={0.2} id="b17f" t={t} k={wiggleK(t, true, 5, 2)} />
      </g>
      {fly >= 1 && <Check x={950} y={630} s={popIn(t - eSend - 0.6)} r={36} />}
      <g transform={`translate(600 76) scale(${label})`}>
        {label > 0 && <>
          <rect x={-290} y={-50} width={580} height={96} rx={48} fill={RED} stroke={INK} strokeWidth={7} />
          <T x={-40} y={-2} size={50} color="#fff">اشترك عشان الجاي</T>
          <Bell x={230} y={-4} s={0.8} t={t} />
        </>}
      </g>
    </Scene>
  );
};

// ================================================================== 19 — the ending: back to the frame-0 drawing at full board size; the loop board takes over in the last 0.4 s
const B18: React.FC<BoardProps> = ({t}) => <HookBoard t={t} hk={0} />;

export const BOARDS_24: React.FC<BoardProps>[] = [B1, B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12 as React.FC<BoardProps>, B13, B14, B15, B16, B17, B18];
void clamp; void rand; void easeIn;
