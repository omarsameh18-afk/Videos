// The boards of الفهمان #18 "لو المية قطعت عن الدنيا أسبوع". NO generated pictures: حمادة and the 3 neighbours are the SAME code drawings as
// video #17 (imported from Boards17, so he is the same person in every beat; only face state, arms and what he holds change). خالتي سعاد,
// the friend in the shower and every object (tap, sink, bottles, shop, cistern, tea glass, bakery, AC unit, buckets, calendars, city, dam,
// rain, map) are drawn here in code.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). The bottom centre (x ~300..780, y > ~860) sits behind الفهمان's head,
// so nothing important goes there. No brands anywhere (plain shop, plain bottles, generic AC unit).
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from './lib/anim';
import {Scene} from './Boards14';
import {B12 as QBoard, Check, Clock, Cross, DayPill, Drop, Glow, Hamada, Person, PhoneG, T, YEL, RED, GREEN, INK, hand, stampK, Face} from './Boards17';
import WORDS from './videos/water.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const W = 1080, H = 1200;
const WATER = '#5DB7F0', WATER_D = '#2F86C8';
const ar = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;

// ------------------------------------------------------------------ props
// a plain water bottle, no label (x, y = bottom centre)
const Bottle: React.FC<{x: number; y: number; s?: number; fill?: number; rot?: number; o?: number}> = ({x, y, s = 1, fill = 0.85, rot = 0, o = 1}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <clipPath id={`bt${Math.round(x)}${Math.round(y)}${Math.round(s * 100)}`}><path d="M -34 0 L -34 -120 Q -34 -150 -14 -166 L -14 -186 L 14 -186 L 14 -166 Q 34 -150 34 -120 L 34 0 Z" /></clipPath>
    <path d="M -34 0 L -34 -120 Q -34 -150 -14 -166 L -14 -186 L 14 -186 L 14 -166 Q 34 -150 34 -120 L 34 0 Z" fill="#E6F4FC" />
    <rect x={-40} y={-176 * fill} width={80} height={176 * fill + 4} fill={WATER} opacity={0.75} clipPath={`url(#bt${Math.round(x)}${Math.round(y)}${Math.round(s * 100)})`} />
    <path d="M -34 0 L -34 -120 Q -34 -150 -14 -166 L -14 -186 L 14 -186 L 14 -166 Q 34 -150 34 -120 L 34 0 Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-18} y={-204} width={36} height={22} rx={5} fill="#2F86C8" stroke={INK} strokeWidth={5} />
    <path d="M -22 -40 L -22 -120" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
  </g>
));
// a big kitchen tap; the spout's nozzle is at (x, y); handle turns by `turn` (0..1 = a quarter turn)
const Tap: React.FC<{x: number; y: number; s?: number; turn?: number; jig?: number}> = ({x, y, s = 1, turn = 0, jig = 0}) => (
  <g transform={`translate(${x + jig} ${y}) scale(${s})`}>
    <rect x={-420} y={-180} width={90} height={190} rx={18} fill="#9AA6B0" stroke={INK} strokeWidth={10} />
    <path d="M -340 -120 L -60 -120 Q 20 -120 20 -40 L 20 0 L -40 0 L -40 -40 Q -40 -60 -60 -60 L -340 -60 Z" fill="#C9D3DB" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -320 -104 L -80 -104" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    <rect x={-52} y={-6} width={84} height={26} rx={8} fill="#9AA6B0" stroke={INK} strokeWidth={8} />
    <rect x={-250} y={-180} width={50} height={62} fill="#B7C0C8" stroke={INK} strokeWidth={8} />
    <g transform={`translate(-225 -190) rotate(${turn * 90})`}>
      <rect x={-120} y={-22} width={240} height={44} rx={22} fill="#E5484D" stroke={INK} strokeWidth={9} />
      <rect x={-22} y={-120} width={44} height={240} rx={22} fill="#E5484D" stroke={INK} strokeWidth={9} opacity={0.0} />
      <circle r={32} fill="#E9EEF1" stroke={INK} strokeWidth={8} />
    </g>
  </g>
);
const Sink: React.FC<{x: number; y: number; w: number; water?: number; t: number}> = ({x, y, w, water = 0, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-w / 2} 0 L ${w / 2} 0 Q ${w / 2 - 20} 150 0 160 Q ${-w / 2 + 20} 150 ${-w / 2} 0 Z`} fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={w / 2} ry={38} fill="#F3F7F9" stroke={INK} strokeWidth={10} />
    <ellipse cx={0} cy={8} rx={w / 2 - 50} ry={22} fill="#DCE8EE" />
    {water > 0 && <ellipse cx={0} cy={10} rx={(w / 2 - 60) * water} ry={16 * water} fill={WATER} opacity={0.7} />}
    <circle cx={0} cy={12} r={13} fill="#8E98A2" stroke={INK} strokeWidth={5} />
  </g>
);
// a stream from (x, y0) to y1, width w; dashes slide down to show it running
const Stream: React.FC<{x: number; y0: number; y1: number; w: number; t: number}> = ({x, y0, y1, w, t}) => (w <= 0.5 ? null : (
  <g>
    <path d={`M ${x - w / 2} ${y0} Q ${x - w / 2 + Math.sin(t * 9) * 3} ${(y0 + y1) / 2} ${x - w * 0.42} ${y1} L ${x + w * 0.42} ${y1} Q ${x + w / 2 + Math.sin(t * 9 + 1) * 3} ${(y0 + y1) / 2} ${x + w / 2} ${y0} Z`}
      fill={WATER} stroke={INK} strokeWidth={Math.min(6, w * 0.25)} strokeLinejoin="round" />
    <line x1={x - w * 0.12} y1={y0} x2={x - w * 0.12} y2={y1} stroke="#fff" strokeWidth={Math.max(1, w * 0.16)} strokeDasharray="38 46" strokeDashoffset={-t * 700} strokeLinecap="round" opacity={0.8} />
  </g>
));
const Splash: React.FC<{x: number; y: number; dt: number; s?: number}> = ({x, y, dt, s = 1}) => (dt < 0 || dt > 0.45 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - dt / 0.45}>
    <ellipse rx={20 + 120 * dt} ry={6 + 26 * dt} fill="none" stroke={WATER_D} strokeWidth={6} />
    {[-1, -0.4, 0.4, 1].map((k, i) => <circle key={i} cx={k * (20 + 140 * dt)} cy={-80 * dt + 300 * dt * dt - 6} r={7} fill={WATER} stroke={INK} strokeWidth={3} />)}
  </g>
));
// a small globe that dries out (blue -> brown)
const mix = (a: string, b: string, u: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join('');
};
const DryGlobe: React.FC<{x: number; y: number; r: number; dry: number; t: number}> = ({x, y, r, dry, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 1.5) * 4})`}>
    <circle r={r * 1.25} fill={mix('#9AD8FF', '#F2C27A', dry)} opacity={0.35} />
    <circle r={r} fill={mix('#3F8FE0', '#C8945A', dry)} stroke={INK} strokeWidth={r * 0.1} />
    <g fill={mix('#5CC36A', '#8A5E34', dry)} stroke={INK} strokeWidth={r * 0.05}>
      <path d={`M ${-r * 0.62} ${-r * 0.5} q ${r * 0.4} ${-r * 0.2} ${r * 0.6} ${r * 0.1} q ${-r * 0.1} ${r * 0.3} ${-r * 0.4} ${r * 0.4} q ${-r * 0.3} ${-r * 0.1} ${-r * 0.2} ${-r * 0.5} Z`} />
      <path d={`M ${r * 0.1} ${-r * 0.1} q ${r * 0.5} ${-r * 0.1} ${r * 0.6} ${r * 0.3} q ${-r * 0.1} ${r * 0.5} ${-r * 0.4} ${r * 0.6} q ${-r * 0.1} ${-r * 0.4} ${-r * 0.2} ${-r * 0.9} Z`} />
    </g>
    {dry > 0.6 && <g stroke={INK} strokeWidth={3} opacity={(dry - 0.6) / 0.4}><path d={`M ${-r * 0.3} ${r * 0.2} l ${r * 0.15} ${r * 0.12} l ${-r * 0.05} ${r * 0.2}`} fill="none" /><path d={`M ${r * 0.35} ${-r * 0.5} l ${-r * 0.1} ${r * 0.18} l ${r * 0.12} ${r * 0.1}`} fill="none" /></g>}
  </g>);
// a calendar strip of n boxes (RTL: box 1 on the right)
const Strip: React.FC<{x: number; y: number; n: number; on: number[]; s?: number; bw?: number; label?: (i: number) => string}> = ({x, y, n, on, s = 1, bw = 108, label}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-(n * bw) / 2 - 22} y={-74} width={n * bw + 44} height={148} rx={22} fill="#000" opacity={0.25} transform="translate(8 10)" />
    <rect x={-(n * bw) / 2 - 22} y={-74} width={n * bw + 44} height={148} rx={22} fill="#fff" stroke={INK} strokeWidth={8} />
    {Array.from({length: n}, (_, i) => {
      const cx = (n * bw) / 2 - bw / 2 - i * bw, f = clamp(on[i] ?? 0);
      return <g key={i}>
        <rect x={cx - bw / 2 + 8} y={-56} width={bw - 16} height={112} rx={12} fill={RED} stroke={INK} strokeWidth={6} opacity={0.14 + 0.86 * f} />
        <T x={cx} y={4} size={60} color={f > 0.5 ? '#fff' : INK}>{label ? label(i) : ar(i + 1)}</T>
      </g>;
    })}
  </g>
);

// ------------------------------------------------------------------ Cairo skyline by day (generic blocks + one minaret + the Cairo Tower outline)
const DAY_BLOCKS = [
  {x: 470, w: 130, top: 610, c: '#E7C79A'}, {x: 590, w: 110, top: 540, c: '#D9B07E'}, {x: 760, w: 120, top: 600, c: '#E2BE8E'},
  {x: 870, w: 120, top: 520, c: '#D4A97A'}, {x: 980, w: 120, top: 640, c: '#E7C79A'},
];
const DaySkyline: React.FC<{t: number}> = ({t}) => (
  <g>
    {/* soft clouds drifting */}
    {[[600, 250, 1], [880, 170, 0.8]].map(([cx, cy, s], i) => <g key={i} transform={`translate(${cx + Math.sin(t * 0.4 + i) * 12} ${cy}) scale(${s})`} opacity={0.9}>
      <ellipse rx={90} ry={34} fill="#fff" /><ellipse cx={-50} cy={8} rx={56} ry={26} fill="#fff" /><ellipse cx={56} cy={10} rx={60} ry={24} fill="#fff" /></g>)}
    {/* Cairo Tower (lattice outline) */}
    <g transform="translate(720 300)">
      <path d="M -26 900 L -14 110 L 14 110 L 26 900 Z" fill="#9C8466" stroke={INK} strokeWidth={6} />
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${-24 + i * 0.85} ${160 + i * 46} L ${24 - i * 0.85} ${190 + i * 46} M ${24 - i * 0.85} ${160 + i * 46} L ${-24 + i * 0.85} ${190 + i * 46}`} stroke="#7A6448" strokeWidth={3} />)}
      <path d="M -44 110 L 44 110 L 36 54 L -36 54 Z" fill="#9C8466" stroke={INK} strokeWidth={6} />
      <rect x={-6} y={0} width={12} height={54} fill="#9C8466" stroke={INK} strokeWidth={5} />
    </g>
    {/* minaret */}
    <g transform="translate(960 300)">
      <rect x={-16} y={60} width={32} height={700} fill="#EAD9BC" stroke={INK} strokeWidth={6} />
      <rect x={-28} y={150} width={56} height={18} fill="#EAD9BC" stroke={INK} strokeWidth={5} />
      <rect x={-24} y={320} width={48} height={16} fill="#EAD9BC" stroke={INK} strokeWidth={5} />
      <path d="M -20 60 Q 0 -10 20 60 Z" fill="#EAD9BC" stroke={INK} strokeWidth={5} />
      <line x1={0} y1={8} x2={0} y2={-30} stroke={INK} strokeWidth={5} /><path d="M -8 -30 a 9 9 0 1 0 12 -8" fill="none" stroke={INK} strokeWidth={4} />
    </g>
    {DAY_BLOCKS.map((b, bi) => {
      const cols = Math.floor((b.w - 24) / 34), rows = Math.floor((H - b.top - 30) / 60);
      return <g key={bi}>
        <rect x={b.x} y={b.top} width={b.w} height={H - b.top + 20} fill={b.c} stroke={INK} strokeWidth={6} />
        <rect x={b.x - 6} y={b.top - 14} width={b.w + 12} height={16} fill="#B68B5E" stroke={INK} strokeWidth={5} />
        {Array.from({length: rows * cols}, (_, i) => <rect key={i} x={b.x + 16 + (i % cols) * 34} y={b.top + 26 + Math.floor(i / cols) * 60} width={20} height={32} rx={3} fill="#8FC3E6" stroke={INK} strokeWidth={2.5} />)}
      </g>;
    })}
  </g>
);

// ================================================================== 1 — hook: Cairo skyline under a clear sky; a BIG kitchen tap fills the left half, its stream is already thinning
// in frame 1 and stops by 1.5 s (the last drop plips into the sink); the globe dries out on "الدنيا كلها"; a 7-box strip slides in on "أسبوع".
// The loop board runs this with t = t_abs - END (t < 0 => full stream, blue globe, no strip = frame 0).
const NZ: [number, number] = [430, 420]; // nozzle
const SINK_Y = 770;
export const B1: React.FC<BoardProps> = ({t}) => {
  const eD = wi(4), eA = wi(6);
  const w = t <= 0 ? 54 : 54 * Math.pow(clamp(1 - t / 1.2), 0.9);
  const dropY = (t0: number, fall = 0.3) => { const u = (t - t0) / fall; return u < 0 || u > 1 ? null : NZ[1] + 20 + (SINK_Y - NZ[1] - 20) * u * u; };
  const drops = [[1.02, 0.6], [1.2, 0.75], [1.2 + 0.0, 0]].slice(0, 2);
  const last = dropY(1.2);
  const bead = t > 1.5 ? 1 : 0;
  const gD = t < 0 ? 0 : seg(t, eD, eD + 0.5);
  const strip = t < eA ? 0 : easeOut(seg(t, eA, eA + 0.35));
  const pool = t < 0 ? 1 : 1 - 0.5 * seg(t, 0.6, 2.2);
  return (
    <Scene bg="linear-gradient(180deg,#7EC8F2 0%,#BFE6FA 60%,#F4E7CF 100%)">
      <DaySkyline t={t} />
      {/* kitchen wall + counter on the left half */}
      <rect x={-10} y={300} width={540} height={920} rx={0} fill="#F5EFE4" stroke={INK} strokeWidth={8} />
      {Array.from({length: 4 * 8}, (_, i) => <rect key={i} x={(i % 4) * 130} y={300 + Math.floor(i / 4) * 120} width={130} height={120} fill="none" stroke="#E2D8C6" strokeWidth={4} />)}
      <rect x={-10} y={SINK_Y - 30} width={540} height={60} fill="#C9A47A" stroke={INK} strokeWidth={8} />
      <Sink x={300} y={SINK_Y} w={420} water={pool} t={t} />
      <Stream x={NZ[0]} y0={NZ[1] + 10} y1={SINK_Y + 6} w={w} t={t} />
      {t > 0 && drops.map(([t0, s], i) => { const y = dropY(t0, 0.28); return y === null ? null : <Drop key={i} x={NZ[0]} y={y} s={1.2 * s} c={WATER} />; })}
      {last !== null && t > 0 && <Drop x={NZ[0]} y={last} s={1.6} c={WATER} />}
      {t > 0 && <Splash x={NZ[0]} y={SINK_Y + 8} dt={t - 1.5} />}
      {bead > 0 && <Drop x={NZ[0]} y={NZ[1] + 26 + 4 * Math.sin(t * 6)} s={0.7 + 0.08 * Math.sin(t * 6)} c={WATER} />}
      <Tap x={NZ[0]} y={NZ[1]} s={1} />
      <DryGlobe x={930} y={430} r={92} dry={gD} t={t} />
      {gD > 0.5 && <g opacity={gD}>{[0, 1, 2].map((i) => <path key={i} d={`M ${880 + i * 50} ${560 + ((t * 40 + i * 20) % 40)} q 10 -16 0 -32`} stroke="#C8945A" strokeWidth={6} fill="none" strokeLinecap="round" />)}</g>}
      {strip > 0 && <Strip x={lerp(1500, 540, strip)} y={112} s={0.8} n={7} bw={118} on={Array.from({length: 7}, (_, i) => popIn(t - eA - 0.25 - i * 0.07, 0.2))} />}
    </Scene>
  );
};

// ================================================================== 2 — morning bathroom: sleepy حمادة opens the tap on "فتح": it hisses air, nothing; on "ولا نقطة" he turns it
// 3 times fast; red ✗.
export const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eF = wi(11) - b0, eW = wi(13) - b0, eN = wi(14) - b0;
  const reach = easeOut(seg(t, eF - 0.5, eF - 0.1));
  const turns = t < eF ? 0 : t < eW ? easeInOut(seg(t, eF, eF + 0.35)) : 1 + Math.floor(clamp((t - eW) / 0.6) * 3.99) + easeInOut(((t - eW) / 0.2) % 1) * (t < eW + 0.6 ? 1 : 0);
  const hiss = t > eF + 0.3 && t < eW + 1.2;
  const face: Face = t < eW ? 'sleepy' : t < eN + 0.3 ? 'confused' : 'annoyed';
  const hx = 420, hy = 300, hh = 840;
  const rA = {tx: lerp(228, 352, reach), ty: lerp(432, 88, reach) + (t > eW && t < eW + 0.7 ? Math.sin((t - eW) * 32) * 8 : 0)};
  return (
    <Scene bg="linear-gradient(180deg,#CFE6EC 0%,#A9D0DA 100%)">
      {Array.from({length: 10 * 11}, (_, i) => <rect key={i} x={(i % 10) * 110} y={Math.floor(i / 10) * 110} width={110} height={110} fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />)}
      {/* window: early morning */}
      <g transform="translate(70 70)"><rect width={220} height={240} fill="#FFE2B0" stroke={INK} strokeWidth={10} /><circle cx={150} cy={190} r={40} fill="#FFC56A" />
        <line x1={110} y1={0} x2={110} y2={240} stroke={INK} strokeWidth={8} /><line x1={0} y1={120} x2={220} y2={120} stroke={INK} strokeWidth={8} /></g>
      {/* mirror */}
      <rect x={560} y={70} width={420} height={260} rx={30} fill="#E8F6FA" stroke={INK} strokeWidth={10} />
      <path d="M 610 110 L 670 110 L 600 210 Z" fill="#fff" opacity={0.7} />
      <Sink x={770} y={650} w={480} t={t} />
      <rect x={720} y={800} width={100} height={400} fill="#E9EEF1" stroke={INK} strokeWidth={8} />
      <Tap x={800} y={520} s={0.62} turn={turns} />
      {hiss && [0, 1, 2].map((i) => { const p = ((t * 2.2 + i / 3) % 1); return <g key={i} opacity={1 - p}><path d={`M ${800 + (i - 1) * 16} ${545 + p * 70} q 14 10 0 22 q -14 10 0 22`} stroke="#8AA0AE" strokeWidth={6} fill="none" strokeLinecap="round" /></g>; })}
      {hiss && <T x={930} y={470} size={52} color="#6B7C88" o={0.75} rot={-8}>{'ششش'}</T>}
      <Cross x={940} y={720} dt={t - eN} r={70} />
      <T x={600} y={420} size={130} color={RED} stroke={10} s={popIn(t - eW - 0.05, 0.3)} rot={-10}>؟</T>
      <Hamada x={hx} y={hy} h={hh} t={t} face={face} r={rA} id="w2h" />
    </Scene>
  );
};

// ================================================================== 3 — "قال عادي": shrug + wave; he points down at his building on "العمارة"; then walks to the door holding 2 fingers
// up on "إزازتين" (two plain bottles pop next to him).
const TwoFingers: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-26} y={-6} width={52} height={50} rx={20} fill="#C98D5E" stroke={INK} strokeWidth={5} />
    <rect x={-22} y={-70} width={18} height={74} rx={9} fill="#C98D5E" stroke={INK} strokeWidth={5} transform="rotate(-10)" />
    <rect x={4} y={-74} width={18} height={78} rx={9} fill="#C98D5E" stroke={INK} strokeWidth={5} transform="rotate(10)" />
  </g>
));
export const B3: React.FC<BoardProps> = ({t, b0}) => {
  const eA = wi(16) - b0, eE = wi(18) - b0, eN = wi(19) - b0, eZ = wi(21) - b0;
  const sh = t < eE - 0.2 ? easeOut(seg(t, eA - 0.25, eA + 0.1)) : 1 - easeOut(seg(t, eE - 0.3, eE));
  const wave = t > eA && t < eE - 0.3 ? Math.sin((t - eA) * 10) * 20 : 0;
  const point = t >= eE - 0.3 && t < eN ? easeOut(seg(t, eE - 0.3, eE)) : 0;
  const walk = easeInOut(seg(t, eN, eZ + 0.6));
  const hx = lerp(330, 600, walk), step = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * -10 : 0;
  const fingers = t > eZ - 0.15 ? 1 : 0;
  const rA = fingers ? {tx: 250, ty: 120} : point > 0 ? {tx: lerp(228, 330, point), ty: lerp(432, 560, point)} : {tx: lerp(228, 300, sh) + wave * 0.4, ty: lerp(432, 170, sh) + wave};
  const lA = {tx: lerp(72, 6, sh), ty: lerp(432, 250, sh), bend: -1};
  const fp = hand(hx, 320 + step, 820, rA);
  return (
    <Scene bg="linear-gradient(180deg,#F1E6D2 0%,#E2D2B6 100%)">
      <rect x={0} y={900} width={W} height={H - 900} fill="#A88A6A" />
      {/* the flat's front door (right) */}
      <g transform="translate(860 300)">
        <rect x={-130} y={0} width={260} height={600} fill="#8A5A33" stroke={INK} strokeWidth={10} />
        <rect x={-100} y={40} width={200} height={220} rx={10} fill="#9E6A40" stroke={INK} strokeWidth={6} />
        <rect x={-100} y={300} width={200} height={260} rx={10} fill="#9E6A40" stroke={INK} strokeWidth={6} />
        <circle cx={-90} cy={320} r={14} fill="#E9C04A" stroke={INK} strokeWidth={5} />
      </g>
      {/* "العمارة": a small cut-away building the pointing hand points at */}
      {t > eE - 0.3 && <g transform={`translate(160 760) scale(${popIn(t - eE + 0.3, 0.3)})`}>
        <rect x={-90} y={-220} width={180} height={300} fill="#E7C79A" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3].map((f) => <g key={f}>{[-45, 15].map((wx) => <rect key={wx} x={wx} y={-200 + f * 70} width={34} height={44} fill="#8FC3E6" stroke={INK} strokeWidth={4} />)}</g>)}
        <path d="M -60 -260 L 60 -260 L 60 -220 L -60 -220 Z" fill="#2F86C8" stroke={INK} strokeWidth={6} />
        <Cross x={70} y={-250} dt={t - eE} r={34} />
      </g>}
      <Hamada x={hx} y={320 + step} h={820} t={t} face={t > eA - 0.1 ? 'happy' : 'neutral'} id="w3h" l={lA} r={rA} />
      <TwoFingers x={fp[0] + 8} y={fp[1] - 30} s={fingers ? popIn(t - eZ + 0.15, 0.25) : 0} />
      {t > eZ && [0, 1].map((i) => <Bottle key={i} x={hx + 170 + i * 90} y={760} s={popIn(t - eZ - 0.1 - i * 0.15, 0.3) * 1.15} fill={0.85} />)}
      {t > eA && t < eE && <T x={130} y={300} size={80} color={INK} s={popIn(t - eA, 0.25)} rot={-12} o={0.85}>~</T>}
    </Scene>
  );
};

// ================================================================== 4 — a plain neighbourhood shop (no name, no logo), packed and pushing; the water shelf empties fast, the last
// bottle goes on "خلص"; the corner clock jumps 30 minutes on "نص ساعة".
export const B4: React.FC<BoardProps> = ({t, b0}) => {
  const eW = wi(27) - b0, eK = wi(28) - b0, eN = wi(30) - b0;
  const N = 12;
  const gone = (i: number) => t > eW - 0.4 + (i / (N - 1)) * (eK - eW + 0.4);
  const clockJ = easeInOut(seg(t, eN, eN + 0.35));
  const push = (i: number) => Math.sin(t * 7 + i * 1.7) * 10;
  return (
    <Scene bg="linear-gradient(180deg,#F6EBD8 0%,#E8D7B8 100%)">
      {/* awning + shop window frame */}
      <g>{Array.from({length: 9}, (_, i) => <path key={i} d={`M ${i * 120} 40 L ${i * 120 + 120} 40 L ${i * 120 + 120} 120 Q ${i * 120 + 60} 150 ${i * 120} 120 Z`} fill={i % 2 ? '#fff' : '#3FA06A'} stroke={INK} strokeWidth={6} />)}</g>
      <rect x={60} y={150} width={960} height={500} fill="#FFF8EA" stroke={INK} strokeWidth={10} />
      {/* the water shelf: 3 rows of plain bottles */}
      {[0, 1, 2].map((r) => <rect key={r} x={110} y={300 + r * 140} width={620} height={16} fill="#B68B5E" stroke={INK} strokeWidth={5} />)}
      {Array.from({length: N}, (_, i) => {
        const r = i % 3, c = Math.floor(i / 3);
        return gone(N - 1 - i) ? null : <Bottle key={i} x={170 + c * 150} y={300 + r * 140} s={0.62} />;
      })}
      {t > eK && <Cross x={420} y={450} dt={t - eK} r={78} />}
      {/* corner clock that jumps 30 min */}
      <g transform="translate(880 330)">
        <circle r={110} fill="#000" opacity={0.25} transform="translate(8 10)" />
        <circle r={110} fill="#FFFDF4" stroke={INK} strokeWidth={10} />
        {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-86} x2={0} y2={i % 3 ? -76 : -68} stroke={INK} strokeWidth={i % 3 ? 4 : 7} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-50} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${240 + clockJ * 15})`} />
        <line x1={0} y1={0} x2={0} y2={-80} stroke={RED} strokeWidth={6} strokeLinecap="round" transform={`rotate(${clockJ * 180 + (t * 20) % 6})`} />
        <circle r={9} fill={INK} />
        {t > eN && <g transform={`translate(0 160) scale(${popIn(t - eN, 0.3)})`}><rect x={-100} y={-44} width={200} height={88} rx={44} fill={YEL} stroke={INK} strokeWidth={7} /><T x={0} y={4} size={50} color={INK}>{'+٣٠ د'}</T></g>}
      </g>
      {/* the crowd pushing in front of the shelf */}
      <Person x={160 + push(0)} y={560} h={640} t={t} v="cap" arm="up" face="shock" />
      <Person x={420 + push(1)} y={590} h={620} t={t} v="old" arm="hold" />
      <Person x={920 + push(2)} y={560} h={640} t={t} v="track" arm="up" flip face="shock" />
      <Hamada x={660 + push(3) * 0.5} y={520} h={700} t={t} face={t > eK ? 'amazed' : 'confused'} id="w4h" r={{tx: 250, ty: 130}} l={{tx: 50, ty: 140, bend: -1}} />
    </Scene>
  );
};

// ================================================================== 5 — night, bathroom: حمادة looks sadly at the wall cistern (flush tank) above the closed toilet lid; on "بصة وداع"
// the cistern gets two little eyes, a tear and a small waving hand. Only the cistern + the closed lid, never the inside.
export const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eB = wi(35) - b0, eV = wi(37) - b0;
  const face = popIn(t - eV, 0.3);
  const wave = Math.sin((t - eV) * 9) * 22;
  return (
    <Scene bg="linear-gradient(180deg,#A9C4D6 0%,#8FB0C6 100%)">
      {Array.from({length: 10 * 11}, (_, i) => <rect key={i} x={(i % 10) * 110} y={Math.floor(i / 10) * 110} width={110} height={110} fill="none" stroke="#C8DCE8" strokeWidth={4} opacity={0.7} />)}
      {/* night window */}
      <g transform="translate(80 80)"><rect width={230} height={250} fill="#1C2550" stroke={INK} strokeWidth={10} />
        <circle cx={160} cy={80} r={36} fill="#FFF3C4" /><circle cx={174} cy={72} r={32} fill="#1C2550" />
        {[[40, 60], [90, 170], [60, 210], [190, 200]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#fff" />)}
        <line x1={115} y1={0} x2={115} y2={250} stroke={INK} strokeWidth={8} /></g>
      {/* lamp glow */}
      <Glow x={700} y={160} r={420} c="#FFE6A8" o={0.55} id="w5g" />
      {/* the wall cistern */}
      <g transform="translate(720 300)">
        <rect x={-210} y={-110} width={420} height={220} rx={26} fill="#000" opacity={0.2} transform="translate(8 10)" />
        <rect x={-210} y={-110} width={420} height={220} rx={26} fill="#FBFBFB" stroke={INK} strokeWidth={10} />
        <rect x={130} y={-80} width={60} height={30} rx={10} fill="#C9D1D8" stroke={INK} strokeWidth={6} />
        {face > 0 && <g transform={`scale(${face})`}>
          {[-60, 60].map((ex) => <g key={ex}><ellipse cx={ex} cy={-6} rx={18} ry={22} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={ex - 4} cy={0} r={9} fill={INK} /></g>)}
          <path d="M -80 -44 Q -60 -54 -40 -40 M 40 -40 Q 60 -54 80 -44" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M -24 60 Q 0 44 24 60" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <Drop x={-60} y={30 + ((t - eV) * 60) % 50} s={0.8} c={WATER} />
          <g transform={`translate(230 -40) rotate(${wave})`}>
            <line x1={0} y1={60} x2={0} y2={0} stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <circle cx={0} cy={-8} r={26} fill="#fff" stroke={INK} strokeWidth={6} />
            {[-14, -4, 6, 16].map((fx) => <line key={fx} x1={fx} y1={-26} x2={fx * 1.3} y2={-46} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
          </g>
        </g>}
        <rect x={-20} y={110} width={40} height={250} fill="#E9EEF1" stroke={INK} strokeWidth={8} />
      </g>
      {/* closed toilet lid (seen from the side, closed) */}
      <g transform="translate(720 700)">
        <path d="M -150 0 Q -150 120 -60 150 L -70 230 L 70 230 L 60 150 Q 150 120 150 0 Z" fill="#FBFBFB" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={160} ry={46} fill="#F1F1F1" stroke={INK} strokeWidth={9} />
        <ellipse cx={0} cy={-8} rx={140} ry={34} fill="#FBFBFB" stroke={INK} strokeWidth={6} />
        <path d="M -110 60 Q 0 90 110 60" stroke="#D8D8D8" strokeWidth={6} fill="none" />
      </g>
      <Hamada x={260} y={300} h={840} t={t} face={t > eB ? 'worried' : 'neutral'} look={0.8} id="w5h" r={t > eV ? {tx: 250 + 10 * Math.sin((t - eV) * 9), ty: 150} : null} />
    </Scene>
  );
};

// ================================================================== 6 — day 2: kitchen counter with an empty kettle and an empty tea glass (dry tea bag); حمادة stares, heartbroken,
// on "ما يشربش شاي" (a little cracked heart pops). Warm, slightly dry palette.
const TeaGlass: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={92} ry={18} fill="#D8C8A6" stroke={INK} strokeWidth={6} />
    <path d="M -60 -220 L 60 -220 Q 50 -110 64 -40 Q 70 0 0 4 Q -70 0 -64 -40 Q -50 -110 -60 -220 Z" fill="#F4FAFD" stroke={INK} strokeWidth={8} strokeLinejoin="round" opacity={0.95} />
    <path d="M -40 -200 L -46 -60" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    {/* dry tea bag inside + its string and tag */}
    <rect x={-6} y={-70} width={40} height={52} rx={6} fill="#C99A62" stroke={INK} strokeWidth={5} />
    <path d="M 14 -70 Q 30 -170 70 -240" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={62} y={-262} width={40} height={36} rx={4} fill="#fff" stroke={INK} strokeWidth={5} transform="rotate(14 82 -244)" />
  </g>
);
const Kettle: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 0 Q -140 -150 -60 -200 L 60 -200 Q 140 -150 120 0 Z" fill="#C9D3DB" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 110 -110 L 200 -170 L 210 -150 L 130 -70 Z" fill="#C9D3DB" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -80 -200 Q 0 -300 80 -200" stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-204} rx={60} ry={12} fill="#9AA6B0" stroke={INK} strokeWidth={6} />
    <path d="M -90 -150 L -96 -40" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
  </g>
);
export const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eA = wi(41) - b0, eM = wi(45) - b0, eS = wi(47) - b0;
  const heart = popIn(t - eS, 0.3);
  const crack = seg(t, eS + 0.25, eS + 0.5);
  return (
    <Scene bg="linear-gradient(180deg,#F6DFA8 0%,#E9C27A 100%)">
      {/* kitchen wall + shelf, sun-baked */}
      <Glow x={900} y={140} r={300} c="#FFE07A" o={0.7} id="w6s" />
      <Hamada x={860} y={230} h={760} t={t} face={t > eM ? 'worried' : 'sleepy'} look={-0.8} id="w6h" l={{tx: 40, ty: 380, bend: -1}} />
      <rect x={0} y={640} width={W} height={60} fill="#B07A48" stroke={INK} strokeWidth={8} />
      <rect x={0} y={700} width={W} height={500} fill="#D9A766" />
      <Kettle x={240} y={640} s={1.15} />
      <TeaGlass x={560} y={640} s={1.25} />
      {t > eM && <g transform={`translate(700 210) scale(${heart * 0.8})`}>
        <g transform={`translate(${-crack * 14} 0) rotate(${-crack * 10})`}><path d="M 0 60 L -70 -10 Q -100 -50 -70 -80 Q -36 -106 0 -66 L -14 -30 L 10 0 L -8 30 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
        <g transform={`translate(${crack * 14} 0) rotate(${crack * 10})`}><path d="M 0 60 L 70 -10 Q 100 -50 70 -80 Q 36 -106 0 -66 L -14 -30 L 10 0 L -8 30 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
      </g>}
      <Cross x={420} y={300} dt={t - eS - 0.1} r={56} />
      <DayPill text="اليوم التاني" s={popIn(t, 0.3)} />
    </Scene>
  );
};

// ================================================================== 7 — the local bakery (فرن عيش بلدي): its shutter rolls down on "قفل"; in front an empty dough tray, a flour sack and
// a dry tap; a red ✗ over a round baladi loaf on "مفيش عيش".
const Loaf: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={120} ry={60} fill="#B9772F" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={-6} rx={112} ry={54} fill="#D9984A" stroke={INK} strokeWidth={6} />
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={-70 + (i % 3) * 70 + rand(i) * 14} cy={-26 + Math.floor(i / 3) * 22} r={5} fill="#F3D8A8" opacity={0.8} />)}
  </g>
);
export const B7: React.FC<BoardProps> = ({t, b0}) => {
  const eQ = wi(50) - b0, eM = wi(51) - b0, eM2 = wi(54) - b0;
  const sh = easeIn(seg(t, eQ - 0.15, eQ + 0.75));
  return (
    <Scene bg="linear-gradient(180deg,#F3D9A2 0%,#E5BD78 100%)">
      {/* the bakery front */}
      <rect x={90} y={60} width={900} height={560} fill="#C98B52" stroke={INK} strokeWidth={10} />
      <rect x={130} y={80} width={820} height={110} rx={14} fill="#FFF3D6" stroke={INK} strokeWidth={8} />
      <T x={540} y={138} size={78} color="#8A4B1F">عيش بلدي</T>
      <g>
        <rect x={150} y={210} width={780} height={400} fill="#3A2A1E" stroke={INK} strokeWidth={8} />
        {/* the oven glow inside, dying */}
        <Glow x={540} y={480} r={300} c="#FF8A3A" o={0.7 * (1 - seg(t, eQ, eQ + 1))} id="w7o" />
        <path d="M 380 610 Q 380 420 540 420 Q 700 420 700 610 Z" fill="#5A3A26" stroke={INK} strokeWidth={8} />
        {/* the shutter */}
        <clipPath id="w7c"><rect x={150} y={210} width={780} height={400} /></clipPath>
        <g clipPath="url(#w7c)">
          <g transform={`translate(0 ${lerp(-400, 0, sh)})`}>
            {Array.from({length: 14}, (_, i) => <rect key={i} x={150} y={210 + i * 29} width={780} height={29} fill={i % 2 ? '#A9B2BA' : '#BCC4CB'} stroke={INK} strokeWidth={4} />)}
            <rect x={150} y={600} width={780} height={14} fill="#7D868E" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      </g>
      <rect x={0} y={620} width={W} height={H - 620} fill="#CBB08A" />
      {/* flour sack (left), empty tray, dry tap, loaf + ✗ */}
      <g transform="translate(150 820)">
        <path d="M -90 120 Q -110 -40 -70 -120 L 70 -120 Q 110 -40 90 120 Z" fill="#F4ECDA" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M -70 -120 Q 0 -150 70 -120" stroke={INK} strokeWidth={8} fill="none" /><T x={0} y={10} size={44} color="#8A6A3A">دقيق</T>
      </g>
      <g transform="translate(420 700)"><rect x={-150} y={-20} width={300} height={40} rx={10} fill="#9C6A3A" stroke={INK} strokeWidth={7} /><rect x={-130} y={-34} width={260} height={18} rx={6} fill="#B98250" stroke={INK} strokeWidth={5} /></g>
      <g transform="translate(700 690)">
        <rect x={-14} y={-60} width={28} height={80} fill="#9AA6B0" stroke={INK} strokeWidth={6} />
        <path d="M -14 -60 L 60 -60 L 60 -30 L 40 -30 L 40 -40 L -14 -40 Z" fill="#C9D3DB" stroke={INK} strokeWidth={6} />
        <Cross x={90} y={-90} dt={t - eM} r={34} />
      </g>
      <Loaf x={880} y={790} s={1.05} />
      <Cross x={880} y={780} dt={t - eM2} r={84} />
      {t > eM2 && <T x={880} y={680} size={50} color={RED} stroke={8} s={popIn(t - eM2 - 0.1, 0.3)}>{'مفيش!'}</T>}
    </Scene>
  );
};

// ================================================================== 8 — day 3 (warm, dry): a big human silhouette whose water level drops; 3 calendar boxes light up one by one on
// "تلات أيام".
export const B8: React.FC<BoardProps> = ({t, b0, d}) => {
  const e3 = wi(64) - b0, eY = wi(65) - b0, eB = wi(66) - b0, eJ = wi(58) - b0;
  const lvl = lerp(0.85, 0.22, easeInOut(seg(t, eJ, eB + 0.3)));
  const body = 'M 0 -322 a 70 70 0 1 1 0.1 0 Z M -120 -180 Q 0 -215 120 -180 Q 170 -160 175 -100 L 195 120 Q 198 150 168 152 L 148 152 L 140 -40 L 128 -40 L 120 360 Q 118 390 88 390 L 22 390 L 10 140 L -10 140 L -22 390 L -88 390 Q -118 390 -120 360 L -128 -40 L -140 -40 L -148 152 L -168 152 Q -198 150 -195 120 L -175 -100 Q -170 -160 -120 -180 Z';
  const sun = 0.5 + 0.5 * Math.sin(t * 2);
  return (
    <Scene bg="linear-gradient(180deg,#FBE3A2 0%,#F1C36E 100%)">
      <g transform="translate(910 170)"><circle r={110 + sun * 8} fill="#FFD23F" opacity={0.35} /><circle r={84} fill="#FFC23A" stroke={INK} strokeWidth={7} />
        {Array.from({length: 10}, (_, i) => <line key={i} x1={0} y1={-108} x2={0} y2={-140} stroke="#F2A322" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 36 + t * 10})`} />)}</g>
      <g transform="translate(270 610) scale(1.06)">
        <clipPath id="w8b"><path d={body} /></clipPath>
        <path d={body} fill="#FFF7E6" />
        <g clipPath="url(#w8b)">
          <rect x={-220} y={lerp(390, -400, lvl)} width={440} height={900} fill={WATER} />
          <path d={`M -220 ${lerp(390, -400, lvl)} q 55 ${-14 * Math.sin(t * 3)} 110 0 t 110 0 t 110 0 t 110 0`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.8} />
        </g>
        <path d={body} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <g transform="translate(250 -120)"><rect x={-56} y={-40} width={112} height={80} rx={20} fill="#fff" stroke={INK} strokeWidth={6} />
          <T x={0} y={4} size={46} color={lvl < 0.4 ? RED : WATER_D}>{ar(Math.round(lvl * 100))}٪</T></g>
      </g>
      <g transform="translate(760 560)">
        {[0, 1, 2].map((i) => {
          const on = popIn(t - [e3, eY, eB][i], 0.25);
          return <g key={i} transform={`translate(0 ${(i - 1) * 170})`}>
            <rect x={-140} y={-70} width={280} height={140} rx={20} fill="#000" opacity={0.2} transform="translate(8 10)" />
            <rect x={-140} y={-70} width={280} height={140} rx={20} fill={on > 0.5 ? RED : '#fff'} stroke={INK} strokeWidth={8} />
            <rect x={-140} y={-70} width={280} height={36} rx={16} fill={on > 0.5 ? '#B8322A' : '#E4D6BC'} stroke={INK} strokeWidth={6} />
            <T x={0} y={14} size={66} color={on > 0.5 ? '#fff' : INK}>{['يوم ١', 'يوم ٢', 'يوم ٣'][i]}</T>
          </g>;
        })}
      </g>
      <DayPill text="اليوم التالت" s={popIn(t, 0.3)} />
      {void d}
    </Scene>
  );
};

// ================================================================== 9 — the wall AC unit outside a window drips from its drain pipe, one drop at a time; حمادة waits under it with a
// glass; a drop plips into it on "بالكباية".
export const B9: React.FC<BoardProps> = ({t, b0}) => {
  const eN = wi(69) - b0, eT = wi(72) - b0, eK = wi(75) - b0;
  const PIPE: [number, number] = [640, 420];
  const per = 0.9;
  const land = eK; // a drop lands exactly on "بالكباية"
  const hx = 520, hy = 470, hh = 680;
  const rA = {tx: 270, ty: 130};
  const g = hand(hx, hy, hh, rA);
  const glass: [number, number] = [g[0] + 4, g[1] - 10];
  const fall = 0.45;
  const drops = Array.from({length: 8}, (_, k) => land + (k - 4) * per).filter((tl) => t > tl - fall && t < tl + 0.02);
  const lvl = clamp(0.06 + 0.05 * Math.floor(Math.max(0, (t - (land - 4 * per)) / per)), 0, 0.4);
  return (
    <Scene bg="linear-gradient(180deg,#F6DCA0 0%,#EDC67E 100%)">
      {/* building wall + window */}
      <rect x={0} y={0} width={W} height={H} fill="#E8C896" />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={i * 100} x2={W} y2={i * 100} stroke="#D9B47E" strokeWidth={4} />)}
      <g transform="translate(120 80)"><rect width={300} height={330} fill="#8FC3E6" stroke={INK} strokeWidth={10} /><line x1={150} y1={0} x2={150} y2={330} stroke={INK} strokeWidth={8} /><rect x={-20} y={330} width={340} height={24} fill="#C9A47A" stroke={INK} strokeWidth={6} /></g>
      {/* the AC unit (generic) */}
      <g transform="translate(700 230)">
        <rect x={-210} y={-130} width={420} height={260} rx={18} fill="#000" opacity={0.2} transform="translate(8 10)" />
        <rect x={-210} y={-130} width={420} height={260} rx={18} fill="#F1F3F5" stroke={INK} strokeWidth={10} />
        <circle cx={-60} cy={0} r={95} fill="#D7DDE2" stroke={INK} strokeWidth={8} />
        <g transform={`rotate(${t * 400} -60 0)`}>{[0, 120, 240].map((a) => <path key={a} d="M -60 0 Q -40 -60 -60 -85 Q -90 -50 -60 0 Z" fill="#AEB8C0" stroke={INK} strokeWidth={4} transform={`rotate(${a} -60 0)`} />)}</g>
        {Array.from({length: 6}, (_, i) => <line key={i} x1={70} y1={-90 + i * 34} x2={180} y2={-90 + i * 34} stroke="#AEB8C0" strokeWidth={8} strokeLinecap="round" />)}
      </g>
      {/* the drain pipe */}
      <path d={`M 860 340 L 860 380 Q 860 ${PIPE[1]} 820 ${PIPE[1]} L ${PIPE[0] + 14} ${PIPE[1]}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={`M 860 340 L 860 380 Q 860 ${PIPE[1]} 820 ${PIPE[1]} L ${PIPE[0] + 14} ${PIPE[1]}`} stroke="#CFD5DA" strokeWidth={16} fill="none" strokeLinecap="round" />
      {/* the hanging drop at the pipe end, growing */}
      <Drop x={PIPE[0]} y={PIPE[1] + 22} s={0.5 + 0.5 * (((t - land) / per % 1 + 1) % 1)} c={WATER} />
      {drops.map((tl, k) => { const u = clamp((t - (tl - fall)) / fall); return <Drop key={k} x={lerp(PIPE[0], glass[0], u)} y={lerp(PIPE[1] + 30, glass[1] - 30, u * u)} s={1.1} c={WATER} />; })}
      {[land - per, land, land + per].map((tl, k) => <Splash key={k} x={glass[0]} y={glass[1] - 34} dt={t - tl} s={0.35} />)}
      <Hamada x={hx} y={hy} h={hh} t={t} face={t > eK ? 'happy' : t > eT ? 'amazed' : 'neutral'} look={0} id="w9h" r={rA} l={{tx: 70, ty: 430}} />
      {/* the glass in his raised hand */}
      <g transform={`translate(${glass[0]} ${glass[1]})`}>
        <clipPath id="w9g"><path d="M -36 -70 L 36 -70 L 28 30 L -28 30 Z" /></clipPath>
        <path d="M -36 -70 L 36 -70 L 28 30 L -28 30 Z" fill="#EEF8FD" />
        <rect x={-40} y={30 - 100 * lvl} width={80} height={100} fill={WATER} clipPath="url(#w9g)" />
        <path d="M -36 -70 L 36 -70 L 28 30 L -28 30 Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      {t > eN && t < eT && <T x={300} y={620} size={70} color={WATER_D} stroke={8} s={popIn(t - eN, 0.3)}>!</T>}
    </Scene>
  );
};

// ------------------------------------------------------------------ خالتي سعاد (code-drawn: kind lady ~60, black galabeya, light headscarf, glasses, proud smile)
export const Suad: React.FC<{x: number; y: number; h: number; t: number; reach: number; scarf?: string}> = ({x, y, h, t, reach, scarf = '#EDE3D0'}) => {
  const k = h / 700;
  const lean = reach * 10;
  const arm = (sx: number, tx: number, ty: number) => {
    const mx = (sx + tx) / 2 + (sx < 150 ? -26 : 26), my = (214 + ty) / 2;
    return <g><path d={`M ${sx} 214 Q ${mx} ${my} ${tx} ${ty}`} stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" /><path d={`M ${sx} 214 Q ${mx} ${my} ${tx} ${ty}`} stroke="#1E1E24" strokeWidth={31} fill="none" strokeLinecap="round" /><circle cx={tx} cy={ty} r={17} fill="#C08A60" stroke={INK} strokeWidth={4} /></g>;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-150 0) rotate(${lean} 150 660)`}>
      {/* long black galabeya */}
      <path d="M 86 196 Q 150 178 214 196 L 250 650 Q 150 672 50 650 Z" fill="#1E1E24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 150 230 L 150 640" stroke="#33333C" strokeWidth={4} />
      {[[-1], [1]].map(([s], i) => <path key={i} d={`M ${150 + s * 50 - 28} 652 h 56 q 10 0 10 10 v 8 h -66 Z`} fill="#5A3A2A" stroke={INK} strokeWidth={5} />)}
      {arm(88, lerp(70, 40, reach), lerp(430, 470, reach))}
      {arm(212, lerp(230, 290, reach), lerp(430, 520, reach))}
      {/* head + light headscarf */}
      <path d="M 70 112 Q 70 20 150 20 Q 230 20 230 112 L 236 200 Q 150 222 64 200 Z" fill={scarf} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={150} cy={112} rx={58} ry={66} fill="#C08A60" stroke={INK} strokeWidth={5} />
      <path d="M 92 92 Q 150 40 208 92 Q 200 50 150 44 Q 100 50 92 92 Z" fill={scarf} stroke={INK} strokeWidth={5} />
      {/* glasses + kind eyes + proud smile */}
      <g fill="none" stroke="#3a2a22" strokeWidth={5}><circle cx={126} cy={112} r={17} /><circle cx={174} cy={112} r={17} /><path d="M 143 110 Q 150 106 157 110" /></g>
      {[126, 174].map((ex) => <path key={ex} d={`M ${ex - 9} ${114} Q ${ex} ${106} ${ex + 9} ${114}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />)}
      <path d="M 128 146 Q 150 164 172 146" stroke={INK} strokeWidth={5} fill="#7a2a20" strokeLinecap="round" />
      <ellipse cx={112} cy={136} rx={10} ry={6} fill="#E07A5F" opacity={0.35} /><ellipse cx={188} cy={136} rx={10} ry={6} fill="#E07A5F" opacity={0.35} />
      {void t}
    </g>
  );
};
const Jerry: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-150} width={120} height={150} rx={14} fill="#3D7DD8" stroke={INK} strokeWidth={7} />
    <rect x={-30} y={-180} width={46} height={34} rx={8} fill="#3D7DD8" stroke={INK} strokeWidth={6} />
    <rect x={20} y={-176} width={30} height={24} rx={6} fill="#E9C04A" stroke={INK} strokeWidth={5} />
    <path d="M -40 -120 L -40 -30" stroke="#fff" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
  </g>
);

// ================================================================== 10 — day 7: the building staircase, a long queue of neighbours holding empty cups and bottles; at the front خالتي سعاد
// in her bedroom doorway proudly pulls a row of big bottles + a jerrycan out from under her bed on "تحت السرير".
export const B10: React.FC<BoardProps> = ({t, b0}) => {
  const eQ = wi(80) - b0, eS = wi(82) - b0, eM = wi(85) - b0, eT = wi(87) - b0;
  const pull = easeOut(seg(t, eM, eT + 0.2));
  const cheer = t > eT + 0.15 ? 1 : 0;
  const bob = (i: number) => (cheer ? Math.abs(Math.sin(t * 8 + i)) * -10 : 0);
  return (
    <Scene bg="linear-gradient(180deg,#EAD8BC 0%,#D9C29E 100%)">
      {/* stairs rising to the right */}
      {Array.from({length: 7}, (_, i) => <rect key={i} x={-20 + i * 95} y={980 - i * 70} width={W} height={600} fill={i % 2 ? '#BFA27E' : '#CDB18C'} stroke={INK} strokeWidth={5} />)}
      <path d="M 0 860 L 650 400" stroke="#7A5A3E" strokeWidth={14} />
      {/* the doorway + bedroom */}
      <g transform="translate(830 120)">
        <rect x={-210} y={0} width={420} height={640} fill="#FFF2DA" stroke={INK} strokeWidth={12} />
        <rect x={-230} y={-20} width={460} height={30} fill="#8A5A33" stroke={INK} strokeWidth={8} />
        {/* the bed */}
        <rect x={-190} y={420} width={380} height={110} rx={14} fill="#E7A9B8" stroke={INK} strokeWidth={8} />
        <rect x={-190} y={380} width={120} height={60} rx={20} fill="#fff" stroke={INK} strokeWidth={6} />
        <rect x={-190} y={530} width={380} height={20} fill="#8A5A33" stroke={INK} strokeWidth={6} />
        <rect x={-190} y={550} width={16} height={60} fill="#8A5A33" stroke={INK} strokeWidth={5} /><rect x={174} y={550} width={16} height={60} fill="#8A5A33" stroke={INK} strokeWidth={5} />
        {/* the hidden stash slides out from under the bed */}
        <g transform={`translate(${lerp(140, -60, pull)} 0)`}>
          {[0, 1, 2].map((i) => <Bottle key={i} x={-150 + i * 62} y={636} s={0.5} fill={0.9} />)}
          <Jerry x={50} y={636} s={0.58} />
        </g>
        <rect x={-210} y={612} width={420} height={40} fill="#D9C29E" />
      </g>
      <Suad x={700} y={250} h={560} t={t} reach={pull} />
      {t > eT && [0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${620 + i * 90} ${220 - ((t - eT) * 70 + i * 30) % 90}) scale(${popIn(t - eT - i * 0.05, 0.3)})`} d="M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z" fill={YEL} stroke={INK} strokeWidth={3} />)}
      {/* the queue down the stairs (front to back): old man, cap, tracksuit, حمادة */}
      {([['old', 470, 330], ['cap', 330, 410], ['track', 190, 490]] as const).map(([v, x, y], i) => (
        <g key={v} transform={`translate(0 ${bob(i)})`}>
          <Person x={x} y={y} h={520} t={t} v={v} arm="hold" face={cheer ? 'laugh' : 'smile'} />
          {i === 1 ? <g transform={`translate(${x} ${y + 372 * 520 / 700})`}><path d="M -28 -40 L 28 -40 L 22 20 L -22 20 Z" fill="#fff" stroke={INK} strokeWidth={5} /></g>
            : <Bottle x={x} y={y + 400 * 520 / 700} s={0.45} fill={0} />}
        </g>
      ))}
      <g transform={`translate(0 ${bob(3)})`}><Hamada x={60} y={570} h={520} t={t} face={cheer ? 'happy' : 'neutral'} id="w10h" r={{tx: 180, ty: 380}} l={{tx: 120, ty: 380, bend: -1}} /></g>
      <Bottle x={60 + 0} y={570 + 410 * 520 / 700} s={0.42} fill={0} />
      {t > eQ && t < eS + 0.6 && <T x={300} y={260} size={60} color={INK} stroke={0} s={popIn(t - eQ, 0.3)} o={0.8}>{'...'}</T>}
      <DayPill text="اليوم السابع" s={popIn(t, 0.3)} />
    </Scene>
  );
};

// ================================================================== 11 — the mystery: the #17 dark "؟" board (big pulsing ؟; holds still in the pause except the pulse)
export const B11 = QBoard;

// ================================================================== 12 — TWIST on "فعلا": a calendar flips fast backwards and lands on ٢٠١٨ (red stamp); on "مدينة كاملة" a coastal city
// with a flat-topped mountain behind it; on "كيب تاون" a small Africa map with a pin at the southern tip labelled "كيب تاون" (the only text).
const City: React.FC<{t: number; a: number}> = ({t, a}) => (
  <g opacity={a} transform={`translate(0 ${(1 - a) * 40})`}>
    {/* the flat-topped mountain */}
    <path d="M -20 700 L 120 470 L 200 360 L 820 350 L 900 430 L 1100 700 Z" fill="#7C8E6A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 200 360 L 820 350 L 800 380 L 220 392 Z" fill="#93A57E" />
    {[[260, 420], [520, 400], [740, 410]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 20 60 l 18 -40`} stroke="#5E6E4E" strokeWidth={5} fill="none" />)}
    {/* white cloud "tablecloth" on top */}
    <path d={`M 230 360 Q ${400 + Math.sin(t) * 10} 320 520 350 Q 650 318 800 352`} stroke="#fff" strokeWidth={24} fill="none" strokeLinecap="round" opacity={0.85} />
    {/* city blocks */}
    {Array.from({length: 16}, (_, i) => { const w = 50 + rand(i) * 40, h = 90 + rand(i + 9) * 170, x = 20 + i * 66; return <g key={i}>
      <rect x={x} y={760 - h} width={w} height={h} fill={['#F4EBDD', '#E7D3B6', '#D9E3EA', '#F1E2C8'][i % 4]} stroke={INK} strokeWidth={5} />
      {Array.from({length: Math.floor(h / 40)}, (_, r) => <rect key={r} x={x + 10} y={760 - h + 14 + r * 40} width={w - 20} height={14} fill="#8FC3E6" opacity={0.8} />)}
    </g>; })}
    {/* sea */}
    <rect x={0} y={760} width={W} height={440} fill="#3D8FD0" />
    {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${-40 + ((t * 30 + i * 200) % 1200)} ${800 + i * 50} q 30 -14 60 0 t 60 0`} stroke="#9AD2F5" strokeWidth={6} fill="none" />)}
  </g>
);
const AFRICA = 'M 120 210 L 200 150 L 330 112 L 470 128 L 560 150 L 640 150 L 690 190 L 730 290 L 780 380 L 870 392 L 830 470 L 750 560 L 720 670 L 660 760 L 590 850 L 490 905 L 455 860 L 430 760 L 400 640 L 370 540 L 330 470 L 250 455 L 170 440 L 95 380 L 60 300 Z';
export const B12: React.FC<BoardProps> = ({t, b0}) => {
  const eF = wi(97) - b0, eM = wi(98) - b0, eS = wi(100) - b0, eY = wi(102) - b0, eK = wi(104) - b0;
  const land = eF + 0.55;
  const u = seg(t, eF, land);
  const year = t < eF ? 2026 : t >= land ? 2018 : Math.round(lerp(2026, 2018, u));
  const flipping = t >= eF && t < land;
  const ph = flipping ? ((t - eF) * 14) % 1 : 0;
  const cityA = easeOut(seg(t, eM - 0.1, eM + 0.4));
  const corner = easeInOut(seg(t, eM - 0.1, eM + 0.4));
  const mapA = easeOut(seg(t, eK - 0.15, eK + 0.25));
  if (mapA >= 1 || (t > eK + 0.25)) {
    const pin = popIn(t - eK - 0.05, 0.3);
    return (
      <Scene bg="linear-gradient(180deg,#2D6FB0 0%,#3D8FD0 100%)">
        <g transform="translate(120 50) scale(0.92)">
          <path d={AFRICA} fill="#000" opacity={0.2} transform="translate(10 12)" />
          <path d={AFRICA} fill="#E3B96A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <path d="M 330 260 Q 420 300 520 260 M 400 420 Q 520 470 640 420" stroke="#C99A4A" strokeWidth={6} fill="none" opacity={0.6} />
        </g>
        {pin > 0 && <g transform={`translate(${120 + 488 * 0.92} ${50 + 905 * 0.92 - 64}) scale(${pin})`}>
          <path d="M 0 60 Q -50 0 -50 -40 A 50 50 0 1 1 50 -40 Q 50 0 0 60 Z" fill={RED} stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={-40} r={18} fill="#fff" stroke={INK} strokeWidth={4} />
          <g transform="translate(250 -40)"><rect x={-160} y={-54} width={320} height={108} rx={54} fill={YEL} stroke={INK} strokeWidth={8} /><T x={0} y={4} size={64} color={INK}>كيب تاون</T></g>
        </g>}
      </Scene>
    );
  }
  const cs = lerp(1, 0.42, corner), cx = lerp(540, 830, corner), cy = lerp(520, 210, corner);
  return (
    <Scene bg="linear-gradient(180deg,#BFE3F7 0%,#E6F4FB 100%)">
      <City t={t} a={cityA} />
      <g transform={`translate(${cx} ${cy}) scale(${cs})`}>
        <rect x={-330} y={-300} width={660} height={620} rx={30} fill="#000" opacity={0.25} transform="translate(12 14)" />
        <rect x={-330} y={-300} width={660} height={620} rx={30} fill="#fff" stroke={INK} strokeWidth={12} />
        <rect x={-330} y={-300} width={660} height={140} rx={30} fill={RED} stroke={INK} strokeWidth={12} />
        <T x={0} y={-226} size={80} color="#fff">سنة</T>
        {[-180, 180].map((rx) => <rect key={rx} x={rx - 16} y={-340} width={32} height={90} rx={16} fill="#ddd" stroke={INK} strokeWidth={8} />)}
        <T x={0} y={90} size={250} color={t >= land ? RED : INK}>{ar(year)}</T>
        {flipping && <g transform={`translate(0 -160) scale(1 ${1 - ph})`} opacity={1 - ph * 0.6}><rect x={-320} y={0} width={640} height={300} fill="#fff" stroke={INK} strokeWidth={6} /></g>}
        {flipping && Array.from({length: 4}, (_, i) => {
          const p = (((t - eF) * 3 + i * 0.25) % 1);
          return <rect key={i} x={-120} y={-80} width={240} height={160} rx={12} fill="#fff" stroke={INK} strokeWidth={5} opacity={1 - p}
            transform={`translate(${lerp(0, (i % 2 ? 1 : -1) * 520, p)} ${lerp(-120, -560, p)}) rotate(${p * (i % 2 ? 120 : -120)})`} />;
        })}
        {t > land && <g transform={`translate(230 230) rotate(-14) scale(${stampK(t - land) * (t > eS && t < eY + 0.4 ? 1 + 0.08 * Math.sin((t - eS) * 12) : 1)})`}>
          <circle r={120} fill="rgba(255,255,255,0.85)" stroke={RED} strokeWidth={16} />
          <T x={0} y={6} size={90} color={RED}>{ar(2018)}</T>
        </g>}
      </g>
      {mapA > 0 && <rect x={0} y={0} width={W} height={H} fill="#2D6FB0" opacity={mapA} />}
    </Scene>
  );
};

// ================================================================== 13 — a big wall calendar, one day circled in red; a row of taps with padlocks on "هتقفل فيه الحنفيات"; "اليوم صفر"
// written on the calendar on "وسمته اليوم صفر".
const Padlock: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -24 -10 L -24 -36 Q -24 -64 0 -64 Q 24 -64 24 -36 L 24 -10" stroke={INK} strokeWidth={10} fill="none" />
    <path d="M -24 -10 L -24 -36 Q -24 -64 0 -64 Q 24 -64 24 -36 L 24 -10" stroke="#BFC5CC" strokeWidth={5} fill="none" />
    <rect x={-40} y={-14} width={80} height={66} rx={12} fill="#E9C04A" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={14} r={9} fill={INK} /><rect x={-4} y={14} width={8} height={20} fill={INK} />
  </g>
));
const MiniTap: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-40} width={30} height={60} rx={6} fill="#9AA6B0" stroke={INK} strokeWidth={6} />
    <path d="M -30 -30 L 30 -30 Q 50 -30 50 -10 L 50 20 L 30 20 L 30 -8 L -30 -8 Z" fill="#C9D3DB" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-10} y={-56} width={20} height={26} fill="#9AA6B0" stroke={INK} strokeWidth={5} /><rect x={-34} y={-66} width={68} height={16} rx={8} fill="#2F86C8" stroke={INK} strokeWidth={5} />
  </g>
);
const Calendar: React.FC<{x: number; y: number; s: number; circle: number; label: number; t: number}> = ({x, y, s, circle, label, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-380} y={-280} width={760} height={560} rx={26} fill="#000" opacity={0.22} transform="translate(10 12)" />
    <rect x={-380} y={-280} width={760} height={560} rx={26} fill="#fff" stroke={INK} strokeWidth={10} />
    <rect x={-380} y={-280} width={760} height={100} rx={26} fill="#2F86C8" stroke={INK} strokeWidth={10} />
    {[-260, 260].map((rx) => <rect key={rx} x={rx - 14} y={-312} width={28} height={70} rx={14} fill="#ddd" stroke={INK} strokeWidth={7} />)}
    {Array.from({length: 28}, (_, i) => {
      const c = i % 7, r = Math.floor(i / 7), cx = 300 - c * 100, cy = -120 + r * 100;
      return <g key={i}><rect x={cx - 42} y={cy - 38} width={84} height={76} rx={8} fill={i === 17 ? '#FFE8E6' : '#F3F6F8'} stroke="#C9D1D8" strokeWidth={3} />
        <T x={cx} y={cy + 4} size={40} color={INK}>{ar(i + 1)}</T></g>;
    })}
    {circle > 0 && <ellipse cx={300 - 3 * 100} cy={-120 + 2 * 100} rx={66} ry={58} fill="none" stroke={RED} strokeWidth={12} strokeDasharray={`${circle * 400} 400`} transform={`rotate(-80 0 80)`} opacity={1} />}
    {label > 0 && <g transform={`translate(0 -232)`}><clipPath id="w13l"><rect x={380 - 760 * label} y={-60} width={760} height={120} /></clipPath>
      <g clipPath="url(#w13l)"><T x={0} y={4} size={78} color="#fff" stroke={8}>اليوم صفر</T></g></g>}
    {void t}
  </g>
);
export const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eY = wi(108) - b0, eH = wi(109) - b0, eN = wi(111) - b0, eL = wi(113) - b0;
  const circle = easeInOut(seg(t, eY - 0.1, eY + 0.4));
  const label = easeOut(seg(t, eL - 0.05, eL + 0.5));
  return (
    <Scene bg="linear-gradient(180deg,#E9F2F8 0%,#CFE0EC 100%)">
      <Calendar x={540} y={360} s={1.12} circle={circle} label={label} t={t} />
      <rect x={60} y={760} width={960} height={26} fill="#9AA6B0" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => {
        const x = 180 + i * 240;
        return <g key={i}><MiniTap x={x} y={760} s={1.3} /><Padlock x={x + 60} y={850} s={popIn(t - eH - i * 0.16, 0.25) * 1.1} /></g>;
      })}
    </Scene>
  );
};

// ================================================================== 14 — a person next to exactly 2.5 buckets (the half one half full), "٥٠ لتر" on "خمسين لتر"; the buckets pop in one by
// one on "جردلين ونص"; above them tiny icons (glass, pot, shower head) that share the same buckets: this is for EVERYTHING in a day.
const Bucket: React.FC<{x: number; y: number; s: number; fill: number; t: number}> = ({x, y, s, fill, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <clipPath id={`bk${x}`}><path d="M -90 -170 L 90 -170 L 70 0 L -70 0 Z" /></clipPath>
    <path d="M -90 -170 L 90 -170 L 70 0 L -70 0 Z" fill="#F1F5F8" />
    <rect x={-100} y={-170 * fill} width={200} height={180} fill={WATER} clipPath={`url(#bk${x})`} />
    <path d={`M -90 ${-170 * fill} q 45 ${-8 * Math.sin(t * 3)} 90 0 t 90 0`} stroke="#fff" strokeWidth={6} fill="none" clipPath={`url(#bk${x})`} />
    <path d="M -90 -170 L 90 -170 L 70 0 L -70 0 Z" fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <ellipse cx={0} cy={-170} rx={90} ry={16} fill="none" stroke={INK} strokeWidth={8} />
    <path d="M -86 -160 Q 0 -280 86 -160" stroke={INK} strokeWidth={8} fill="none" />
    {fill < 0.6 && <line x1={-84} y1={-85} x2={84} y2={-85} stroke={RED} strokeWidth={5} strokeDasharray="14 10" />}
  </g>
));
const Icon14: React.FC<{k: 'glass' | 'pot' | 'shower'; x: number; y: number; s: number}> = ({k, x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={70} fill="#fff" stroke={INK} strokeWidth={7} />
    {k === 'glass' && <><path d="M -26 -40 L 26 -40 L 20 40 L -20 40 Z" fill="#EEF8FD" stroke={INK} strokeWidth={5} /><path d="M -23 0 L 23 0 L 20 40 L -20 40 Z" fill={WATER} /></>}
    {k === 'pot' && <><rect x={-44} y={-16} width={88} height={52} rx={10} fill="#9AA6B0" stroke={INK} strokeWidth={5} /><rect x={-54} y={-26} width={108} height={14} rx={7} fill="#7D868E" stroke={INK} strokeWidth={5} /><path d="M -20 -40 q 6 -12 0 -24 M 6 -40 q 6 -12 0 -24" stroke="#9AA6B0" strokeWidth={5} fill="none" /></>}
    {k === 'shower' && <><path d="M -40 -40 Q -40 -56 -20 -56 L 20 -56" stroke={INK} strokeWidth={8} fill="none" /><path d="M 0 -40 L 40 -40 L 30 -20 L 10 -20 Z" fill="#C9D3DB" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <line key={i} x1={14 + i * 8} y1={-10} x2={10 + i * 10} y2={30} stroke={WATER} strokeWidth={5} strokeLinecap="round" />)}</>}
  </g>
));
export const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eK = wi(118) - b0, e50 = wi(122) - b0, eY = wi(125) - b0, eJ = wi(127) - b0, eN = wi(128) - b0;
  const bx = [470, 680, 890];
  const bs = [popIn(t - eJ, 0.3), popIn(t - eJ - 0.25, 0.3), popIn(t - eN, 0.3)];
  const ic = [popIn(t - eY + 0.2, 0.3), popIn(t - eY, 0.3), popIn(t - eY - 0.2, 0.3)];
  return (
    <Scene bg="linear-gradient(180deg,#E6F4FB 0%,#C9E4F3 100%)">
      <rect x={0} y={860} width={W} height={H - 860} fill="#B8C6CF" />
      <Person x={190} y={300} h={700} t={t} v="cap" arm={t > e50 ? 'up' : 'down'} face={t > eN ? 'shock' : 'smile'} />
      {t > e50 && <g transform={`translate(680 160) scale(${popIn(t - e50, 0.3)})`}>
        <rect x={-210} y={-80} width={420} height={160} rx={80} fill="#000" opacity={0.25} transform="translate(8 10)" />
        <rect x={-210} y={-80} width={420} height={160} rx={80} fill={RED} stroke={INK} strokeWidth={9} />
        <T x={0} y={6} size={96} color="#fff">{'٥٠ لتر'}</T>
      </g>}
      {/* the icons that share the buckets */}
      {(['glass', 'pot', 'shower'] as const).map((k, i) => <g key={k}>
        <Icon14 k={k} x={bx[i]} y={400} s={ic[i] * 0.95} />
        {ic[i] > 0 && bs[i] > 0 && <path d={`M ${bx[i]} 480 L ${bx[i]} 545`} stroke={INK} strokeWidth={7} markerEnd="" strokeDasharray="10 8" />}
      </g>)}
      {bx.map((x, i) => <Bucket key={i} x={x} y={800} s={bs[i] * 1.05} fill={i === 2 ? 0.48 : 0.85} t={t} />)}
      {void eK}
    </Scene>
  );
};

// ================================================================== 15 — many tiny people all over the city each turn a tap off on "والناس وفرت"; then rain clouds pour on the dams on
// "والمطرة نزلت"; the red circle on the "اليوم صفر" calendar fades away on "ما جاش". Soft relief.
const Tiny: React.FC<{x: number; y: number; on: boolean; t: number; i: number}> = ({x, y, on, t, i}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0} cy={-58} r={16} fill={['#C98D5E', '#B9835A', '#E0B48A', '#A97650'][i % 4]} stroke={INK} strokeWidth={4} />
    <rect x={-16} y={-42} width={32} height={46} rx={10} fill={['#E5484D', '#3D7DD8', '#3FA06A', '#E9C04A'][i % 4]} stroke={INK} strokeWidth={4} />
    <line x1={16} y1={-32} x2={on ? 40 : 46} y2={on ? -40 : -24} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <g transform="translate(56 -34)"><rect x={-6} y={-8} width={26} height={12} rx={4} fill="#9AA6B0" stroke={INK} strokeWidth={3} /><rect x={12} y={0} width={8} height={10} fill="#9AA6B0" stroke={INK} strokeWidth={3} />
      {on && <Drop x={16} y={18 + ((t * 80 + i * 13) % 24)} s={0.45} c={WATER} />}</g>
  </g>
);
export const B15: React.FC<BoardProps> = ({t, b0}) => {
  const eW = wi(130) - b0, eM = wi(131) - b0, eZ = wi(133) - b0, eJ = wi(135) - b0;
  if (t < eM - 0.1) {
    return (
      <Scene bg="linear-gradient(180deg,#CFE8F6 0%,#EAF5FB 100%)">
        {Array.from({length: 10}, (_, i) => { const w = 80 + rand(i) * 40, h = 300 + rand(i + 5) * 250; return <rect key={i} x={i * 108} y={1150 - h} width={w} height={h} fill="#F1E6D2" stroke="#C9B89A" strokeWidth={4} opacity={0.6} />; })}
        {Array.from({length: 9}, (_, i) => {
          const c = i % 3, r = Math.floor(i / 3), x = 150 + c * 300 + (r % 2) * 60, y = 270 + r * 250;
          const t0 = eW - 0.6 + i * 0.07, off = t > t0;
          return <g key={i}><g transform={`translate(${x} ${y}) scale(1.9)`}><Tiny x={0} y={0} on={!off} t={t} i={i} /></g>{off && <Check x={x + 150} y={y - 150} dt={t - t0} r={30} />}</g>;
        })}
      </Scene>
    );
  }
  if (t < eZ - 0.1) {
    const fillU = seg(t, eM, eZ);
    return (
      <Scene bg="linear-gradient(180deg,#8FA6B8 0%,#C8D8E2 100%)">
        {/* rain clouds + rain */}
        {[[220, 150], [540, 120], [860, 160]].map(([cx, cy], i) => <g key={i} transform={`translate(${cx + Math.sin(t + i) * 10} ${cy})`}>
          <ellipse rx={150} ry={60} fill="#7D8C99" stroke={INK} strokeWidth={6} /><ellipse cx={-80} cy={10} rx={90} ry={50} fill="#7D8C99" stroke={INK} strokeWidth={6} /><ellipse cx={90} cy={14} rx={90} ry={46} fill="#7D8C99" stroke={INK} strokeWidth={6} />
          <ellipse rx={140} ry={50} fill="#7D8C99" /></g>)}
        {Array.from({length: 60}, (_, i) => { const x = rand(i) * W, p = ((t * 2.2 + rand(i + 9)) % 1); return <line key={i} x1={x} y1={200 + p * 500} x2={x - 10} y2={240 + p * 500} stroke="#3D8FD0" strokeWidth={5} strokeLinecap="round" />; })}
        {/* the dam + reservoir filling */}
        <path d="M 0 700 Q 300 640 540 660 Q 800 640 1080 700 L 1080 1200 L 0 1200 Z" fill="#8C7A5A" stroke={INK} strokeWidth={8} />
        <clipPath id="w15r"><path d="M 60 700 Q 300 680 540 690 Q 760 680 860 700 L 820 1000 L 100 1000 Z" /></clipPath>
        <path d="M 60 700 Q 300 680 540 690 Q 760 680 860 700 L 820 1000 L 100 1000 Z" fill="#B9A27A" />
        <rect x={0} y={lerp(960, 720, easeOut(fillU))} width={W} height={400} fill={WATER} clipPath="url(#w15r)" />
        <path d="M 860 640 L 1000 640 L 1060 1000 L 820 1000 Z" fill="#C9C2B4" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[700, 780, 860].map((y) => <line key={y} x1={880} y1={y} x2={1010} y2={y} stroke="#9A9284" strokeWidth={5} />)}
      </Scene>
    );
  }
  const fade = 1 - easeInOut(seg(t, eJ - 0.15, eJ + 0.45));
  return (
    <Scene bg="linear-gradient(180deg,#EAF6EE 0%,#CFE9DA 100%)">
      <Glow x={540} y={360} r={520} c="#FFF2B0" o={0.6 * (1 - fade)} id="w15g" />
      <Calendar x={540} y={420} s={1.12} circle={fade} label={1} t={t} />
      {fade < 0.5 && <Check x={540} y={860 - 120} dt={t - eJ - 0.2} r={70} />}
    </Scene>
  );
};

// ================================================================== 16 — CTA: حمادة in his kitchen looking at his own 2 bottles; a comment icon bounces on "كام إزازة"; on "وابعته" a send
// arrow flies from his phone to a friend singing happily in a long shower (head + shoulders above the curtain), timer "٦٠ د". A small label on the
// top corner "الجزء ٣ قريب… اشترك" + a drawn bell pops on "وابعته" and is gone before the ending.
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 12) * 12})`}>
    <path d="M -26 14 Q -26 -30 0 -32 Q 26 -30 26 14 L 32 22 L -32 22 Z" fill={YEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={28} r={7} fill={YEL} stroke={INK} strokeWidth={4} /><rect x={-4} y={-40} width={8} height={10} rx={3} fill={INK} />
  </g>
);
export const B16: React.FC<BoardProps> = ({t, b0}) => {
  const eK = wi(139) - b0, eB = wi(145) - b0, eD = wi(149) - b0, eEnd = wi(151) - b0;
  const ic = popIn(t - eK, 0.3);
  const bounce = ic > 0 ? Math.abs(Math.sin((t - eK) * 5)) * -20 : 0;
  const fr = popIn(t - eB + 0.1, 0.35);
  const fly = seg(t, eB, eB + 0.7);
  const lab = t < eEnd - 0.3 ? popIn(t - eB, 0.3) : 0;
  const hx = 230, hy = 380, hh = 720;
  const rA = {tx: 250, ty: 290};
  const ph = hand(hx, hy, hh, rA);
  return (
    <Scene bg="linear-gradient(180deg,#FFE7C2 0%,#F7CF95 100%)">
      <rect x={0} y={800} width={560} height={40} fill="#B07A48" stroke={INK} strokeWidth={7} />
      {[0, 1].map((i) => <Bottle key={i} x={110 + i * 90} y={800} s={0.75} fill={0.8} />)}
      <Hamada x={hx + 60} y={hy} h={hh} t={t} face={t > eB ? 'happy' : 'confused'} look={-0.6} id="w16h" r={rA} legsHidden />
      <PhoneG x={ph[0] + 120} y={ph[1] - 40} s={0.62} rot={6} t={t} pct={0.8} />
      {ic > 0 && <g transform={`translate(560 ${230 + bounce}) scale(${ic})`}>
        <path d="M -110 -80 Q -110 -120 -70 -120 L 70 -120 Q 110 -120 110 -80 L 110 14 Q 110 54 70 54 L -14 54 L -60 100 L -52 54 L -70 54 Q -110 54 -110 14 Z" fill="#2F9BFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[-46, 0, 46].map((cx) => <circle key={cx} cx={cx} cy={-34} r={15} fill="#fff" />)}
      </g>}
      {ic > 0 && <g transform={`translate(560 ${440 + bounce * 0.6}) scale(${0.75 * ic})`}><path d="M -30 -70 L 30 -70 L 30 0 L 70 0 L 0 80 L -70 0 L -30 0 Z" fill={YEL} stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>}
      {/* the friend in a long shower */}
      {fr > 0 && <g opacity={clamp(fr)} transform={`translate(0 ${(1 - clamp(fr)) * 40})`}>
        <path d="M 760 260 Q 760 200 820 200 L 900 200" stroke={INK} strokeWidth={12} fill="none" />
        <path d="M 880 190 L 960 190 L 940 222 L 900 222 Z" fill="#C9D3DB" stroke={INK} strokeWidth={6} />
        {Array.from({length: 7}, (_, i) => { const p = ((t * 2 + i / 7) % 1); return <line key={i} x1={905 + i * 6} y1={230 + p * 120} x2={900 + i * 7} y2={250 + p * 120} stroke={WATER} strokeWidth={5} strokeLinecap="round" />; })}
        <svg x={700} y={250} width={300} height={260} viewBox="0 0 300 260" overflow="hidden">
          <Person x={150} y={20} h={600} t={t} v="track" face="laugh" laugh={1} />
        </svg>
        <rect x={660} y={470} width={380} height={330} fill="#7FD0C8" stroke={INK} strokeWidth={8} />
        {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${690 + i * 60} 470 Q ${700 + i * 60} 640 ${690 + i * 60} 800`} stroke="#5FB3AB" strokeWidth={6} fill="none" />)}
        <rect x={650} y={455} width={400} height={20} rx={10} fill="#9AA6B0" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => { const p = ((t * 0.8 + i / 3) % 1); return <T key={i} x={720 + i * 40 + Math.sin(t * 3 + i) * 14} y={360 - p * 160} size={56} color={INK} o={1 - p}>{i % 2 ? '♫' : '♪'}</T>; })}
        <g transform="translate(860 880)"><rect x={-110} y={-50} width={220} height={100} rx={50} fill="#fff" stroke={INK} strokeWidth={7} />
          <T x={0} y={4} size={58} color={RED}>{'٦٠ د'}</T></g>
      </g>}
      {fly > 0 && fly < 1 && <g transform={`translate(${lerp(ph[0] + 140, 760, easeInOut(fly))} ${lerp(ph[1] - 90, 380, fly) - Math.sin(fly * Math.PI) * 160}) rotate(${-20 + fly * 30}) scale(${1.3 - 0.4 * fly})`}>
        <path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>}
      {lab > 0 && <g transform={`translate(260 80) scale(${lab})`}>
        <rect x={-230} y={-46} width={460} height={92} rx={46} fill={RED} stroke={INK} strokeWidth={7} />
        <T x={24} y={4} size={44} color="#fff">{'الجزء ٣ قريب… اشترك'}</T>
        <Bell x={-185} y={-2} s={0.95} t={t} />
      </g>}
      {void eD}
    </Scene>
  );
};

// ================================================================== 17 — "الفهمان كسبان": the exact hook board again (loop): t = t_abs - END, so the last frame is frame 0.
export const makeLoop = (END: number): React.FC<BoardProps> => ({t, b0}) => <B1 t={b0 + t - END} d={3} b0={0} />;
export const BOARDS_18 = [B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B14, B15, B16];
void easeIn; void wobble; void GREEN; void Clock;
