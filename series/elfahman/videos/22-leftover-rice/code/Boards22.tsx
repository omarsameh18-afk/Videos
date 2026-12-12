// The boards of الفهمان #22 "رز امبارح ممكن يسممك… حتى لو سخنته!". NO generated pictures: حمادة is the SAME code drawing as videos #17-#21
// (imported unchanged from Boards17: `Hamada` with its face states). THE GERM is new and code-drawn here (`Germ`): an olive-green capsule
// "seed" (bacillus spore) in a dark-grey riveted armour shell, angry white eyes with black pupils, a small smirk; it cracks open into a
// slightly bigger green rod with the same eyes. The same component is used in every beat it appears. Everything else (aluminium pot,
// two-burner stove, kitchen, clock, magnifier, thermometer, microwave, fridge, plates, calendar, Belgian flag, window, alarm clock, phone,
// the mother's hands) is drawn in code. No brands, no logos.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). الفهمان's head covers about x 420..720, y > 990.
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from '../../../../../src/elfahman/lib/anim';
import {Scene} from '../../../../../src/elfahman/Boards14';
import {Glow, Hamada, QMark, T, YEL, RED, INK, hand} from '../../../../../src/elfahman/Boards17';
import type {ArmT, Face} from '../../../../../src/elfahman/Boards17';
import WORDS from './rice.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const W = 1080;
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;
const GREEN = '#43C463';
const POISON = '#7CFF4F';
const KITCHEN = 'linear-gradient(180deg,#F6E6C8 0%,#F1DDB8 62%,#E7CFA4 100%)';
const NIGHT_K = 'linear-gradient(180deg,#2A3350 0%,#222B45 62%,#1B2238 100%)';
const POT_IN = 'radial-gradient(ellipse at 50% 42%,#7A5232 0%,#4E321D 55%,#2E1D10 100%)';
const NIGHT = 'linear-gradient(180deg,#141C33 0%,#1C2847 60%,#24335A 100%)';
const MORNING = 'linear-gradient(180deg,#F7C89A 0%,#F9DDB8 45%,#FCEBD3 100%)';

// ================================================================== small helpers
const Check: React.FC<{x: number; y: number; s: number; r?: number}> = ({x, y, s, r = 44}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r} fill={GREEN} stroke={INK} strokeWidth={r * 0.16} />
    <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.36} L ${r * 0.5} ${-r * 0.38}`} stroke="#fff" strokeWidth={r * 0.24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
));
const Tag: React.FC<{x: number; y: number; s: number; text: string; w: number; size?: number; bg?: string; color?: string}> = ({x, y, s, text, w, size = 54, bg = '#FFFDF6', color = RED}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2 + 6} y={-40} width={w} height={86} rx={20} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-46} width={w} height={86} rx={20} fill={bg} stroke={INK} strokeWidth={7} />
    <T x={0} y={-2} size={size} color={color}>{text}</T>
  </g>
));
const Steam: React.FC<{x: number; y: number; t: number; k?: number; o?: number; n?: number}> = ({x, y, t, k = 1, o = 0.75, n = 2}) => (
  <g opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const ph = t * 1.6 + i * 1.9, dx = (i - (n - 1) / 2) * 60 * k;
      const a = 26 * Math.sin(ph) * k, b = 26 * Math.sin(ph + 1.7) * k;
      return <path key={i} d={`M ${x + dx} ${y} q ${a} ${-60 * k} 0 ${-120 * k} q ${b} ${-60 * k} 0 ${-120 * k} q ${-a} ${-50 * k} ${10 * k} ${-100 * k}`}
        stroke="#fff" strokeWidth={14 * k} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(ph * 0.7 + i)} />;
    })}
  </g>
);
// rising bubbles (in the pot water / inside the pot view)
const Bubbles: React.FC<{t: number; x0: number; x1: number; y0: number; y1: number; n: number; r: number; o?: number; seed?: number}> = ({t, x0, x1, y0, y1, n, r, o = 1, seed = 1}) => (o <= 0 ? null : (
  <g opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const sp = 0.5 + rand(i * 3 + seed) * 0.7, u = (t * sp + rand(i + seed * 7)) % 1;
      const x = lerp(x0, x1, rand(i * 5 + seed)) + Math.sin(t * 4 + i) * 10, y = lerp(y0, y1, u);
      const rr = r * (0.5 + rand(i * 11 + seed) * 0.8) * (0.6 + 0.4 * u);
      return <circle key={i} cx={x} cy={y} r={rr} fill="rgba(255,255,255,0.28)" stroke="#fff" strokeWidth={4} />;
    })}
  </g>
));

// ================================================================== THE GERM (new, reused in every beat it appears)
// seed: olive-green capsule in a dark-grey riveted armour shell, angry white eyes; crack 0..1 opens the shell; rod 0..1 = the rod germ
// stepping out (same eyes). Local size ~ 240 x 150 at s = 1, centred on (x, y).
type Eyes = 'open' | 'closed' | 'sad' | 'frozen';
const GermEyes: React.FC<{cx: number; cy: number; eyes: Eyes; look?: number; r?: number}> = ({cx, cy, eyes, look = 0, r = 22}) => (
  <g>
    {[-1, 1].map((sd) => {
      const ex = cx + sd * r * 1.35;
      if (eyes === 'closed') return <path key={sd} d={`M ${ex - r * 0.8} ${cy} Q ${ex} ${cy + r * 0.7} ${ex + r * 0.8} ${cy}`} stroke={INK} strokeWidth={r * 0.28} fill="none" strokeLinecap="round" />;
      return (
        <g key={sd}>
          <ellipse cx={ex} cy={cy} rx={r} ry={r * 1.05} fill="#fff" stroke={INK} strokeWidth={r * 0.22} />
          <circle cx={ex + look * r * 0.35} cy={cy + (eyes === 'sad' ? r * 0.25 : r * 0.08)} r={r * 0.45} fill={INK} />
          {eyes === 'frozen' && <circle cx={ex + look * r * 0.35 - r * 0.15} cy={cy - r * 0.05} r={r * 0.12} fill="#fff" />}
          {/* angry brows slant down to the middle; sad brows slant up */}
          <path d={eyes === 'sad' ? `M ${ex - sd * r * 1.0} ${cy - r * 1.05} L ${ex + sd * r * 0.9} ${cy - r * 1.5}` : `M ${ex - sd * r * 1.0} ${cy - r * 1.55} L ${ex + sd * r * 0.9} ${cy - r * 1.05}`}
            stroke={INK} strokeWidth={r * 0.34} strokeLinecap="round" transform={`scale(${-1 * 0 + 1} 1)`} />
        </g>
      );
    })}
  </g>
);
const Mouth: React.FC<{cx: number; cy: number; w: number; smug: number; sad?: boolean}> = ({cx, cy, w, smug, sad}) => (
  sad ? <path d={`M ${cx - w / 2} ${cy + 8} Q ${cx} ${cy - 10} ${cx + w / 2} ${cy + 8}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
    : <path d={`M ${cx - w / 2} ${cy} Q ${cx + w * 0.05} ${cy + 6 + 14 * smug} ${cx + w / 2} ${cy - 6 - 8 * smug}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
);
export const Germ: React.FC<{x: number; y: number; s: number; t: number; eyes?: Eyes; smug?: number; crack?: number; rod?: number; glint?: number; look?: number; rot?: number; o?: number; zzz?: number}> =
({x, y, s, t, eyes = 'open', smug = 0.4, crack = 0, rod = 0, glint = -1, look = 0, rot = 0, o = 1, zzz = 0}) => {
  if (s <= 0 || o <= 0) return null;
  const op = easeOut(clamp(crack));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      {/* the rod germ stepping out (behind the shell halves) */}
      {rod > 0 && (
        <g transform={`translate(${lerp(0, 40, rod)} ${lerp(30, -40, easeOut(rod))}) scale(${lerp(0.6, 1.15, easeOut(rod))})`}>
          {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 22} 74 l ${sd * 10} 34 l ${sd * 16} 0`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
          {[-1, 1].map((sd) => <path key={`a${sd}`} d={`M ${sd * 44} 10 q ${sd * 34} ${-10 + 8 * Math.sin(t * 6 + sd)} ${sd * 46} ${-36}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />)}
          <rect x={-50} y={-110} width={100} height={196} rx={50} fill="#7DB33A" stroke={INK} strokeWidth={8} />
          <path d="M -30 -80 Q -36 -20 -30 40" stroke="#B5DD6E" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
          {[[-22, 30], [18, -50], [20, 50]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={6} fill="#5E8E25" />)}
          <GermEyes cx={0} cy={-46} eyes={eyes === 'closed' ? 'open' : eyes} look={look} r={18} />
          <Mouth cx={0} cy={0} w={36} smug={smug} sad={eyes === 'sad'} />
        </g>
      )}
      {/* the seed (capsule) */}
      {crack < 1 && (
        <g opacity={1 - clamp((crack - 0.6) / 0.4)}>
          <rect x={-110} y={-62} width={220} height={124} rx={62} fill="#8A9A3B" stroke={INK} strokeWidth={8} />
          <ellipse cx={-50} cy={30} rx={16} ry={8} fill="#A9B95A" />
          <ellipse cx={46} cy={36} rx={12} ry={7} fill="#A9B95A" />
          {rod <= 0 && <>
            <GermEyes cx={0} cy={6} eyes={eyes} look={look} r={20} />
            <Mouth cx={6} cy={44} w={40} smug={smug} sad={eyes === 'sad'} />
          </>}
        </g>
      )}
      {/* the armour shell: a riveted dark-grey helmet over the top; crack opens it in two halves */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * op * 90} ${-op * 60}) rotate(${sd * op * 40} ${sd * 60} -40)`} opacity={1 - clamp((crack - 0.7) / 0.3)}>
          <path d={sd < 0 ? 'M -122 -6 Q -124 -84 0 -88 L 0 -40 L -12 -24 L 4 -8 L -6 4 Q -70 -2 -122 -6 Z' : 'M 122 -6 Q 124 -84 0 -88 L 0 -40 L -12 -24 L 4 -8 L -6 4 Q 70 -2 122 -6 Z'}
            fill="#4A4F57" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={sd < 0 ? 'M -100 -40 Q -60 -74 -10 -76' : 'M 100 -40 Q 60 -74 10 -76'} stroke="#6E747D" strokeWidth={8} fill="none" strokeLinecap="round" />
          {(sd < 0 ? [[-104, -16], [-80, -54], [-44, -72]] : [[104, -16], [80, -54], [44, -72]]).map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={7} fill="#B9BEC5" stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      {crack > 0 && crack < 0.6 && [0, 1, 2, 3].map((i) => <path key={i} d={`M ${-6 + i * 4} ${-80 + i * 22} l ${i % 2 ? 14 : -14} 12`} stroke="#FFF6C2" strokeWidth={5} strokeLinecap="round" opacity={1 - crack / 0.6} />)}
      {/* armour glint: a light band sweeping across the shell */}
      {glint > -1 && glint < 1 && crack <= 0 && (
        <g>
          <clipPath id={`gl${Math.round(x)}${Math.round(y)}`}><path d="M -122 -6 Q -124 -84 0 -88 Q 124 -84 122 -6 Q 0 -4 -122 -6 Z" /></clipPath>
          <rect x={glint * 160 - 20} y={-100} width={36} height={110} fill="#fff" opacity={0.8} transform={`skewX(-20)`} clipPath={`url(#gl${Math.round(x)}${Math.round(y)})`} />
        </g>
      )}
      {zzz > 0 && [0, 1, 2].map((i) => {
        const u = ((t * 0.6 + i / 3) % 1);
        return <T key={i} x={90 + u * 70} y={-110 - u * 120} size={44 + u * 26} color="#fff" stroke={8} o={zzz * Math.sin(Math.PI * u)}>z</T>;
      })}
    </g>
  );
};

// ================================================================== kitchen props
// big Egyptian aluminium pot of white rice. (x, y) = centre of the rim; w = rim width. lid 0..1 (0 shut, 1 tilted open on the right),
// lidOff hides the lid; glow 0..1 = green poison glow on the rice; note = the paper "الجمعة"; boil 0..1 = water bubbling over
export const Pot: React.FC<{x: number; y: number; w: number; t: number; lid?: number; lidOff?: boolean; glow?: number; note?: boolean; steam?: number; boil?: number; peek?: React.ReactNode; id: string; sk?: number}> =
({x, y, w, t, lid = 0, lidOff = false, glow = 0, note = false, steam = 0, boil = 0, peek, id, sk = 1}) => {
  const h = w * 0.6, rx = w / 2, ry = w * 0.13;
  const jig = boil * Math.sin(t * 40) * 2;
  return (
    <g transform={`translate(0 ${jig})`}>
      <defs>
        <linearGradient id={`al-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8F98A2" /><stop offset="0.25" stopColor="#E6EAEE" /><stop offset="0.5" stopColor="#C3CAD1" /><stop offset="0.8" stopColor="#A4ADB6" /><stop offset="1" stopColor="#7E8792" />
        </linearGradient>
        <clipPath id={`rim-${id}`}><rect x={x - rx - 400} y={y - 2000} width={w + 800} height={2000 + 2} /></clipPath>
      </defs>
      {/* handles */}
      {[-1, 1].map((sd) => <path key={sd} d={`M ${x + sd * rx * 0.98} ${y + h * 0.16} q ${sd * w * 0.12} 0 ${sd * w * 0.12} ${h * 0.14} q 0 ${h * 0.12} ${-sd * w * 0.12} ${h * 0.12}`} stroke={INK} strokeWidth={w * 0.045} fill="none" strokeLinecap="round" />)}
      {[-1, 1].map((sd) => <path key={`i${sd}`} d={`M ${x + sd * rx * 0.98} ${y + h * 0.16} q ${sd * w * 0.12} 0 ${sd * w * 0.12} ${h * 0.14} q 0 ${h * 0.12} ${-sd * w * 0.12} ${h * 0.12}`} stroke="#B7BFC7" strokeWidth={w * 0.022} fill="none" strokeLinecap="round" />)}
      {/* body */}
      <path d={`M ${x - rx} ${y} L ${x - rx * 0.94} ${y + h} Q ${x} ${y + h + ry * 1.3} ${x + rx * 0.94} ${y + h} L ${x + rx} ${y} Z`} fill={`url(#al-${id})`} stroke={INK} strokeWidth={w * 0.018} strokeLinejoin="round" />
      <path d={`M ${x - rx * 0.97} ${y + h * 0.5} Q ${x} ${y + h * 0.5 + ry * 1.1} ${x + rx * 0.97} ${y + h * 0.5}`} stroke="#8F98A2" strokeWidth={w * 0.008} fill="none" opacity={0.6} />
      {/* rim + rice */}
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#9AA3AD" stroke={INK} strokeWidth={w * 0.018} />
      <ellipse cx={x} cy={y + ry * 0.12} rx={rx * 0.93} ry={ry * 0.82} fill="#FBF8EF" />
      {Array.from({length: 26}, (_, i) => {
        const a = rand(i + 2) * Math.PI * 2, rr = Math.sqrt(rand(i + 9));
        return <ellipse key={i} cx={x + Math.cos(a) * rr * rx * 0.82} cy={y + ry * 0.12 + Math.sin(a) * rr * ry * 0.62} rx={w * 0.022} ry={w * 0.009} fill="#fff" stroke="#E4DCC7" strokeWidth={2} transform={`rotate(${rand(i + 5) * 180} ${x + Math.cos(a) * rr * rx * 0.82} ${y + ry * 0.12 + Math.sin(a) * rr * ry * 0.62})`} />;
      })}
      {glow > 0 && <ellipse cx={x} cy={y + ry * 0.12} rx={rx * 0.93} ry={ry * 0.82} fill={POISON} opacity={0.45 * glow} />}
      {glow > 0 && <Glow x={x} y={y - ry} r={w * 0.55} c={POISON} o={0.6 * glow} id={`pg-${id}`} />}
      {peek && <g clipPath={`url(#rim-${id})`}>{peek}</g>}
      {boil > 0 && <Bubbles t={t * 2} x0={x - rx * 0.8} x1={x + rx * 0.8} y0={y + ry * 0.3} y1={y - ry * 0.2} n={14} r={w * 0.03} o={boil} seed={4} />}
      {/* front lip drawn again so the rice sits inside */}
      <path d={`M ${x - rx} ${y} Q ${x} ${y + ry * 2} ${x + rx} ${y}`} stroke={INK} strokeWidth={w * 0.018} fill="none" />
      {note && (
        <g transform={`translate(${x - rx * 0.42} ${y + h * 0.45}) rotate(-6)`}>
          <rect x={-w * 0.17} y={-w * 0.07} width={w * 0.34} height={w * 0.15} rx={8} fill="#FFF6D6" stroke={INK} strokeWidth={w * 0.009} />
          <rect x={-w * 0.05} y={-w * 0.09} width={w * 0.1} height={w * 0.035} fill="#E8D9A8" opacity={0.85} transform="rotate(-8)" />
          <T x={0} y={w * 0.005} size={w * 0.085} color={INK}>الجمعة</T>
        </g>
      )}
      {/* lid */}
      {!lidOff && (
        <g transform={`translate(${lerp(0, rx * 0.8, lid)} ${lerp(-ry * 0.2, -ry * 0.95, lid)}) rotate(${lerp(0, 11, lid)} ${x} ${y})`}>
          <ellipse cx={x} cy={y - ry * 0.1} rx={rx * 1.02} ry={ry * 1.05} fill={`url(#al-${id})`} stroke={INK} strokeWidth={w * 0.018} />
          <ellipse cx={x} cy={y - ry * 0.35} rx={rx * 0.6} ry={ry * 0.55} fill="none" stroke="#8F98A2" strokeWidth={w * 0.008} />
          <rect x={x - w * 0.07} y={y - ry * 0.35 - w * 0.06} width={w * 0.14} height={w * 0.06} rx={w * 0.03} fill="#2D2A28" stroke={INK} strokeWidth={w * 0.012} />
        </g>
      )}
      {steam > 0 && <Steam x={x - rx * 0.25} y={y - ry * 1.2} t={t} k={(w / 600) * sk} o={0.75 * steam} n={2} />}
    </g>
  );
};
// two-burner tabletop gas stove (white enamel, no brand). (x, y) = centre of the top surface; w = width; fl = flame per burner 0..1
const Stove: React.FC<{x: number; y: number; w: number; t: number; fl?: [number, number]; knob?: number}> = ({x, y, w, t, fl = [0, 0], knob = 0}) => {
  const h = w * 0.2;
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height={h} rx={w * 0.025} fill="#F3F1EA" stroke={INK} strokeWidth={w * 0.012} />
      <rect x={x - w / 2} y={y + h * 0.62} width={w} height={h * 0.38} rx={w * 0.02} fill="#DCD8CC" stroke={INK} strokeWidth={w * 0.01} />
      {[-1, 1].map((sd, i) => (
        <g key={sd}>
          <circle cx={x + sd * w * 0.18} cy={y + h * 0.81} r={h * 0.15} fill="#2D2A28" stroke={INK} strokeWidth={w * 0.006} />
          <line x1={x + sd * w * 0.18} y1={y + h * 0.81} x2={x + sd * w * 0.18 + Math.sin((i === 0 ? knob : 0) * 2) * h * 0.13} y2={y + h * 0.81 - Math.cos((i === 0 ? knob : 0) * 2) * h * 0.13} stroke="#fff" strokeWidth={w * 0.008} strokeLinecap="round" />
        </g>
      ))}
      {[-1, 1].map((sd, i) => {
        const cx = x + sd * w * 0.25, f = fl[i];
        return (
          <g key={`b${sd}`}>
            <ellipse cx={cx} cy={y + h * 0.12} rx={w * 0.16} ry={h * 0.16} fill="#3A3634" stroke={INK} strokeWidth={w * 0.008} />
            {[-1, 0, 1].map((k) => <line key={k} x1={cx - w * 0.17} y1={y + h * 0.12 + k * h * 0.07} x2={cx + w * 0.17} y2={y + h * 0.12 - k * h * 0.07} stroke="#1E1C1B" strokeWidth={w * 0.012} />)}
            {f > 0 && Array.from({length: 9}, (_, j) => {
              const fx = cx + (j - 4) * w * 0.034, fh = h * (0.35 + 0.18 * Math.sin(t * 22 + j * 1.7)) * f;
              return <path key={j} d={`M ${fx - w * 0.014} ${y + h * 0.06} Q ${fx} ${y + h * 0.06 - fh * 1.4} ${fx + w * 0.014} ${y + h * 0.06} Z`} fill="#4FA3FF" stroke="#2B6FD8" strokeWidth={2} opacity={0.95} />;
            })}
          </g>
        );
      })}
    </g>
  );
};
// a kitchen wall with tiles and a counter
const Kitchen: React.FC<{counterY: number; dark?: number; children?: React.ReactNode}> = ({counterY, dark = 0, children}) => (
  <g>
    {Array.from({length: 16}, (_, r) => <line key={`r${r}`} x1={0} y1={r * 90} x2={W} y2={r * 90} stroke="#E2CDA5" strokeWidth={3} />)}
    {Array.from({length: 13}, (_, c) => <line key={`c${c}`} x1={c * 90} y1={0} x2={c * 90} y2={counterY} stroke="#E2CDA5" strokeWidth={3} />)}
    {children}
    <rect x={-20} y={counterY} width={W + 40} height={30} fill="#B98A5A" stroke={INK} strokeWidth={6} />
    <rect x={-20} y={counterY + 30} width={W + 40} height={900} fill="#9C6F44" stroke={INK} strokeWidth={6} />
    {[120, 400, 680, 960].map((dx) => <rect key={dx} x={dx - 110} y={counterY + 70} width={220} height={300} rx={10} fill="#A97A4D" stroke={INK} strokeWidth={5} />)}
    {[120, 400, 680, 960].map((dx) => <rect key={`k${dx}`} x={dx - 14} y={counterY + 90} width={28} height={10} rx={5} fill="#E9D6AE" stroke={INK} strokeWidth={3} />)}
    {dark > 0 && <rect x={0} y={0} width={W} height={2000} fill="#0C1226" opacity={dark} />}
  </g>
);
const WallClock: React.FC<{x: number; y: number; r: number; hh: number; mm: number; s?: number; face?: string}> = ({x, y, r, hh, mm, s = 1, face = '#FFFDF6'}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r + 14} fill="#2F6FB5" stroke={INK} strokeWidth={8} />
    <circle r={r} fill={face} stroke={INK} strokeWidth={6} />
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * r * 0.8} y1={-Math.cos(a) * r * 0.8} x2={Math.sin(a) * r * 0.92} y2={-Math.cos(a) * r * 0.92} stroke={INK} strokeWidth={i % 3 ? 5 : 10} strokeLinecap="round" />; })}
    <line x1={0} y1={0} x2={Math.sin(((hh % 12) + mm / 60) / 12 * Math.PI * 2) * r * 0.5} y2={-Math.cos(((hh % 12) + mm / 60) / 12 * Math.PI * 2) * r * 0.5} stroke={INK} strokeWidth={r * 0.09} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(mm / 60 * Math.PI * 2) * r * 0.76} y2={-Math.cos(mm / 60 * Math.PI * 2) * r * 0.76} stroke={RED} strokeWidth={r * 0.06} strokeLinecap="round" />
    <circle r={r * 0.08} fill={INK} />
  </g>
));
const Bulb: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => (
  <g>
    <line x1={x} y1={-20} x2={x} y2={y - 40} stroke={INK} strokeWidth={6} />
    <path d={`M ${x - 70} ${y} Q ${x} ${y - 90} ${x + 70} ${y} Z`} fill="#C0392B" stroke={INK} strokeWidth={6} />
    <circle cx={x} cy={y + 18} r={24} fill={on > 0.5 ? '#FFF3B0' : '#6C6A62'} stroke={INK} strokeWidth={5} />
    {on > 0 && <Glow x={x} y={y + 30} r={260} c="#FFE9A8" o={0.55 * on} id="bulbg" />}
  </g>
);
const Magnifier: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = -30}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-18} y={120} width={36} height={170} rx={16} fill="#8A5A33" stroke={INK} strokeWidth={8} />
    <circle r={130} fill="rgba(190,230,255,0.35)" stroke="#3A3F48" strokeWidth={26} />
    <circle r={130} fill="none" stroke={INK} strokeWidth={6} />
    <path d="M -70 -70 Q -30 -100 10 -96" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
));
const Thermo: React.FC<{x: number; y: number; s: number; lvl: number; hot: number}> = ({x, y, s, lvl, hot}) => {
  const c = hot > 0.5 ? RED : '#FF9A3C';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-34} y={-300} width={68} height={330} rx={34} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={50} r={56} fill={c} stroke={INK} strokeWidth={8} />
      <rect x={-16} y={-280 + (1 - lvl) * 260} width={32} height={20 + lvl * 260 + 40} rx={14} fill={c} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={18} y1={-250 + i * 55} x2={34} y2={-250 + i * 55} stroke={INK} strokeWidth={5} />)}
    </g>
  );
};
// microwave (no brand). (x, y) top-left; w width. on 0..1 = lit inside; ding = "ding" mark
const Microwave: React.FC<{x: number; y: number; w: number; t: number; on: number; plateGlow?: number; ding?: number; light?: number}> = ({x, y, w, t, on, plateGlow = 0, ding = 0, light = 0}) => {
  const h = w * 0.62;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={w * 0.05} fill="#E9ECEF" stroke={INK} strokeWidth={8} />
      <rect x={x + w * 0.06} y={y + h * 0.12} width={w * 0.62} height={h * 0.76} rx={w * 0.03} fill={on > 0 ? '#F7D774' : '#4A4F57'} stroke={INK} strokeWidth={7} />
      {on > 0 && <g>
        <ellipse cx={x + w * 0.37} cy={y + h * 0.72} rx={w * 0.22} ry={w * 0.05} fill="#fff" stroke={INK} strokeWidth={5} transform={`rotate(0)`} />
        <ellipse cx={x + w * 0.37} cy={y + h * 0.66} rx={w * 0.14} ry={w * 0.045} fill="#FBF8EF" stroke={INK} strokeWidth={4} />
        {plateGlow > 0 && <ellipse cx={x + w * 0.37} cy={y + h * 0.66} rx={w * 0.14} ry={w * 0.045} fill={POISON} opacity={0.6 * plateGlow} />}
        {plateGlow > 0 && <Glow x={x + w * 0.37} y={y + h * 0.6} r={w * 0.25} c={POISON} o={0.7 * plateGlow} id={`mwg${Math.round(x)}`} />}
        {[0, 1, 2].map((i) => <path key={i} d={`M ${x + w * 0.12} ${y + h * (0.25 + i * 0.12)} q ${w * 0.05} ${-10 * Math.sin(t * 8 + i)} ${w * 0.1} 0`} stroke="#E2A93B" strokeWidth={4} fill="none" opacity={0.7} />)}
      </g>}
      <rect x={x + w * 0.74} y={y + h * 0.12} width={w * 0.2} height={h * 0.2} rx={6} fill="#1E2A22" stroke={INK} strokeWidth={5} />
      {on > 0 && <T x={x + w * 0.84} y={y + h * 0.22} size={w * 0.07} color="#7CFF9A" ltr>{(Math.floor(t) % 60).toString().padStart(2, '0')}</T>}
      {Array.from({length: 6}, (_, i) => <rect key={i} x={x + w * 0.76 + (i % 2) * w * 0.09} y={y + h * 0.42 + Math.floor(i / 2) * h * 0.13} width={w * 0.07} height={h * 0.08} rx={5} fill="#C9CDD2" stroke={INK} strokeWidth={4} />)}
      {light > 0 && <Glow x={x + w * 0.37} y={y + h * 0.5} r={w * 0.7} c="#F7D774" o={light * 0.6} id={`mwl${Math.round(x)}`} />}
      {ding > 0 && <T x={x + w * 0.5} y={y - 50} size={w * 0.16} color={YEL} stroke={12} s={ding} ltr>!</T>}
    </g>
  );
};
// fridge (no brand). (x, y) top-left. door 0..1 open (swings to the left)
const Fridge: React.FC<{x: number; y: number; w: number; h: number; door?: number; children?: React.ReactNode}> = ({x, y, w, h, door = 0, children}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={26} fill="#EEF2F5" stroke={INK} strokeWidth={9} />
    <rect x={x + 16} y={y + 16} width={w - 32} height={h - 32} rx={16} fill="#CFE8F7" stroke={INK} strokeWidth={6} />
    {[0.36, 0.62].map((f) => <line key={f} x1={x + 16} y1={y + h * f} x2={x + w - 16} y2={y + h * f} stroke="#9CC7E0" strokeWidth={8} />)}
    {children}
    {door < 1 && (
      <g transform={`translate(${x} ${y}) scale(${1 - door} 1)`}>
        <rect x={0} y={0} width={w} height={h * 0.3} rx={24} fill="#F7FAFC" stroke={INK} strokeWidth={9} />
        <rect x={0} y={h * 0.3} width={w} height={h * 0.7} rx={24} fill="#F7FAFC" stroke={INK} strokeWidth={9} />
        <rect x={w - 46} y={h * 0.08} width={18} height={h * 0.15} rx={9} fill="#B9C2CB" stroke={INK} strokeWidth={5} />
        <rect x={w - 46} y={h * 0.36} width={18} height={h * 0.22} rx={9} fill="#B9C2CB" stroke={INK} strokeWidth={5} />
      </g>
    )}
  </g>
);
// a plate (seen at an angle) with food: 'rice' | 'pasta'
const Plate: React.FC<{x: number; y: number; w: number; food: 'rice' | 'pasta'; t: number; steam?: number}> = ({x, y, w, food, t, steam = 0}) => (
  <g>
    <ellipse cx={x} cy={y + w * 0.05} rx={w / 2} ry={w * 0.16} fill="#C9CDD2" stroke={INK} strokeWidth={8} />
    <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.16} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
    <ellipse cx={x} cy={y} rx={w * 0.36} ry={w * 0.11} fill="none" stroke="#E1E5EA" strokeWidth={5} />
    {food === 'rice' ? <>
      <path d={`M ${x - w * 0.3} ${y + w * 0.02} Q ${x - w * 0.28} ${y - w * 0.22} ${x} ${y - w * 0.24} Q ${x + w * 0.28} ${y - w * 0.22} ${x + w * 0.3} ${y + w * 0.02} Q ${x} ${y + w * 0.09} ${x - w * 0.3} ${y + w * 0.02} Z`} fill="#FBF8EF" stroke={INK} strokeWidth={7} />
      {Array.from({length: 18}, (_, i) => <ellipse key={i} cx={x + (rand(i + 1) - 0.5) * w * 0.48} cy={y - w * 0.04 - rand(i + 7) * w * 0.15} rx={w * 0.026} ry={w * 0.011} fill="#fff" stroke="#E4DCC7" strokeWidth={2} transform={`rotate(${rand(i + 3) * 180} ${x + (rand(i + 1) - 0.5) * w * 0.48} ${y - w * 0.04 - rand(i + 7) * w * 0.15})`} />)}
    </> : <>
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${x - w * 0.3 + i * w * 0.045} ${y + w * 0.03} q ${w * 0.08} ${-w * (0.1 + 0.08 * rand(i))} ${w * 0.03} ${-w * 0.2} q ${-w * 0.06} ${w * 0.05} ${w * 0.1} ${w * 0.12}`} stroke="#E8C66A" strokeWidth={w * 0.022} fill="none" strokeLinecap="round" />)}
      {Array.from({length: 14}, (_, i) => <path key={`o${i}`} d={`M ${x - w * 0.3 + i * w * 0.045} ${y + w * 0.03} q ${w * 0.08} ${-w * (0.1 + 0.08 * rand(i))} ${w * 0.03} ${-w * 0.2} q ${-w * 0.06} ${w * 0.05} ${w * 0.1} ${w * 0.12}`} stroke="#9C7A2A" strokeWidth={2} fill="none" />)}
      <path d={`M ${x - w * 0.16} ${y - w * 0.14} Q ${x} ${y - w * 0.26} ${x + w * 0.16} ${y - w * 0.14} Q ${x + w * 0.1} ${y - w * 0.06} ${x} ${y - w * 0.08} Q ${x - w * 0.12} ${y - w * 0.05} ${x - w * 0.16} ${y - w * 0.14} Z`} fill="#D9442F" stroke={INK} strokeWidth={6} />
      <ellipse cx={x - w * 0.04} cy={y - w * 0.17} rx={w * 0.03} ry={w * 0.015} fill="#F07A5E" />
    </>}
    {steam > 0 && <Steam x={x} y={y - w * 0.26} t={t} k={w / 600} o={0.7 * steam} n={2} />}
  </g>
);
const CalPage: React.FC<{x: number; y: number; s: number; text: string; w?: number; h?: number; size?: number}> = ({x, y, s, text, w = 480, h = 520, size = 200}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2 + 12} y={-h / 2 + 16} width={w} height={h} rx={26} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="#FFFDF6" stroke={INK} strokeWidth={10} />
    <path d={`M ${-w / 2} ${-h / 2 + 120} L ${-w / 2} ${-h / 2 + 26} Q ${-w / 2} ${-h / 2} ${-w / 2 + 26} ${-h / 2} L ${w / 2 - 26} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 26} L ${w / 2} ${-h / 2 + 120} Z`} fill="#2F6FB5" stroke={INK} strokeWidth={10} />
    {[-1, 1].map((q) => <rect key={q} x={q * w * 0.25 - 14} y={-h / 2 - 40} width={28} height={80} rx={14} fill="#C9CDD2" stroke={INK} strokeWidth={6} />)}
    <T x={0} y={60} size={size} color={RED} stroke={12}>{text}</T>
  </g>
));
// a strip of 5 calendar days, crossed one by one (n = how many crossed so far, fractional = the cross being drawn)
const DayStrip: React.FC<{x: number; y: number; s: number; n: number}> = ({x, y, s, n}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3, 4].map((i) => {
      const cx = (i - 2) * 112, u = clamp(n - i);
      return (
        <g key={i}>
          <rect x={cx - 50} y={-56} width={100} height={112} rx={14} fill="#FFFDF6" stroke={INK} strokeWidth={7} />
          <rect x={cx - 50} y={-56} width={100} height={30} rx={10} fill="#2F6FB5" stroke={INK} strokeWidth={6} />
          <T x={cx} y={20} size={52} color={INK}>{'١٢٣٤٥'[i]}</T>
          {u > 0 && <path d={`M ${cx - 36} ${-30} L ${cx - 36 + 72 * Math.min(1, u * 2)} ${-30 + 76 * Math.min(1, u * 2)}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
          {u > 0.5 && <path d={`M ${cx + 36} ${-30} L ${cx + 36 - 72 * (u - 0.5) * 2} ${-30 + 76 * (u - 0.5) * 2}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
        </g>
      );
    })}
  </g>
));
// Belgium: three vertical stripes black / yellow / red, no emblem
const Flag: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-30} width={16} height={420} rx={6} fill="#8A8F96" stroke={INK} strokeWidth={6} />
    {[['#1E1E1E', 0], ['#FDDA24', 1], ['#EF3340', 2]].map(([c, i]) => {
      const x0 = 8 + (i as number) * 80, w0 = Math.sin(t * 3 + (i as number)) * 8;
      return <path key={i as number} d={`M ${x0} ${-20 + w0 * 0.3} L ${x0 + 80} ${-20 + w0} L ${x0 + 80} ${180 + w0} L ${x0} ${180 + w0 * 0.3} Z`} fill={c as string} />;
    })}
    <path d={`M 8 -20 L 248 ${-20 + Math.sin(t * 3 + 2) * 8} L 248 ${180 + Math.sin(t * 3 + 2) * 8} L 8 180 Z`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
));
const AlarmClock: React.FC<{x: number; y: number; s: number; t: number; ring: number}> = ({x, y, s, t, ring}) => {
  const sh = ring > 0 ? Math.sin(t * 60) * 6 * ring : 0;
  return (
    <g transform={`translate(${x + sh} ${y}) rotate(${sh * 0.8}) scale(${s})`}>
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 70} -110 q ${sd * 40} -10 ${sd * 60} 30 Z`} fill="#C9CDD2" stroke={INK} strokeWidth={7} />)}
      {[-1, 1].map((sd) => <circle key={`b${sd}`} cx={sd * 78} cy={-104} r={34} fill={RED} stroke={INK} strokeWidth={7} />)}
      <circle cx={0} cy={-50 + 0} r={6} fill={INK} />
      {[-1, 1].map((sd) => <line key={`l${sd}`} x1={sd * 60} y1={90} x2={sd * 80} y2={130} stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
      <circle r={120} fill={RED} stroke={INK} strokeWidth={9} />
      <circle r={96} fill="#FFFDF6" stroke={INK} strokeWidth={7} />
      {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * 76} y1={-Math.cos(a) * 76} x2={Math.sin(a) * 88} y2={-Math.cos(a) * 88} stroke={INK} strokeWidth={i % 3 ? 4 : 8} />; })}
      <line x1={0} y1={0} x2={44} y2={-26} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {ring > 0 && [-1, 1].map((sd) => [0, 1].map((k) => <path key={`${sd}${k}`} d={`M ${sd * (150 + k * 34)} -60 q ${sd * 20} 60 0 120`} stroke={YEL} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 20 + k)} />))}
    </g>
  );
};
// a building facade with one bedroom window (night / morning); lit 0..1 = warm light inside; morning 0..1 = sunlit wall
const Window: React.FC<{cx: number; cy: number; lit: number; morning: number; t: number}> = ({cx, cy, lit, morning}) => (
  <g>
    <rect x={cx - 260} y={cy - 300} width={520} height={600} rx={10} fill={lerp(0, 1, morning) > 0.5 ? '#E9C79A' : '#3A3F5C'} stroke={INK} strokeWidth={10} />
    <rect x={cx - 200} y={cy - 240} width={400} height={440} rx={8} fill={lit > 0 ? '#FFD98A' : morning > 0 ? '#B9D9F2' : '#141A2E'} stroke={INK} strokeWidth={10} />
    {lit > 0 && <rect x={cx - 200} y={cy - 240} width={400} height={440} fill="#FFE9B0" opacity={lit * 0.6} />}
    {/* curtains */}
    <path d={`M ${cx - 200} ${cy - 240} L ${cx - 80} ${cy - 240} Q ${cx - 110} ${cy - 20} ${cx - 70} ${cy + 200} L ${cx - 200} ${cy + 200} Z`} fill="#B5524A" stroke={INK} strokeWidth={7} opacity={0.95} />
    <path d={`M ${cx + 200} ${cy - 240} L ${cx + 80} ${cy - 240} Q ${cx + 110} ${cy - 20} ${cx + 70} ${cy + 200} L ${cx + 200} ${cy + 200} Z`} fill="#B5524A" stroke={INK} strokeWidth={7} opacity={0.95} />
    <line x1={cx} y1={cy - 240} x2={cx} y2={cy + 200} stroke={INK} strokeWidth={9} />
    <line x1={cx - 200} y1={cy - 20} x2={cx + 200} y2={cy - 20} stroke={INK} strokeWidth={9} />
    <rect x={cx - 240} y={cy + 196} width={480} height={34} rx={8} fill="#D9D2C2" stroke={INK} strokeWidth={8} />
  </g>
);
const Phone: React.FC<{x: number; y: number; s: number; t: number; children?: React.ReactNode}> = ({x, y, s, children}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={400} rx={34} fill="#2D2A28" stroke={INK} strokeWidth={8} />
    <rect x={-94} y={-170} width={188} height={340} rx={16} fill="#EAF4FB" />
    {children}
  </g>
));
const SendArrow: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BE0" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
));
const CommentIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -90 -60 Q -90 -84 -66 -84 L 66 -84 Q 90 -84 90 -60 L 90 26 Q 90 50 66 50 L -20 50 L -56 88 L -50 50 L -66 50 Q -90 50 -90 26 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-40, 0, 40].map((dx) => <circle key={dx} cx={dx} cy={-16} r={12} fill={INK} />)}
  </g>
));
const DownArrow: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -26 -40 L 26 -40 L 26 0 L 52 0 L 0 50 L -52 0 L -26 0 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
));
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${12 * Math.sin(t * 10)}) scale(${s})`}>
    <path d="M -34 20 Q -34 -34 0 -38 Q 34 -34 34 20 L 42 30 L -42 30 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={38} r={9} fill={YEL} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-42} r={6} fill={YEL} stroke={INK} strokeWidth={4} />
  </g>
));
// the mother's hand + sleeve (hands only, no face), coming from the right; holding = cooking spoon in the hand
const MomHand: React.FC<{x: number; y: number; s: number; spoon?: boolean; rot?: number; flip?: boolean}> = ({x, y, s, spoon = false, rot = 0, flip = false}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <rect x={40} y={-46} width={700} height={92} rx={30} fill="#7A3B6B" stroke={INK} strokeWidth={8} />
    {[120, 260, 400].map((dx) => <circle key={dx} cx={dx} cy={-6} r={12} fill="#E8B5D6" opacity={0.8} />)}
    <rect x={20} y={-52} width={50} height={104} rx={16} fill="#5E2C52" stroke={INK} strokeWidth={7} />
    {spoon && <g><rect x={-210} y={-12} width={230} height={22} rx={10} fill="#8A5A33" stroke={INK} strokeWidth={6} /><ellipse cx={-226} cy={0} rx={44} ry={30} fill="#B9C2CB" stroke={INK} strokeWidth={7} /></g>}
    <path d="M 24 -40 Q -30 -48 -50 -20 Q -66 6 -40 30 Q -10 48 24 40 Z" fill="#C98D5E" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -36 -14 L 0 -14 M -38 6 L 0 6" stroke="#A9714A" strokeWidth={5} strokeLinecap="round" />
  </g>
));
// rule-card icons
const IconStopwatch: React.FC = () => (
  <g><circle r={58} fill="#FFFDF6" stroke={INK} strokeWidth={8} /><rect x={-12} y={-86} width={24} height={22} rx={6} fill={INK} /><line x1={0} y1={0} x2={0} y2={-40} stroke={RED} strokeWidth={9} strokeLinecap="round" /><line x1={0} y1={0} x2={28} y2={10} stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>
);
const IconSnow: React.FC = () => (
  <g stroke="#2F9BE0" strokeWidth={12} strokeLinecap="round">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-62} x2={0} y2={62} /><path d="M -18 -44 L 0 -26 L 18 -44 M -18 44 L 0 26 L 18 44" fill="none" /></g>)}</g>
);
const IconCal: React.FC = () => (
  <g><rect x={-56} y={-50} width={112} height={106} rx={12} fill="#FFFDF6" stroke={INK} strokeWidth={8} /><rect x={-56} y={-50} width={112} height={30} rx={10} fill={RED} stroke={INK} strokeWidth={7} /><T x={0} y={18} size={56} color={INK}>١</T></g>
);
const IconFlame: React.FC = () => (
  <g><path d="M 0 -70 Q 50 -20 44 20 Q 40 62 0 64 Q -40 62 -44 20 Q -48 -14 -14 -36 Q -10 -8 6 -4 Q 14 -34 0 -70 Z" fill="#FF8A2A" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M 0 0 Q 22 24 16 40 Q 10 56 0 56 Q -14 54 -16 40 Q -18 22 0 0 Z" fill={YEL} /></g>
);
// smell / taste icons (each gets a ✔ = "no warning sign")
const IconNose: React.FC = () => (
  <g><path d="M -20 -60 Q -10 0 -40 30 Q -44 50 -20 52 Q 0 60 20 50 Q 34 40 22 26" fill="#C98D5E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${40 + i * 4} ${-50 + i * 28} q 20 -10 40 0 q 20 10 40 0`} stroke="#9AA3AD" strokeWidth={7} fill="none" strokeLinecap="round" />)}</g>
);
const IconTongue: React.FC = () => (
  <g><path d="M -64 -20 Q 0 -44 64 -20 Q 60 0 0 0 Q -60 0 -64 -20 Z" fill="#7A2E2A" stroke={INK} strokeWidth={8} /><path d="M -36 -4 Q -40 60 0 64 Q 40 60 36 -4 Z" fill="#F08080" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><line x1={0} y1={6} x2={0} y2={40} stroke="#C45A5A" strokeWidth={5} /></g>
);
const IceCube: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-120} width={300} height={240} rx={30} fill="#BFE7FF" stroke="#2F7FB5" strokeWidth={9} opacity={0.95} />
    <g transform="scale(0.85)"><Germ x={0} y={10} s={1} t={t} eyes="sad" smug={0} /></g>
    <rect x={-150} y={-120} width={300} height={240} rx={30} fill="#E8F7FF" opacity={0.35} />
    <path d="M -120 -90 L -60 -90" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.9} />
    <path d="M -126 -60 L -126 0" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
  </g>
));
const ThumbUp: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={-20} width={60} height={56} rx={16} fill="#C98D5E" stroke={INK} strokeWidth={6} />
    <rect x={-16} y={-62} width={26} height={52} rx={13} fill="#C98D5E" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <line key={i} x1={-24} y1={-4 + i * 14} x2={18} y2={-4 + i * 14} stroke="#A9714A" strokeWidth={4} />)}
  </g>
));

// ================================================================== inside the pot: big warm-dark rice grains (lit enough to read)
const GRAINS: [number, number, number, number][] = [
  [140, 160, 150, -20], [420, 80, 170, 15], [760, 150, 160, -35], [980, 330, 150, 20], [90, 470, 160, 30], [300, 640, 150, -10],
  [820, 600, 170, 40], [1000, 820, 150, -25], [120, 860, 170, 10], [560, 900, 140, -40], [640, 320, 120, 60], [300, 300, 120, -60],
];
const Grains: React.FC<{glow?: number; t: number; skip?: number[]}> = ({glow = 0, t, skip = []}) => (
  <g>
    {GRAINS.map(([x, y, r, a], i) => skip.includes(i) ? null : (
      <g key={i} transform={`translate(${x} ${y + Math.sin(t * 0.8 + i) * 4}) rotate(${a})`}>
        <ellipse rx={r} ry={r * 0.42} fill="#F5EFE0" stroke={INK} strokeWidth={8} />
        <ellipse cx={-r * 0.25} cy={-r * 0.14} rx={r * 0.5} ry={r * 0.12} fill="#fff" opacity={0.9} />
        <ellipse cx={r * 0.3} cy={r * 0.16} rx={r * 0.45} ry={r * 0.1} fill="#D9CFB8" opacity={0.7} />
        {glow > 0 && <ellipse rx={r} ry={r * 0.42} fill={POISON} opacity={0.55 * glow} />}
      </g>
    ))}
  </g>
);
const Inside: React.FC<{t: number; glow?: number; light?: number; children?: React.ReactNode; skip?: number[]}> = ({t, glow = 0, light = 0, children, skip}) => (
  <Scene bg={POT_IN}>
    <Glow x={540} y={420} r={620} c="#FFC27A" o={0.35} id="potin" />
    {light > 0 && <Glow x={880} y={140} r={700} c="#FFE7B0" o={0.55 * light} id="potmorn" />}
    <Grains t={t} glow={glow} skip={skip} />
    {glow > 0 && <Glow x={540} y={520} r={700} c={POISON} o={0.3 * glow} id="potgl" />}
    {children}
  </Scene>
);

// ================================================================== 0 — HOOK / frame 0 (and the loop): a BIG close-up of the aluminium pot of
// white rice on the stove, lid tilted open, a thin steam curl rising, the note "الجمعة" on the pot, THE GERM peeking over the rim.
// Drawn in a 1080 x 626 region; hk = 1 puts it at the top of the board (y 30..656) with the hook card under it, hk = 0 lets it grow.
// t = board time (negative in the loop so the steam / peek motion continues across the cut).
const peekAt = (t: number) => 0.5 + 0.5 * Math.sin(t * 2.6 + 0.3); // 1 = up over the rim, 0 = ducked
export const PotBoard: React.FC<{t: number; hk: number}> = ({t, hk}) => {
  const sc = lerp(1.18, 1, hk), ty = lerp(230, 30, hk);
  const pk = peekAt(t);
  return (
    <Scene bg={KITCHEN}>
      <g transform={`translate(${540 * (1 - sc)} ${ty}) scale(${sc})`}>
        <rect x={-600} y={-1600} width={2280} height={2040} fill="#F3E2C1" />
        {Array.from({length: 26}, (_, r) => <line key={`r${r}`} x1={-600} y1={-1600 + r * 80} x2={1680} y2={-1600 + r * 80} stroke="#E2CDA5" strokeWidth={3} />)}
        {Array.from({length: 30}, (_, c) => <line key={`c${c}`} x1={-600 + c * 80} y1={-1600} x2={-600 + c * 80} y2={455} stroke="#E2CDA5" strokeWidth={3} />)}
        <rect x={-600} y={455} width={2280} height={1400} fill="#9C6F44" />
        <rect x={-600} y={455} width={2280} height={24} fill="#B98A5A" stroke={INK} strokeWidth={5} />
        <Stove x={540} y={455} w={940} t={t} />
        <Pot x={520} y={170} w={500} t={t} lid={1} note steam={1} sk={0.42} id="p0"
          peek={<Germ x={355} y={205 - 155 * pk} s={1.0} t={t} eyes="open" smug={0.6} look={Math.sin(t * 1.3) * 0.6} rot={-6 + 6 * Math.sin(t * 2)} />} />
      </g>
    </Scene>
  );
};

// ================================================================== 1 — wide kitchen: the mother's hands put the big pot on the stove; the wall
// clock spins evening -> night; the kitchen light goes off on "باتت" and the pot sits alone in the dark
const B1: React.FC<BoardProps> = ({t, b0}) => {
  const eKb = wi(12) - b0, eBat = wi(16) - b0;
  const put = easeInOut(seg(t, 0.1, 1.1)), away = easeIn(seg(t, eKb + 0.2, eKb + 0.9));
  const hh = lerp(18, 23.5, seg(t, 0.5, eBat + 0.6));
  const off = seg(t, eBat, eBat + 0.12);
  return (
    <Scene bg={KITCHEN}>
      <Kitchen counterY={760} dark={off * 0.72}>
        <WallClock x={860} y={200} r={110} hh={Math.floor(hh)} mm={(hh % 1) * 60} />
        <Bulb x={300} y={150} on={1 - off} />
      </Kitchen>
      <Stove x={540} y={700} w={760} t={t} />
      <g transform={`translate(${lerp(700, 0, put) + away * 900} ${lerp(-120, 0, put) - away * 60})`}>
        <Pot x={540} y={500} w={500} t={t} lid={0} note id="p1" />
        <MomHand x={845} y={585} s={0.9 * (1 - 0) } spoon={false} rot={-8} />
      </g>
      {off > 0 && <rect x={0} y={0} width={W} height={1200} fill="#0C1226" opacity={off * 0.0} />}
      {off > 0 && <Glow x={540} y={520} r={380} c="#7E9BD6" o={0.25 * off} id="b1moon" />}
    </Scene>
  );
};

// ================================================================== 2 — next morning: حمادة in pajamas turns on the stove; the pot boils hard on
// "غلت"; he points at the flame proudly on "النار بتموت أي ميكروب" (confident face)
const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eGh = wi(25) - b0, eNar = wi(27) - b0;
  const knob = easeOut(seg(t, 0.3, 0.6));
  const fl = seg(t, 0.55, 0.75);
  const boil = clamp(0.25 + seg(t, eGh - 0.3, eGh));
  const point = seg(t, eNar - 0.15, eNar + 0.05);
  const l: ArmT = point > 0 ? {tx: lerp(72, -110, point), ty: lerp(432, 420, point)} : t < 0.7 ? {tx: -40, ty: 400} : null;
  return (
    <Scene bg={KITCHEN}>
      <Kitchen counterY={760}>
        <WallClock x={150} y={170} r={90} hh={8} mm={10} />
        <path d="M 860 80 L 1060 80 L 1060 330 L 860 330 Z" fill="#BFE3FA" stroke={INK} strokeWidth={8} />
        <Glow x={960} y={200} r={260} c="#FFF2C2" o={0.6} id="b2sun" />
      </Kitchen>
      <Stove x={400} y={700} w={640} t={t} fl={[fl, 0]} knob={knob} />
      <Pot x={330} y={520} w={420} t={t} lid={0} lidOff boil={boil} steam={boil} id="p2" />
      <Hamada x={820} y={250} h={640} t={t} face={t < eNar - 0.1 ? 'neutral' : 'happy'} l={l} id="h2" />
      {point > 0.5 && <g opacity={clamp((point - 0.5) * 2)}><path d={`M 600 640 l -60 20 l 20 -50`} fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>}
    </Scene>
  );
};

// ================================================================== 3 — "طب تعالى نبص جوه الحلة": a magnifying glass swoops in over the pot and the
// board dives inside (the pot grows until the rice fills the board, then the grains view takes over)
const B3: React.FC<BoardProps> = ({t, b0}) => {
  const eNb = wi(33) - b0, eJw = wi(34) - b0;
  const sw = easeOut(seg(t, 0.15, eNb + 0.1));
  const dive = easeIn(seg(t, eJw, eJw + 0.55));
  const inside = seg(t, eJw + 0.45, eJw + 0.7);
  return (
    <Scene bg={KITCHEN} html={inside > 0 ? <div style={{position: 'absolute', inset: 0, opacity: inside}}><Inside t={t} /></div> : null}>
      <g transform={`translate(540 520) scale(${1 + dive * 7}) translate(-540 -520)`}>
        <Kitchen counterY={780} />
        <Stove x={540} y={720} w={700} t={t} fl={[0.6, 0]} />
        <Pot x={540} y={520} w={520} t={t} lidOff steam={1} id="p3" />
        <Magnifier x={lerp(1100, 560, sw)} y={lerp(-100, 470, sw)} s={0.9} rot={lerp(-60, -30, sw)} />
      </g>
    </Scene>
  );
};

// ================================================================== 4 — between the grains: THE GERM asleep in its armoured seed ("zzz"); its tag
// "باسيلس سيريوس" pops on the name; on "درع" the armour glints
const B4: React.FC<BoardProps> = ({t, b0}) => {
  const eNm = wi(42) - b0, eDr = wi(48) - b0;
  return (
    <Inside t={t}>
      <Germ x={540} y={520} s={1.7} t={t} eyes="closed" zzz={1} smug={0.2} glint={eDr > 0 ? lerp(-1, 1, seg(t, eDr, eDr + 0.5)) - (t < eDr ? 2 : 0) : -1} rot={Math.sin(t * 1.2) * 2} />
      <g transform={`translate(0 ${Math.sin(t * 2) * 4})`}>
        <path d="M 540 360 L 540 300" stroke="#fff" strokeWidth={6} opacity={popIn(t - eNm) > 0 ? 1 : 0} />
        <Tag x={540} y={260} s={popIn(t - eNm)} text="باسيلس سيريوس" w={560} size={60} />
      </g>
    </Inside>
  );
};

// ================================================================== 5 — boiling bubbles; ordinary germs (pink round blobs, no armour) pop and vanish
// on "بيموت الميكروبات العادية"; THE GERM bounces in the bubbles untouched and smiles smugly on "سليمة"
const PinkGerm: React.FC<{x: number; y: number; s: number; pop: number; t: number}> = ({x, y, s, pop, t}) => {
  if (pop >= 1) return null;
  if (pop > 0) return (
    <g transform={`translate(${x} ${y})`} opacity={1 - pop}>
      {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 30 * s} y1={Math.sin(a) * 30 * s} x2={Math.cos(a) * (40 + pop * 70) * s} y2={Math.sin(a) * (40 + pop * 70) * s} stroke="#FF9FC4" strokeWidth={10 * s} strokeLinecap="round" />; })}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 5 + x) * 6}) scale(${s})`}>
      <circle r={52} fill="#FF9FC4" stroke={INK} strokeWidth={7} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 58} cy={Math.sin(a) * 58} r={9} fill="#FF9FC4" stroke={INK} strokeWidth={5} />; })}
      {[-1, 1].map((sd) => <circle key={sd} cx={sd * 18} cy={-8} r={7} fill={INK} />)}
      <path d="M -14 16 Q 0 24 14 16" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};
const PINK: [number, number, number][] = [[200, 300, 0], [860, 260, 1], [170, 700, 2], [900, 640, 3], [360, 160, 4], [720, 840, 5]];
const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eBy = wi(50) - b0, eSl = wi(57) - b0;
  const bounce = Math.abs(Math.sin(t * 4.2)) * 60;
  return (
    <Inside t={t}>
      <Bubbles t={t} x0={60} x1={1020} y0={1150} y1={-60} n={34} r={40} seed={2} />
      {PINK.map(([x, y, i]) => <PinkGerm key={i} x={x} y={y} s={1.1} t={t} pop={seg(t, eBy + i * 0.14, eBy + i * 0.14 + 0.3)} />)}
      <Germ x={540} y={540 - bounce} s={1.5} t={t} eyes="open" smug={t > eSl ? 1 : 0.3} rot={Math.sin(t * 4.2) * 6} look={Math.sin(t * 2) * 0.7} />
      {t > eSl && <Glow x={540} y={500} r={260} c="#FFF6C2" o={0.4 * (1 - seg(t, eSl + 0.6, eSl + 1.2))} id="b5s" />}
    </Inside>
  );
};

// ================================================================== 6 — the bubbles stop, a thermometer drops from hot red to warm orange; on
// "تصحى" the germ's eyes snap open, the armour cracks and the rod-shaped germ steps out
const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eMh = wi(63) - b0, eTs = wi(65) - b0;
  const cool = seg(t, 0.2, eMh + 0.5);
  const crack = seg(t, eTs + 0.05, eTs + 0.45), rod = seg(t, eTs + 0.2, eTs + 0.8);
  return (
    <Inside t={t}>
      <Bubbles t={t} x0={60} x1={1020} y0={1150} y1={-60} n={20} r={34} o={1 - seg(t, 0, 0.8)} seed={2} />
      <Thermo x={930} y={520} s={1.25} lvl={lerp(0.95, 0.45, easeInOut(cool))} hot={1 - cool} />
      <Germ x={480} y={560} s={1.6} t={t} eyes={t < eTs ? 'closed' : 'open'} crack={crack} rod={rod} smug={0.7} zzz={t < eTs - 0.3 ? 1 : 0} />
    </Inside>
  );
};

// ================================================================== 7 — on "بيتضاعف" the germ splits 1 -> 2 -> 4 -> 8 with a pop each, a corner clock
// shows "٢٠ دقيقة" per split; on "جيش" the board fills with germs standing in rows like an army, morning light through a window
const ROD = (x: number, y: number, s: number, t: number, k: number, o = 1) => <Germ key={`${k}`} x={x} y={y} s={s} t={t} crack={1} rod={1} eyes="open" smug={0.6} o={o} look={Math.sin(t * 2 + k) * 0.5} />;
const B7: React.FC<BoardProps> = ({t, b0}) => {
  const e0 = wi(70) - b0, eJ = wi(76) - b0;
  const step = [e0, wi(71) - b0, wi(72) - b0, wi(73) - b0];
  const n = step.filter((s) => t >= s).length; // 0..4 splits -> 1,2,4,8,16
  const army = seg(t, eJ - 0.05, eJ + 0.25);
  const count = Math.min(8, 2 ** Math.min(n, 3));
  const pos = (i: number, c: number): [number, number] => {
    const cols = c <= 2 ? c : c <= 4 ? 2 : 4, rows = Math.ceil(c / cols);
    const cx = 120 + (i % cols + 0.5) * (760 / cols), cy = 200 + (Math.floor(i / cols) + 0.5) * (760 / rows);
    return [cx, cy];
  };
  const lastSplit = n > 0 ? step[n - 1] : -9;
  const pop = popIn(t - lastSplit, 0.25);
  const sz = count <= 1 ? 1.2 : count <= 2 ? 1.0 : count <= 4 ? 0.85 : 0.62;
  return (
    <Inside t={t} light={army}>
      {army < 1 && Array.from({length: count}, (_, i) => { const [x, y] = pos(i, count); return ROD(x, y + 40, sz * (i >= count / 2 && n > 0 ? lerp(0.6, 1, pop) : 1), t, i, 1 - army); })}
      {army > 0 && Array.from({length: 18}, (_, i) => {
        const r = Math.floor(i / 6), c = i % 6;
        return ROD(105 + c * 174, 240 + r * 270 + Math.sin(t * 8 + i) * 6, 0.58, t, 100 + i, army);
      })}
      {army > 0 && <g opacity={army}>
        <rect x={-10} y={-10} width={260} height={150} rx={0} fill="none" />
      </g>}
      <g transform="translate(925 120)">
        <circle r={78} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
        <line x1={0} y1={0} x2={Math.sin(n * 2.1) * 52} y2={-Math.cos(n * 2.1) * 52} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        <circle r={7} fill={INK} />
        <Tag x={0} y={130} s={n > 0 ? popIn(t - step[0]) : 0} text="٢٠ دقيقة" w={250} size={48} color={INK} bg={YEL} />
      </g>
    </Inside>
  );
};

// ================================================================== 8 — the germ army holds tiny green potion bottles and pours green drops onto the
// rice; the rice gets a faint green glow on "سم"
const Bottle: React.FC<{x: number; y: number; s: number; tilt: number}> = ({x, y, s, tilt}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <rect x={-8} y={-50} width={16} height={18} fill="#8A5A33" stroke={INK} strokeWidth={4} />
    <path d="M -10 -34 L 10 -34 L 10 -20 Q 28 -10 28 14 Q 28 40 0 40 Q -28 40 -28 14 Q -28 -10 -10 -20 Z" fill="#5BD66A" stroke={INK} strokeWidth={5} />
    <path d="M -16 8 Q -12 26 4 30" stroke="#C8FFB8" strokeWidth={5} fill="none" opacity={0.8} />
  </g>
);
const B8: React.FC<BoardProps> = ({t, b0}) => {
  const eSm = wi(80) - b0;
  const glow = seg(t, eSm - 0.1, eSm + 0.4);
  const tilt = 70 * easeOut(seg(t, 0.2, 0.6));
  const spots: [number, number][] = [[260, 330], [540, 280], [820, 330], [400, 560], [680, 560]];
  return (
    <Inside t={t} glow={glow} light={0.6} skip={[10, 11]}>
      {spots.map(([x, y], i) => (
        <g key={i}>
          {ROD(x, y, 0.62, t, 200 + i)}
          <Bottle x={x + 60} y={y - 10} s={1.1} tilt={tilt} />
          {tilt > 40 && [0, 1, 2].map((k) => { const u = ((t * 1.4 + k / 3 + i * 0.2) % 1); return <path key={k} d="M 0 -14 Q 10 0 8 6 Q 4 14 0 14 Q -4 14 -8 6 Q -10 0 0 -14 Z" transform={`translate(${x + 96} ${y + 30 + u * 220}) scale(${1.4})`} fill={POISON} stroke={INK} strokeWidth={3} opacity={1 - u * 0.6} />; })}
        </g>
      ))}
    </Inside>
  );
};

// ================================================================== 9 — "طب ما حمادة سخنه؟" + the mystery pause: the board darkens, only a big "؟"
// pulsing over a dim pot; nothing else moves
const B9: React.FC<BoardProps & {tq?: number}> = ({t, tq = t}) => (
  <Scene bg="radial-gradient(ellipse at 50% 45%,#232A3A 0%,#10141C 70%,#07090D 100%)">
    <g opacity={0.45}><Pot x={540} y={720} w={460} t={0} lid={0} id="p9" /></g>
    <Glow x={540} y={420} r={420} c="#FFD23F" o={0.18 + 0.12 * Math.sin(tq * 5)} id="b9g" />
    <QMark x={540} y={330} s={(popIn(t, 0.35) || 0) * (1 + 0.06 * Math.sin(tq * 5))} size={520} />
  </Scene>
);

// ================================================================== 10 — TWIST: the pot boils hard with a timer "ساعتين" -- the green glow stays; the
// microwave hums and dings on "بالميكروويف" -- the green glow still stays
const B10: React.FC<BoardProps> = ({t, b0}) => {
  const eSa = wi(92) - b0, eMw = wi(95) - b0, eMk = wi(97) - b0;
  const mw = easeOut(seg(t, eMw - 0.1, eMw + 0.2));
  const potX = lerp(540, 300, mw);
  return (
    <Scene bg={KITCHEN}>
      <Kitchen counterY={780} />
      <g transform={`translate(${potX - 540} 0)`}>
        <Stove x={540} y={720} w={560} t={t} fl={[1, 0]} />
        <Pot x={470} y={540} w={420} t={t} lidOff boil={1} glow={1} steam={1} id="p10" />
        <g transform={`translate(470 220) scale(${popIn(t - eSa + 0.1)})`}>
          <rect x={-170} y={-70} width={340} height={140} rx={30} fill="#1E2A22" stroke={INK} strokeWidth={9} />
          <T x={0} y={-2} size={84} color="#7CFF9A">ساعتين</T>
        </g>
      </g>
      {mw > 0 && <g transform={`translate(${lerp(1200, 0, mw)} 0)`}>
        <Microwave x={640} y={430} w={400} t={t} on={1} plateGlow={1} ding={t > eMk + 0.45 ? popIn(t - eMk - 0.45) : 0} />
      </g>}
    </Scene>
  );
};

// ================================================================== 11 — a perfect plate of rice, steaming; حمادة sniffs happily; a smell icon ✔ and a
// tongue icon ✔ on "ريحة ولا طعم"
const B11: React.FC<BoardProps> = ({t, b0}) => {
  const eRh = wi(99) - b0, eTm = wi(101) - b0;
  const sniff = Math.max(0, Math.sin(t * 9)) * seg(t, 0.2, 0.4);
  return (
    <Scene bg={KITCHEN}>
      <Kitchen counterY={800} />
      <Plate x={330} y={720} w={460} food="rice" t={t} steam={1} />
      <g transform={`translate(0 ${-sniff * 6})`}><Hamada x={790} y={210} h={660} t={t} face="happy" id="h11" l={{tx: 40, ty: 360}} /></g>
      {[0, 1, 2].map((i) => <path key={i} d={`M ${430 + i * 60} ${430 - i * 30} q 30 -20 60 0`} stroke="#9AA3AD" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 6 + i)} />)}
      <g transform={`translate(190 200) scale(${popIn(t - eRh)})`}><circle r={100} fill="#FFFDF6" stroke={INK} strokeWidth={8} /><IconNose /></g>
      <Check x={265} y={275} s={popIn(t - eRh - 0.15)} r={40} />
      <g transform={`translate(470 200) scale(${popIn(t - eTm)})`}><circle r={100} fill="#FFFDF6" stroke={INK} strokeWidth={8} /><IconTongue /></g>
      <Check x={545} y={275} s={popIn(t - eTm - 0.15)} r={40} />
    </Scene>
  );
};

// ================================================================== 12 — a wall clock jumps 1 h -> 6 h; حمادة with a green face, hand on his stomach,
// runs toward a door on "ترجيع ومغص" (cartoonish, nothing else shown)
const B12: React.FC<BoardProps> = ({t, b0}) => {
  const eS1 = wi(103) - b0, eS6 = wi(105) - b0, eTr = wi(106) - b0;
  const hh = t < eS6 ? 1 : 6;
  const run = easeIn(seg(t, eTr - 0.1, eTr + 1.3));
  const sick = seg(t, eTr - 0.4, eTr);
  const hx = lerp(560, 190, run), hy = 300 + Math.abs(Math.sin(t * 14)) * -18 * (run > 0 ? 1 : 0);
  return (
    <Scene bg={KITCHEN}>
      <Kitchen counterY={900} />
      <g transform="translate(40 120)">
        <rect x={0} y={0} width={230} height={560} rx={10} fill="#A97A4D" stroke={INK} strokeWidth={9} />
        <rect x={26} y={30} width={178} height={220} rx={8} fill="#BE8F5F" stroke={INK} strokeWidth={6} />
        <rect x={26} y={290} width={178} height={240} rx={8} fill="#BE8F5F" stroke={INK} strokeWidth={6} />
        <circle cx={196} cy={300} r={14} fill={YEL} stroke={INK} strokeWidth={5} />
      </g>
      <WallClock x={830} y={210} r={130 * (t < eS6 ? 1 : 1 + 0.12 * wobble(t - eS6, 3, 6))} hh={hh} mm={0} s={popIn(t - eS1 + 0.3)} />
      <Tag x={830} y={420} s={popIn(t - eS1)} text={t < eS6 ? '١ ساعة' : '٦ ساعات'} w={300} size={60} color={INK} bg={YEL} />
      <Hamada x={hx} y={hy} h={600} t={t} face={sick > 0.5 ? 'worried' : 'neutral'} id="h12" l={{tx: 140, ty: 380}} r={run > 0 ? {tx: 290, ty: 250} : null} />
      {sick > 0 && <ellipse cx={hx} cy={hy + 124 * (600 / 700)} rx={82 * (600 / 700)} ry={84 * (600 / 700)} fill="#7CC46A" opacity={0.42 * sick} />}
      {run > 0 && [0, 1, 2].map((i) => <line key={i} x1={hx + 150 + i * 10} y1={hy + 160 + i * 90} x2={hx + 240 + i * 10} y2={hy + 160 + i * 90} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
    </Scene>
  );
};

// ================================================================== 13 — حمادة back to normal, tired but smiling on "بيخفوا في يوم"; then on "بس مش
// كلهم" the board slowly dims
const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eBs = wi(113) - b0;
  const dim = easeInOut(seg(t, eBs, eBs + 1.0));
  return (
    <Scene bg={KITCHEN}>
      <Kitchen counterY={860} />
      <path d="M 820 90 L 1040 90 L 1040 340 L 820 340 Z" fill="#BFE3FA" stroke={INK} strokeWidth={8} />
      <Glow x={930} y={210} r={280} c="#FFF2C2" o={0.6} id="b13s" />
      <Hamada x={480} y={230} h={660} t={t} face={t < 0.6 ? 'sleepy' : 'happy'} id="h13" />
      <rect x={0} y={0} width={W} height={1200} fill="#0E1630" opacity={dim * 0.62} />
    </Scene>
  );
};

// ================================================================== 14 — dim night blue (RESPECT RULE: no person): a calendar page "٢٠٠٨" in the
// centre, the Belgian flag next to it on "بلجيكا", then a plate of spaghetti with a strip of 5 crossed days on "خمس أيام", and a microwave light
const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eAl = wi(117) - b0, eBl = wi(120) - b0, eMk = wi(126) - b0, eKh = wi(130) - b0;
  const part2 = easeInOut(seg(t, eMk - 0.4, eMk + 0.1));
  return (
    <Scene bg={NIGHT}>
      {Array.from({length: 30}, (_, i) => <circle key={i} cx={rand(i + 4) * W} cy={rand(i + 40) * 500} r={2 + rand(i) * 3} fill="#fff" opacity={0.3 + 0.4 * rand(i + 7)} />)}
      <g transform={`translate(0 ${-part2 * 1300})`}>
        <CalPage x={430} y={520} s={popIn(t - eAl + 0.05)} text="٢٠٠٨" size={170} />
        <Flag x={760} y={380} s={popIn(t - eBl) * 1.0} t={t} />
      </g>
      <g transform={`translate(0 ${(1 - part2) * 1300})`}>
        <Microwave x={600} y={230} w={400} t={t} on={0} light={0.7 + 0.2 * Math.sin(t * 3)} />
        <Plate x={330} y={560} w={480} food="pasta" t={t} />
        <DayStrip x={540} y={820} s={popIn(t - eKh + 0.1)} n={lerp(0, 5, seg(t, eKh, eKh + 0.7))} />
      </g>
    </Scene>
  );
};

// ================================================================== 15 — a bedroom window at night; its light goes off on "نام بالليل"; then soft morning
// light and an alarm clock ringing alone on "وما صحيش" (held); SECOND REVEAL on "نفس الميكروب ده": the germ fades in small in the window's
// corner; the board slowly brightens back. RESPECT RULE: no person, nothing else.
const B15: React.FC<BoardProps> = ({t, b0}) => {
  const eNm = wi(132) - b0, eWm = wi(134) - b0, eNf = wi(137) - b0;
  const lit = 1 - seg(t, eNm + 0.15, eNm + 0.3);
  const morning = easeInOut(seg(t, eWm - 0.35, eWm + 0.1));
  const ring = t > eWm ? 1 - seg(t, eWm + 1.4, eWm + 1.8) : 0;
  const germ = seg(t, eNf, eNf + 0.6);
  const bright = seg(t, eNf + 0.2, eNf + 1.2);
  return (
    <Scene bg={morning > 0.5 ? MORNING : NIGHT}>
      {morning <= 0.5 && Array.from({length: 30}, (_, i) => <circle key={i} cx={rand(i + 4) * W} cy={rand(i + 40) * 600} r={2 + rand(i) * 3} fill="#fff" opacity={0.3 + 0.4 * rand(i + 7)} />)}
      {morning > 0 && <rect x={0} y={0} width={W} height={1200} fill="#FBE2C0" opacity={morning * 0.5} />}
      <Window cx={540} cy={450} lit={morning > 0.5 ? 0 : lit} morning={morning > 0.5 ? 1 : 0} t={t} />
      {morning > 0.5 && <Glow x={860} y={150} r={420} c="#FFE7B0" o={0.6} id="b15sun" />}
      {morning > 0.5 && <AlarmClock x={540} y={810} s={0.95} t={t} ring={ring} />}
      {germ > 0 && <Germ x={420} y={300} s={0.42} t={t} crack={1} rod={1} eyes="open" smug={0.8} o={germ} />}
      {morning > 0.5 && <rect x={0} y={0} width={W} height={1200} fill="#0E1630" opacity={0.28 * (1 - bright)} />}
    </Scene>
  );
};

// ================================================================== 16 — bright kitchen: four big rule cards pop one by one, each on its word, each
// with a ✔: ⏱ "في ساعة" (rice spread in a shallow dish cooling) -> ❄ "التلاجة" (dish into the fridge) -> 📅 "في يوم" -> 🔥 "مرة واحدة"
const Card: React.FC<{x: number; y: number; s: number; label: string; icon: React.ReactNode; extra?: React.ReactNode; chk: number}> = ({x, y, s, label, icon, extra, chk}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230 + 10} y={-200 + 14} width={460} height={400} rx={34} fill="#000" opacity={0.22} />
    <rect x={-230} y={-200} width={460} height={400} rx={34} fill="#FFFDF6" stroke={INK} strokeWidth={9} />
    <g transform="translate(-120 -100)">{icon}</g>
    {extra && <g transform="translate(70 -70)">{extra}</g>}
    <T x={0} y={110} size={74} color={INK}>{label}</T>
    <Check x={190} y={-160} s={chk} r={46} />
  </g>
));
const Dish: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M -110 -20 L 110 -20 L 96 20 L -96 20 Z" fill="#DDE6EE" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-100} y={-34} width={200} height={16} rx={8} fill="#FBF8EF" stroke={INK} strokeWidth={5} />
    <Steam x={0} y={-40} t={t} k={0.3} o={0.6} n={2} />
  </g>
);
const B16: React.FC<BoardProps> = ({t, b0}) => {
  const e = [wi(144), wi(147), wi(149), wi(152)].map((x) => x - b0);
  const pos: [number, number][] = [[290, 260], [790, 260], [290, 720], [790, 720]];
  return (
    <Scene bg={KITCHEN}>
      {Array.from({length: 16}, (_, r) => <line key={`r${r}`} x1={0} y1={r * 90} x2={W} y2={r * 90} stroke="#E2CDA5" strokeWidth={3} />)}
      <Glow x={540} y={500} r={700} c="#FFF6D8" o={0.6} id="b16" />
      {/* before the first card: the rice itself, a big steaming dish (it makes way for the cards on "في ساعة") */}
      {t < e[0] + 0.25 && <g transform={`translate(540 520) scale(${2.6 * (t < e[0] ? popIn(t + 0.3) : 1 - easeIn(seg(t, e[0], e[0] + 0.25)))})`}><Dish t={t} /></g>}
      <Card x={pos[0][0]} y={pos[0][1]} s={popIn(t - e[0])} label="في ساعة" icon={<IconStopwatch />} extra={<g transform="translate(30 20)"><Dish t={t} /></g>} chk={popIn(t - e[0] - 0.2)} />
      <Card x={pos[1][0]} y={pos[1][1]} s={popIn(t - e[1])} label="التلاجة" icon={<IconSnow />} extra={<g transform="translate(20 10) scale(0.5)"><Fridge x={-60} y={-130} w={170} h={260} door={0} /></g>} chk={popIn(t - e[1] - 0.2)} />
      <Card x={pos[2][0]} y={pos[2][1]} s={popIn(t - e[2])} label="في يوم" icon={<IconCal />} chk={popIn(t - e[2] - 0.2)} />
      <Card x={pos[3][0]} y={pos[3][1]} s={popIn(t - e[3])} label="مرة واحدة" icon={<IconFlame />} chk={popIn(t - e[3] - 0.2)} />
    </Scene>
  );
};

// ================================================================== 17 — حمادة in pajamas proudly pushes the pot into the fridge before bed (night
// window), gives a thumbs up; the germ inside freezes into an ice cube with a sad face
const B17: React.FC<BoardProps> = ({t, b0}) => {
  const eYd = wi(157) - b0, eTl = wi(159) - b0;
  const push = easeInOut(seg(t, eYd - 0.1, eYd + 0.6));
  const door = 1 - seg(t, eTl + 0.25, eTl + 0.55);
  const thumb = seg(t, eTl + 0.4, eTl + 0.6);
  const ice = popIn(t - eTl - 0.6);
  const hx = lerp(760, 640, push);
  const potX = lerp(560, 360, push);
  return (
    <Scene bg={KITCHEN}>
      <Kitchen counterY={900}>
        <path d="M 760 70 L 1010 70 L 1010 300 L 760 300 Z" fill="#1C2847" stroke={INK} strokeWidth={8} />
        <circle cx={940} cy={130} r={34} fill="#FFF6C2" />
      </Kitchen>
      <Fridge x={110} y={180} w={460} h={760} door={door}>
        {door < 1 && <Pot x={potX} y={560} w={260} t={t} lid={0} id="p17" />}
      </Fridge>
      {door >= 1 && <Pot x={potX} y={560} w={260} t={t} lid={0} id="p17b" />}
      {thumb > 0 && <IceCube x={340} y={300} s={ice * 0.9} t={t} />}
      <Hamada x={hx} y={270} h={640} t={t} face={thumb > 0 ? 'happy' : 'neutral'} id="h17"
        l={thumb > 0 ? null : {tx: lerp(30, -40, push), ty: 400}} r={thumb > 0 ? {tx: 300, ty: 60} : null} />
      {thumb > 0 && (() => { const [px, py] = hand(hx, 270, 640, {tx: 300, ty: 60}); return <ThumbUp x={px} y={py - 20} s={1.2 * thumb} />; })()}
    </Scene>
  );
};

// ================================================================== 18 — CTA: split board -- left a pot on a stove "؟", right a pot in a fridge "؟"; a
// comment icon bounces on "بتبات فين"; on "وابعته" a phone appears and a send arrow flies to the mother's hand holding a cooking spoon.
// A small label "اشترك عشان الجاي" + bell in the board's top corner from "وابعته" until the ending.
const B18: React.FC<BoardProps> = ({t, b0}) => {
  const eBt = wi(166) - b0, eAb = wi(168) - b0;
  const fly = easeInOut(seg(t, eAb + 0.25, eAb + 0.95));
  return (
    <Scene bg={KITCHEN}>
      <rect x={538} y={0} width={8} height={1200} fill={INK} />
      <Stove x={270} y={620} w={420} t={t} />
      <Pot x={270} y={470} w={300} t={t} lid={0} id="p18a" />
      <QMark x={270} y={110} s={popIn(t - 0.1) * (1 - seg(t, eAb, eAb + 0.2))} size={220} />
      <Fridge x={620} y={240} w={380} h={620} door={1}>
        <Pot x={810} y={470} w={230} t={t} lid={0} id="p18b" />
      </Fridge>
      <QMark x={810} y={110} s={popIn(t - 0.3) * (1 - seg(t, eAb, eAb + 0.2))} size={220} />
      <g transform={`translate(540 ${700 + Math.abs(Math.sin(t * 6)) * -30 * (t > eBt ? 1 : 0)})`}>
        <CommentIcon x={0} y={0} s={popIn(t - eBt)} />
        <DownArrow x={0} y={150} s={popIn(t - eBt - 0.1) * (1 + 0.1 * Math.sin(t * 8))} />
      </g>
      {t > eAb && <g>
        <rect x={0} y={0} width={W} height={1200} fill="#000" opacity={0.25 * seg(t, eAb, eAb + 0.2)} />
        <Phone x={300} y={620} s={popIn(t - eAb)} t={t}>
          <rect x={-70} y={-120} width={140} height={60} rx={20} fill="#fff" stroke={INK} strokeWidth={4} />
          <Pot x={0} y={10} w={110} t={t} lid={0} id="p18c" />
        </Phone>
        <SendArrow x={lerp(330, 760, fly)} y={lerp(560, 470, fly) - Math.sin(fly * Math.PI) * 120} s={popIn(t - eAb - 0.15) * (1 - seg(fly, 0.95, 1))} rot={-10} />
        <MomHand x={810} y={520} s={0.75 * popIn(t - eAb - 0.3)} spoon rot={-12} />
        <g transform={`translate(745 90) scale(${popIn(t - eAb)})`}>
          <rect x={-300} y={-50} width={600} height={96} rx={48} fill={RED} stroke={INK} strokeWidth={7} />
          <T x={-40} y={-2} size={50} color="#fff">اشترك عشان الجاي</T>
          <Bell x={240} y={-4} s={0.8} t={t} />
        </g>
      </g>}
    </Scene>
  );
};

// ================================================================== 19 — the ending: back to the frame-0 board at full board size; the loop board takes over
const B19: React.FC<BoardProps> = ({t}) => <PotBoard t={t} hk={0} />;

export const BOARDS_22: React.FC<BoardProps>[] = [B1, B1, B2, B3, B4, B5, B6, B7, B8, B9 as React.FC<BoardProps>, B10, B11, B12, B13, B14, B15, B16, B17, B18, B19];
export {B9};
void easeIn; void W;
