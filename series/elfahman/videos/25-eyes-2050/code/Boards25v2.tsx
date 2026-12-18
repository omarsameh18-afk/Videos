// v2 of the boards of الفهمان #25 (fix round: line 2 removed, new line after the hook). The boards of الفهمان #25 "نص الناس هيلبسوا نضارة سنة ٢٠٥٠". Same clean cream explainer board as #24: ONE big clear drawing per sentence,
// thick dark outlines, flat colours, lots of empty space, one short label at most. ZERO generated pictures: everything is drawn here in code.
// حمادة is the SAME code drawing as videos #17-#24 (imported unchanged from Boards17: `Hamada` with its face states).
// حمادة's son = the code-drawn child `Kid` of video #08 (src/elfahman/videos/Screens.tsx), copied here with a green T-shirt + shorts,
// the same boy every time. Dad / mom icons = #24's `Portrait` (Boards24). No brands, no logos, no flags, nothing medical.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). الفهمان's head covers about x 420..720, y > 990.
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from '../../../../../src/elfahman/lib/anim';
import {Scene} from '../../../../../src/elfahman/Boards14';
import {Glow, Hamada, T, YEL, RED, INK, hand as hamadaHand} from '../../../../../src/elfahman/Boards17';
import type {ArmT, Face as HFaceT} from '../../../../../src/elfahman/Boards17';
import WORDS from './eyes_v2.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
// v2 (fix round): line 2 is cut and the new 4-word line takes its place: script indices of v1 from line 3 on (>= 19) map to i - 7;
// v1 indices are kept everywhere below so every drawing after line 3 is exactly the v1 drawing, only shifted in time.
export const wi = (i: number) => words[i >= 19 ? i - 7 : i].s;
export const wiNew = (i: number) => words[i].s; // v2 indices (the new line = words 8..11)
const GREEN = '#43C463';
const SUN = '#FFB52E';
const PAPER = 'linear-gradient(180deg,#FFFDF8 0%,#FBF6EA 100%)';
const ROOM = 'linear-gradient(180deg,#F6EBD8 0%,#F1E2C8 74%,#D9BE93 74.2%,#CFB287 100%)';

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
const BigQ: React.FC<{x: number; y: number; s: number; size?: number}> = ({x, y, s, size = 420}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}><T x={0} y={0} size={size} color={YEL} stroke={size * 0.05}>؟</T></g>
));
const Sun: React.FC<{x: number; y: number; r: number; t: number; s?: number}> = ({x, y, r, t, s = 1}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r * 1.9} fill="#FFE38A" opacity={0.35} />
    <g transform={`rotate(${t * 14})`}>
      {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M ${r * 1.18} -${r * 0.13} L ${r * 1.6} 0 L ${r * 1.18} ${r * 0.13} Z`} fill={SUN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
    </g>
    <circle r={r} fill="#FFD23F" stroke={INK} strokeWidth={7} />
    <path d={`M ${-r * 0.5} ${-r * 0.2} q ${r * 0.15} ${-r * 0.18} ${r * 0.3} 0 M ${r * 0.2} ${-r * 0.2} q ${r * 0.15} ${-r * 0.18} ${r * 0.3} 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d={`M ${-r * 0.35} ${r * 0.22} Q 0 ${r * 0.52} ${r * 0.35} ${r * 0.22}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
));
// a plain phone (no logo): screen glows; children drawn on the screen
const Phone: React.FC<{x: number; y: number; s: number; rot?: number; glow?: number; screen?: string; children?: React.ReactNode}> = ({x, y, s, rot = 0, glow = 0, screen = '#8EE9FF', children}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0.01 && <circle r={110} fill="#BFF4FF" opacity={0.3 * glow} />}
    <rect x={-50} y={-90} width={100} height={180} rx={18} fill="#2B2F3A" stroke={INK} strokeWidth={7} />
    <rect x={-40} y={-76} width={80} height={152} rx={6} fill={screen} />
    {children}
  </g>
));
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${12 * Math.sin(t * 10)}) scale(${s})`}>
    <path d="M -34 20 Q -34 -34 0 -38 Q 34 -34 34 20 L 42 30 L -42 30 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={38} r={9} fill={YEL} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-42} r={6} fill={YEL} stroke={INK} strokeWidth={4} />
  </g>
));
const SendArrow: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BE0" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
));
// a small clock with the label "٢ ساعة" under it
const Clock2: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={78} fill="#fff" stroke={INK} strokeWidth={9} />
    {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M 0 -64 L 0 -54" stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
    <path d={`M 0 0 L 0 -46`} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${t * 90})`} />
    <path d="M 0 0 L 30 0" stroke={RED} strokeWidth={9} strokeLinecap="round" transform="rotate(-30)" />
    <circle r={8} fill={INK} />
    <Label x={0} y={140} s={1} text="٢ ساعة" w={250} size={56} />
  </g>
));

// ================================================================== faces (simple flat face icons; the crowd, the friends, the young men)
type Look = {skin: string; hair: string; style: 'short' | 'curly' | 'long' | 'hijab' | 'bald' | 'side' | 'bun'; shirt: string};
const CROWD: Look[] = [
  {skin: '#C98D5E', hair: '#1E1714', style: 'short', shirt: '#4A90E2'},
  {skin: '#E8B98C', hair: '#6B3A1E', style: 'long', shirt: '#E84A5F'},
  {skin: '#8E5A3A', hair: '#16110E', style: 'curly', shirt: '#FF9F1C'},
  {skin: '#D9A273', hair: '#7A3B9E', style: 'hijab', shirt: '#2EC4B6'},
  {skin: '#B77A50', hair: '#2B1A10', style: 'bald', shirt: '#6F9BC8'},
  {skin: '#F1C9A0', hair: '#1B1410', style: 'bun', shirt: '#9B5DE5'},
  {skin: '#A9714A', hair: '#1B1410', style: 'side', shirt: '#43AA8B'},
  {skin: '#E2B07F', hair: '#C9A227', style: 'long', shirt: '#F28482'},
  {skin: '#7A4A2E', hair: '#16110E', style: 'short', shirt: '#F6BD60'},
  {skin: '#CFA27A', hair: '#2B2B2B', style: 'curly', shirt: '#84A59D'},
];
const KOREA: Look[] = Array.from({length: 10}, (_, i) => ({
  skin: ['#F1C9A0', '#E9BE95', '#F4D0AA', '#E6B88C'][i % 4], hair: i % 3 ? '#16110E' : '#2A211C', style: (['short', 'side', 'short', 'side', 'short'] as const)[i % 5],
  shirt: ['#4A90E2', '#2F4858', '#F6BD60', '#84A59D', '#E84A5F', '#6F9BC8', '#9B5DE5', '#43AA8B', '#F28482', '#33658A'][i],
}));
// glasses that drop on with a small bounce: k(dt) -> {dy, sq, o}
const dropK = (dt: number) => {
  if (dt <= 0) return null;
  if (dt < 0.12) return {dy: lerp(-120, 0, easeIn(dt / 0.12)), sq: 1, o: clamp(dt / 0.05)};
  return {dy: -9 * Math.abs(wobble(dt - 0.12, 2.6, 9)), sq: 1 - 0.1 * wobble(dt - 0.12, 3, 9), o: 1};
};
const Glasses: React.FC<{dt: number; look?: number; off?: number}> = ({dt, look = 0, off = 0}) => {
  const k = dropK(dt);
  if (!k || off >= 1) return null;
  const lift = easeIn(off);
  return (
    <g transform={`translate(${look * 3} ${k.dy - 90 * lift}) scale(1 ${k.sq})`} opacity={k.o * (1 - lift)}>
      {[-28, 28].map((ex) => <circle key={ex} cx={ex} cy={-4} r={23} fill="#BFE6FF" fillOpacity={0.35} stroke={INK} strokeWidth={7} />)}
      <path d="M -6 -8 Q 0 -14 6 -8" stroke={INK} strokeWidth={6} fill="none" />
      <path d="M -51 -8 L -70 -14 M 51 -8 L 70 -14" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
// a face icon (head + shoulders). r = head radius. gdt = time since the glasses started dropping (undefined: none). look -1..1 (eyes / head turn)
const FaceIco: React.FC<{x: number; y: number; r: number; lk: Look; t: number; gdt?: number; goff?: number; look?: number; mood?: 'smile' | 'neutral' | 'down'; shoulders?: boolean; s?: number; seed?: number}> =
({x, y, r, lk, t, gdt, goff = 0, look = 0, mood = 'smile', shoulders = true, s = 1, seed = 0}) => {
  if (s <= 0) return null;
  const k = r / 78;
  const blink = (t * 0.6 + rand(seed + 3) * 3) % 3.3 < 0.07;
  const bob = 2 * Math.sin(t * 2.2 + seed);
  const hx = look * 8, ey = mood === 'down' ? 10 : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${k * s})`}>
      {shoulders && <path d="M -100 190 Q -96 112 0 106 Q 96 112 100 190 Z" fill={lk.shirt} stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
      {shoulders && <rect x={-18} y={62} width={36} height={48} fill={lk.skin} stroke={INK} strokeWidth={6} />}
      <g transform={`translate(${hx} 0) rotate(${look * 6})`}>
        {lk.style === 'long' && <path d="M -84 -10 Q -92 -96 0 -98 Q 92 -96 84 -10 L 88 90 L -88 90 Z" fill={lk.hair} stroke={INK} strokeWidth={6} />}
        {lk.style === 'hijab' && <path d="M -92 10 Q -100 -100 0 -104 Q 100 -100 92 10 Q 84 92 0 96 Q -84 92 -92 10 Z" fill={lk.hair} stroke={INK} strokeWidth={7} />}
        {lk.style === 'bun' && <circle cx={0} cy={-92} r={30} fill={lk.hair} stroke={INK} strokeWidth={6} />}
        {lk.style !== 'hijab' && <><ellipse cx={-78} cy={6} rx={12} ry={19} fill={lk.skin} stroke={INK} strokeWidth={6} /><ellipse cx={78} cy={6} rx={12} ry={19} fill={lk.skin} stroke={INK} strokeWidth={6} /></>}
        <circle r={78} fill={lk.skin} stroke={INK} strokeWidth={7} />
        {lk.style === 'short' && <path d="M -78 -4 Q -84 -86 0 -84 Q 84 -86 78 -4 Q 60 -48 0 -50 Q -56 -48 -78 -4 Z" fill={lk.hair} stroke={INK} strokeWidth={6} />}
        {lk.style === 'side' && <path d="M -78 0 Q -86 -88 4 -86 Q 84 -84 78 -8 Q 50 -58 -10 -46 Q -50 -40 -78 0 Z" fill={lk.hair} stroke={INK} strokeWidth={6} />}
        {lk.style === 'curly' && [-56, -30, 0, 30, 56, -66, 66].map((cx, i) => <circle key={i} cx={cx} cy={i > 4 ? -40 : -66 + Math.abs(cx) * 0.25} r={26} fill={lk.hair} stroke={INK} strokeWidth={5} />)}
        {(lk.style === 'long' || lk.style === 'bun') && <path d="M -76 -6 Q -76 -80 0 -80 Q 76 -80 76 -6 Q 46 -50 0 -52 Q -46 -50 -76 -6 Z" fill={lk.hair} stroke={INK} strokeWidth={6} />}
        {lk.style === 'hijab' && <path d="M -76 0 Q -74 -78 0 -80 Q 74 -78 76 0 Q 50 -56 0 -58 Q -50 -56 -76 0 Z" fill={lk.hair} stroke={INK} strokeWidth={6} />}
        {lk.style === 'bald' && <path d="M -50 40 Q 0 92 50 40 Q 0 62 -50 40 Z" fill={lk.hair} />}
        {/* eyes */}
        {[-28, 28].map((ex) => blink
          ? <path key={ex} d={`M ${ex - 11} ${-2 + ey} L ${ex + 11} ${-2 + ey}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          : <g key={ex}><ellipse cx={ex + look * 7} cy={-2 + ey} rx={8.5} ry={10.5} fill={INK} /><circle cx={ex + look * 7 - 3} cy={-6 + ey} r={3} fill="#fff" /></g>)}
        <path d={mood === 'down' ? 'M -42 -30 Q -28 -36 -14 -30 M 14 -30 Q 28 -36 42 -30' : 'M -44 -34 Q -28 -42 -12 -34 M 12 -34 Q 28 -42 44 -34'} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
        <circle cx={-48} cy={26} r={11} fill="#FF8A8A" opacity={0.35} /><circle cx={48} cy={26} r={11} fill="#FF8A8A" opacity={0.35} />
        {mood === 'smile' ? <path d="M -24 30 Q 0 52 24 30" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
          : <path d="M -18 40 Q 0 44 18 40" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />}
        {gdt !== undefined && <Glasses dt={gdt} look={look} off={goff} />}
      </g>
    </g>
  );
};

// ================================================================== حمادة's son: the #08 `Kid` (Screens.tsx), green T-shirt + shorts; (0,0) = feet
const KSKIN = '#BF8A5E', KHAIR = '#16110E';
const Ball: React.FC<{r?: number; rot?: number}> = ({r = 34, rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <circle r={r} fill="#fff" stroke={INK} strokeWidth={6} />
    <path d={`M 0 ${-r * 0.32} L ${r * 0.3} ${-r * 0.1} L ${r * 0.19} ${r * 0.26} L ${-r * 0.19} ${r * 0.26} L ${-r * 0.3} ${-r * 0.1} Z`} fill={INK} />
    {[0, 72, 144, 216, 288].map((a) => <path key={a} d={`M 0 ${-r * 0.32} L 0 ${-r * 0.75}`} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
  </g>
);
type KidArms = 'phone' | 'run' | 'down';
const Son: React.FC<{x: number; y: number; s: number; arms?: KidArms; ti?: number; glow?: number; mood?: 'smile' | 'sad' | 'stuck'; lean?: number; shirt?: string; g?: number}> =
({x, y, s, arms = 'phone', ti = 0, glow = 1, mood = 'smile', lean = 0, shirt = '#3DAA5C', g = 0.35}) => {
  const leg = lerp(46, 104, g), body = lerp(62, 112, g), hr = lerp(40, 34, g), bw = lerp(58, 64, g);
  const hipY = -leg, shY = hipY - body, headY = shY - hr * 0.95;
  const run = arms === 'run';
  const ph = ti * 2.4 * Math.PI * 2;
  const la = run ? Math.sin(ph) * 0.6 : 0.08, lb = run ? -Math.sin(ph) * 0.6 : -0.08;
  const legPath = (a: number, dx: number, f = 1) => `M ${dx} ${hipY} L ${dx + Math.sin(a) * leg * f} ${hipY + Math.cos(a) * leg * f}`;
  const armLen = body * 0.82;
  const armPath = (a: number, dx: number) => `M ${dx} ${shY + 10} L ${dx + Math.sin(a) * armLen} ${shY + 10 + Math.cos(a) * armLen}`;
  const SK = (d: string, i: number) => <g key={i}><path d={d} stroke={INK} strokeWidth={18} strokeLinecap="round" fill="none" /><path d={d} stroke={KSKIN} strokeWidth={9} strokeLinecap="round" fill="none" /></g>;
  return (
    <g transform={`translate(${x} ${y + (run ? -Math.abs(Math.sin(ph)) * 6 : 0)}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={bw * 0.9} ry={8} fill="#000" opacity={0.18} />
      {/* legs: skin, shorts on the top part */}
      {[legPath(la, -12), legPath(lb, 12)].map((d, i) => <g key={i}><path d={d} stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d={d} stroke={KSKIN} strokeWidth={10} strokeLinecap="round" /></g>)}
      {[legPath(la, -12, 0.45), legPath(lb, 12, 0.45)].map((d, i) => <g key={i}><path d={d} stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={d} stroke="#2E4A7A" strokeWidth={17} strokeLinecap="round" /></g>)}
      {[la, lb].map((a, i) => <ellipse key={i} cx={(i ? 12 : -12) + Math.sin(a) * leg + 6} cy={hipY + Math.cos(a) * leg + 2} rx={13} ry={7} fill={INK} />)}
      <g transform={`rotate(${lean} 0 ${hipY})`}>
        {/* body (t-shirt) */}
        <rect x={-bw / 2} y={shY} width={bw} height={body + 6} rx={bw * 0.36} fill={shirt} stroke={INK} strokeWidth={6} />
        {run && [armPath(-Math.sin(ph) * 0.9 + 0.3, -bw / 2 + 6), armPath(Math.sin(ph) * 0.9 - 0.3, bw / 2 - 6)].map(SK)}
        {arms === 'down' && [armPath(0.25, -bw / 2 + 4), armPath(-0.25, bw / 2 - 4)].map(SK)}
        {arms === 'phone' && <g>
          {[`M ${-bw / 2 + 6} ${shY + 14} Q ${-bw / 2 - 8} ${shY + body * 0.55} ${-8} ${shY + body * 0.42}`, `M ${bw / 2 - 6} ${shY + 14} Q ${bw / 2 + 8} ${shY + body * 0.55} ${8} ${shY + body * 0.42}`].map(SK)}
          <Phone x={0} y={shY + body * 0.3} s={0.42} glow={glow * (0.85 + 0.15 * Math.sin(ti * 11))} />
        </g>}
        {/* head */}
        {glow > 0.01 && arms === 'phone' && <circle cx={0} cy={headY + hr * 0.3} r={hr * 1.15} fill="#BFF4FF" opacity={0.28 * glow} />}
        <circle cx={0} cy={headY} r={hr} fill={KSKIN} stroke={INK} strokeWidth={6} />
        <path d={`M ${-hr - 2} ${headY - 2} Q ${-hr} ${headY - hr * 1.25} 0 ${headY - hr * 1.12} Q ${hr} ${headY - hr * 1.25} ${hr + 2} ${headY - 2} Q ${hr * 0.4} ${headY - hr * 0.7} ${-hr - 2} ${headY - 2} Z`}
          fill={KHAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {mood === 'stuck'
          ? <g><circle cx={-hr * 0.35} cy={headY + hr * 0.22} r={5} fill={INK} /><circle cx={hr * 0.35} cy={headY + hr * 0.22} r={5} fill={INK} />
            <path d={`M ${-hr * 0.18} ${headY + hr * 0.56} L ${hr * 0.18} ${headY + hr * 0.56}`} stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>
          : mood === 'sad'
            ? <g><circle cx={-hr * 0.32} cy={headY + hr * 0.1} r={4.5} fill={INK} /><circle cx={hr * 0.32} cy={headY + hr * 0.1} r={4.5} fill={INK} />
              <path d={`M ${-hr * 0.5} ${headY - hr * 0.12} L ${-hr * 0.16} ${headY - hr * 0.22} M ${hr * 0.5} ${headY - hr * 0.12} L ${hr * 0.16} ${headY - hr * 0.22}`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
              <path d={`M ${-hr * 0.25} ${headY + hr * 0.6} q ${hr * 0.25} ${-hr * 0.22} ${hr * 0.5} 0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /></g>
            : <g><circle cx={-hr * 0.3} cy={headY + hr * 0.02} r={4.5} fill={INK} /><circle cx={hr * 0.38} cy={headY + hr * 0.02} r={4.5} fill={INK} />
              <path d={`M ${-hr * 0.25} ${headY + hr * 0.38} q ${hr * 0.3} ${hr * 0.3} ${hr * 0.6} 0`} stroke={INK} strokeWidth={4} fill="#fff" strokeLinecap="round" /></g>}
        <circle cx={-hr * 0.62} cy={headY + hr * 0.4} r={hr * 0.14} fill="#ff8f8f" opacity={0.6} />
        <circle cx={hr * 0.62} cy={headY + hr * 0.4} r={hr * 0.14} fill="#ff8f8f" opacity={0.6} />
      </g>
    </g>
  );
};
const sonGeo = (g = 0.35) => ({leg: lerp(46, 104, g), body: lerp(62, 112, g), hr: lerp(40, 34, g)});

// #24's Portrait (dad / mom icons), head and shoulders, flat
const Portrait: React.FC<{x: number; y: number; s: number; v: 'dad' | 'mom'; t: number}> = ({x, y, s, v, t}) => {
  if (s <= 0) return null;
  const skin = v === 'dad' ? '#B47D52' : '#C99067';
  const top = v === 'dad' ? '#6F9BC8' : '#B65C6B';
  const blink = (t * 0.7 + rand(v.length)) % 3 < 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -92 120 Q -90 40 0 34 Q 90 40 92 120 Z" fill={top} stroke={INK} strokeWidth={6} />
      {v === 'dad' && <path d="M -16 38 L 0 64 L 16 38" fill="#fff" stroke={INK} strokeWidth={4} />}
      <rect x={-16} y={8} width={32} height={34} fill={skin} stroke={INK} strokeWidth={4.5} />
      {v === 'mom' && <path d="M -64 -10 Q -70 -96 0 -100 Q 70 -96 64 -10 Q 66 40 30 52 L -30 52 Q -66 40 -64 -10 Z" fill="#5E7F4E" stroke={INK} strokeWidth={6} />}
      {v === 'dad' && <><ellipse cx={-52} cy={-30} rx={10} ry={15} fill={skin} stroke={INK} strokeWidth={4.5} /><ellipse cx={52} cy={-30} rx={10} ry={15} fill={skin} stroke={INK} strokeWidth={4.5} /></>}
      <ellipse cx={0} cy={-32} rx={v === 'mom' ? 44 : 50} ry={56} fill={skin} stroke={INK} strokeWidth={5.5} />
      {v === 'dad' && <><path d="M -50 -46 Q -50 -96 0 -96 Q 50 -96 50 -46 Q 36 -72 0 -72 Q -36 -72 -50 -46 Z" fill="#26201C" stroke={INK} strokeWidth={4.5} />
        <path d="M -22 -6 Q 0 -16 22 -6 Q 0 2 -22 -6 Z" fill="#26201C" stroke={INK} strokeWidth={3} /></>}
      {[-20, 20].map((ex) => blink ? <path key={ex} d={`M ${ex - 8} -32 L ${ex + 8} -32`} stroke={INK} strokeWidth={4} strokeLinecap="round" /> : <circle key={ex} cx={ex} cy={-33} r={5.5} fill={INK} />)}
      <path d="M -32 -50 Q -20 -56 -8 -50 M 8 -50 Q 20 -56 32 -50" stroke="#2A1C14" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={v === 'dad' ? 'M -14 8 Q 0 16 14 8' : 'M -16 2 Q 0 16 16 2'} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ================================================================== 1 — the frame-0 / hook board (also the ending + loop board)
// 10 faces in two rows of five, every second one already in glasses; one more pair keeps popping on / off face 1 (frame 1 is mid-drop).
// A small wall calendar "٢٠٥٠" at the top. hk = 1: the drawing in the board's upper part (board y ~20..600) with the hook card under it;
// hk = 0: the same drawing grown to the full board.
const HOOK_P = 1.8; // the living pop cycle (s)
const HOOK_G = [0, 2, 4, 6, 8].map((i) => i); // faces wearing glasses (checkerboard over the two rows)
const HOOK_POS = Array.from({length: 10}, (_, i) => ({x: 170 + (i % 5) * 185, y: i < 5 ? 268 : 450}));
const GLASS_IDX = [0, 7, 4, 1, 8]; // checkerboard: row 1: 0,2,4 -> idx 0,2,4 ; row 2: 6,8 -> second row shifted
export const HookBoard: React.FC<{t: number; hk: number; ph?: number}> = ({t, hk, ph: phn = -1}) => {
  const sc = lerp(1.12, 1, hk), ty = lerp(120, 0, hk); // full board: grown 1.12x, every face stays whole inside the board
  const ph = ((t + 0.06) % HOOK_P + HOOK_P) % HOOK_P; // living pop on face 3 (row 1, 4th face): lands every 1.8 s, lifts at 1.15 s
  const glassOn = (i: number) => (i < 5 ? i % 2 === 0 : (i - 5) % 2 === 1); // checkerboard: 5 of 10
  void HOOK_G; void GLASS_IDX;
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(${540 * (1 - sc)} ${ty}) scale(${sc})`}>
        {/* wall calendar */}
        <g transform="translate(540 102)">
          <rect x={-128} y={-76} width={256} height={160} rx={14} fill="#000" opacity={0.15} transform="translate(7 8)" />
          <rect x={-128} y={-76} width={256} height={160} rx={14} fill="#fff" stroke={INK} strokeWidth={8} />
          <rect x={-128} y={-76} width={256} height={46} rx={14} fill={RED} stroke={INK} strokeWidth={8} />
          {[-80, 80].map((x) => <rect key={x} x={x - 7} y={-96} width={14} height={38} rx={7} fill="#555" stroke={INK} strokeWidth={4} />)}
          <T x={0} y={36} size={92} color={INK}>٢٠٥٠</T>
        </g>
        {/* v2: on "الموبايل" (new line) a small plain phone (no logo) pops beside the calendar, a yellow "؟" next to it */}
        {phn > 0 && <Phone x={745} y={104} s={0.62 * popIn(phn)} glow={0.5} />}
        {phn > 0 && <g transform={`translate(845 108) scale(${popIn(phn - 0.12) * (1 + 0.05 * Math.sin(t * 7))})`}><T x={0} y={0} size={130} color={YEL} stroke={9}>؟</T></g>}
        {HOOK_POS.map((p, i) => {
          const on = glassOn(i);
          const live = i === 3;
          return <FaceIco key={i} x={p.x} y={p.y} r={62} lk={CROWD[i]} t={t} seed={i}
            gdt={on ? 5 : live ? ph : undefined} goff={live ? seg(ph, 1.15, 1.3) : 0} />;
        })}
      </g>
    </Scene>
  );
};

// ================================================================== 2 — two friends on two chairs; on "واحد فيكم" glasses drop onto one of them, the other turns to look
const Chair: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
    <rect x={-95} y={-300} width={190} height={200} rx={18} fill="#B9814F" />
    <rect x={-110} y={-110} width={220} height={40} rx={12} fill="#C88E5A" />
    <path d="M -95 -70 L -100 120 M 95 -70 L 100 120" strokeWidth={14} strokeLinecap="round" fill="none" />
  </g>
);
const SitBody: React.FC<{x: number; y: number; lk: Look}> = ({x, y, lk}) => (
  <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M -70 -30 L -70 -230 Q 0 -260 70 -230 L 70 -30 Z" fill={lk.shirt} />
    <path d="M -64 -40 L 40 -40 L 40 120 L -10 120 L -10 10 L -64 10 Z" fill="#3B4A6B" transform="translate(-6 0)" />
    <path d="M 64 -40 L -40 -40 L -40 120 L 10 120 L 10 10 L 64 10 Z" fill="#33415E" transform="translate(6 0)" />
    <ellipse cx={-24} cy={128} rx={32} ry={14} fill="#2A1E18" /><ellipse cx={24} cy={128} rx={32} ry={14} fill="#2A1E18" />
    <path d="M -70 -200 Q -96 -120 -40 -70" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d="M -70 -200 Q -96 -120 -40 -70" stroke={lk.shirt} strokeWidth={20} fill="none" strokeLinecap="round" />
    <path d="M 70 -200 Q 96 -120 40 -70" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d="M 70 -200 Q 96 -120 40 -70" stroke={lk.shirt} strokeWidth={20} fill="none" strokeLinecap="round" />
    <circle cx={-40} cy={-70} r={17} fill={lk.skin} /><circle cx={40} cy={-70} r={17} fill={lk.skin} />
  </g>
);
const FR_A: Look = {skin: '#C98D5E', hair: '#1E1714', style: 'short', shirt: '#4A90E2'};
const FR_B: Look = {skin: '#A9714A', hair: '#1B1410', style: 'curly', shirt: '#F6BD60'};
const B1: React.FC<BoardProps> = ({t, b0}) => {
  const eOne = wi(15) - b0;
  const turn = easeInOut(seg(t, eOne + 0.25, eOne + 0.5));
  const lean = 6 * turn;
  return (
    <Scene bg={PAPER}>
      <g transform="translate(540 940) scale(1.28) translate(-540 -940)">
      <path d="M 40 930 L 1040 930" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.25} />
      {[[330, FR_B, 1], [750, FR_A, 0]].map(([x, lk, isB]) => (
        <g key={x as number}>
          <Chair x={x as number} y={810} />
          <g transform={isB ? `rotate(${lean} ${x} 700)` : undefined}>
            <SitBody x={x as number} y={810} lk={lk as Look} />
            <FaceIco x={x as number} y={470} r={88} lk={lk as Look} t={t} seed={x as number} shoulders={false}
              look={isB ? turn : 0} gdt={isB ? undefined : t - eOne + 0.08} />
          </g>
        </g>
      ))}
      {turn > 0 && <g opacity={turn * (1 - seg(t, eOne + 1.6, eOne + 1.9))}>
        <T x={540} y={330} size={110} color={RED} stroke={8} s={popIn(t - eOne - 0.3)}>!</T>
      </g>}
      </g>
    </Scene>
  );
};

// ================================================================== 3 — the globe: a quarter tinted yellow "٢٠٠٠" on "الربع", grows to half "٢٠٥٠", then a big red "مليار" pops with a small shake
const CONT: [number, number, number, number][] = [[-0.55, -0.35, 0.32, 0.22], [-0.2, 0.25, 0.22, 0.34], [0.35, -0.2, 0.36, 0.26], [0.55, 0.35, 0.2, 0.16], [0.05, -0.55, 0.28, 0.12]];
const GlobeG: React.FC<{x: number; y: number; r: number; t: number; tint: number; id: string}> = ({x, y, r, t, tint, id}) => {
  const rot = (t * 0.08) % 2;
  const a1 = -90 + 360 * tint;
  const big = tint > 0.5 ? 1 : 0;
  const P = (a: number) => [x + r * 1.2 * Math.cos((a * Math.PI) / 180), y + r * 1.2 * Math.sin((a * Math.PI) / 180)];
  const [sx, sy] = P(-90), [ex, ey] = P(a1);
  return (
    <g>
      <defs><clipPath id={`gc-${id}`}><circle cx={x} cy={y} r={r} /></clipPath></defs>
      <circle cx={x + 10} cy={y + 14} r={r} fill="#000" opacity={0.14} />
      <circle cx={x} cy={y} r={r} fill="#5BB7F0" />
      <g clipPath={`url(#gc-${id})`}>
        {[-2, 0, 2].map((o) => CONT.map(([cx, cy, rx, ry], i) => (
          <ellipse key={`${o}-${i}`} cx={x + (cx + o - rot) * r} cy={y + cy * r} rx={rx * r} ry={ry * r} fill="#6CC46A" stroke={INK} strokeWidth={5} />
        )))}
        {[-0.5, 0, 0.5].map((k) => <ellipse key={k} cx={x} cy={y + k * r} rx={r} ry={r * 0.08} fill="none" stroke="#fff" strokeWidth={3} opacity={0.35} />)}
        {tint > 0 && <path d={`M ${x} ${y} L ${sx} ${sy} A ${r * 1.2} ${r * 1.2} 0 ${big} 1 ${ex} ${ey} Z`} fill={YEL} opacity={0.78} />}
        {tint > 0 && <path d={`M ${sx} ${sy} L ${x} ${y} L ${ex} ${ey}`} stroke={INK} strokeWidth={7} fill="none" strokeLinejoin="round" />}
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={9} />
      <path d={`M ${x - r * 0.62} ${y - r * 0.55} Q ${x - r * 0.4} ${y - r * 0.8} ${x - r * 0.05} ${y - r * 0.86}`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.6} />
    </g>
  );
};
const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eQ = wi(22) - b0, eHalf = wi(25) - b0 + 0.45, eBil = wi(27) - b0;
  const tint = 0.25 * easeOut(seg(t, eQ - 0.05, eQ + 0.35)) + 0.25 * easeInOut(seg(t, eHalf, eHalf + 0.45));
  const lab0 = popIn(t - eQ) * (1 - seg(t, eHalf - 0.05, eHalf + 0.1));
  const lab1 = popIn(t - eHalf - 0.1) * (1 - seg(t, eBil - 0.12, eBil));
  const sh = t > eBil ? 12 * wobble(t - eBil, 5, 7) : 0;
  const spin = 1 - easeOut(seg(t, 0, 0.6));
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(${sh} 0) rotate(${-40 * spin} 540 560) translate(540 560) scale(${0.6 + 0.4 * easeOut(seg(t, 0, 0.5))}) translate(-540 -560)`}>
        <GlobeG x={540} y={560} r={360} t={t} tint={tint} id="b2" />
      </g>
      <Label x={540} y={110} s={lab0} text="٢٠٠٠" w={250} size={66} />
      <Label x={540} y={110} s={lab1} text="٢٠٥٠" w={250} size={66} />
      <g transform={`translate(${540 + sh * 1.5} 560) scale(${popIn(t - eBil, 0.22) * 1.1})`}>
        <T x={0} y={0} size={210} color={RED} stroke={18}>مليار</T>
      </g>
    </Scene>
  );
};

// ================================================================== 4 / 5 — حمادة's house: he reads a phone headline, turns to his son on the sofa (face lit, stuck to the phone);
// confident, he points at the phone on "الشاشة" (red glow on the screen); on "وشد منه الموبايل" he pulls it away and the son's face goes sad
const HX = 290, HY = 190, HH = 760;
const SX = 800, SY = 878, SS = 2.0; // son's feet (hidden behind the sofa's front)
const sonPhoneXY = (): [number, number] => { const g = sonGeo(); return [SX, SY + (-g.leg - g.body + g.body * 0.3) * SS]; };
const Headline: React.FC = () => (
  <g>{[-52, -30, -8, 14, 36].map((y, i) => <rect key={y} x={-30} y={y} width={i === 0 ? 60 : 46 + (i % 2) * 14} height={i === 0 ? 14 : 8} rx={4} fill={i === 0 ? RED : '#4A6A8A'} opacity={i === 0 ? 1 : 0.7} />)}</g>
);
const Sofa: React.FC<{front: boolean}> = ({front}) => (front
  ? <g stroke={INK} strokeWidth={8} strokeLinejoin="round">
    <rect x={SX - 200} y={SY - 140} width={400} height={120} rx={22} fill="#C2564A" />
    <rect x={SX - 230} y={SY - 230} width={60} height={230} rx={26} fill="#B04A40" />
    <rect x={SX + 170} y={SY - 230} width={60} height={230} rx={26} fill="#B04A40" />
    <path d={`M ${SX - 190} ${SY - 4} L ${SX - 196} ${SY + 40} M ${SX + 190} ${SY - 4} L ${SX + 196} ${SY + 40}`} strokeWidth={14} strokeLinecap="round" fill="none" />
  </g>
  : <rect x={SX - 210} y={SY - 400} width={420} height={280} rx={36} fill="#B04A40" stroke={INK} strokeWidth={8} />);
const Home: React.FC<{t: number; b0: number; part: 4 | 5}> = ({t, b0, part}) => {
  const T0 = (i: number) => wi(i) - b0;
  const eLook = T0(37), eStuck = T0(40), eScreen = T0(45), eSnatch = T0(50);
  const look = part === 5 ? 1 : easeInOut(seg(t, eLook - 0.1, eLook + 0.25));
  const [px, py] = sonPhoneXY();
  // حمادة's arms / face
  let r: ArmT = {tx: 240, ty: 250}, face: HFaceT = 'neutral', hl = 0.6;
  if (part === 4) { const k = easeInOut(seg(t, eLook - 0.1, eLook + 0.3)); r = {tx: lerp(240, 236, k), ty: lerp(250, 400, k)}; face = t > eLook ? 'worried' : 'neutral'; hl = lerp(0.6, 1, k); }
  const snatch = part === 5 ? easeInOut(seg(t, eSnatch - 0.05, eSnatch + 0.22)) : 0;
  if (part === 5) {
    const point = easeOut(seg(t, eScreen - 0.25, eScreen + 0.05));
    const tx = (px - HX) / (HH / 700) + 150, ty = (py - HY) / (HH / 700);
    r = {tx: lerp(236, tx, point), ty: lerp(400, ty, point)};
    if (snatch > 0) r = {tx: lerp(tx, 250, snatch), ty: lerp(ty, 300, snatch)};
    face = 'neutral'; hl = 1;
  }
  const [hx, hy] = hamadaHand(HX, HY, HH, r);
  const sonHas = snatch <= 0;
  const red = part === 5 ? seg(t, eScreen, eScreen + 0.15) * (1 - seg(t, eSnatch, eSnatch + 0.2)) : 0;
  const stuck = part === 4 ? seg(t, eStuck - 0.1, eStuck + 0.2) : sonHas ? 1 : 0;
  const glow = 0.8 + 0.6 * stuck * (0.5 + 0.5 * Math.sin(t * 7));
  // the phone in his hand (part 4: his own; part 5: the son's, once snatched)
  const hPhone = part === 4 || snatch > 0;
  const php = part === 5 ? [lerp(px, hx, snatch), lerp(py, hy - 30, snatch)] : [hx, hy - 40];
  return (
    <Scene bg={ROOM}>
      {/* a plain window on the wall */}
      <g transform="translate(540 230)"><rect x={-120} y={-100} width={240} height={190} rx={8} fill="#CFE9F7" stroke={INK} strokeWidth={8} /><path d="M 0 -100 L 0 90 M -120 -5 L 120 -5" stroke={INK} strokeWidth={7} /></g>
      <Sofa front={false} />
      <Son x={SX} y={SY} s={SS} arms={sonHas ? 'phone' : 'down'} ti={t} glow={sonHas ? glow : 0} mood={sonHas ? (stuck > 0.5 ? 'stuck' : 'smile') : 'sad'} lean={part === 4 ? 8 * stuck : sonHas ? 8 : 0} />
      {red > 0 && <circle cx={px} cy={py} r={70} fill={RED} opacity={0.35 * red} />}
      {red > 0 && <rect x={px - 17} y={py - 32} width={34} height={64} rx={3} fill={RED} opacity={0.75 * red} />}
      {stuck > 0 && sonHas && [0, 1, 2].map((i) => <path key={i} d={`M ${SX - 70 + i * 6} ${py - 150 + i * 30} q 12 -10 24 0`} stroke="#5FD2F0" strokeWidth={6} fill="none" strokeLinecap="round" opacity={stuck * (0.5 + 0.5 * Math.sin(t * 9 + i))} />)}
      <Sofa front />
      <Hamada x={HX} y={HY} h={HH} t={t} face={face} r={r} id={`h${part}`} look={hl} />
      {hPhone && <Phone x={php[0]} y={php[1]} s={part === 4 ? 0.85 : lerp(0.42 * SS, 0.85, snatch)} rot={-8} glow={part === 4 ? 0.4 : 0}>{part === 4 && <Headline />}</Phone>}
    </Scene>
  );
};
const B3: React.FC<BoardProps> = ({t, b0}) => <Home t={t} b0={b0} part={4} />;
const B4: React.FC<BoardProps> = ({t, b0}) => <Home t={t} b0={b0} part={5} />;

// ================================================================== 6 — a big red ✗ hovers over the phone; on "مش هي الحكاية كلها" it cracks and falls in two pieces, leaving a big yellow "؟"
const BigX: React.FC = () => (
  <g>
    <path d="M -150 -150 L 150 150 M 150 -150 L -150 150" stroke={INK} strokeWidth={84} strokeLinecap="round" />
    <path d="M -150 -150 L 150 150 M 150 -150 L -150 150" stroke={RED} strokeWidth={60} strokeLinecap="round" />
  </g>
);
const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eCrack = wi(61) - b0;
  const hov = Math.sin(t * 3) * 12;
  const fall = seg(t, eCrack + 0.06, eCrack + 0.7);
  const q = popIn(t - eCrack - 0.08, 0.3);
  return (
    <Scene bg={PAPER}>
      <defs>
        <clipPath id="b5l"><path d="M -400 -400 L 6 -400 L -18 -60 L 20 20 L -10 120 L 6 400 L -400 400 Z" /></clipPath>
        <clipPath id="b5r"><path d="M 400 -400 L 6 -400 L -18 -60 L 20 20 L -10 120 L 6 400 L 400 400 Z" /></clipPath>
      </defs>
      <Phone x={540} y={590} s={2.4 * (1 - 0.15 * q / 1.1)} glow={0.7} />
      {fall < 1 && [['b5l', -1], ['b5r', 1]].map(([id, sd]) => (
        <g key={id as string} transform={`translate(${540 + (sd as number) * 120 * fall} ${500 + hov * (1 - fall) + 900 * easeIn(fall)}) rotate(${(sd as number) * 50 * fall})`} opacity={1 - seg(fall, 0.7, 1)}>
          <g clipPath={`url(#${id})`}><BigX /></g>
        </g>
      ))}
      {t > eCrack - 0.02 && t < eCrack + 0.2 && <path d="M 546 100 L 522 440 L 560 520 L 530 620 L 546 900" transform="translate(0 0)" stroke="#fff" strokeWidth={10} fill="none" opacity={1 - seg(t, eCrack + 0.05, eCrack + 0.2)} />}
      <BigQ x={540} y={540} s={q} size={520} />
    </Scene>
  );
};

// ================================================================== 7 — Korea: map outline + capital dot + label; on "تسعتاشر سنة" ten young men; on "نظرهم ضعيف" glasses pop on 9 of them
const KOREA_PTS: [number, number][] = [[70, 0], [150, 10], [205, 40], [240, 95], [262, 170], [276, 250], [266, 320], [236, 378], [188, 404], [130, 420], [82, 402], [42, 412], [18, 370], [40, 330], [14, 290], [36, 250], [8, 210], [40, 170], [24, 122], [56, 88], [38, 48]];
const KoreaMap: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M ${KOREA_PTS.map((p) => p.join(' ')).join(' L ')} Z`} fill="#BFE3C0" stroke={INK} strokeWidth={8} strokeLinejoin="round" transform="translate(-140 -210)" />
    <g transform="translate(-48 -92)">
      <circle r={22 + 10 * (0.5 + 0.5 * Math.sin(t * 5))} fill={RED} opacity={0.25} />
      <circle r={17} fill={RED} stroke={INK} strokeWidth={5} />
    </g>
  </g>
));
const MEN_POS = Array.from({length: 10}, (_, i) => ({x: 150 + (i % 5) * 195, y: i < 5 ? 640 : 860}));
const MEN_ORDER = [2, 7, 0, 5, 9, 3, 1, 8, 4]; // glasses order; man 6 keeps his eyes
const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eMen = wi(72) - b0, eGl = wi(76) - b0;
  const m = popIn(t + 0.1); // the map is already ~85% in on the board's first frame (never an empty board)
  return (
    <Scene bg={PAPER}>
      <KoreaMap x={430} y={262} s={m * 1.02} t={t} />
      <Label x={800} y={200} s={popIn(t - 0.25)} text="كوريا" w={230} size={62} />
      {MEN_POS.map((p, i) => {
        const k = MEN_ORDER.indexOf(i);
        return <FaceIco key={i} x={p.x} y={p.y} r={58} lk={KOREA[i]} t={t} seed={i + 20} s={popIn(t - eMen - (i % 5) * 0.05 - (i < 5 ? 0 : 0.12))}
          gdt={k >= 0 ? t - eGl - k * 0.09 : undefined} mood="neutral" />;
      })}
    </Scene>
  );
};

// ================================================================== 8 — the mystery: the crowd and the Korea men side by side, one big "؟" pulsing between them; nothing else moves in the pause
const SMALL_POS = (left: boolean) => Array.from({length: 6}, (_, i) => ({x: (left ? 130 : 730) + (i % 3) * 110, y: i < 3 ? 470 : 650}));
export const B7: React.FC<BoardProps & {tq?: number}> = ({t, b0, tq = t}) => {
  const eQ = wi(81) - b0;
  return (
    <Scene bg={PAPER}>
      {SMALL_POS(true).map((p, i) => <FaceIco key={`c${i}`} x={p.x} y={p.y} r={44} lk={CROWD[i]} t={0} seed={i} s={popIn(t + 0.1 - i * 0.04)} gdt={i % 2 === 0 ? 5 : undefined} />)}
      {SMALL_POS(false).map((p, i) => <FaceIco key={`k${i}`} x={p.x} y={p.y} r={44} lk={KOREA[i]} t={0} seed={i + 20} s={popIn(t + 0.06 - i * 0.04)} gdt={5} mood="neutral" />)}
      <g transform={`translate(540 560) scale(${popIn(t - eQ) * (1 + 0.08 * Math.sin(tq * 7))})`}><BigQ x={0} y={0} s={1} size={380} /></g>
    </Scene>
  );
};

// ================================================================== 9 — inside all day: the young men at desks with books (small windows); on "نور الشمس" a sun outside, its rays stop at the wall
const Student: React.FC<{x: number; y: number; lk: Look; t: number; seed: number; flip: number}> = ({x, y, lk, t, seed, flip}) => (
  <g>
    <FaceIco x={x} y={y} r={60} lk={lk} t={t} seed={seed} gdt={5} mood="down" />
    {/* desk + open book */}
    <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
      <rect x={x - 130} y={y + 108} width={260} height={30} rx={8} fill="#B9814F" />
      <path d={`M ${x - 110} ${y + 138} L ${x - 110} ${y + 300} M ${x + 110} ${y + 138} L ${x + 110} ${y + 300}`} strokeWidth={12} strokeLinecap="round" fill="none" />
      <path d={`M ${x} ${y + 100} L ${x - 88} ${y + 86} L ${x - 88} ${y + 112} L ${x} ${y + 118} Z`} fill="#fff" />
      <path d={`M ${x} ${y + 100} L ${x + 88} ${y + 86} L ${x + 88} ${y + 112} L ${x} ${y + 118} Z`} fill="#fff" />
      {flip > 0 && flip < 1 && <path d={`M ${x} ${y + 100} L ${x + 88 * Math.cos(Math.PI * flip)} ${y + 86 - 50 * Math.sin(Math.PI * flip)} L ${x + 88 * Math.cos(Math.PI * flip)} ${y + 112 - 50 * Math.sin(Math.PI * flip)} L ${x} ${y + 118} Z`} fill="#F4F0E6" />}
    </g>
  </g>
);
const WALL_X = 790;
const B8: React.FC<BoardProps> = ({t, b0}) => {
  const eStudy = wi(88) - b0, eSun = wi(89) - b0;
  const sun = easeOut(seg(t, eSun - 0.1, eSun + 0.4));
  const sky = `rgb(${lerp(92, 255, sun)},${lerp(104, 226, sun)},${lerp(128, 150, sun)})`;
  const ray = easeOut(seg(t, eSun + 0.15, eSun + 0.6));
  const SUNX = 960, SUNY = 210;
  return (
    <Scene bg={PAPER}>
      {/* outside */}
      <rect x={WALL_X} y={60} width={300} height={880} fill={sky} />
      <rect x={WALL_X} y={830} width={300} height={110} fill="#7CC46A" opacity={0.4 + 0.6 * sun} />
      <Sun x={SUNX} y={SUNY} r={62} t={t} s={popIn(t - eSun, 0.35)} />
      {/* rays: from the sun toward the room, stopping at the outer face of the wall */}
      {ray > 0 && [380, 520, 660, 800].map((yy, i) => {
        const x1 = lerp(SUNX - 70, WALL_X + 30, ray), y1 = lerp(SUNY + 40, yy, ray);
        return <g key={i}>
          <path d={`M ${SUNX - 60} ${SUNY + 40} L ${x1} ${y1}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d={`M ${SUNX - 60} ${SUNY + 40} L ${x1} ${y1}`} stroke="#FF9F1C" strokeWidth={13} strokeLinecap="round" />
          {ray >= 1 && <path d={`M ${WALL_X + 30} ${yy - 22} L ${WALL_X + 48} ${yy} L ${WALL_X + 30} ${yy + 22}`} stroke="#FFB52E" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 8 + i)} />}
        </g>;
      })}
      {/* the room (cut-away): back wall, floor, two small windows; it stays in cool shade */}
      <rect x={40} y={60} width={WALL_X - 40} height={880} fill="#E7DFCE" />
      <rect x={40} y={800} width={WALL_X - 40} height={140} fill="#CDB896" />
      {[210, 560].map((x) => <g key={x}><rect x={x - 55} y={170} width={110} height={90} rx={6} fill={sky} stroke={INK} strokeWidth={7} /><path d={`M ${x} 170 L ${x} 260`} stroke={INK} strokeWidth={6} /></g>)}
      {[180, 415, 650].map((x, i) => <Student key={x} x={x} y={500} lk={KOREA[[2, 5, 7][i]]} t={t} seed={30 + i}
        flip={seg(t, eStudy + 0.1 * i, eStudy + 0.35 + 0.1 * i) + seg(t, 2.8 + 0.3 * i, 3.05 + 0.3 * i)} />)}
      <rect x={40} y={60} width={WALL_X - 40} height={880} fill="#3B5A8A" opacity={0.12} />
      <rect x={40} y={60} width={WALL_X - 40} height={880} fill="none" stroke={INK} strokeWidth={9} />
      <rect x={WALL_X - 10} y={60} width={30} height={880} fill="#B8AD98" stroke={INK} strokeWidth={8} />
      <path d={`M 30 940 L 1060 940`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    </Scene>
  );
};

// ================================================================== 10 — ANSWER: the eye cross-section. Grows on "لسه بتكبر"; day light enters on "نور النهار" and lands EXACTLY on
// the back wall; on "بتطول لقدام" the eyeball stretches front-to-back into an egg (elastic), an egg appears beside it on "زي البيضة";
// on "الصورة ما بتقعش في مكانها" the light focuses IN FRONT of the back wall (focus stays where the old wall was) and the small picture on the wall blurs.
// The lens / cornea stays at the front (left) in both.
const EYE = {cx: 390, cy: 590, R: 320, L: 205}; // R = round radius, L = extra length of the long eye (back moves right)
const eyePath = (R: number, L: number) => {
  // front half = circle (left), back half = ellipse with x-radius R + L (right)
  const {cx, cy} = EYE;
  const ry = R * (1 - 0.06 * L / EYE.L);
  return `M ${cx} ${cy - R} A ${R} ${R} 0 0 0 ${cx} ${cy + R} A ${R + L} ${ry} 0 0 0 ${cx} ${cy - R} Z`;
};
const Tree: React.FC<{x: number; y: number; s: number; blur: number}> = ({x, y, s, blur}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter={blur > 0.01 ? 'url(#b9blur)' : undefined}>
    <defs><filter id="b9blur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation={blur * 9} /></filter></defs>
    <rect x={-7} y={0} width={14} height={36} fill="#8A5A33" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-8} r={28} fill="#4CAF50" stroke={INK} strokeWidth={5} />
  </g>
);
const Egg: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(90)`}>
    <path d="M 0 -95 C 52 -95 74 -10 74 28 C 74 74 40 98 0 98 C -40 98 -74 74 -74 28 C -74 -10 -52 -95 0 -95 Z" fill="#FFF7E6" stroke={INK} strokeWidth={8} />
    <path d="M -30 -50 Q -44 -20 -46 10" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>
));
const B9: React.FC<BoardProps> = ({t, b0}) => {
  const eGrow = wi(95) - b0, eLight = wi(99) - b0, eLong = wi(102) - b0, eEgg = wi(104) - b0, ePic = wi(106) - b0;
  const grow = 0.84 + 0.16 * easeOut(seg(t, eGrow, eGrow + 0.7)) + 0.012 * Math.sin(t * 2.4);
  const st = t < eLong ? 0 : clamp(easeOut(seg(t, eLong, eLong + 0.32)) + 0.14 * wobble(t - eLong - 0.32, 2.4, 4.5), 0, 1.12);
  const L = EYE.L * st;
  const R = EYE.R;
  const {cx, cy} = EYE;
  const light = easeOut(seg(t, eLight - 0.05, eLight + 0.5));
  const blur = easeInOut(seg(t, ePic, ePic + 0.5));
  const LENS_X = cx - R + 74;
  const FX = cx + R - 12, backX = cx + R + L; // focus = ON the round eye's back wall (inside the wall band)
  const rays = [-150, 0, 150];
  return (
    <Scene bg={PAPER}>
      <Sun x={100} y={130} r={50} t={t} s={popIn(t - eLight + 0.2, 0.3)} />
      <Egg x={880} y={140} s={popIn(t - eEgg, 0.3) * 0.85} />
      <g transform={`translate(${cx - R} ${cy}) scale(${grow}) translate(${-(cx - R)} ${-cy})`}>
        {/* eyeball (sclera), the back wall (retina band), the picture on it */}
        <path d={eyePath(R, L)} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
        <clipPath id="b9c"><path d={eyePath(R, L)} /></clipPath>
        <g clipPath="url(#b9c)">
          <path d={eyePath(R, L)} fill="none" stroke="#F4B183" strokeWidth={50} transform={`translate(${-4} 0)`} opacity={0.9} />
          <rect x={cx - R - 20} y={cy - R - 20} width={R + 20} height={2 * R + 40} fill="#fff" />
        </g>
        <path d={eyePath(R, L)} fill="none" stroke={INK} strokeWidth={10} />
        {/* cornea bulge + iris + lens at the front */}
        <path d={`M ${cx - R + 34} ${cy - 150} Q ${cx - R - 86} ${cy} ${cx - R + 34} ${cy + 150}`} fill="#E3F4FF" stroke={INK} strokeWidth={8} />
        <path d={`M ${cx - R + 40} ${cy - 185} L ${cx - R + 40} ${cy - 78} M ${cx - R + 40} ${cy + 78} L ${cx - R + 40} ${cy + 185}`} stroke="#3A7BD5" strokeWidth={20} strokeLinecap="round" />
        <ellipse cx={LENS_X} cy={cy} rx={38} ry={92} fill="#FFF1C9" stroke={INK} strokeWidth={7} />
        <Tree x={backX - 52} y={cy - 4} s={1.3} blur={blur} />
        {/* day light: three parallel rays into the lens, then converging on the focus F; past F they spread to the (moved) back wall */}
        {light > 0 && rays.map((dy, i) => {
          const x0 = 40, ax = LENS_X;
          const d1 = `M ${x0} ${cy + dy} L ${ax} ${cy + dy}`;
          const ex = backX - 12, ey = cy + (-dy) * ((ex - FX) / (FX - ax)); // straight line through F, on to the (moved) wall
          const d2 = `M ${ax} ${cy + dy} L ${FX} ${cy} L ${ex} ${ey}`;
          return <g key={i} opacity={light}>
            <path d={d1} stroke={SUN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp(light * 2)} 1`} />
            <path d={d2} stroke={SUN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" pathLength={1} strokeDasharray={`${clamp(light * 2 - 1)} 1`} />
          </g>;
        })}
        {light >= 1 && <g transform={`translate(${FX} ${cy})`}><circle r={14 + 3 * Math.sin(t * 8)} fill={YEL} stroke={INK} strokeWidth={5} /></g>}
      </g>
    </Scene>
  );
};

// ================================================================== 11 — Taiwan: map + label, a school and a sunny yard; kids run out on "تطلع الأطفال بره", "٢ ساعة" on "ساعتين",
// on "بدأت تنزل" a line arrow bends down + green ✔
const TAIWAN = 'M 92 0 C 130 10 150 60 148 110 C 146 170 124 230 96 280 C 82 304 66 318 52 310 C 34 296 22 250 18 200 C 14 140 30 80 52 40 C 62 20 76 2 92 0 Z';
const KIDS: {shirt: string; dx: number; ph: number}[] = [
  {shirt: '#E84A5F', dx: 600, ph: 0.1}, {shirt: '#4A90E2', dx: 760, ph: 0.5}, {shirt: '#F6BD60', dx: 910, ph: 0.3}, {shirt: '#9B5DE5', dx: 680, ph: 0.8}, {shirt: '#2EC4B6', dx: 840, ph: 0.65},
];
const B10: React.FC<BoardProps> = ({t, b0}) => {
  const eOut = wi(115) - b0, eTwo = wi(118) - b0, eDown = wi(122) - b0;
  const clk = popIn(t - eTwo) * (1 - seg(t, eDown - 0.5, eDown - 0.3));
  const chart = easeOut(seg(t, eDown - 0.35, eDown + 0.1));
  const draw = seg(t, eDown - 0.2, eDown + 0.55);
  return (
    <Scene bg="linear-gradient(180deg,#E3F3FC 0%,#F7FBFD 60%,#FFFDF8 100%)">
      <g transform={`translate(70 70) scale(${popIn(t) * 0.9})`}><path d={TAIWAN} fill="#BFE3C0" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
      <Label x={160} y={400} s={popIn(t - 0.2)} text="تايوان" w={240} size={58} />
      <Sun x={900} y={170} r={92} t={t} s={popIn(t - 0.15, 0.35)} />
      {/* ground + yard */}
      <rect x={0} y={880} width={1080} height={320} fill="#86C96F" />
      <path d="M 0 880 L 1080 880" stroke={INK} strokeWidth={8} />
      {/* school building (plain, no name) */}
      <g stroke={INK} strokeWidth={8} strokeLinejoin="round">
        <rect x={60} y={520} width={400} height={360} fill="#F4E3C3" />
        <path d="M 40 530 L 260 440 L 480 530 Z" fill="#C9653F" />
        <rect x={190} y={470} width={140} height={36} rx={8} fill="#fff" />
        {[[100, 580], [220, 580], [340, 580], [100, 690], [340, 690]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width={80} height={70} rx={6} fill="#CFE9F7" />)}
        <rect x={220} y={740} width={80} height={140} rx={6} fill="#8A5A33" />
      </g>
      {KIDS.map((k, i) => {
        const go = easeInOut(seg(t, eOut + i * 0.12, eOut + 0.9 + i * 0.12));
        if (go <= 0) return null;
        const x = lerp(260, k.dx, go) + (go >= 1 ? 30 * Math.sin(t * 2 + i) : 0);
        return <Son key={i} x={x} y={890 + (i % 2) * 40} s={1.25} arms="run" ti={t + k.ph} glow={0} mood="smile" shirt={k.shirt} g={0.25} />;
      })}
      <Clock2 x={560} y={200} s={clk} t={t} />
      {chart > 0 && <g transform={`translate(560 230) scale(${chart}) translate(-560 -230)`}>
        <rect x={380} y={70} width={360} height={320} rx={22} fill="#fff" stroke={INK} strokeWidth={8} />
        <path d="M 420 110 L 420 350 L 710 350" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M 430 320 Q 520 290 560 190 Q 600 150 640 250 L 690 320" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1`} />
        {draw >= 1 && <path d="M 664 318 L 696 330 L 694 296" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </g>}
      <Check x={735} y={95} s={popIn(t - eDown - 0.55)} r={46} />
    </Scene>
  );
};

// ================================================================== 12 — حمادة gives the phone back, then points outside; the son runs out into the sun with a ball on "انزل العب تحت";
// a small "٢ ساعة" clock pops on the last "ساعتين". حمادة proud.
const H2X = 260, H2Y = 210, H2H = 740;
const B11: React.FC<BoardProps> = ({t, b0}) => {
  const eBack = wi(125) - b0, ePoint = wi(128) - b0, eRun = wi(131) - b0, eTwo = wi(134) - b0;
  const give = easeInOut(seg(t, eBack - 0.05, eBack + 0.35));
  const point = easeOut(seg(t, ePoint - 0.1, ePoint + 0.25));
  const run = easeInOut(seg(t, eRun - 0.05, eRun + 0.9));
  let r: ArmT = {tx: 250, ty: 330};
  if (give > 0) r = {tx: lerp(250, 330, give), ty: lerp(330, 420, give) - 40 * Math.sin(give * Math.PI)};
  if (point > 0) r = {tx: lerp(330, 430, point), ty: lerp(420, 110, point)};
  const [hx, hy] = hamadaHand(H2X, H2Y, H2H, r);
  const sonX = lerp(470, 900, run);
  const sonArms: KidArms = run > 0 ? 'run' : give >= 1 ? 'phone' : 'down';
  const ballX = sonX + 70, ballY = 930 - Math.abs(Math.sin((t - eRun) * 6)) * 70;
  return (
    <Scene bg={PAPER}>
      {/* outside (right): sky, sun, grass */}
      <rect x={620} y={40} width={460} height={900} fill="#DFF1FB" />
      <rect x={620} y={860} width={460} height={340} fill="#86C96F" />
      <Sun x={930} y={190} r={80} t={t} s={1} />
      {/* inside (left): wall + floor; the open doorway */}
      <rect x={0} y={0} width={620} height={1200} fill="#F3E6CF" />
      <rect x={0} y={900} width={620} height={300} fill="#D9BE93" />
      <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
        <rect x={600} y={240} width={40} height={700} fill="#B9814F" />
        <path d={`M 640 260 L ${640 + 90 * (0.4 + 0.6 * point)} 300 L ${640 + 90 * (0.4 + 0.6 * point)} 900 L 640 930 Z`} fill="#9C6A3E" />
      </g>
      <Hamada x={H2X} y={H2Y} h={H2H} t={t} face={point > 0 || give >= 1 ? 'happy' : 'neutral'} r={r} id="h12" look={0.8} />
      {give < 1 && <Phone x={lerp(hx, 470, give)} y={lerp(hy - 30, 760, give)} s={0.8 - 0.25 * give} rot={-8} />}
      <Son x={sonX} y={940} s={2.0} arms={sonArms} ti={t} glow={sonArms === 'phone' ? 0.6 : 0} mood={give > 0.5 ? 'smile' : 'sad'} />
      {run > 0 && <g transform={`translate(${ballX} ${ballY})`}><Ball r={34} rot={t * 300} /></g>}
      <Clock2 x={870} y={420} s={popIn(t - eTwo) * 0.75} t={t} />
    </Scene>
  );
};

// ================================================================== 13 — a sun-hours bubble: small sun + big "؟" on "كام ساعة"; a comment icon on "اكتبهالي";
// "اشترك عشان الجاي" + a code bell in the top corner from "وإنت", gone at the end of this beat
const B12: React.FC<BoardProps> = ({t, b0, d}) => {
  const eSun = wi(138) - b0, eQ = wi(140) - b0, eC = wi(144) - b0;
  const label = popIn(t) * (1 - seg(t, d - 0.3, d - 0.08));
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(520 560) scale(${popIn(t + 0.1, 0.32)})`}>
        <path d="M -340 -300 Q -360 -300 -360 -280 L -360 240 Q -360 260 -340 260 L -80 260 L -150 360 L 20 260 L 340 260 Q 360 260 360 240 L 360 -280 Q 360 -300 340 -300 Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <Sun x={-200} y={-150} r={58} t={t} s={1 + 0.15 * wobble(t - eSun, 3, 6)} />
        <BigQ x={60} y={-10} s={popIn(t - eQ)} size={380} />
      </g>
      <g transform={`translate(860 900) scale(${popIn(t - eC)})`}>
        <path d="M -95 -70 Q -95 -90 -75 -90 L 75 -90 Q 95 -90 95 -70 L 95 30 Q 95 50 75 50 L -10 50 L -50 90 L -45 50 L -75 50 Q -95 50 -95 30 Z" fill="#2F9BE0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[-45, 0, 45].map((x) => <circle key={x} cx={x} cy={-20} r={13} fill="#fff" />)}
      </g>
      <g transform={`translate(760 70) scale(${label})`}>
        {label > 0 && <>
          <rect x={-290} y={-50} width={580} height={96} rx={48} fill={RED} stroke={INK} strokeWidth={7} />
          <T x={-40} y={-2} size={50} color="#fff">اشترك عشان الجاي</T>
          <Bell x={230} y={-4} s={0.8} t={t} />
        </>}
      </g>
    </Scene>
  );
};

// ================================================================== 14 — a phone slides in, a send arrow flies to a dad-and-mom icon on "ابعت الفيديو ده"; next to them a house with the son behind a window
const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eSend = wi(146) - b0, eKid = wi(152) - b0;
  const ph = easeOut(seg(t, -0.1, 0.35));
  const fly = easeInOut(seg(t, eSend, eSend + 0.55));
  const g = sonGeo();
  return (
    <Scene bg={PAPER}>
      <Phone x={lerp(-200, 230, ph)} y={560} s={2.1} glow={0.4} screen="#DDF3FF">
        <path d="M -14 -22 L 20 0 L -14 22 Z" fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </Phone>
      <SendArrow x={lerp(360, 640, fly)} y={lerp(420, 300, fly) - Math.sin(fly * Math.PI) * 120} s={(t > eSend ? 1 : 0) * (1 - seg(fly, 0.9, 1))} rot={-14} />
      <g transform={`translate(800 290) scale(${popIn(t - 0.3)})`}>
        <circle r={190} fill="#EAF6EE" stroke={INK} strokeWidth={8} />
        <Portrait x={-78} y={20} s={1.0} v="mom" t={t} />
        <Portrait x={78} y={14} s={1.05} v="dad" t={t} />
      </g>
      {fly >= 1 && <Check x={960} y={130} s={popIn(t - eSend - 0.55)} r={40} />}
      {/* the house; the son inside behind the window */}
      <g transform={`translate(0 ${lerp(300, 0, easeOut(seg(t, 0.2, 0.6)))})`}>
        <g stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <path d="M 600 660 L 800 540 L 1000 660 Z" fill="#C9653F" />
          <rect x={630} y={650} width={340} height={300} fill="#F4E3C3" />
          <rect x={860} y={790} width={80} height={160} rx={6} fill="#8A5A33" />
        </g>
        <clipPath id="b13w"><rect x={660} y={700} width={170} height={150} rx={6} /></clipPath>
        <rect x={660} y={700} width={170} height={150} rx={6} fill="#CFE9F7" />
        <g clipPath="url(#b13w)"><Son x={745} y={775 + (g.leg + g.body + g.hr * 0.95) * 1.3} s={1.3} arms="down" mood={t > eKid ? 'sad' : 'smile'} glow={0} /></g>
        <rect x={660} y={700} width={170} height={150} rx={6} fill="none" stroke={INK} strokeWidth={8} />
        <path d="M 745 700 L 745 850" stroke={INK} strokeWidth={6} />
      </g>
    </Scene>
  );
};

// ================================================================== 15 — the ending: back to the frame-0 drawing at full board size; the loop board takes over in the last 0.4 s
const B14: React.FC<BoardProps> = ({t}) => <HookBoard t={t} hk={0} />;

export const BOARDS_25: React.FC<BoardProps>[] = [B14, B1, B2, B3, B4, B5, B6, B7 as React.FC<BoardProps>, B8, B9, B10, B11, B12, B13, B14];
export {FaceIco, CROWD};
