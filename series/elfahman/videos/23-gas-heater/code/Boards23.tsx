// The boards of الفهمان #23 "الدش السخن في الشتا… ممكن يكون آخر دش!". NO generated pictures: حمادة is the SAME code drawing as videos #17-#22
// (imported unchanged from Boards17: `Hamada` with its face states; dizzy spirals, chattering teeth and the shower clip are overlays drawn on
// top of that same drawing). New and code-drawn here: THE CO GHOST (`Ghost`, one component reused in every beat: a soft see-through light-grey
// cloud puff, head size, two hollow white oval eyes, no mouth, slow wobble), THE FLAME (`FlameChar`: healthy = crisp blue, calm face; hungry =
// floppy yellow-orange, hungry face, coughs ghosts), the white wall gas water heater (no brand), the bathroom, the frosted window, the shower
// curtain, O2 bubbles, the meter, gas pipe + cylinder, the dropper bottle, eye/nose/tongue icons, blood cells with seats, the bedroom with a
// space heater, racket/ball/trophy, the guest house, the pool + pool heater, the phone. No brands, no logos, no person in beats 12/17/18.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). الفهمان's head covers about x 420..720, y > 990.
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from '../../../../../src/elfahman/lib/anim';
import {Scene} from '../../../../../src/elfahman/Boards14';
import {Cross, Glow, Hamada, QMark, T, YEL, RED, INK, stampK} from '../../../../../src/elfahman/Boards17';
import type {ArmT, Face} from '../../../../../src/elfahman/Boards17';
import WORDS from './gas.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const W = 1080;
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;
const GREEN = '#43C463';
const SKIN = '#C98D5E';
const BATH = 'linear-gradient(180deg,#EAF4F6 0%,#DDEDF0 60%,#CFE3E7 100%)';
const BATH_WARM = 'linear-gradient(180deg,#F6EBDD 0%,#F1E2CF 60%,#E9D6BF 100%)';
const LIGHT = 'linear-gradient(180deg,#FBF8F1 0%,#F4EFE4 100%)';
const NIGHT = 'linear-gradient(180deg,#141C33 0%,#1C2847 60%,#24335A 100%)';
const INSIDE = 'radial-gradient(ellipse at 50% 60%,#6B3A1E 0%,#3E2414 55%,#22140B 100%)';

// ================================================================== small helpers
const Check: React.FC<{x: number; y: number; s: number; r?: number}> = ({x, y, s, r = 44}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r} fill={GREEN} stroke={INK} strokeWidth={r * 0.16} />
    <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.36} L ${r * 0.5} ${-r * 0.38}`} stroke="#fff" strokeWidth={r * 0.24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
));
const Warn: React.FC<{x: number; y: number; s: number; r?: number}> = ({x, y, s, r = 50}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M 0 ${-r} L ${r * 1.1} ${r * 0.8} L ${-r * 1.1} ${r * 0.8} Z`} fill={RED} stroke={INK} strokeWidth={r * 0.16} strokeLinejoin="round" />
    <rect x={-r * 0.1} y={-r * 0.45} width={r * 0.2} height={r * 0.7} rx={r * 0.08} fill="#fff" />
    <circle cx={0} cy={r * 0.48} r={r * 0.12} fill="#fff" />
  </g>
));
const Tag: React.FC<{x: number; y: number; s: number; text: string; w: number; size?: number; bg?: string; color?: string}> = ({x, y, s, text, w, size = 54, bg = '#FFFDF6', color = RED}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2 + 6} y={-40} width={w} height={86} rx={20} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-46} width={w} height={86} rx={20} fill={bg} stroke={INK} strokeWidth={7} />
    <T x={0} y={-2} size={size} color={color}>{text}</T>
  </g>
));
const Steam: React.FC<{x: number; y: number; t: number; k?: number; o?: number; n?: number}> = ({x, y, t, k = 1, o = 0.75, n = 2}) => (o <= 0 ? null : (
  <g opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const ph = t * 1.6 + i * 1.9, dx = (i - (n - 1) / 2) * 60 * k;
      const a = 26 * Math.sin(ph) * k, b = 26 * Math.sin(ph + 1.7) * k;
      const rise = ((t * 0.35 + i * 0.37) % 1) * 30 * k;
      const dd = `M ${x + dx} ${y - rise} q ${a} ${-60 * k} 0 ${-120 * k} q ${b} ${-60 * k} 0 ${-120 * k} q ${-a} ${-50 * k} ${10 * k} ${-100 * k}`;
      return <g key={i} opacity={0.6 + 0.4 * Math.sin(ph * 0.7 + i)}>
        <path d={dd} stroke="#9FB2BD" strokeWidth={24 * k} fill="none" strokeLinecap="round" opacity={0.55} />
        <path d={dd} stroke="#fff" strokeWidth={14 * k} fill="none" strokeLinecap="round" />
      </g>;
    })}
  </g>
));
const Snowflake: React.FC<{x: number; y: number; r: number; rot?: number; o?: number}> = ({x, y, r, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    {[0, 60, 120].map((a) => <line key={a} x1={0} y1={-r} x2={0} y2={r} stroke="#fff" strokeWidth={r * 0.28} strokeLinecap="round" transform={`rotate(${a})`} />)}
  </g>
);
// white wall tiles
const Tiles: React.FC<{x?: number; y?: number; w?: number; h?: number; s?: number; c?: string; g?: string}> = ({x = -400, y = -400, w = 1880, h = 2000, s = 90, c = '#F7FBFC', g = '#C9DCE0'}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={c} />
    {Array.from({length: Math.ceil(h / s) + 1}, (_, r) => <line key={`r${r}`} x1={x} y1={y + r * s} x2={x + w} y2={y + r * s} stroke={g} strokeWidth={4} />)}
    {Array.from({length: Math.ceil(w / s) + 1}, (_, k) => <line key={`c${k}`} x1={x + k * s} y1={y} x2={x + k * s} y2={y + h} stroke={g} strokeWidth={4} />)}
  </g>
);

// ================================================================== THE CO GHOST (new, reused in every beat it appears)
// a soft see-through light-grey cloud puff, about head size (r ~ 70 at s = 1), two hollow white oval eyes, NO mouth; drifts with a gentle wobble.
export const Ghost: React.FC<{x: number; y: number; s: number; t: number; o?: number; ph?: number; look?: number}> = ({x, y, s, t, o = 1, ph = 0, look = 0}) => {
  if (s <= 0 || o <= 0) return null;
  const wy = Math.sin(t * 2.1 + ph) * 8, sx = 1 + 0.04 * Math.sin(t * 2.7 + ph), rot = 4 * Math.sin(t * 1.7 + ph);
  const puffs: [number, number, number][] = [[-42, 8, 40], [0, -22, 50], [42, 6, 40], [-18, 28, 38], [22, 30, 38], [-60, 30, 26], [62, 28, 26]];
  return (
    <g transform={`translate(${x} ${y + wy}) rotate(${rot}) scale(${s * sx} ${s})`} opacity={o}>
      <g opacity={0.82}>
        {puffs.map(([cx, cy, r], i) => <circle key={`o${i}`} cx={cx} cy={cy} r={r + 6} fill="#7E8791" />)}
        {puffs.map(([cx, cy, r], i) => <circle key={`f${i}`} cx={cx} cy={cy} r={r} fill="#C9CED4" />)}
        <ellipse cx={-14} cy={-26} rx={22} ry={12} fill="#E4E7EB" opacity={0.8} />
      </g>
      {[-1, 1].map((sd) => (
        <ellipse key={sd} cx={sd * 24 + look * 5} cy={4} rx={13} ry={19} fill="#59616B" stroke="#fff" strokeWidth={6} />
      ))}
    </g>
  );
};

// ================================================================== THE FLAME (healthy blue, calm / hungry yellow-orange, floppy)
// x, y = base centre; h = height at s = 1 ~ 220; hungry 0..1 morphs blue -> yellow-orange; cough 0..1 puffs the cheeks out
const mix = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], u)).toString(16).padStart(2, '0')).join('');
};
export const FlameChar: React.FC<{x: number; y: number; s: number; t: number; hungry?: number; cough?: number; face?: boolean; eat?: number}> = ({x, y, s, t, hungry = 0, cough = 0, face = true, eat = 0}) => {
  if (s <= 0) return null;
  const u = clamp(hungry);
  const flop = u * (18 * Math.sin(t * 5) + 10 * Math.sin(t * 8.3));
  const fl = (1 - u) * 4 * Math.sin(t * 13) + u * 8 * Math.sin(t * 7);
  const hh = 230 - u * 30 + fl;
  const out = mix('#1F6BFF', '#FF8A1E', u), mid = mix('#58A8FF', '#FFB52E', u), inn = mix('#D6F0FF', '#FFE873', u);
  const shape = (k: number) => {
    const w = 90 * k, h = hh * k;
    return `M ${-w} 0 Q ${-w * 1.05} ${-h * 0.45} ${-w * 0.35 + flop * k * 0.4} ${-h * 0.75} Q ${flop * k * 0.8} ${-h * 0.9} ${flop * k} ${-h} Q ${w * 0.25 + flop * k * 0.5} ${-h * 0.7} ${w * 0.6} ${-h * 0.5} Q ${w * 1.05} ${-h * 0.25} ${w} 0 Q 0 ${30 * k} ${-w} 0 Z`;
  };
  const fy = -70, mouthOpen = Math.max(eat, cough);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={shape(1.08)} fill={INK} />
      <path d={shape(1)} fill={out} />
      <path d={shape(0.72)} fill={mid} transform="translate(0 -6)" />
      <path d={shape(0.42)} fill={inn} transform="translate(0 -10)" />
      {face && <g transform={`translate(${flop * 0.25} ${fy})`}>
        {u < 0.5 ? <>
          {/* calm: happy closed eyes + small smile (open "o" while eating) */}
          {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 30 - 14} 0 Q ${sd * 30} -14 ${sd * 30 + 14} 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
          {mouthOpen > 0.1 ? <ellipse cx={0} cy={30} rx={12 + 8 * mouthOpen} ry={10 + 12 * mouthOpen} fill="#3A1A10" stroke={INK} strokeWidth={4} />
            : <path d="M -16 26 Q 0 40 16 26" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />}
        </> : <>
          {/* hungry: droopy half-lidded eyes, worried brows, open mouth (tongue) */}
          {[-1, 1].map((sd) => <g key={sd}>
            <ellipse cx={sd * 30} cy={0} rx={14} ry={16} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={sd * 30} cy={6} r={7} fill={INK} />
            <path d={`M ${sd * 30 - 16} -6 L ${sd * 30 + 16} -6 L ${sd * 30 + 16} -18 L ${sd * 30 - 16} -18 Z`} fill={out} />
            <path d={`M ${sd * 30 - 16} -6 L ${sd * 30 + 16} -6`} stroke={INK} strokeWidth={4} />
            <path d={`M ${sd * 14} -26 L ${sd * 44} -18`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </g>)}
          <ellipse cx={0} cy={34} rx={18 + 6 * cough} ry={14 + 10 * cough} fill="#3A1A10" stroke={INK} strokeWidth={4} />
          <ellipse cx={4} cy={42 + 4 * cough} rx={9} ry={6} fill="#FF6F7A" />
        </>}
      </g>}
    </g>
  );
};

// ================================================================== the white wall gas water heater (no brand)
// x = centre, y = top; w = width (h = 1.38 w). flame window centre at (x, y + 0.64 h), radius 0.17 w. hungry 0..1, on 0..1, knob angle deg.
export const heaterWin = (x: number, y: number, w: number) => ({cx: x, cy: y + 0.64 * 1.38 * w, r: 0.17 * w});
export const Heater: React.FC<{x: number; y: number; w: number; t: number; hungry?: number; on?: number; knob?: number; face?: boolean; cough?: number; glow?: number}> =
({x, y, w, t, hungry = 1, on = 1, knob = 0, face = false, cough = 0, glow = 1}) => {
  const h = 1.38 * w, k = w / 300;
  const win = heaterWin(x, y, w);
  return (
    <g>
      {/* pipes: gas (copper) + water (chrome) going down, flue cap on top */}
      <rect x={x - 0.22 * w} y={y + h - 10} width={0.07 * w} height={0.42 * w} fill="#C97B3A" stroke={INK} strokeWidth={5 * k} />
      <rect x={x + 0.14 * w} y={y + h - 10} width={0.07 * w} height={0.42 * w} fill="#B9C3CC" stroke={INK} strokeWidth={5 * k} />
      <rect x={x - 0.025 * w} y={y + h - 10} width={0.06 * w} height={0.3 * w} fill="#B9C3CC" stroke={INK} strokeWidth={5 * k} />
      <rect x={x - 0.14 * w} y={y - 0.12 * w} width={0.28 * w} height={0.14 * w} rx={6 * k} fill="#D7DDE2" stroke={INK} strokeWidth={6 * k} />
      {/* body */}
      <rect x={x - w / 2 + 8 * k} y={y + 10 * k} width={w} height={h} rx={26 * k} fill="#000" opacity={0.18} />
      <rect x={x - w / 2} y={y} width={w} height={h} rx={26 * k} fill="#F6F8F9" stroke={INK} strokeWidth={8 * k} />
      <rect x={x - w / 2 + 14 * k} y={y + 14 * k} width={w * 0.16} height={h - 28 * k} rx={12 * k} fill="#FFFFFF" opacity={0.8} />
      <rect x={x + w / 2 - 34 * k} y={y + 20 * k} width={16 * k} height={h - 40 * k} rx={8 * k} fill="#DCE3E8" />
      {/* vent slots */}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={x - 0.3 * w} y={y + 0.08 * h + i * 0.045 * h} width={0.6 * w} height={0.02 * h} rx={4 * k} fill="#C3CCD3" />)}
      {/* flame window */}
      <circle cx={win.cx} cy={win.cy} r={win.r + 12 * k} fill="#C3CCD3" stroke={INK} strokeWidth={6 * k} />
      <circle cx={win.cx} cy={win.cy} r={win.r} fill="#1B1210" stroke={INK} strokeWidth={5 * k} />
      {on > 0 && <g opacity={on}>
        <Glow x={win.cx} y={win.cy} r={win.r * 1.6 * glow} c={hungry > 0.5 ? '#FFB347' : '#7FB8FF'} o={0.35 * on} id={`hw${Math.round(x)}${Math.round(y)}`} />
        <clipPath id={`hc${Math.round(x)}${Math.round(y)}`}><circle cx={win.cx} cy={win.cy} r={win.r - 3 * k} /></clipPath>
        <g clipPath={`url(#hc${Math.round(x)}${Math.round(y)})`}>
          <FlameChar x={win.cx} y={win.cy + win.r * 0.75} s={(win.r / 150) * on} t={t} hungry={hungry} face={face} cough={cough} />
        </g>
      </g>}
      <circle cx={win.cx - win.r * 0.35} cy={win.cy - win.r * 0.4} r={win.r * 0.18} fill="#fff" opacity={0.25} />
      {/* knob */}
      <g transform={`translate(${x + 0.3 * w} ${y + 0.9 * h}) rotate(${knob})`}>
        <circle r={0.075 * w} fill="#DCE3E8" stroke={INK} strokeWidth={6 * k} />
        <rect x={-0.014 * w} y={-0.065 * w} width={0.028 * w} height={0.06 * w} rx={3 * k} fill={INK} />
      </g>
      <circle cx={x - 0.3 * w} cy={y + 0.9 * h} r={0.03 * w} fill={on > 0.5 ? (hungry > 0.5 ? '#FF8A1E' : '#3FD36B') : '#7A8590'} stroke={INK} strokeWidth={4 * k} />
    </g>
  );
};

// ================================================================== bathroom parts
// small frosted window: x, y = top-left, w x h; open 0..1 swings the pane on its left hinge; snow outside
const FrostWindow: React.FC<{x: number; y: number; w: number; h: number; t: number; open?: number; lock?: number; bounce?: number; id: string}> = ({x, y, w, h, t, open = 0, lock = 0, bounce = -1, id}) => {
  const ang = open * 72;
  return (
    <g>
      <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx={10} fill="#E3D3BC" stroke={INK} strokeWidth={8} />
      <clipPath id={`fw${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath={`url(#fw${id})`}>
        <rect x={x} y={y} width={w} height={h} fill="#3C4F73" />
        {Array.from({length: 14}, (_, i) => {
          const sp = 0.35 + rand(i * 5 + 1) * 0.35, u = (t * sp + rand(i * 3 + 2)) % 1;
          return <Snowflake key={i} x={x + rand(i * 7 + 3) * w + 10 * Math.sin(t * 2 + i)} y={y - 20 + u * (h + 40)} r={7 + rand(i) * 6} rot={t * 40 + i * 20} />;
        })}
      </g>
      {/* the pane (frosted glass), swinging inward on the left hinge */}
      <g transform={`translate(${x} ${y}) scale(${Math.cos((ang * Math.PI) / 180)} 1)`}>
        <rect x={0} y={0} width={w} height={h} fill="#DCEAF2" opacity={0.86} stroke={INK} strokeWidth={7} />
        {Array.from({length: 9}, (_, i) => <circle key={i} cx={rand(i * 11 + 4) * w} cy={rand(i * 13 + 5) * h} r={10 + rand(i) * 18} fill="#fff" opacity={0.5} />)}
        <line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke={INK} strokeWidth={6} />
        <rect x={w - 30} y={h / 2 - 22} width={14} height={44} rx={6} fill="#9AA6AF" stroke={INK} strokeWidth={4} />
      </g>
      {/* snowflakes bouncing off the glass */}
      {bounce >= 0 && bounce < 1 && [0, 1, 2, 3, 4].map((i) => {
        const bx = x + w * (0.2 + 0.15 * i), by = y + h * (0.3 + 0.1 * (i % 3));
        const u = easeOut(bounce);
        return <Snowflake key={`b${i}`} x={bx - 30 * u * (i % 2 ? 1 : -1)} y={by - 60 * Math.sin(u * Math.PI)} r={14} rot={i * 30 + u * 200} o={1 - bounce} />;
      })}
      {lock > 0 && <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${lock})`}>
        <path d="M -26 -6 L -26 -30 Q -26 -56 0 -56 Q 26 -56 26 -30 L 26 -6" stroke={INK} strokeWidth={12} fill="none" />
        <rect x={-42} y={-10} width={84} height={70} rx={12} fill={YEL} stroke={INK} strokeWidth={7} />
        <circle cx={0} cy={22} r={9} fill={INK} />
      </g>}
    </g>
  );
};
// shower curtain: rod at y, from x0 to x1, curtain down to y1; wob 0..1 bulges it at knee height (kneeY)
const Curtain: React.FC<{x0: number; x1: number; y: number; y1: number; t: number; wob?: number; kneeY?: number; id: string}> = ({x0, x1, y, y1, t, wob = 0, kneeY, id}) => {
  const n = 7, fw = (x1 - x0) / n, ky = kneeY ?? lerp(y, y1, 0.55);
  const bulge = wob * 26 * Math.sin(t * 14);
  return (
    <g>
      <defs>
        <pattern id={`cp${id}`} width={70} height={70} patternUnits="userSpaceOnUse">
          <rect width={70} height={70} fill="#5FB7B2" /><circle cx={18} cy={18} r={9} fill="#86CEC9" /><circle cx={53} cy={53} r={9} fill="#86CEC9" />
        </pattern>
      </defs>
      <path d={`M ${x0} ${y} L ${x1} ${y} L ${x1 + 6} ${ky - 40} Q ${x1 + 6 + bulge} ${ky} ${x1 + 6} ${ky + 40} L ${x1 + 10} ${y1} L ${x0 - 10} ${y1} L ${x0 - 6} ${ky + 40} Q ${x0 - 6 - bulge} ${ky} ${x0 - 6} ${ky - 40} Z`}
        fill={`url(#cp${id})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {Array.from({length: n - 1}, (_, i) => <path key={i} d={`M ${x0 + (i + 1) * fw} ${y + 6} Q ${x0 + (i + 1) * fw + 6 + bulge * 0.4} ${ky} ${x0 + (i + 1) * fw} ${y1 - 6}`} stroke="#3E8F8A" strokeWidth={6} fill="none" opacity={0.7} />)}
      <rect x={x0 - 30} y={y - 14} width={x1 - x0 + 60} height={16} rx={8} fill="#B9C3CC" stroke={INK} strokeWidth={6} />
      {Array.from({length: n + 1}, (_, i) => <circle key={`r${i}`} cx={x0 + i * fw} cy={y - 6} r={11} fill="none" stroke={INK} strokeWidth={5} />)}
    </g>
  );
};
const ShowerHead: React.FC<{x: number; y: number; t: number; water?: number; len?: number}> = ({x, y, t, water = 1, len = 260}) => (
  <g>
    <path d={`M ${x + 90} ${y - 70} L ${x + 90} ${y - 20} Q ${x + 90} ${y} ${x + 60} ${y}`} stroke="#B9C3CC" strokeWidth={16} fill="none" />
    <path d={`M ${x - 46} ${y - 8} L ${x + 46} ${y - 8} L ${x + 30} ${y + 18} L ${x - 30} ${y + 18} Z`} fill="#D7DDE2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {water > 0 && Array.from({length: 9}, (_, i) => {
      const u = (t * 2.2 + rand(i * 3) ) % 1, xx = x - 28 + i * 7 + (i - 4) * u * 14;
      return <line key={i} x1={xx} y1={y + 24 + u * len} x2={xx + (i - 4) * 2} y2={y + 46 + u * len} stroke="#7CC4F4" strokeWidth={6} strokeLinecap="round" opacity={water * (1 - u * 0.6)} />;
    })}
  </g>
);

// ================================================================== حمادة overlays (the SAME Boards17 drawing underneath)
// draws children in حمادة's own basis (300 x 700, head centre (150,122), eyes (122,120)/(178,120), mouth (150,168))
const HB: React.FC<{x: number; y: number; h: number; flip?: boolean; children: React.ReactNode}> = ({x, y, h, flip = false, children}) => {
  const k = h / 700;
  return <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * k} ${k}) translate(-150 0)`}>{children}</g>;
};
const Spirals: React.FC<{t: number}> = ({t}) => (
  <g>
    {[122, 178].map((ex, j) => (
      <g key={ex} transform={`translate(${ex} 120) rotate(${t * 360 * (j ? -1 : 1)})`}>
        <circle r={17} fill="#F6F4EF" stroke={INK} strokeWidth={4} />
        <path d="M 0 0 Q 6 -2 5 5 Q 2 11 -6 8 Q -12 2 -8 -7 Q -1 -14 9 -9 Q 15 -2 12 8" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g>
    ))}
  </g>
);
const Teeth: React.FC<{t: number}> = ({t}) => {
  const o = 4 + 4 * Math.abs(Math.sin(t * 40));
  return (
    <g>
      <rect x={128} y={158} width={44} height={18 + o} rx={6} fill="#5a1d14" stroke={INK} strokeWidth={4} />
      <rect x={130} y={158} width={40} height={9} fill="#fff" />
      <rect x={130} y={167 + o} width={40} height={9} fill="#fff" />
      {[140, 150, 160].map((xx) => <line key={xx} x1={xx} y1={158} x2={xx} y2={176 + o} stroke="#bbb" strokeWidth={2} />)}
    </g>
  );
};
const PainMark: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -50 10 L -30 -20 L -10 10 L 10 -20 L 30 10 L 50 -20" stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -36 -40 L -46 -62 M 0 -44 L 0 -70 M 36 -40 L 46 -62" stroke={RED} strokeWidth={8} strokeLinecap="round" />
  </g>
));
// حمادة in the shower: only his head + bare shoulders above the opaque curtain (DECENCY RULE). curtainY = top edge of the curtain.
const HamadaShower: React.FC<{x: number; curtainY: number; h: number; t: number; face?: Face; dizzy?: boolean; r?: ArmT; id: string; tilt?: number}> = ({x, curtainY, h, t, face = 'happy', dizzy = false, r = null, id, tilt = 0}) => {
  const k = h / 700;
  const y = curtainY - 236 * k;
  return (
    <g transform={`rotate(${tilt} ${x} ${curtainY})`}>
      <clipPath id={`hs${id}`}><rect x={x - 400} y={y - 400} width={800} height={curtainY - y + 400} /></clipPath>
      <g clipPath={`url(#hs${id})`}>
        <Hamada x={x} y={y} h={h} t={t} face={face} id={id} legsHidden r={r} />
        {/* bare shoulders (skin) over the undershirt straps: only head + bare shoulders show above the curtain */}
        <HB x={x} y={y} h={h}>
          <path d="M 56 262 Q 62 216 116 209 Q 150 216 184 209 Q 238 216 244 262 Z" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 120 212 Q 150 222 180 212" stroke="#A9714A" strokeWidth={4} fill="none" />
        </HB>
      </g>
      {dizzy && <HB x={x} y={y} h={h}><Spirals t={t} /></HB>}
    </g>
  );
};

// ================================================================== the frame-0 / hook board (also the loop + ending board)
// Drawn in a 1080 x 626 region; hk = 1 puts it at the top of the board (y 30..656) with the hook card under it, hk = 0 lets it grow.
export const HookBoard: React.FC<{t: number; hk: number}> = ({t, hk}) => {
  const sc = lerp(1.18, 1, hk), ty = lerp(230, 30, hk);
  const tt = t + 3; // ghosts / steam already moving in frame 0
  const gp = (i: number) => ((tt * 0.07 + i * 0.33) % 1);
  return (
    <Scene bg={BATH_WARM}>
      <g transform={`translate(${540 * (1 - sc)} ${ty}) scale(${sc})`}>
        <Tiles x={-600} y={-1600} w={2280} h={2240} s={88} c="#F8F4EC" g="#E2D7C4" />
        <rect x={-600} y={560} width={2280} height={1200} fill="#C9B8A0" />
        <rect x={-600} y={556} width={2280} height={14} fill="#B5A189" />
        <FrostWindow x={430} y={70} w={190} h={210} t={tt} id="w0" />
        <Heater x={215} y={70} w={250} t={tt} hungry={1} />
        <ShowerHead x={870} y={140} t={tt} water={1} len={170} />
        <Steam x={870} y={250} t={tt} k={1.0} o={0.8} n={3} />
        <Curtain x0={690} x1={1050} y={360} y1={626} t={tt} id="c0" />
        <HamadaShower x={870} curtainY={362} h={520} t={tt} face="happy" id="h0" />
        {[0, 1, 2].map((i) => {
          const u = gp(i);
          return <Ghost key={i} x={lerp(330, 680, u) + 30 * Math.sin(tt + i)} y={lerp(330, 230 + i * 50, u)} s={lerp(0.55, 0.95, u)} t={tt} o={clamp(u * 5) * (1 - seg(u, 0.85, 1))} ph={i * 2} look={1} />;
        })}
      </g>
    </Scene>
  );
};

// ================================================================== 2 — حمادة (undershirt, pajama pants, towel) slams the window shut on "قفل شباك الحمام", snow
// bounces off the glass on "من البرد"; on "وفتح السخان" he turns the heater knob and the flame lights with a whoosh
const Towel: React.FC = () => (
  <g>
    <path d="M 64 214 Q 92 196 124 210 L 112 330 Q 90 340 70 330 Z" fill="#F2A541" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 74 300 L 112 304 M 76 316 L 110 320" stroke="#fff" strokeWidth={6} />
  </g>
);
const B1: React.FC<BoardProps> = ({t, b0}) => {
  const eQ = wi(9) - b0, eB = wi(12) - b0, eF = wi(14) - b0;
  const shut = easeIn(seg(t, eQ - 0.2, eQ + 0.12));
  const walk = easeInOut(seg(t, eF - 0.45, eF + 0.05));
  const hx = lerp(640, 470, walk);
  const knob = easeOut(seg(t, eF + 0.1, eF + 0.4)) * 90;
  const lit = seg(t, eF + 0.35, eF + 0.5);
  const k = 640 / 700;
  const ra: ArmT = walk < 0.3 ? {tx: lerp(325, 300, shut), ty: lerp(80, 120, shut)} : null;
  const la: ArmT = walk > 0.7 ? {tx: 150 + (380 - hx) / k - 0, ty: (555 - 300) / k} : null;
  return (
    <Scene bg={BATH}>
      <Tiles />
      <rect x={0} y={930} width={W} height={300} fill="#BFD3D8" />
      <FrostWindow x={760} y={300} w={200} h={230} t={t} open={1 - shut} bounce={t > eB ? (t - eB) / 0.9 : -1} id="w1" />
      <Heater x={260} y={170} w={240} t={t} hungry={1} on={lit} knob={knob} />
      {lit > 0 && lit < 1 && <Glow x={260} y={380} r={260} c="#FFB347" o={0.6 * (1 - lit)} id="b1f" />}
      <Hamada x={hx} y={300} h={640} t={t} face={t < eF ? 'annoyed' : 'happy'} id="h1" r={ra} l={la} />
      <HB x={hx} y={300} h={640}><Towel /></HB>
    </Scene>
  );
};

// ================================================================== 3 — حمادة behind the curtain under the water: "صداع" zig-zag pain mark, "دوخة" spiral eyes + the
// bathroom tilts, "تقل في رجليه" the curtain wobbles at knee height. Ghosts already in the room (faint).
const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eS = wi(18) - b0, eD = wi(19) - b0, eT = wi(20) - b0;
  const tilt = t > eD ? 4 * Math.sin((t - eD) * 3) * seg(t, eD, eD + 0.3) : 0;
  return (
    <Scene bg={BATH_WARM}>
      <g transform={`rotate(${tilt} 540 600)`}>
        <Tiles x={-400} y={-400} w={1880} h={2000} s={90} c="#F8F4EC" g="#E2D7C4" />
        <Heater x={170} y={180} w={210} t={t} hungry={1} />
        <ShowerHead x={900} y={120} t={t} len={300} />
        <Steam x={880} y={420} t={t} k={1.1} o={0.8} n={2} />
        <Curtain x0={340} x1={1000} y={560} y1={1060} t={t} wob={t > eT ? seg(t, eT, eT + 0.2) : 0} kneeY={850} id="c2" />
        <HamadaShower x={650} curtainY={562} h={980} t={t} face={t > eD ? 'confused' : t > eS ? 'worried' : 'happy'} dizzy={t > eD} id="h2" />
        <PainMark x={650} y={150} s={popIn(t - eS) * 1.3 * (1 + 0.08 * Math.sin(t * 12))} />
        {[0, 1].map((i) => <Ghost key={i} x={260 + i * 110 + 20 * Math.sin(t + i)} y={560 - i * 110} s={0.75} t={t} o={0.6} ph={i * 3} look={1} />)}
      </g>
    </Scene>
  );
};

// ================================================================== 4 — he waves it off and points at the steaming water (confident face) on "سخونية المية";
// on "لأ يا سيدي" a big red ✗ stamps over the steam
const B3: React.FC<BoardProps> = ({t, b0}) => {
  const eSk = wi(24) - b0, eLa = wi(26) - b0;
  const pt = easeOut(seg(t, eSk - 0.2, eSk + 0.1));
  const r: ArmT = {tx: lerp(250, 300, pt), ty: lerp(250, -40, pt)};
  return (
    <Scene bg={BATH_WARM}>
      <Tiles x={-400} y={-400} w={1880} h={2000} s={90} c="#F8F4EC" g="#E2D7C4" />
      <ShowerHead x={800} y={110} t={t} len={260} />
      <Steam x={780} y={400} t={t} k={1.3} o={0.9} n={3} />
      <Curtain x0={140} x1={960} y={600} y1={1080} t={t} id="c3" />
      <HamadaShower x={440} curtainY={602} h={950} t={t} face={t > eLa ? 'amazed' : 'happy'} r={r} id="h3" />
      <g transform={`translate(790 330) scale(${stampK(t - eLa) * 1.6})`}>
        {stampK(t - eLa) > 0 && <>
          <path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke={INK} strokeWidth={54} strokeLinecap="round" />
          <path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke={RED} strokeWidth={38} strokeLinecap="round" />
        </>}
      </g>
    </Scene>
  );
};

// ================================================================== 5 — "طب إيه اللي بيحصل؟": a magnifier swoops onto the heater's flame window and the board dives inside
const Magnifier: React.FC<{x: number; y: number; s: number; r?: number}> = ({x, y, s, r = 120}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={r * 0.62} y={r * 0.62} width={r * 1.1} height={r * 0.34} rx={r * 0.15} fill="#8A5A33" stroke={INK} strokeWidth={8} transform={`rotate(45 ${r * 0.62} ${r * 0.62})`} />
    <circle r={r} fill="rgba(200,235,255,0.25)" stroke={INK} strokeWidth={14} />
    <circle r={r - 10} fill="none" stroke="#B9C3CC" strokeWidth={8} />
  </g>
));
const B4: React.FC<BoardProps> = ({t, d}) => {
  const sw = easeOut(seg(t, 0.05, 0.5));
  const dive = easeIn(seg(t, d - 0.55, d + 0.02));
  const hx = 540, hy = 150, hw = 360;
  const win = heaterWin(hx, hy, hw);
  const z = 1 + dive * 5;
  return (
    <Scene bg={BATH}>
      <g transform={`translate(${win.cx} ${win.cy}) scale(${z}) translate(${-win.cx} ${-win.cy})`}>
        <Tiles />
        <Heater x={hx} y={hy} w={hw} t={t} hungry={1} />
        <Magnifier x={lerp(980, win.cx, sw)} y={lerp(1000, win.cy, sw)} s={(1 - dive * 0.3) * lerp(0.6, 1, sw)} r={win.r + 28} />
        <QMark x={860} y={260} s={popIn(t - 0.3) * (1 - dive)} size={240} />
      </g>
      {dive > 0.6 && <rect x={0} y={0} width={W} height={1200} fill="#3E2414" opacity={seg(dive, 0.6, 1)} />}
    </Scene>
  );
};

// ================================================================== 6 — inside the heater: the BLUE flame gulps O2 bubbles "أكسجين" on "ياكل أكسجين"; a window with a
// lock in the corner on "مقفول"; the O2 meter drains full -> empty on "بيخلص"
const O2: React.FC<{x: number; y: number; r: number; label?: boolean; o?: number}> = ({x, y, r, label = false, o = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r} fill="#3FA2FF" stroke={INK} strokeWidth={r * 0.1} />
    <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.22} fill="#fff" opacity={0.6} />
    {label && <T x={0} y={r + 40} size={50} color="#fff" stroke={12}>أكسجين</T>}
  </g>
);
const Meter: React.FC<{x: number; y: number; h: number; lvl: number}> = ({x, y, h, lvl}) => (
  <g>
    <rect x={x - 46} y={y} width={92} height={h} rx={40} fill="#1B1210" stroke={INK} strokeWidth={8} />
    <clipPath id="mclip"><rect x={x - 36} y={y + 10} width={72} height={h - 20} rx={32} /></clipPath>
    <rect x={x - 36} y={y + 10 + (h - 20) * (1 - lvl)} width={72} height={(h - 20) * lvl} fill={lvl > 0.3 ? '#3FA2FF' : RED} clipPath="url(#mclip)" />
    <rect x={x - 46} y={y} width={92} height={h} rx={40} fill="none" stroke="#fff" strokeWidth={3} opacity={0.4} />
    <O2 x={x} y={y - 70} r={46} />
    <T x={x} y={y - 66} size={40} color="#fff" ltr>O₂</T>
  </g>
);
const InsideFloor: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={820} width={W} height={400} fill="#2A1A10" />
    <rect x={200} y={800} width={680} height={50} rx={20} fill="#6E7780" stroke={INK} strokeWidth={8} />
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={250 + i * 72} cy={812} r={8} fill={INK} />)}
    {/* the heater's water coil overhead */}
    {Array.from({length: 6}, (_, i) => <path key={`p${i}`} d={`M ${-20} ${60 + i * 34} Q 540 ${40 + i * 34 + 10 * Math.sin(t + i)} 1100 ${60 + i * 34}`} stroke="#B56A2E" strokeWidth={18} fill="none" opacity={0.9} />)}
  </g>
);
const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eYa = wi(37) - b0, eMq = wi(40) - b0, eBk = wi(42) - b0;
  const eat = seg(t, eYa - 0.1, eYa + 0.9);
  const lvl = 1 - easeInOut(seg(t, eMq, eBk + 0.5));
  return (
    <Scene bg={INSIDE}>
      <InsideFloor t={t} />
      <Glow x={560} y={620} r={360} c="#7FB8FF" o={0.35 * (0.4 + 0.6 * lvl)} id="b5g" />
      <FlameChar x={560} y={810} s={1.7 * (0.75 + 0.25 * lvl)} t={t} hungry={0} eat={eat > 0 && eat < 1 ? Math.abs(Math.sin(eat * Math.PI * 3)) : 0} />
      {/* bubbles drift in from the left and get gulped */}
      {Array.from({length: 6}, (_, i) => {
        const u = clamp((t - 0.1 - i * 0.35) / 2.2);
        const ug = clamp((t - (eYa - 0.2 + i * 0.18)) / 0.35);
        const gone = t > eYa - 0.2 + i * 0.18 + 0.35 && i < 4;
        if (u <= 0 || gone) return null;
        const x0 = [90, 250, 70, 270, 110, 290][i], y0 = [230, 420, 560, 250, 420, 600][i];
        const fx = lerp(x0, x0 + 160, u), fy = y0 + 20 * Math.sin(t * 2 + i);
        const bx = i < 4 && ug > 0 ? lerp(fx, 560, easeIn(ug)) : fx;
        const by = i < 4 && ug > 0 ? lerp(fy, 560, easeIn(ug)) : fy;
        return <O2 key={i} x={bx} y={by} r={(i === 0 ? 66 : 50) * (1 - 0.6 * ug)} label={i === 0 && ug < 0.3} o={lvl > 0.15 || i > 3 ? 1 : lvl / 0.15} />;
      })}
      {/* the bathroom window in the corner, locked on "مقفول" */}
      <g transform={`translate(850 210) scale(${0.85 * popIn(t - eMq + 0.15)})`}>
        <circle r={150} fill="#F7FBFC" stroke={INK} strokeWidth={9} />
        <clipPath id="b5c"><circle r={142} /></clipPath>
        <g clipPath="url(#b5c)"><Tiles x={-160} y={-160} w={320} h={320} s={64} /><FrostWindow x={-70} y={-80} w={140} h={150} t={t} lock={popIn(t - eMq)} id="w5" /></g>
      </g>
      <Meter x={960} y={480} h={300} lvl={lvl} />
    </Scene>
  );
};

// ================================================================== 7 — the flame turns floppy YELLOW-ORANGE with a hungry face on "تجوع"; it coughs out CO ghosts on
// "بتطلع غاز"; the tag "أول أكسيد الكربون" appears next to the first ghost
const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eTj = wi(45) - b0, eBt = wi(46) - b0, eAw = wi(49) - b0;
  const hung = easeInOut(seg(t, eTj - 0.1, eTj + 0.35));
  const coughs = [eBt, eBt + 0.45, eBt + 0.9];
  const cough = Math.max(0, ...coughs.map((c) => (t > c && t < c + 0.3 ? Math.sin(((t - c) / 0.3) * Math.PI) : 0)));
  return (
    <Scene bg={INSIDE}>
      <InsideFloor t={t} />
      <Glow x={560} y={620} r={380} c={hung > 0.5 ? '#FFB347' : '#7FB8FF'} o={0.35} id="b6g" />
      <FlameChar x={560} y={810} s={1.6} t={t} hungry={hung} cough={cough} />
      {coughs.map((c, i) => {
        const u = clamp((t - c) / 2.2);
        if (u <= 0) return null;
        const gx = lerp(600, [300, 820, 560][i], easeOut(u)), gy = lerp(560, [330, 380, 200][i], easeOut(u));
        return <Ghost key={i} x={gx} y={gy} s={lerp(0.3, [1.25, 1.0, 0.9][i], easeOut(clamp(u * 2)))} t={t} ph={i * 2} look={i === 1 ? -1 : 1} />;
      })}
      <Tag x={320} y={130} s={popIn(t - eAw)} text="أول أكسيد الكربون" w={560} size={52} />
      {t > eAw && <path d={`M 320 180 L 310 ${240}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={popIn(t - eAw) > 0 ? 1 : 0} />}
    </Scene>
  );
};

// ================================================================== 8 — حمادة sniffs the air hard; a big nose icon with a "؟" above him (a ghost beside him, unnoticed)
const NoseIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={100} fill="#fff" stroke={INK} strokeWidth={9} />
    <path d="M -6 -64 Q -14 -10 -42 22 Q -56 44 -26 52 Q -6 58 4 46 Q 16 58 36 50 Q 58 40 40 20 Q 18 -8 14 -64" fill={SKIN} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={-18} cy={38} rx={9} ry={6} fill="#5a3a28" /><ellipse cx={22} cy={38} rx={9} ry={6} fill="#5a3a28" />
  </g>
));
const B7: React.FC<BoardProps> = ({t}) => {
  const sn = Math.max(0, Math.sin(t * 7)) * seg(t, 0.2, 0.4);
  return (
    <Scene bg={LIGHT}>
      <rect x={0} y={900} width={W} height={300} fill="#E8E0CF" />
      <g transform={`translate(0 ${-sn * 8})`}><Hamada x={380} y={330} h={820} t={t} face="confused" look={1} id="h7" l={{tx: 120, ty: 200, bend: -1}} /></g>
      <NoseIcon x={330} y={180} s={popIn(t - 0.15) * 1.25 * (1 + 0.06 * sn)} />
      <QMark x={560} y={150} s={popIn(t - 0.35)} size={240} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${340 + i * 40} ${400} q -20 -40 0 -80`} stroke="#9AA6AF" strokeWidth={7} fill="none" opacity={sn * 0.8} />)}
      <Ghost x={820} y={520} s={1.4} t={t} o={0.8} look={-1} />
    </Scene>
  );
};

// ================================================================== 9 — a gas pipe + cylinder; a dropper bottle "ريحة" drips green smell squiggles into it on
// "بيحطوها… مخصوص"; a small arrow shows the smell is ADDED
const Cylinder: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <rect x={x - 110} y={y} width={220} height={380} rx={60} fill="#3E7CC0" stroke={INK} strokeWidth={9} />
    <rect x={x - 90} y={y + 20} width={40} height={340} rx={18} fill="#fff" opacity={0.25} />
    <rect x={x - 112} y={y + 120} width={224} height={18} fill="#2E5E94" />
    <rect x={x - 40} y={y - 50} width={80} height={60} rx={10} fill="#B9C3CC" stroke={INK} strokeWidth={7} />
    <rect x={x - 70} y={y - 70} width={140} height={26} rx={12} fill="#8A949D" stroke={INK} strokeWidth={6} />
  </g>
);
const Dropper: React.FC<{x: number; y: number; s: number; sq?: number}> = ({x, y, s, sq = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-150} rx={38 - 8 * sq} ry={44 + 6 * sq} fill="#3A3A3A" stroke={INK} strokeWidth={7} />
    <rect x={-60} y={-110} width={120} height={160} rx={26} fill="#7FD36B" stroke={INK} strokeWidth={8} />
    <rect x={-44} y={-70} width={88} height={60} rx={10} fill="#FFFDF6" stroke={INK} strokeWidth={5} />
    <T x={0} y={-42} size={38} color={INK}>ريحة</T>
    <path d="M -12 50 L 12 50 L 4 110 L -4 110 Z" fill="#D0F0C8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
));
const Squiggle: React.FC<{x: number; y: number; t: number; o?: number}> = ({x, y, t, o = 1}) => (
  <path d={`M ${x} ${y} q 12 -16 0 -32 q -12 -16 0 -32`} stroke="#5BD24A" strokeWidth={9} fill="none" strokeLinecap="round" opacity={o} transform={`rotate(${10 * Math.sin(t * 6 + x)} ${x} ${y})`} />
);
const B8: React.FC<BoardProps> = ({t, b0}) => {
  const eBh = wi(62) - b0, eMk = wi(66) - b0;
  const drop = (i: number) => clamp((t - eBh - i * 0.4) / 0.5);
  return (
    <Scene bg={LIGHT}>
      <rect x={0} y={900} width={W} height={300} fill="#E8E0CF" />
      <Cylinder x={240} y={500} />
      {/* the gas pipe from the cylinder up and across to the right (into the house) */}
      <path d="M 240 430 L 240 340 L 960 340 L 960 860" stroke={INK} strokeWidth={46} fill="none" strokeLinejoin="round" />
      <path d="M 240 430 L 240 340 L 960 340 L 960 860" stroke="#E0A43A" strokeWidth={32} fill="none" strokeLinejoin="round" />
      <circle cx={600} cy={340} r={38} fill="#fff" stroke={INK} strokeWidth={8} />
      <path d="M 600 320 L 600 360 M 580 340 L 620 340" stroke={GREEN} strokeWidth={10} strokeLinecap="round" opacity={seg(t, eMk - 0.1, eMk + 0.1)} />
      <Dropper x={600} y={170} s={popIn(t - 0.15)} sq={t > eBh ? Math.abs(Math.sin((t - eBh) * 8)) : 0} />
      {[0, 1, 2, 3].map((i) => {
        const u = drop(i);
        return u > 0 && u < 1 ? <circle key={i} cx={600} cy={lerp(290, 335, u)} r={10} fill="#5BD24A" stroke={INK} strokeWidth={3} /> : null;
      })}
      {/* the smell squiggles travel along the pipe */}
      {t > eBh + 0.4 && Array.from({length: 7}, (_, i) => {
        const u = ((t - eBh - 0.4) * 0.35 + i / 7) % 1;
        const px = u < 0.6 ? lerp(640, 960, u / 0.6) : 960, py = u < 0.6 ? 330 : lerp(330, 840, (u - 0.6) / 0.4);
        return <Squiggle key={i} x={px} y={py} t={t} o={seg(t, eBh + 0.4, eBh + 0.8)} />;
      })}
      {/* "added" arrow */}
      <g opacity={seg(t, eMk - 0.15, eMk + 0.1)}>
        <path d="M 760 150 Q 700 150 660 220" stroke={GREEN} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M 640 200 L 660 240 L 690 206 Z" fill={GREEN} stroke={INK} strokeWidth={4} />
      </g>
    </Scene>
  );
};

// ================================================================== 10 — a CO ghost floats in the centre; eye ✗ on "لون", nose ✗ on "ريحة", tongue ✗ on "طعم"
const EyeIcon: React.FC = () => (
  <g><path d="M -64 0 Q 0 -54 64 0 Q 0 54 -64 0 Z" fill="#fff" stroke={INK} strokeWidth={8} /><circle r={22} fill="#5A7FB0" stroke={INK} strokeWidth={5} /><circle r={9} fill={INK} /></g>
);
const TongueIcon: React.FC = () => (
  <g><path d="M -64 -20 Q 0 20 64 -20" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -34 -8 Q -38 50 0 56 Q 38 50 34 -8 Z" fill="#FF7A86" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M 0 0 L 0 34" stroke="#D8505D" strokeWidth={5} /></g>
);
const IconBadge: React.FC<{x: number; y: number; s: number; xdt: number; children: React.ReactNode}> = ({x, y, s, xdt, children}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`scale(${s})`}>
      <circle r={110} fill="#FFFDF6" stroke={INK} strokeWidth={9} />
      <g transform="scale(1.15)">{children}</g>
    </g>
    <g transform="translate(0 0)">
      {stampK(xdt) > 0 && <g transform={`scale(${stampK(xdt)})`}>
        <path d="M -78 -78 L 78 78 M 78 -78 L -78 78" stroke={INK} strokeWidth={34} strokeLinecap="round" />
        <path d="M -78 -78 L 78 78 M 78 -78 L -78 78" stroke={RED} strokeWidth={22} strokeLinecap="round" />
      </g>}
    </g>
  </g>
));
const B9: React.FC<BoardProps> = ({t, b0}) => {
  const eL = wi(70) - b0, eR = wi(72) - b0, eTa = wi(74) - b0;
  return (
    <Scene bg={LIGHT}>
      <Ghost x={540} y={620} s={2.3} t={t} look={0} />
      <IconBadge x={190} y={250} s={popIn(t - eL + 0.25)} xdt={t - eL}><EyeIcon /></IconBadge>
      <IconBadge x={540} y={190} s={popIn(t - eR + 0.25)} xdt={t - eR}><g transform="translate(0 -6) scale(0.6)"><NoseIcon x={0} y={0} s={1} /></g></IconBadge>
      <IconBadge x={890} y={250} s={popIn(t - eTa + 0.25)} xdt={t - eTa}><TongueIcon /></IconBadge>
    </Scene>
  );
};

// ================================================================== 11 — TWIST: inside a blood vessel; red cells carry blue O2 balls in their seats; CO ghosts barge in and
// take the seats on "بيمسك فيه" (O2 balls pushed out); on "ميتين وخمسين مرة" a giant "٢٥٠×" stamps across the board (+ punch-in + shake)
const Cell: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={20} rx={110} ry={54} fill="#B8222E" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={14} rx={64} ry={24} fill="#8E1520" />
    {/* the small seat on top */}
    <path d="M -46 -24 L -46 -64 Q -46 -74 -36 -74 L -30 -74 L -30 -30 L 40 -30 Q 50 -30 50 -20 L 50 -14 L -50 -14 Z" fill="#E7C46A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <g transform="translate(6 -62)">{children}</g>
  </g>
);
const B10: React.FC<BoardProps> = ({t, b0}) => {
  const eBm = wi(77) - b0, eTw = 36.22 - b0;
  const flow = t * 40;
  const grab = (i: number) => easeInOut(seg(t, eBm - 0.1 + i * 0.3, eBm + 0.35 + i * 0.3));
  return (
    <Scene bg="linear-gradient(180deg,#F7E3E0 0%,#F1D2CD 100%)">
      {/* vessel walls */}
      <rect x={-20} y={90} width={1120} height={880} fill="#F3B3AE" />
      <rect x={-20} y={70} width={1120} height={40} rx={20} fill="#D96F6A" stroke={INK} strokeWidth={8} />
      <rect x={-20} y={950} width={1120} height={40} rx={20} fill="#D96F6A" stroke={INK} strokeWidth={8} />
      {Array.from({length: 10}, (_, i) => <circle key={i} cx={((i * 160 + flow * 0.6) % 1200) - 60} cy={180 + (i % 4) * 220} r={12} fill="#E58C87" />)}
      {[0, 1, 2].map((i) => {
        const cx = 190 + i * 350 + 16 * Math.sin(t * 1.4 + i), cy = 640 + (i % 2 ? -90 : 60) + 10 * Math.sin(t * 2 + i);
        const g = grab(i);
        return (
          <g key={i}>
            <Cell x={cx} y={cy} s={1.45}>
              {g < 1 && <g transform={`translate(${g * 160 * (i % 2 ? -1 : 1)} ${-g * 180})`} opacity={1 - seg(g, 0.7, 1)}><O2 x={0} y={0} r={42} /></g>}
              {g > 0 && <Ghost x={lerp(i % 2 ? 300 : -300, 0, g)} y={lerp(-260, -10, g)} s={0.62} t={t} ph={i} look={i % 2 ? -1 : 1} />}
            </Cell>
          </g>
        );
      })}
      <g transform={`translate(540 420) rotate(-8) scale(${stampK(t - eTw) * 1.0})`}>
        {stampK(t - eTw) > 0 && <>
          <rect x={-330} y={-150} width={660} height={300} rx={40} fill="#fff" stroke={RED} strokeWidth={22} opacity={0.94} />
          <T x={0} y={8} size={230} color={RED}>٢٥٠×</T>
        </>}
      </g>
    </Scene>
  );
};

// ================================================================== 12 — dim night-blue bedroom: a glowing space heater (دفاية), a closed door, a wall clock ticks; CO
// ghosts slowly fill the room; on "يروح" the lamp slowly dims. NO PERSON (RESPECT RULE).
const SpaceHeater: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    <Glow x={x} y={y + 80} r={260} c="#FF8A3A" o={0.5 + 0.05 * Math.sin(t * 3)} id="dfy" />
    <rect x={x - 110} y={y} width={220} height={250} rx={24} fill="#6B6F75" stroke={INK} strokeWidth={8} />
    <rect x={x - 86} y={y + 26} width={172} height={170} rx={12} fill="#3A1A10" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={x - 76} y={y + 40 + i * 40} width={152} height={22} rx={10} fill={mix('#FF5A1E', '#FFC04A', 0.5 + 0.5 * Math.sin(t * 2 + i))} />)}
    <rect x={x - 90} y={y + 250} width={40} height={20} fill={INK} /><rect x={x + 50} y={y + 250} width={40} height={20} fill={INK} />
  </g>
);
const WallClock: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => {
  const sec = Math.floor(t) * 6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#F4EBD6" stroke={INK} strokeWidth={8} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * 0.7} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={8} strokeLinecap="round" transform="rotate(60)" />
      <line x1={0} y1={0} x2={0} y2={-r * 0.7} stroke={INK} strokeWidth={6} strokeLinecap="round" transform="rotate(-20)" />
      <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={RED} strokeWidth={4} strokeLinecap="round" transform={`rotate(${sec})`} />
      <circle r={8} fill={INK} />
    </g>
  );
};
const Lamp: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <g>
    {on > 0 && <Glow x={x} y={y - 40} r={240} c="#FFE29A" o={0.55 * on} id="lmp" />}
    <rect x={x - 70} y={y + 60} width={140} height={110} rx={10} fill="#5A3E2A" stroke={INK} strokeWidth={7} />
    <rect x={x - 8} y={y - 10} width={16} height={72} fill="#B9C3CC" stroke={INK} strokeWidth={4} />
    <path d={`M ${x - 70} ${y - 10} L ${x + 70} ${y - 10} L ${x + 44} ${y - 90} L ${x - 44} ${y - 90} Z`} fill={mix('#6A6A6A', '#FFE29A', on)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
const Bedroom: React.FC<{t: number; lamp: number; dim?: number}> = ({t, lamp}) => (
  <g>
    <rect x={0} y={0} width={W} height={860} fill="#22305A" />
    <rect x={0} y={860} width={W} height={360} fill="#1A2444" />
    {/* the door (closed) */}
    <rect x={760} y={330} width={240} height={530} rx={8} fill="#4A3A5E" stroke={INK} strokeWidth={9} />
    <rect x={790} y={370} width={180} height={190} rx={6} fill="none" stroke="#2E2440" strokeWidth={8} />
    <rect x={790} y={610} width={180} height={200} rx={6} fill="none" stroke="#2E2440" strokeWidth={8} />
    <circle cx={790} cy={610} r={14} fill="#C9A24A" stroke={INK} strokeWidth={4} />
    {/* an empty, made bed in the corner (nobody in it) */}
    <rect x={40} y={700} width={360} height={150} rx={20} fill="#3D4D7A" stroke={INK} strokeWidth={8} />
    <rect x={40} y={640} width={40} height={220} rx={10} fill="#5A3E2A" stroke={INK} strokeWidth={7} />
    <rect x={100} y={660} width={110} height={54} rx={22} fill="#E6E9F2" stroke={INK} strokeWidth={6} />
    <WallClock x={540} y={200} r={95} t={t} />
    <Lamp x={560} y={680} on={lamp} />
    <SpaceHeater x={250} y={440} t={t} />
  </g>
);
const B11: React.FC<BoardProps> = ({t, b0}) => {
  const eYr = wi(91) - b0;
  const lamp = 1 - easeInOut(seg(t, eYr, eYr + 1.4)) * 0.85;
  return (
    <Scene bg={NIGHT}>
      <Bedroom t={t} lamp={lamp} />
      {Array.from({length: 7}, (_, i) => {
        const u = clamp((t - i * 0.25) / 2.5);
        return <Ghost key={i} x={[300, 470, 640, 210, 720, 400, 580][i] + 20 * Math.sin(t * 0.8 + i)} y={lerp(470, [380, 300, 420, 260, 220, 160, 520][i], easeOut(u))}
          s={lerp(0.3, 0.75, easeOut(u))} t={t} o={0.75 * easeOut(u)} ph={i * 1.3} look={i % 2 ? 1 : -1} />;
      })}
      <rect x={0} y={0} width={W} height={1200} fill="#070B18" opacity={0.35 * (1 - lamp)} />
    </Scene>
  );
};

// ================================================================== 13 — bright bathroom: on "بص على لون النار" a big close-up of the heater's flame window
const B12: React.FC<BoardProps> = ({t, b0}) => {
  const eBs = wi(99) - b0;
  const z = easeInOut(seg(t, eBs - 0.1, eBs + 0.6));
  const hx = 540, hy = 200, hw = 330;
  const cy0 = hy + 0.69 * 1.38 * hw, Z = 1.45;
  const cyc = 0.5 + 0.5 * Math.sin(t * 2.2);
  return (
    <Scene bg={BATH}>
      <g transform={`translate(${lerp(0, 540 - hx * Z, z)} ${lerp(0, 560 - cy0 * Z, z)}) scale(${lerp(1, Z, z)})`}>
        <Tiles />
        <Heater x={hx} y={hy} w={hw} t={t} hungry={cyc} />
      </g>
      <QMark x={880} y={180} s={popIn(t - 0.2) * (1 - z * 0.3)} size={200} />
    </Scene>
  );
};

// ================================================================== 14 — split: left BLUE flame + ✔ "زرقا؟ تمام"; right YELLOW-ORANGE flame + ⚠ "صفرا أو برتقاني"; then
// three action icons pop on their words: knob OFF, window swings open, a running pictogram out of a door
const ActKnob: React.FC<{t: number}> = ({t}) => (
  <g>
    <circle r={70} fill="#DCE3E8" stroke={INK} strokeWidth={8} />
    <g transform={`rotate(${lerp(0, -90, easeOut(clamp(t / 0.4)))})`}><rect x={-12} y={-64} width={24} height={60} rx={6} fill={INK} /></g>
    <T x={0} y={112} size={46} color={INK} ltr>OFF</T>
  </g>
);
const ActWindow: React.FC<{t: number}> = ({t}) => <g transform="translate(-75 -90)"><FrostWindow x={0} y={0} w={150} h={170} t={t} open={easeOut(clamp(t / 0.5))} id="w14" /></g>;
const ActRun: React.FC<{t: number}> = ({t}) => {
  const u = clamp(t / 0.6);
  return (
    <g>
      <rect x={10} y={-100} width={110} height={200} rx={6} fill="#6B4E3A" stroke={INK} strokeWidth={7} />
      <rect x={18} y={-92} width={94} height={184} fill="#FFF1C9" />
      <g transform={`translate(${lerp(40, -60, u)} 0)`}>
        <circle cx={0} cy={-62} r={18} fill={GREEN} stroke={INK} strokeWidth={5} />
        <path d="M 0 -42 L -6 10 M -6 -26 L -40 -8 M -6 -26 L 26 -36 M -6 10 L -36 50 M -6 10 L 24 46" stroke={GREEN} strokeWidth={16} strokeLinecap="round" />
      </g>
      <path d="M -40 80 L -110 80 M -96 66 L -112 80 L -96 94" stroke={GREEN} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={u} />
    </g>
  );
};
const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eZ = wi(103) - b0, eTm = wi(104) - b0, eSf = wi(105) - b0;
  const acts = [wi(108) - b0, wi(110) - b0, wi(112) - b0];
  const slide = easeInOut(seg(t, acts[0] - 0.25, acts[0] + 0.1));
  return (
    <Scene bg={LIGHT}>
      <rect x={536} y={0} width={8} height={lerp(1200, 560, slide)} fill={INK} />
      <g transform={`translate(0 ${-slide * 70}) `}>
        <g transform={`translate(270 ${lerp(520, 440, slide)}) scale(${lerp(1, 0.78, slide)})`}>
          <circle r={190} fill="#E6F0FB" stroke={INK} strokeWidth={9} />
          <FlameChar x={0} y={130} s={popIn(t - eZ + 0.2) * 1.05} t={t} hungry={0} />
          <Check x={140} y={-150} s={popIn(t - eTm)} r={56} />
        </g>
        <g transform={`translate(810 ${lerp(520, 440, slide)}) scale(${lerp(1, 0.78, slide)})`}>
          <circle r={190} fill="#FBEDE0" stroke={INK} strokeWidth={9} opacity={seg(t, eSf - 0.3, eSf)} />
          <FlameChar x={0} y={130} s={popIn(t - eSf + 0.1) * 1.05} t={t} hungry={1} />
          <Warn x={140} y={-150} s={popIn(t - eSf - 0.25)} r={56} />
        </g>
      </g>
      {acts.map((a, i) => (
        <g key={i} transform={`translate(${[870, 540, 210][i]} 820) scale(${popIn(t - a + 0.05)})`}>
          {popIn(t - a + 0.05) > 0 && <>
            <circle r={130} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
            {i === 0 ? <ActKnob t={t - a} /> : i === 1 ? <ActWindow t={t - a} /> : <ActRun t={t - a} />}
          </>}
        </g>
      ))}
    </Scene>
  );
};

// ================================================================== 15 — حمادة wrapped in a big blanket, shivering, chattering teeth, in the bathroom with the window
// wide open and snow blowing in; thumbs up on "حتى في عز البرد" (the heater burns blue now)
const Blanket: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d={`M 40 220 Q 150 170 260 220 Q 300 420 268 660 Q 150 ${690 + 6 * Math.sin(t * 30)} 32 660 Q 0 420 40 220 Z`} fill="#8E5BB8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${60 + i * 44} 260 Q ${70 + i * 44} 460 ${58 + i * 44} 650`} stroke="#B48AD8" strokeWidth={10} fill="none" />)}
    <path d="M 40 220 Q 150 250 260 220 Q 230 290 150 290 Q 70 290 40 220 Z" fill="#B48AD8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eUp = wi(121) - b0;
  const up = popIn(t - eUp);
  const jx = 4 * Math.sin(t * 50);
  return (
    <Scene bg={BATH}>
      <Tiles />
      <rect x={0} y={930} width={W} height={300} fill="#BFD3D8" />
      <Heater x={190} y={150} w={220} t={t} hungry={0} />
      <FrostWindow x={700} y={170} w={260} h={300} t={t} open={1} id="w15" />
      {/* snow blowing in */}
      {Array.from({length: 18}, (_, i) => {
        const u = (t * 0.5 + rand(i * 9)) % 1;
        return <Snowflake key={i} x={lerp(760, 120, u) + 30 * Math.sin(t * 3 + i)} y={lerp(260, 900, u) * (0.6 + 0.4 * rand(i)) + 60} r={10 + rand(i * 2) * 8} rot={t * 90 + i * 30} o={0.95} />;
      })}
      <g transform={`translate(${jx} 0)`}>
        <Hamada x={470} y={200} h={780} t={t} face={up > 0 ? 'happy' : 'worried'} id="h15" />
        <HB x={470} y={200} h={780}>
          <Blanket t={t} />
          <Teeth t={t} />
          {up > 0 && <g transform={`translate(262 236) scale(${1.5 * up})`}>
            <rect x={-26} y={-20} width={52} height={60} rx={18} fill={SKIN} stroke={INK} strokeWidth={6} />
            <rect x={-10} y={-62} width={22} height={50} rx={11} fill={SKIN} stroke={INK} strokeWidth={6} />
          </g>}
        </HB>
      </g>
    </Scene>
  );
};

// ================================================================== 16 — "والأغرب؟" + the mystery pause: the board darkens, only a big "؟" pulsing; nothing else moves
const B15: React.FC<BoardProps & {tq?: number}> = ({t, tq = t}) => (
  <Scene bg="radial-gradient(ellipse at 50% 45%,#232A3A 0%,#10141C 70%,#07090D 100%)">
    <Glow x={540} y={460} r={420} c="#FFD23F" o={0.18 + 0.12 * Math.sin(tq * 5)} id="b15g" />
    <QMark x={540} y={460} s={(popIn(t, 0.35) || 0) * (1 + 0.06 * Math.sin(tq * 5))} size={560} />
  </Scene>
);

// ================================================================== 17-18 — the night scene (objects only, NO person anywhere: RESPECT RULE)
const Racket: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-16} y={110} width={32} height={180} rx={12} fill="#3A3A3A" stroke={INK} strokeWidth={7} />
    <rect x={-20} y={220} width={40} height={80} rx={14} fill="#E9E9E9" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={100} ry={130} fill="none" stroke="#D8DCE2" strokeWidth={22} />
    <ellipse cx={0} cy={0} rx={100} ry={130} fill="none" stroke={INK} strokeWidth={6} />
    <clipPath id="rk"><ellipse cx={0} cy={0} rx={88} ry={118} /></clipPath>
    <g clipPath="url(#rk)" opacity={0.7}>
      {Array.from({length: 9}, (_, i) => <line key={`a${i}`} x1={-90 + i * 22} y1={-130} x2={-90 + i * 22} y2={130} stroke="#E8E8E8" strokeWidth={3} />)}
      {Array.from({length: 11}, (_, i) => <line key={`b${i}`} x1={-100} y1={-110 + i * 22} x2={100} y2={-110 + i * 22} stroke="#E8E8E8" strokeWidth={3} />)}
    </g>
    <path d="M -40 118 L 0 160 L 40 118" stroke="#D8DCE2" strokeWidth={14} fill="none" />
  </g>
));
const Ball: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#D7F23A" stroke={INK} strokeWidth={r * 0.14} />
    <path d={`M ${-r * 0.9} ${-r * 0.3} Q 0 ${r * 0.2} ${r * 0.9} ${-r * 0.3}`} stroke="#fff" strokeWidth={r * 0.14} fill="none" />
  </g>
);
const Trophy: React.FC<{x: number; y: number; s: number; shine: number; t: number}> = ({x, y, s, shine, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {shine > 0 && <Glow x={0} y={-60} r={320} c="#FFD23F" o={0.45 * shine} id="trg" />}
    {shine > 0 && Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={-200} x2={0} y2={-260 - 20 * Math.sin(t * 6 + i)} stroke="#FFE58A" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 45} 0 -60)`} opacity={shine} />)}
    <path d="M -110 -200 L 110 -200 Q 110 -40 0 0 Q -110 -40 -110 -200 Z" fill="#F2B632" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -110 -170 Q -190 -160 -170 -100 Q -150 -50 -80 -60" stroke="#F2B632" strokeWidth={20} fill="none" />
    <path d="M 110 -170 Q 190 -160 170 -100 Q 150 -50 80 -60" stroke="#F2B632" strokeWidth={20} fill="none" />
    <rect x={-70} y={-190} width={30} height={150} rx={15} fill="#FFE58A" opacity={0.7} />
    <rect x={-22} y={0} width={44} height={70} fill="#E0A320" stroke={INK} strokeWidth={7} />
    <rect x={-120} y={70} width={240} height={90} rx={12} fill="#4A3426" stroke={INK} strokeWidth={8} />
    <T x={0} y={116} size={46} color="#FFE58A">أستراليا</T>
  </g>
));
const Stars: React.FC<{t: number; w: number}> = ({t, w}) => (
  <g>{Array.from({length: 26}, (_, i) => <circle key={i} cx={rand(i * 3) * w} cy={rand(i * 7 + 1) * 380} r={2 + rand(i) * 3} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />)}</g>
);
// guest house (small, one lit window) at x..x+360, ground at y
const GuestHouse: React.FC<{x: number; y: number; light: number}> = ({x, y, light}) => (
  <g>
    {light > 0 && <Glow x={x + 180} y={y - 150} r={200} c="#FFD27A" o={0.5 * light} id="ghl" />}
    <rect x={x} y={y - 260} width={360} height={260} fill="#5B4A6E" stroke={INK} strokeWidth={9} />
    <path d={`M ${x - 30} ${y - 250} L ${x + 180} ${y - 400} L ${x + 390} ${y - 250} Z`} fill="#7A3D3D" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={x + 40} y={y - 150} width={80} height={150} fill="#3A2E48" stroke={INK} strokeWidth={7} />
    <rect x={x + 180} y={y - 200} width={130} height={110} fill={mix('#1C2238', '#FFD979', light)} stroke={INK} strokeWidth={8} />
    <line x1={x + 245} y1={y - 200} x2={x + 245} y2={y - 90} stroke={INK} strokeWidth={6} />
    <line x1={x + 180} y1={y - 145} x2={x + 310} y2={y - 145} stroke={INK} strokeWidth={6} />
  </g>
);
const Pool: React.FC<{x: number; y: number; t: number; w?: number}> = ({x, y, t, w = 520}) => (
  <g>
    <path d={`M ${x} ${y} L ${x + w} ${y} L ${x + w - 60} ${y + 150} L ${x - 60} ${y + 150} Z`} fill="#D9D2C2" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${x + 20} ${y + 14} L ${x + w - 24} ${y + 14} L ${x + w - 74} ${y + 134} L ${x - 30} ${y + 134} Z`} fill="#2F6FA8" />
    {[0, 1].map((i) => <path key={i} d={`M ${x + 40 + i * 130} ${y + 60 + 20 * (i % 2)} q 30 ${-12 + 6 * Math.sin(t * 2 + i)} 60 0`} stroke="#7FC4F0" strokeWidth={6} fill="none" />)}
  </g>
);
// the pool-heater box with its exhaust pipe; loose 0..1 lets the pipe joint hang open
const PoolHeater: React.FC<{x: number; y: number; t: number; loose?: number}> = ({x, y, t, loose = 1}) => (
  <g>
    <rect x={x - 90} y={y - 200} width={180} height={200} rx={14} fill="#9AA3AC" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={x - 66} y={y - 176 + i * 30} width={132} height={14} rx={6} fill="#7A838C" />)}
    <circle cx={x + 50} cy={y - 40} r={18} fill="#1B1210" stroke={INK} strokeWidth={5} />
    <FlameChar x={x + 50} y={y - 28} s={0.09} t={t} hungry={1} face={false} />
    {/* exhaust pipe: a short stub on the box + the loose upper part hanging off its joint */}
    <rect x={x - 30} y={y - 260} width={50} height={64} fill="#B9C3CC" stroke={INK} strokeWidth={7} />
    <g transform={`rotate(${loose * 28} ${x - 5} ${y - 262})`}>
      <rect x={x - 32} y={y - 440} width={54} height={184} fill="#B9C3CC" stroke={INK} strokeWidth={7} transform={`translate(${loose * 14} ${-loose * 10})`} />
    </g>
  </g>
);
const NightScene: React.FC<{t: number; pan: number; light: number; loose?: number; ghost?: number; xDt?: number; pool?: number}> = ({t, pan, light, loose = 1, ghost = 0, xDt = -1, pool = 1}) => {
  const gx = lerp(545, 330, easeInOut(ghost)), gy = lerp(380, 640, easeInOut(ghost)) - 60 * Math.sin(ghost * Math.PI);
  return (
    <g transform={`translate(${-pan} 0)`}>
      <rect x={-200} y={0} width={2200} height={1200} fill="#1A2444" />
      <Stars t={t} w={1900} />
      <rect x={-200} y={800} width={2200} height={400} fill="#26365E" />
      <GuestHouse x={60} y={800} light={light} />
      {pool > 0 && <g opacity={pool}>
        <Pool x={720} y={820} t={t} w={330} />
        <PoolHeater x={560} y={800} t={t} loose={loose} />
      </g>}
      {xDt >= 0 && <Cross x={562} y={540} dt={xDt} r={46} />}
      {ghost > 0 && <Ghost x={gx} y={gy} s={0.7} t={t} o={0.85 * seg(ghost, 0, 0.12)} look={-1} />}
    </g>
  );
};
const B16: React.FC<BoardProps> = ({t, b0}) => {
  const eKs = wi(129) - b0, eMt = wi(132) - b0, eSb = wi(137) - b0;
  const cut = t >= eMt - 0.05;
  const inR = easeOut(seg(t, 0.05, 0.6)), bounce = Math.abs(Math.sin(t * 5)) * (1 - seg(t, 0.4, 1.6));
  if (cut) {
    return <Scene bg={NIGHT}><NightScene t={t} pan={-300} light={1 - seg(t, eSb + 0.25, eSb + 0.45)} loose={0} pool={0} /></Scene>;
  }
  return (
    <Scene bg="linear-gradient(180deg,#1E2A44 0%,#2A3A5C 100%)">
      <Stars t={t} w={1080} />
      <Racket x={lerp(-200, 250, inR)} y={430} s={1.15} rot={-18} />
      <Ball x={lerp(1200, 430, inR)} y={720 - 300 * bounce} r={46} />
      <Trophy x={760} y={600} s={popIn(t - eKs + 0.2) * 1.05} shine={seg(t, eKs, eKs + 0.4)} t={t} />
    </Scene>
  );
};
// 18 — SECOND REVEAL (quiet, no shake / punch): pan to the pool + pool heater; the exhaust pipe hangs loose; small red ✗ on the joint on
// "متركب غلط"; one CO ghost slowly drifts out of the pool heater toward the guest-house window (whose light is already off)
const B17: React.FC<BoardProps> = ({t, b0}) => {
  const eSk = wi(139) - b0, eMt = wi(142) - b0;
  const pan = lerp(-300, 0, easeInOut(seg(t, 0.1, eSk + 0.2)));
  return (
    <Scene bg={NIGHT}>
      <NightScene t={t} pan={pan} light={0} loose={1} ghost={seg(t, eSk, eSk + 3.6)} xDt={t - eMt} pool={1} />
    </Scene>
  );
};

// ================================================================== 19 — CTA: a phone, a send arrow ➤ flies to a small house on "ابعتها لأهلك"; a comment bubble bounces on
// "لونها إيه" with a half-blue / half-yellow flame + "؟"; "اشترك عشان الجاي" + bell in the top corner from "ابعتها" (gone before the ending)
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
const HouseIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-90} y={-40} width={180} height={140} fill="#F4D9A8" stroke={INK} strokeWidth={8} />
    <path d="M -120 -30 L 0 -130 L 120 -30 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-25} y={30} width={50} height={70} fill="#8A5A33" stroke={INK} strokeWidth={6} />
    <path d="M 0 -60 q 14 -14 0 -28" stroke="#fff" strokeWidth={0} />
  </g>
));
const HalfFlame: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <clipPath id="hfL"><rect x={-200} y={-300} width={200} height={400} /></clipPath>
    <clipPath id="hfR"><rect x={0} y={-300} width={200} height={400} /></clipPath>
    <g clipPath="url(#hfL)"><FlameChar x={0} y={0} s={s} t={t} hungry={0} face={false} /></g>
    <g clipPath="url(#hfR)"><FlameChar x={0} y={0} s={s} t={t} hungry={1} face={false} /></g>
  </g>
);
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${12 * Math.sin(t * 10)}) scale(${s})`}>
    <path d="M -34 20 Q -34 -34 0 -38 Q 34 -34 34 20 L 42 30 L -42 30 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={38} r={9} fill={YEL} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-42} r={6} fill={YEL} stroke={INK} strokeWidth={4} />
  </g>
));
const DownArrow: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -26 -40 L 26 -40 L 26 0 L 52 0 L 0 50 L -52 0 L -26 0 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
));
const B18: React.FC<BoardProps> = ({t, b0, d}) => {
  const eAb = wi(144) - b0, eLn = wi(153) - b0;
  const fly = easeInOut(seg(t, eAb + 0.25, eAb + 0.95));
  const bub = popIn(t - eLn + 0.1), bnc = Math.abs(Math.sin((t - eLn) * 6)) * (t > eLn ? 1 : 0) * (1 - seg(t, eLn + 1.2, eLn + 1.6));
  const label = popIn(t - eAb) * (1 - seg(t, d - 0.25, d - 0.05));
  return (
    <Scene bg={LIGHT}>
      <Phone x={250} y={420} s={popIn(t - 0.05) * 1.1}>
        <rect x={-70} y={-120} width={140} height={60} rx={20} fill="#fff" stroke={INK} strokeWidth={4} />
        <Heater x={0} y={-30} w={90} t={t} hungry={1} />
      </Phone>
      <HouseIcon x={830} y={420} s={popIn(t - eAb - 0.1)} />
      <SendArrow x={lerp(330, 760, fly)} y={lerp(380, 340, fly) - Math.sin(fly * Math.PI) * 120} s={popIn(t - eAb - 0.15) * (1 - seg(fly, 0.95, 1))} rot={-10} />
      {fly >= 1 && <Check x={900} y={300} s={popIn(t - eAb - 0.95)} r={40} />}
      <g transform={`translate(560 ${760 - bnc * 30})`}>
        {bub > 0 && <g transform={`scale(${bub})`}>
          <path d="M -200 -130 Q -200 -170 -160 -170 L 160 -170 Q 200 -170 200 -130 L 200 60 Q 200 100 160 100 L -40 100 L -90 160 L -84 100 L -160 100 Q -200 100 -200 60 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <HalfFlame x={-60} y={60} s={0.85} t={t} />
          <T x={100} y={-30} size={150} color={YEL} stroke={12}>؟</T>
        </g>}
      </g>
      <DownArrow x={290} y={880 + 10 * Math.sin(t * 8)} s={bub * (1 - seg(t, d - 0.25, d - 0.05))} />
      <g transform={`translate(745 90) scale(${label})`}>
        {label > 0 && <>
          <rect x={-300} y={-50} width={600} height={96} rx={48} fill={RED} stroke={INK} strokeWidth={7} />
          <T x={-40} y={-2} size={50} color="#fff">اشترك عشان الجاي</T>
          <Bell x={240} y={-4} s={0.8} t={t} />
        </>}
      </g>
    </Scene>
  );
};

// ================================================================== 20 — the ending: back to the frame-0 board at full board size; the loop board takes over
const B19: React.FC<BoardProps> = ({t}) => <HookBoard t={t} hk={0} />;

export const BOARDS_23: React.FC<BoardProps>[] = [B1, B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B14, B15 as React.FC<BoardProps>, B16, B17, B18, B19];
export {B15};
void easeIn; void W; void wobble; void popIn;
