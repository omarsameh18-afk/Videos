// The boards of الفهمان #21 "إيه اللي هيحصل لو الدنيا كلها نطت مرة واحدة؟". NO generated pictures: حمادة and the people are the SAME
// code drawings as videos #17-#20 (imported unchanged from Boards17: `Hamada` with its face states, `Person` old / track / cap). The crowd is
// #17's neighbour drawing in many colours (+ a scarf / long hair drawn on top for variety); the scientists are the same drawing in white
// lab coats; the insurance man is the young guy in a grey suit + tie; the CTA friend is #17's young guy in a tracksuit, unchanged.
// The British schoolchildren (`Child`) are new, drawn here in the same flat style (navy jumper, white shirt). حمادة's flying slippers:
// his own legs are redrawn here with the same pajama pattern so the slippers can leave his feet. Everything else (globe, street, cards,
// map, clock, magnifier, atom, tea glass, elephant, ant, Britain outline, calendar, school, seismograph, office, stamp, certificate, bed,
// comment icon, send arrow, bell) is drawn in code. No brands, no logos, no flags.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). الفهمان's head covers about x 420..720, y > 990, so nothing
// important goes there.
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from '../../../../../src/elfahman/lib/anim';
import {Scene} from '../../../../../src/elfahman/Boards14';
import {B12 as QBoard, Glow, Hamada, Person, T, YEL, RED, INK} from '../../../../../src/elfahman/Boards17';
import type {ArmT, Face, PV} from '../../../../../src/elfahman/Boards17';
import WORDS from './jumps.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const W = 1080;
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;
const DAY = 'linear-gradient(180deg,#7CC4F2 0%,#BFE3FA 70%,#E6F4FC 100%)';
const UK = 'linear-gradient(180deg,#B9C6D2 0%,#D6DEE6 60%,#E9EDF1 100%)'; // British grey sky, still bright
const SKIN_H = '#C98D5E';

// ================================================================== people
// jump height 0..1 for a jump that takes off at t0 (crouch from t0 - 0.12), peaks at t0 + 0.35 and lands at t0 + 0.75
const jumpAt = (t: number, t0: number, dur = 0.75) => { const u = (t - t0) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };
const Motion: React.FC<{x: number; y: number; k: number; o: number}> = ({x, y, k, o}) => (o <= 0.02 ? null : (
  <g stroke={INK} strokeWidth={6 * k} strokeLinecap="round" opacity={o}>
    {[-40, 0, 40].map((dx, i) => <line key={i} x1={x + dx * k} y1={y + (14 + (i % 2) * 10) * k} x2={x + dx * k} y2={y + (70 + (i % 2) * 14) * k} />)}
  </g>
));
const Shadow: React.FC<{x: number; y: number; w: number; lift: number}> = ({x, y, w, lift}) => (
  <ellipse cx={x} cy={y} rx={w * (1 - 0.35 * lift)} ry={w * 0.16 * (1 - 0.35 * lift)} fill="#000" opacity={0.18 * (1 - 0.4 * lift)} />
);
const Dust: React.FC<{x: number; y: number; dt: number; k?: number}> = ({x, y, dt, k = 1}) => (dt <= 0 || dt > 0.6 ? null : (
  <g opacity={1 - dt / 0.6}>
    {[-1, 1].map((s) => [0, 1, 2].map((i) => <circle key={`${s}${i}`} cx={x + s * (30 + i * 26 + dt * 120) * k} cy={y - (8 + i * 6) * k - dt * 20 * k} r={(14 - i * 3 + dt * 14) * k} fill="#E9DCC4" stroke={INK} strokeWidth={3 * k} />))}
  </g>
));
// overlays drawn on top of a #17 neighbour (same x, y, h as the <Person>) for variety in the crowd
const Scarf: React.FC<{x: number; y: number; h: number; c: string; flip?: boolean}> = ({x, y, h, c, flip}) => {
  const k = h / 700;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * k} ${k}) translate(-150 0)`}>
      <path fillRule="evenodd" d="M 76 112 Q 74 18 150 16 Q 226 18 224 112 Q 228 176 196 204 L 104 204 Q 72 176 76 112 Z M 150 44 A 54 62 0 1 0 150.1 44 Z"
        fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};
const LongHair: React.FC<{x: number; y: number; h: number; c?: string; flip?: boolean}> = ({x, y, h, c = '#2A1C14', flip}) => {
  const k = h / 700;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * k} ${k}) translate(-150 0)`}>
      <path d="M 84 100 Q 80 26 150 24 Q 220 26 216 100 L 222 214 Q 204 226 192 210 L 196 96 Q 176 56 150 58 Q 124 56 104 96 L 108 210 Q 96 226 78 214 Z" fill={c} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    </g>
  );
};
// a crowd member: #17's neighbour drawing, arms up when in the air
type CV = {v: PV; tc: string; pc: string; extra?: 'scarf' | 'hair'; ec?: string; flip?: boolean};
const CROWD_V: CV[] = [
  {v: 'cap', tc: '#3E8ED0', pc: '#3A3F4A'}, {v: 'track', tc: '#E0663A', pc: '#2E3A55', extra: 'scarf', ec: '#8E4FC9'},
  {v: 'old', tc: '#EFE8D8', pc: '#EFE8D8'}, {v: 'track', tc: '#2FAE6B', pc: '#3B3B44', extra: 'hair', flip: true},
  {v: 'cap', tc: '#F2B233', pc: '#4A4E58', flip: true}, {v: 'track', tc: '#D9467A', pc: '#2E3A55', extra: 'scarf', ec: '#2F6FB5'},
  {v: 'track', tc: '#6C5CE7', pc: '#33363F'}, {v: 'track', tc: '#F4F1E8', pc: '#5A6270', extra: 'hair', ec: '#6A4026'},
  {v: 'cap', tc: '#C73A3A', pc: '#3A3F4A'},
];
const Member: React.FC<{c: CV; x: number; ground: number; h: number; t: number; lift: number; hop?: number; face?: 'smile' | 'laugh' | 'shock'}> = ({c, x, ground, h, t, lift, hop = 130, face}) => {
  const k = h / 700, y = ground - h * 0.985 - lift * hop * k * 1.6;
  const up = lift > 0.05;
  const arms: [number, number][] = up ? [[36, 26 + 30 * (1 - lift)], [264, 26 + 30 * (1 - lift)]] : [[70, 430], [230, 430]];
  return (
    <g>
      <Shadow x={x} y={ground + 4} w={110 * k} lift={lift} />
      <Person x={x} y={y} h={h} t={t} v={c.v} tc={c.tc} pc={c.pc} armXY={arms} flip={c.flip} face={face ?? (up ? 'laugh' : 'smile')} />
      {c.extra === 'scarf' && <Scarf x={x} y={y} h={h} c={c.ec ?? '#8E4FC9'} flip={c.flip} />}
      {c.extra === 'hair' && <LongHair x={x} y={y} h={h} c={c.ec} flip={c.flip} />}
      <Motion x={x} y={y + h * 0.985} k={k * 1.2} o={up ? clamp(lift * 1.6) : 0} />
    </g>
  );
};
// حمادة's legs redrawn (same pajama pattern `st-<id>` that <Hamada> defines) so the slippers can fly: slip = 0 on, 1 flying
const HLegs: React.FC<{x: number; y: number; h: number; id: string; slip: number; t: number; flip?: boolean}> = ({x, y, h, id, slip, t}) => {
  const k = h / 700;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-150 0)`}>
      {[-1, 1].map((s) => {
        const fx = 150 + s * 36;
        const sx = s * slip * 120, sy = -slip * 260 - Math.sin(t * 7 + s) * 14 * slip, rot = slip * s * (40 + 25 * Math.sin(t * 5 + s));
        return (
          <g key={s}>
            <path d={`M ${150 + s * 6} 440 L ${150 + s * 68} 440 L ${150 + s * 60} 648 L ${150 + s * 12} 648 Z`} fill={`url(#st-${id})`} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={`M ${fx - 30} 668 Q ${fx} 640 ${fx + 30} 668 L ${fx + 34} 690 L ${fx - 34} 690 Z`} fill={SKIN_H} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <g transform={`translate(${sx} ${sy}) rotate(${rot} ${fx} 684)`}>
              <g transform={`translate(${fx} 684) scale(${1 + 0.5 * slip}) translate(${-fx} -684)`}><path d={`M ${fx - 36} 684 h 72 v 10 h -72 Z`} fill="#2E86C1" stroke={INK} strokeWidth={5} />
              <path d={`M ${fx - 28} 666 h 56 v 12 h -56 Z`} fill="#2E86C1" stroke={INK} strokeWidth={4} /></g>
            </g>
          </g>
        );
      })}
    </g>
  );
};
const ARMS_UP: [ArmT, ArmT] = [{tx: 34, ty: 30}, {tx: 266, ty: 30}];
// حمادة jumping (or standing): lift 0..1, slippers flying while slip > 0
const HamadaJ: React.FC<{x: number; ground: number; h: number; t: number; lift: number; slip: number; id: string; face?: Face; hop?: number; arms?: [ArmT, ArmT]}> =
({x, ground, h, t, lift, slip, id, face = 'laugh', hop = 130, arms}) => {
  const k = h / 700, y = ground - h * 0.985 - lift * hop * k * 1.6;
  const up = lift > 0.05;
  const [l, r] = arms ?? (up ? ARMS_UP : [null, null]);
  return (
    <g>
      <Shadow x={x} y={ground + 4} w={130 * k} lift={lift} />
      <HLegs x={x} y={y} h={h} id={id} slip={slip} t={t} />
      <Hamada x={x} y={y} h={h} t={t} face={face} l={l} r={r} id={id} legsHidden />
      <Motion x={x} y={y + h * 0.985} k={k * 1.3} o={up ? clamp(lift * 1.6) : 0} />
    </g>
  );
};

// a British schoolchild (new, same flat style): navy jumper, white shirt collar, grey trousers or skirt
type KV = {skin: string; hair: string; style: 'short' | 'curly' | 'pony' | 'bob'; skirt?: boolean};
const KIDS: KV[] = [
  {skin: '#F1C8A5', hair: '#C9842F', style: 'pony', skirt: true}, {skin: '#8A5A3C', hair: '#1E140F', style: 'curly'},
  {skin: '#E8B98F', hair: '#3A2418', style: 'short'}, {skin: '#C68B5E', hair: '#1E140F', style: 'bob', skirt: true},
  {skin: '#F4D2B5', hair: '#E2C26A', style: 'short'}, {skin: '#6E4630', hair: '#120C09', style: 'pony', skirt: true},
  {skin: '#EAC3A0', hair: '#7A3E1C', style: 'curly'}, {skin: '#D9A27A', hair: '#2A1C14', style: 'bob', skirt: true},
];
const NAVY = '#26385F';
const Child: React.FC<{c: KV; x: number; ground: number; h: number; t: number; lift?: number; arms?: 'down' | 'up'; face?: 'smile' | 'laugh' | 'shock'; flip?: boolean; hop?: number}> =
({c, x, ground, h, t, lift = 0, arms = 'down', face = 'smile', flip = false, hop = 110}) => {
  const k = h / 600, y = ground - h - lift * hop * k * 1.6;
  const up = arms === 'up' || lift > 0.05;
  const A: [number, number][] = up ? [[44, 40 + 30 * (1 - lift)], [256, 40 + 30 * (1 - lift)]] : [[84, 400], [216, 400]];
  return (
    <g>
      <Shadow x={x} y={ground + 4} w={100 * k} lift={lift} />
      <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * k} ${k}) translate(-150 0)`}>
        {c.skirt ? <>
          <path d="M 96 400 L 204 400 L 220 480 L 80 480 Z" fill="#4A4E58" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[-1, 1].map((s) => <rect key={s} x={150 + s * 28 - 15} y={478} width={30} height={92} rx={10} fill="#F4F1E8" stroke={INK} strokeWidth={4.5} />)}
        </> : [-1, 1].map((s) => <rect key={s} x={150 + s * 30 - 22} y={396} width={44} height={176} rx={12} fill="#5A6270" stroke={INK} strokeWidth={5} />)}
        {[-1, 1].map((s) => <path key={s} d={`M ${150 + s * 30 - 28} 566 h 56 q 12 0 12 12 v 8 h -68 Z`} fill="#1E1A1A" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />)}
        <path d="M 92 214 Q 150 196 208 214 L 218 410 L 82 410 Z" fill={NAVY} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        <path d="M 124 206 L 150 244 L 176 206 Z" fill="#fff" stroke={INK} strokeWidth={4} />
        <path d="M 142 226 L 158 226 L 154 262 L 146 262 Z" fill="#B9373A" stroke={INK} strokeWidth={3} />
        {A.map(([tx, ty], i) => {
          const sx = i ? 202 : 98, sy = 228, mx = (sx + tx) / 2 + (i ? 24 : -24), my = (sy + ty) / 2;
          return <g key={i}><path d={`M ${sx} ${sy} Q ${mx} ${my} ${tx} ${ty}`} stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
            <path d={`M ${sx} ${sy} Q ${mx} ${my} ${tx} ${ty}`} stroke={NAVY} strokeWidth={26} fill="none" strokeLinecap="round" />
            <circle cx={tx} cy={ty} r={15} fill={c.skin} stroke={INK} strokeWidth={4} /></g>;
        })}
        <rect x={136} y={176} width={28} height={30} fill={c.skin} stroke={INK} strokeWidth={4} />
        {c.style === 'pony' && <ellipse cx={226} cy={110} rx={26} ry={44} fill={c.hair} stroke={INK} strokeWidth={4} transform="rotate(20 226 110)" />}
        {c.style === 'bob' && <path d="M 80 110 Q 76 34 150 30 Q 224 34 220 110 L 224 170 L 76 170 Z" fill={c.hair} stroke={INK} strokeWidth={4.5} />}
        <ellipse cx={88} cy={112} rx={10} ry={14} fill={c.skin} stroke={INK} strokeWidth={4} /><ellipse cx={212} cy={112} rx={10} ry={14} fill={c.skin} stroke={INK} strokeWidth={4} />
        <ellipse cx={150} cy={110} rx={62} ry={66} fill={c.skin} stroke={INK} strokeWidth={5} />
        {c.style === 'curly' && [[96, 74, 20], [114, 52, 22], [140, 42, 22], [166, 44, 22], [190, 56, 20], [206, 78, 17], [128, 58, 15], [160, 60, 15]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={c.hair} stroke={INK} strokeWidth={3.5} />)}
        {c.style !== 'curly' && <path d="M 88 96 Q 92 38 150 38 Q 208 38 212 96 Q 190 64 150 66 Q 110 64 88 96 Z" fill={c.hair} stroke={INK} strokeWidth={4} />}
        {[128, 172].map((ex) => face === 'laugh' ? <path key={ex} d={`M ${ex - 10} 112 Q ${ex} 101 ${ex + 10} 112`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          : face === 'shock' ? <g key={ex}><circle cx={ex} cy={108} r={11} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={ex} cy={108} r={4.5} fill={INK} /></g>
            : <circle key={ex} cx={ex} cy={110} r={6} fill={INK} />)}
        <ellipse cx={112} cy={134} rx={11} ry={6} fill="#E07A5F" opacity={0.3} /><ellipse cx={188} cy={134} rx={11} ry={6} fill="#E07A5F" opacity={0.3} />
        {face === 'shock' ? <ellipse cx={150} cy={150} rx={10} ry={12} fill="#5a1d14" stroke={INK} strokeWidth={3.5} />
          : face === 'laugh' ? <path d={`M 130 140 Q 150 ${162 + 4 * Math.sin(t * 10)} 170 140 Z`} fill="#5a1d14" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            : <path d="M 132 144 Q 150 156 168 144" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
      </g>
      <Motion x={x} y={y + h} k={k * 1.1} o={lift > 0.05 ? clamp(lift * 1.6) : 0} />
    </g>
  );
};
// a scientist = #17's neighbour in a white lab coat
const Sci: React.FC<{x: number; y: number; h: number; t: number; v: PV; face?: 'smile' | 'shock'; flip?: boolean; lean?: number}> = ({x, y, h, t, v, face = 'smile', flip, lean = 0}) => (
  <g transform={`rotate(${lean} ${x} ${y + h})`}>
    <Person x={x} y={y} h={h} t={t} v={v} tc="#FBFBF7" pc="#3E4450" face={face} flip={flip} arm="hold" />
    <g transform={`translate(${x} ${y}) scale(${h / 700}) translate(-150 0)`}>
      <rect x={176} y={240} width={30} height={40} rx={4} fill="#9FD3F0" stroke={INK} strokeWidth={4} />
      <line x1={186} y1={236} x2={186} y2={252} stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

// ================================================================== objects
const Globe: React.FC<{x: number; y: number; r: number; rot?: number}> = ({x, y, r, rot = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#3F8FE0" stroke={INK} strokeWidth={r * 0.06} />
    <clipPath id={`gc${Math.round(r)}`}><circle r={r * 0.97} /></clipPath>
    <g clipPath={`url(#gc${Math.round(r)})`} transform={`translate(${((rot % 2) - 1) * r * 0.4} 0)`} fill="#5CC36A" stroke={INK} strokeWidth={r * 0.035} strokeLinejoin="round">
      <path d={`M ${-r * 0.8} ${-r * 0.4} Q ${-r * 0.5} ${-r * 0.8} ${-r * 0.05} ${-r * 0.6} Q ${r * 0.1} ${-r * 0.2} ${-r * 0.35} ${0} Q ${-r * 0.7} ${r * 0.05} ${-r * 0.8} ${-r * 0.4} Z`} />
      <path d={`M ${r * 0.2} ${-r * 0.1} Q ${r * 0.7} ${-r * 0.3} ${r * 0.85} ${r * 0.2} Q ${r * 0.6} ${r * 0.75} ${r * 0.25} ${r * 0.55} Q ${r * 0.05} ${r * 0.2} ${r * 0.2} ${-r * 0.1} Z`} />
    </g>
    <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity={0.35} />
  </g>
);
const Building: React.FC<{x: number; y: number; w: number; h: number; c: string; seed: number; ac?: boolean}> = ({x, y, w, h, c, seed, ac = true}) => {
  const cols = Math.max(2, Math.round(w / 70)), rows = Math.max(2, Math.round(h / 95));
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={6} />
      <rect x={x - 6} y={y - h - 14} width={w + 12} height={16} fill="#B99A72" stroke={INK} strokeWidth={5} />
      {Array.from({length: rows}, (_, r) => Array.from({length: cols}, (_, q) => {
        const wx = x + (q + 0.5) * (w / cols), wy = y - h + 30 + r * ((h - 50) / rows);
        return <g key={`${r}${q}`}>
          <rect x={wx - 17} y={wy} width={34} height={44} fill={rand(seed + r * 7 + q) > 0.3 ? '#7FB7D9' : '#F3D9A0'} stroke={INK} strokeWidth={4} />
          {r % 2 === 1 && <rect x={wx - 26} y={wy + 40} width={52} height={12} fill="#9C7B56" stroke={INK} strokeWidth={3.5} />}
          {ac && rand(seed + r * 3 + q * 5) > 0.75 && <rect x={wx + 10} y={wy + 4} width={24} height={16} fill="#E8E8E8" stroke={INK} strokeWidth={3} />}
        </g>;
      }))}
    </g>
  );
};
const Street: React.FC<{ground: number}> = ({ground}) => (
  <g>
    <Building x={-20} y={ground - 60} w={250} h={520} c="#E8C99A" seed={1} />
    <Building x={250} y={ground - 60} w={210} h={420} c="#D9A877" seed={2} />
    <Building x={480} y={ground - 60} w={260} h={560} c="#EAD8B4" seed={3} />
    <Building x={760} y={ground - 60} w={340} h={460} c="#CFA27A" seed={4} />
    <rect x={0} y={ground - 60} width={W} height={60} fill="#BDB6AA" stroke={INK} strokeWidth={5} />
    <rect x={0} y={ground} width={W} height={400} fill="#6E6E73" />
    {[60, 300, 540, 780, 1020].map((lx) => <rect key={lx} x={lx - 50} y={ground + 70} width={100} height={14} fill="#F4F1E8" />)}
  </g>
);
const Bubble: React.FC<{x: number; y: number; rx: number; ry: number; s: number; tail: [number, number]; children?: React.ReactNode}> = ({x, y, rx, ry, s, tail, children}) => (s <= 0 ? null : (
  <g>
    {[0.25, 0.5].map((f, i) => <circle key={i} cx={lerp(tail[0], x - rx * 0.5, f)} cy={lerp(tail[1], y + ry * 0.7, f)} r={(14 + i * 12) * s} fill="#fff" stroke={INK} strokeWidth={6} />)}
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M ${-rx} 0 Q ${-rx} ${-ry} 0 ${-ry} Q ${rx} ${-ry} ${rx} 0 Q ${rx} ${ry} 0 ${ry} Q ${-rx} ${ry} ${-rx} 0 Z`} fill="#fff" stroke={INK} strokeWidth={8} />
      {children}
    </g>
  </g>
));
// a building drawn like a playing card (suit marks in the corners); tilt 0..1 falls over to the right around its bottom corner
const CardBld: React.FC<{x: number; y: number; w: number; h: number; tilt: number; suit: string; red: boolean}> = ({x, y, w, h, tilt, suit, red}) => (
  <g transform={`rotate(${easeIn(clamp(tilt)) * 84} ${x + w} ${y})`}>
    <rect x={x} y={y - h} width={w} height={h} rx={10} fill="#FFFDF6" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((r) => [0, 1].map((q) => <rect key={`${r}${q}`} x={x + 16 + q * (w / 2 - 6)} y={y - h + 40 + r * (h - 70) / 3} width={w / 2 - 28} height={(h - 70) / 3 - 18} fill="#7FB7D9" stroke={INK} strokeWidth={3.5} />))}
    <text x={x + 12} y={y - h + 32} fontSize={30} fill={red ? RED : INK} fontWeight={900}>{suit}</text>
  </g>
);
const Megaphone: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-20} y={-14} width={40} height={28} rx={6} fill="#E8E8E8" stroke={INK} strokeWidth={5} />
    <path d="M 18 -18 L 120 -60 L 120 60 L 18 18 Z" fill="#F2B233" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={120} cy={0} rx={14} ry={60} fill="#D99A1E" stroke={INK} strokeWidth={6} />
    <path d="M -6 14 L -16 50" stroke={INK} strokeWidth={14} strokeLinecap="round" />
  </g>
);
// wall clock: hour/min as numbers, a bounce on land
const WallClock: React.FC<{x: number; y: number; r: number; hh: number; mm: number; s?: number; face?: string}> = ({x, y, r, hh, mm, s = 1, face = '#FFFDF6'}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r + 14} fill="#C73A3A" stroke={INK} strokeWidth={8} />
    <circle r={r} fill={face} stroke={INK} strokeWidth={6} />
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * r * 0.8} y1={-Math.cos(a) * r * 0.8} x2={Math.sin(a) * r * 0.92} y2={-Math.cos(a) * r * 0.92} stroke={INK} strokeWidth={i % 3 ? 5 : 10} strokeLinecap="round" />; })}
    <line x1={0} y1={0} x2={Math.sin(((hh % 12) + mm / 60) / 12 * Math.PI * 2) * r * 0.5} y2={-Math.cos(((hh % 12) + mm / 60) / 12 * Math.PI * 2) * r * 0.5} stroke={INK} strokeWidth={r * 0.09} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(mm / 60 * Math.PI * 2) * r * 0.76} y2={-Math.cos(mm / 60 * Math.PI * 2) * r * 0.76} stroke={RED} strokeWidth={r * 0.06} strokeLinecap="round" />
    <circle r={r * 0.08} fill={INK} />
  </g>
));
const Atom: React.FC<{x: number; y: number; r: number; t: number; s: number}> = ({x, y, r, t, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r * 1.15} fill="#fff" stroke={INK} strokeWidth={5} />
    {[0, 60, 120].map((a) => <ellipse key={a} rx={r} ry={r * 0.34} fill="none" stroke="#2F6FB5" strokeWidth={5} transform={`rotate(${a + t * 40})`} />)}
    <circle r={r * 0.16} fill={RED} stroke={INK} strokeWidth={3} />
  </g>
));
const TeaGlass: React.FC<{x: number; y: number; h: number; t: number}> = ({x, y, h, t}) => {
  const k = h / 200;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx={0} cy={2} rx={90} ry={18} fill="#F4F1E8" stroke={INK} strokeWidth={6} />
      <path d="M -46 -190 L 46 -190 Q 34 -110 40 -60 Q 46 -14 30 0 L -30 0 Q -46 -14 -40 -60 Q -34 -110 -46 -190 Z" fill="#B5471B" opacity={0.85} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -45 -168 L 45 -168" stroke="#E98A4F" strokeWidth={6} />
      <path d="M -26 -150 Q -30 -90 -22 -30" stroke="#fff" strokeWidth={7} opacity={0.4} fill="none" strokeLinecap="round" />
      {[0, 1].map((i) => <path key={i} d={`M ${-14 + i * 28} -206 q ${10 * Math.sin(t * 2 + i)} -30 0 -60 q ${-10 * Math.sin(t * 2 + i)} -30 0 -60`} stroke="#fff" strokeWidth={7} fill="none" opacity={0.55} strokeLinecap="round" />)}
    </g>
  );
};
const Elephant: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-190, -90, 90, 190].map((lx) => <rect key={lx} x={lx - 46} y={120} width={92} height={240} rx={30} fill="#9AA3AD" stroke={INK} strokeWidth={8} />)}
    <ellipse cx={0} cy={40} rx={320} ry={210} fill="#AEB7BF" stroke={INK} strokeWidth={9} />
    <path d="M 310 20 Q 370 40 360 110" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
    <ellipse cx={-310} cy={-40} rx={150} ry={140} fill="#AEB7BF" stroke={INK} strokeWidth={9} />
    <path d={`M -400 20 Q -470 140 -430 ${300 + 6 * Math.sin(t * 1.5)} Q -416 330 -396 310 Q -420 160 -340 70`} fill="#AEB7BF" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -250 -150 Q -120 -180 -110 -20 Q -130 90 -240 60 Q -190 -40 -250 -150 Z" fill="#9AA3AD" stroke={INK} strokeWidth={8} />
    <circle cx={-350} cy={-70} r={10} fill={INK} />
    <path d="M -380 30 Q -400 80 -370 100" stroke="#FFFDF6" strokeWidth={14} fill="none" strokeLinecap="round" />
  </g>
);
const Ant: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 0, 1].map((i) => <path key={i} d={`M ${i * 12} 0 l ${-8 + i * 4} 14 M ${i * 12} 0 l ${8 + i * 4} 14`} stroke={INK} strokeWidth={3} />)}
    <circle cx={-20} cy={-6} r={9} fill="#2A1C14" /><circle cx={0} cy={-6} r={8} fill="#2A1C14" /><ellipse cx={22} cy={-8} rx={13} ry={10} fill="#2A1C14" />
    <path d={`M -26 -12 q -8 -14 -16 -${12 + 3 * Math.sin(t * 8)}`} stroke={INK} strokeWidth={2.5} fill="none" />
  </g>
);
const Britain: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#7FC97A" stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M -20 -300 Q 30 -320 60 -280 Q 40 -240 70 -210 Q 110 -200 90 -150 Q 70 -110 110 -60 Q 150 -10 120 40 Q 170 80 160 130 Q 190 180 140 210 Q 60 230 -10 240 Q -90 250 -120 220 Q -60 190 -70 150 Q -110 120 -60 90 Q -100 50 -50 20 Q -90 -20 -60 -60 Q -100 -100 -80 -150 Q -120 -200 -80 -240 Q -60 -290 -20 -300 Z" />
    <path d="M -230 -60 Q -170 -100 -140 -50 Q -130 0 -170 30 Q -230 30 -250 -10 Q -260 -40 -230 -60 Z" />
  </g>
));
const CalPage: React.FC<{x: number; y: number; s: number; text: string; w?: number; h?: number}> = ({x, y, s, text, w = 520, h = 560}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2 + 12} y={-h / 2 + 16} width={w} height={h} rx={26} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="#FFFDF6" stroke={INK} strokeWidth={10} />
    <path d={`M ${-w / 2} ${-h / 2 + 130} L ${-w / 2} ${-h / 2 + 26} Q ${-w / 2} ${-h / 2} ${-w / 2 + 26} ${-h / 2} L ${w / 2 - 26} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 26} L ${w / 2} ${-h / 2 + 130} Z`} fill="#2F6FB5" stroke={INK} strokeWidth={10} />
    {[-1, 1].map((q) => <rect key={q} x={q * w * 0.25 - 14} y={-h / 2 - 40} width={28} height={80} rx={14} fill="#C9CDD2" stroke={INK} strokeWidth={6} />)}
    <T x={0} y={60} size={230} color={RED} stroke={14}>{text}</T>
  </g>
));
const Seismo: React.FC<{x: number; y: number; s: number; t: number; squig: number; scroll: number}> = ({x, y, s, t, squig, scroll}) => {
  // squig 0..1: the tiny squiggle drawn so far (it sits at the needle and scrolls left)
  const pts: string[] = [];
  for (let px = -300; px <= 120; px += 4) {
    const age = (120 - px) / 420; // 0 at the needle
    const sq = squig > 0 && age < squig * 0.3 && age > squig * 0.3 - 0.12 ? Math.sin(px * 0.6) * 9 : 0;
    pts.push(`${px},${sq + Math.sin(px * 0.21 + scroll * 6) * 0.8}`);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-380} y={-40} width={760} height={330} rx={30} fill="#8D949B" stroke={INK} strokeWidth={9} />
      <rect x={-340} y={-200} width={500} height={190} rx={14} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
      {Array.from({length: 9}, (_, i) => <line key={i} x1={-340 + ((i * 60 - scroll * 160) % 540 + 540) % 540} y1={-200} x2={-340 + ((i * 60 - scroll * 160) % 540 + 540) % 540} y2={-10} stroke="#F2B9B9" strokeWidth={3} />)}
      <line x1={-340} y1={-105} x2={160} y2={-105} stroke="#F2B9B9" strokeWidth={3} />
      <polyline points={pts.join(' ')} transform="translate(0 -105)" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={-340} cy={-105} rx={26} ry={100} fill="#E8E2D2" stroke={INK} strokeWidth={7} />
      <ellipse cx={160} cy={-105} rx={26} ry={100} fill="#E8E2D2" stroke={INK} strokeWidth={7} />
      <path d={`M 300 -260 L 124 ${-105 + (squig > 0 && squig < 1 ? Math.sin(t * 60) * 8 : 0)}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={124} cy={-105} r={9} fill={RED} stroke={INK} strokeWidth={3} />
      <rect x={250} y={-290} width={110} height={270} rx={14} fill="#6E757C" stroke={INK} strokeWidth={8} />
      <circle cx={-200} cy={150} r={40} fill="#43C463" stroke={INK} strokeWidth={6} />
      <circle cx={-80} cy={150} r={40} fill={RED} stroke={INK} strokeWidth={6} />
      {[40, 110, 180].map((bx) => <rect key={bx} x={bx} y={110} width={50} height={80} rx={8} fill="#C9CDD2" stroke={INK} strokeWidth={5} />)}
    </g>
  );
};
const StampMark: React.FC<{x: number; y: number; dt: number; text: string}> = ({x, y, dt, text}) => {
  if (dt <= 0) return null;
  const sc = dt < 0.12 ? 1.9 - 0.9 * easeIn(dt / 0.12) : 1 + wobble(dt - 0.12, 3, 10) * 0.05;
  return (
    <g transform={`translate(${x} ${y}) rotate(-12) scale(${sc})`} opacity={clamp(dt / 0.06)}>
      <rect x={-190} y={-70} width={380} height={140} rx={18} fill="rgba(255,255,255,0.7)" stroke={RED} strokeWidth={12} />
      <T x={0} y={4} size={96} color={RED}>{text}</T>
    </g>
  );
};
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${12 * Math.sin(t * 10)}) scale(${s})`}>
    <path d="M -34 20 Q -34 -34 0 -38 Q 34 -34 34 20 L 42 30 L -42 30 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={38} r={9} fill={YEL} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-42} r={6} fill={YEL} stroke={INK} strokeWidth={4} />
  </g>
);
const CommentIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -90 -60 Q -90 -84 -66 -84 L 66 -84 Q 90 -84 90 -60 L 90 26 Q 90 50 66 50 L -20 50 L -56 88 L -50 50 L -66 50 Q -90 50 -90 26 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-40, 0, 40].map((dx) => <circle key={dx} cx={dx} cy={-16} r={12} fill={INK} />)}
  </g>
));
const DownArrow: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -26 -40 L 26 -40 L 26 0 L 52 0 L 0 50 L -52 0 L -26 0 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
));
const SendArrow: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BE0" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
));
const Confetti: React.FC<{dt: number; n?: number}> = ({dt, n = 40}) => (dt <= 0 ? null : (
  <g>{Array.from({length: n}, (_, i) => {
    const x = rand(i + 3) * W + Math.sin(dt * 3 + i) * 30, y = -40 + (dt * (220 + rand(i + 9) * 260) + rand(i + 1) * 200) % 1000;
    return <rect key={i} x={x} y={y} width={18} height={10} fill={[YEL, RED, '#43C463', '#2F9BE0', '#B57BEA'][i % 5]} transform={`rotate(${dt * 200 + i * 40} ${x} ${y})`} />;
  })}</g>
));
const Pill: React.FC<{x: number; y: number; s: number; text: string; w: number; size?: number; bg?: string}> = ({x, y, s, text, w, size = 56, bg = YEL}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2 + 5} y={-40} width={w} height={88} rx={44} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-46} width={w} height={88} rx={44} fill={bg} stroke={INK} strokeWidth={7} />
    <T x={0} y={-2} size={size} color={INK}>{text}</T>
  </g>
));
const Bed: React.FC<{x: number; y: number; s: number; L?: number}> = ({x, y, s, L = 120}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-200, 200].map((lx) => <rect key={lx} x={lx - 14} y={-10} width={28} height={L + 10} fill="#8A5A33" stroke={INK} strokeWidth={6} />)}
    <rect x={-230} y={-260} width={40} height={L + 260} rx={10} fill="#8A5A33" stroke={INK} strokeWidth={7} />
    <rect x={-210} y={-60} width={440} height={70} rx={14} fill="#F4F1E8" stroke={INK} strokeWidth={7} />
    <path d="M -150 -60 L 240 -60 L 240 30 Q 200 44 160 30 Q 120 44 80 30 Q 40 44 0 30 Q -40 44 -80 30 Q -120 44 -150 30 Z" fill="#6FA8DC" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-200} y={-100} width={110} height={50} rx={22} fill="#fff" stroke={INK} strokeWidth={6} />
  </g>
);

// ================================================================== 0 — HOOK / frame 0 (and the loop): a big close-up crowd ALREADY in mid-air, حمادة big in the
// front centre with his slippers flying, a small globe on the horizon. Drawn in a 1080 x 626 region; hk = 1 puts the region at the top of
// the board (y 30..656) with the hook card under it, hk = 0 lets it grow to the full board. t is the board time (negative in the loop).
const J0 = -0.4; // take-off: frame 0 is already in the air (rising), peak at ~0.3 s, landing with a dust puff at ~1.0 s
const crowdLift = (t: number, ph: number) => jumpAt(t, J0 + ph, 1.4);
export const CrowdBoard: React.FC<{t: number; hk: number}> = ({t, hk}) => {
  const sc = lerp(1.12, 1, hk), ty = lerp(250, 30, hk);
  const back = [[225, -0.03, 3], [425, 0.04, 6], [655, -0.02, 7], [850, 0.03, 8]] as const;
  const front = [[130, 0.02, 0], [318, -0.04, 1], [762, 0.03, 4], [935, -0.02, 5]] as const;
  const hl = crowdLift(t, 0);
  const land = J0 + 1.4;
  return (
    <Scene bg="#BFE3FA">
      <g transform={`translate(${540 * (1 - sc)} ${ty}) scale(${sc})`}>
        <defs><linearGradient id="sky0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6FBDF0" /><stop offset="1" stopColor="#D6EEFB" /></linearGradient></defs>
        <rect x={-600} y={-1600} width={2280} height={2160} fill="url(#sky0)" />
        <Globe x={1028} y={470} r={44} rot={t * 0.05} />
        <rect x={-600} y={520} width={2280} height={1500} fill="#9ED36A" />
        <rect x={-600} y={520} width={2280} height={14} fill="#7DB84E" />
        {back.map(([x, ph, ci]) => <Member key={x} c={CROWD_V[ci]} x={x} ground={545} h={300} t={t} lift={crowdLift(t, ph)} hop={120} />)}
        {front.map(([x, ph, ci]) => <Member key={x} c={CROWD_V[ci]} x={x} ground={600} h={400} t={t} lift={crowdLift(t, ph)} hop={140} />)}
        <HamadaJ x={540} ground={612} h={440} t={t} lift={hl} slip={clamp(hl * 1.6)} id="h0" hop={150} />
        {[...back.map(([x]) => [x, 545]), ...front.map(([x]) => [x, 600]), [540, 612]].map(([x, g], i) => <Dust key={i} x={x} y={g} dt={t - land} k={0.8} />)}
      </g>
    </Scene>
  );
};

// ================================================================== 1 — حمادة on an Egyptian street, chest out; thought bubble: buildings fall like a house of cards on "الكوتشينة"
const B1: React.FC<BoardProps> = ({t, b0}) => {
  const eA = wi(11) - b0, eK = wi(16) - b0;
  const sb = popIn(t - eA + 0.1, 0.35);
  return (
    <Scene bg={DAY}>
      <Street ground={1010} />
      <HamadaJ x={240} ground={1000} h={640} t={t} lift={0} slip={0} id="h1" face="happy" arms={[{tx: 40, ty: 380, bend: -1}, {tx: 270, ty: 420, bend: 1}]} />
      <Bubble x={690} y={330} rx={350} ry={260} s={sb} tail={[330, 560]}>
        <rect x={-300} y={150} width={600} height={16} fill="#BDB6AA" stroke={INK} strokeWidth={5} />
        {[[-300, 'S'], [-140, 'H'], [20, 'S'], [170, 'H']].map(([bx, su], i) => (
          <CardBld key={i} x={bx as number} y={150} w={120} h={260 - (i % 2) * 40} tilt={(t - eK - i * 0.12) / 0.45} suit={su === 'S' ? '♠' : '♥'} red={su === 'H'} />
        ))}
      </Bubble>
    </Scene>
  );
};

// ================================================================== 2 — حمادة on a rooftop with a megaphone; the world map fills with crowds + "٨ مليار"; a big clock lands on 12:00 on "اتناشر"
const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eM = wi(19) - b0, eB = wi(20) - b0, eS = wi(23) - b0, eTw = wi(24) - b0;
  const fill = seg(t, eM - 0.3, eB + 0.4);
  const clockS = popIn(t - eS + 0.05, 0.3);
  const spin = t < eTw ? (1 - seg(t, eS, eTw)) * 10 : 0; // hours of spin left; lands exactly on 12:00 on "اتناشر"
  const mm = (-spin * 60) % 60, hh = 12 - spin;
  return (
    <Scene bg={DAY}>
      <rect x={0} y={860} width={W} height={400} fill="#C9B79A" stroke={INK} strokeWidth={6} />
      <rect x={0} y={840} width={W} height={26} fill="#E2D3B6" stroke={INK} strokeWidth={6} />
      <rect x={60} y={700} width={120} height={150} rx={18} fill="#9DB4C0" stroke={INK} strokeWidth={6} />
      <g transform="translate(690 300)">
        <rect x={-340} y={-200} width={680} height={400} rx={26} fill="#7CC4F2" stroke={INK} strokeWidth={8} />
        <g fill="#5CC36A" stroke={INK} strokeWidth={5} strokeLinejoin="round">
          <path d="M -300 -140 Q -220 -180 -150 -150 Q -130 -80 -180 -40 Q -170 20 -220 40 Q -280 0 -300 -60 Z" />
          <path d="M -190 60 Q -150 40 -130 90 Q -140 160 -170 180 Q -200 130 -190 60 Z" />
          <path d="M -60 -150 Q 20 -170 40 -120 Q 0 -80 20 -40 Q 0 20 -40 60 Q -80 20 -70 -40 Q -100 -100 -60 -150 Z" />
          <path d="M 60 -160 Q 200 -180 300 -120 Q 280 -40 200 -20 Q 140 -40 100 0 Q 60 -60 60 -160 Z" />
          <path d="M 200 80 Q 260 60 290 110 Q 260 160 210 140 Z" />
        </g>
        {Array.from({length: 70}, (_, i) => {
          const px = -300 + rand(i + 2) * 600, py = -170 + rand(i + 50) * 340, sh = rand(i + 9) < fill;
          return sh ? <g key={i}><circle cx={px} cy={py} r={9} fill={['#C98D5E', '#F1C8A5', '#8A5A3C', '#E8B98F'][i % 4]} stroke={INK} strokeWidth={2.5} /><path d={`M ${px - 9} ${py + 18} Q ${px} ${py + 4} ${px + 9} ${py + 18} Z`} fill={['#E0663A', '#3E8ED0', '#2FAE6B', '#F2B233'][i % 4]} stroke={INK} strokeWidth={2} /></g> : null;
        })}
        <T x={0} y={10} size={150} color={YEL} stroke={16} s={popIn(t - eB, 0.35)}>٨ مليار</T>
      </g>
      <HamadaJ x={250} ground={850} h={560} t={t} lift={0} slip={0} id="h2" face="laugh" arms={[{tx: 70, ty: 420, bend: -1}, {tx: 330, ty: 200, bend: 1}]} />
      <Megaphone x={250 + (330 - 150) * 0.8} y={850 - 560 * 0.985 + 200 * 0.8} s={1.1} rot={-18 + 3 * Math.sin(t * 9)} />
      <WallClock x={850} y={680} r={140} hh={hh} mm={mm} s={clockS * (1 + wobble(t - eTw, 3, 8) * 0.06)} />
    </Scene>
  );
};

// ================================================================== 3 — the countdown ٣ ٢ ١ pops on each word; on "ونطوا" the whole crowd + حمادة jump, his slippers fly off
const B3: React.FC<BoardProps> = ({t, b0}) => {
  const n3 = wi(28) - b0 - 0.02, n2 = wi(29) - b0 - 0.02, n1 = wi(30) - b0 - 0.02, eJ = wi(31) - b0;
  const num = t < n2 ? '٣' : t < n1 ? '٢' : '١';
  const tn = t < n2 ? n3 : t < n1 ? n2 : n1;
  const ns = t < eJ ? popIn(t - tn, 0.22) : Math.max(0, 1 - seg(t, eJ, eJ + 0.15));
  const people = [[110, 0.0, 0], [290, 0.05, 1], [800, 0.03, 4], [975, -0.02, 6], [200, 0.04, 2], [880, 0.0, 3]] as const;
  return (
    <Scene bg={DAY}>
      <rect x={0} y={960} width={W} height={300} fill="#9ED36A" /><rect x={0} y={960} width={W} height={12} fill="#7DB84E" />
      <circle cx={540} cy={300} r={230 * Math.max(ns, 0.001)} fill="#fff" stroke={INK} strokeWidth={10} opacity={ns > 0 ? 0.9 : 0} />
      <T x={540} y={310} size={340} color={RED} stroke={18} s={ns}>{num}</T>
      {people.slice(4).map(([x, ph, ci]) => <Member key={x} c={CROWD_V[ci]} x={x} ground={900} h={340} t={t} lift={jumpAt(t, eJ + ph, 0.8)} hop={140} />)}
      {people.slice(0, 4).map(([x, ph, ci]) => <Member key={x} c={CROWD_V[ci]} x={x} ground={975} h={420} t={t} lift={jumpAt(t, eJ + ph, 0.8)} hop={150} />)}
      <HamadaJ x={545} ground={985} h={470} t={t} lift={jumpAt(t, eJ, 0.8)} slip={seg(t, eJ, eJ + 0.25)} id="h3" face={t < eJ ? 'amazed' : 'laugh'} hop={170} />
    </Scene>
  );
};

// ================================================================== 4 — a magnifying glass zooms on the edge of the globe: a tiny gap with a ruler; an atom pops on "ذرة"
const B4: React.FC<BoardProps> = ({t, b0}) => {
  const eA = wi(35) - b0, eZ = wi(38) - b0;
  const mz = easeInOut(seg(t, 0.2, 1.0));
  const lx = lerp(330, 700, mz), ly = lerp(480, 420, mz), lr = lerp(120, 250, mz);
  const gap = 6 * seg(t, eA - 0.2, eA + 0.3);
  return (
    <Scene bg="radial-gradient(ellipse at 40% 45%,#2B4A7A 0%,#183057 60%,#0E1E3A 100%)">
      {Array.from({length: 30}, (_, i) => <circle key={i} cx={rand(i + 5) * W} cy={rand(i + 77) * 1200} r={2 + rand(i + 9) * 3} fill="#fff" opacity={0.5} />)}
      <Globe x={330} y={480} r={280} rot={0.6} />
      <line x1={lx + lr * 0.7} y1={ly + lr * 0.7} x2={lx + lr * 1.35} y2={ly + lr * 1.35} stroke={INK} strokeWidth={46} strokeLinecap="round" />
      <line x1={lx + lr * 0.72} y1={ly + lr * 0.72} x2={lx + lr * 1.33} y2={ly + lr * 1.33} stroke="#8A5A33" strokeWidth={30} strokeLinecap="round" />
      <clipPath id="lens4"><circle cx={lx} cy={ly} r={lr} /></clipPath>
      <circle cx={lx} cy={ly} r={lr} fill="#DDF1FF" />
      <g clipPath="url(#lens4)" opacity={mz}>
        <path d={`M ${lx - lr} ${ly + 40} Q ${lx} ${ly - 10} ${lx + lr} ${ly + 40} L ${lx + lr} ${ly + lr} L ${lx - lr} ${ly + lr} Z`} fill="#5CC36A" stroke={INK} strokeWidth={8} transform={`translate(0 ${-gap})`} />
        <path d={`M ${lx - lr} ${ly + 40} Q ${lx} ${ly - 10} ${lx + lr} ${ly + 40}`} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="16 12" />
        <g transform={`translate(${lx + 70} ${ly - 150})`}>
          <rect x={-26} y={0} width={52} height={220} rx={6} fill="#F7D774" stroke={INK} strokeWidth={6} />
          {Array.from({length: 11}, (_, i) => <line key={i} x1={-26} y1={10 + i * 20} x2={i % 5 ? -8 : 4} y2={10 + i * 20} stroke={INK} strokeWidth={4} />)}
        </g>
        <path d={`M ${lx - 40} ${ly + 20 - gap} L ${lx - 40} ${ly - 80} M ${lx - 56} ${ly - 60} L ${lx - 40} ${ly - 82} L ${lx - 24} ${ly - 60}`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" opacity={seg(t, eA, eA + 0.2)} />
      </g>
      <circle cx={lx} cy={ly} r={lr} fill="none" stroke={INK} strokeWidth={22} />
      <circle cx={lx} cy={ly} r={lr} fill="none" stroke="#C9CDD2" strokeWidth={10} />
      <Atom x={760} y={790} r={80} t={t} s={popIn(t - eZ, 0.3)} />
    </Scene>
  );
};

// ================================================================== 5 — the buildings stand fine; a glass of tea on a table, the tea does not even ripple; حمادة disappointed, slippers back on
const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eK = wi(45) - b0;
  const z = 1 + 0.12 * easeInOut(seg(t, eK - 0.1, eK + 0.5));
  return (
    <Scene bg={DAY}>
      <Street ground={760} />
      <g transform={`translate(720 860) scale(${z}) translate(-720 -860)`}>
        <rect x={500} y={840} width={460} height={40} rx={10} fill="#B07A45" stroke={INK} strokeWidth={7} />
        <rect x={540} y={880} width={30} height={200} fill="#8A5A33" stroke={INK} strokeWidth={6} />
        <rect x={890} y={880} width={30} height={200} fill="#8A5A33" stroke={INK} strokeWidth={6} />
        <TeaGlass x={730} y={840} h={260} t={t} />
      </g>
      <HamadaJ x={230} ground={1000} h={620} t={t} lift={0} slip={0} id="h5" face="annoyed" />
    </Scene>
  );
};

// ================================================================== 6 — a huge elephant "الأرض" and a tiny ant "إحنا" on its back doing a small jump on "نملة بتنط"; the elephant doesn't notice
const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eN = wi(61) - b0;
  const hop = jumpAt(t, eN, 0.5);
  return (
    <Scene bg={DAY}>
      <rect x={0} y={930} width={W} height={300} fill="#C9D98A" /><rect x={0} y={930} width={W} height={10} fill="#9DB45E" />
      <Elephant x={600} y={560} s={1.05} t={t} />
      <Ant x={640} y={362 - hop * 40} s={1.4} t={t} />
      <Motion x={640} y={370} k={0.5} o={hop > 0.05 ? hop : 0} />
      <path d="M 640 250 L 640 326" stroke={INK} strokeWidth={6} />
      <Pill x={640} y={200} s={popIn(t - (wi(60) - b0) + 0.2, 0.3)} text="إحنا" w={190} />
      <Pill x={650} y={640} s={popIn(t - 0.25, 0.3)} text="الأرض" w={240} size={64} />
    </Scene>
  );
};

// ================================================================== 7 — the mystery: dark board, one big "؟" pulsing (the #17 board, unchanged)
export const B7 = QBoard;

// ================================================================== 8 — TWIST on "فعلا": flash back to light; Britain on "بريطانيا"; a calendar page lands BIG in the centre with ٢٠٠١ on "ألفين"
const B8: React.FC<BoardProps> = ({t, b0}) => {
  const eB = wi(76) - b0, eY = wi(78) - b0;
  const flash = 1 - seg(t, 0, 0.35);
  const cal = popIn(t - eY + 0.05, 0.3);
  return (
    <Scene bg={UK}>
      <Britain x={lerp(540, 160, seg(t, eY - 0.1, eY + 0.25))} y={lerp(560, 330, seg(t, eY - 0.1, eY + 0.25))} s={popIn(t - eB + 0.05, 0.35) * lerp(1.25, 0.42, seg(t, eY - 0.1, eY + 0.25))} />
      <CalPage x={560} y={560} s={cal * 1.05} text="٢٠٠١" />
      <rect x={0} y={0} width={W} height={1200} fill="#fff" opacity={flash} />
    </Scene>
  );
};

// ================================================================== 9 — a school yard: children in uniforms line up; the school clock shows 11:00 on "حداشر"
const School: React.FC<{hh: number; mm: number; cs: number}> = ({hh, mm, cs}) => (
  <g>
    <rect x={60} y={200} width={960} height={420} fill="#B5543A" stroke={INK} strokeWidth={8} />
    {Array.from({length: 14}, (_, r) => <line key={r} x1={60} y1={230 + r * 28} x2={1020} y2={230 + r * 28} stroke="#9A4430" strokeWidth={3} />)}
    <path d="M 340 200 L 540 40 L 740 200 Z" fill="#B5543A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[120, 260, 820, 960].map((wx) => <rect key={wx} x={wx - 50} y={280} width={100} height={130} fill="#BFE3FA" stroke={INK} strokeWidth={6} />)}
    {[120, 260, 820, 960].map((wx) => <rect key={wx} x={wx - 50} y={460} width={100} height={120} fill="#BFE3FA" stroke={INK} strokeWidth={6} />)}
    <rect x={470} y={430} width={140} height={190} fill="#4A6FA5" stroke={INK} strokeWidth={7} />
    <WallClock x={540} y={170} r={95} hh={hh} mm={mm} s={cs} face="#FFF8E6" />
  </g>
);
const KidRows: React.FC<{t: number; walk: number; lift?: (i: number) => number; face?: 'smile' | 'laugh' | 'shock'}> = ({t, walk, lift = () => 0, face = 'smile'}) => {
  const back = [150, 330, 750, 930], front = [90, 260, 820, 990];
  return (
    <g>
      {back.map((x, i) => <Child key={`b${i}`} c={KIDS[(i * 3) % 8]} x={x + walk * 600} ground={840} h={300} t={t} lift={lift(i + 4)} face={face} flip={i % 2 === 1} />)}
      {front.map((x, i) => <Child key={`f${i}`} c={KIDS[(i * 3 + 1) % 8]} x={x + walk * 700} ground={975} h={360} t={t} lift={lift(i)} face={face} flip={i % 2 === 0} />)}
    </g>
  );
};
const B9: React.FC<BoardProps> = ({t, b0}) => {
  const eH = wi(87) - b0;
  const walk = 1 - easeOut(seg(t, 0.1, 1.6));
  const spin = t < eH ? (1 - seg(t, 0.3, eH)) * 1 : 0;
  return (
    <Scene bg={UK}>
      <rect x={0} y={620} width={W} height={600} fill="#A9AFB5" />
      {Array.from({length: 6}, (_, i) => <line key={i} x1={i * 200} y1={620} x2={i * 200 - 120} y2={1200} stroke="#959BA2" strokeWidth={4} />)}
      <School hh={11 - spin} mm={(-spin * 60 + 600) % 60} cs={1 + wobble(t - eH, 3, 8) * 0.08} />
      <KidRows t={t} walk={walk} />
    </Scene>
  );
};

// ================================================================== 10 — scientists in lab coats around a big seismograph, leaning in, waiting
const Lab: React.FC<{t: number; squig: number; scroll: number; face: 'smile' | 'shock'; zoom?: number}> = ({t, squig, scroll, face, zoom = 0}) => {
  const s = lerp(1, 1.45, zoom), cx = 540, cy = lerp(600, 520, zoom);
  return (
    <g>
      <rect x={0} y={880} width={W} height={400} fill="#C7CCD1" />
      <Seismo x={cx} y={cy} s={0.9 * s} t={t} squig={squig} scroll={scroll} />
      <Sci x={lerp(150, 120, zoom)} y={lerp(400, 470, zoom)} h={lerp(560, 480, zoom)} t={t} v="cap" lean={6} face={face} />
      <Sci x={lerp(935, 960, zoom)} y={lerp(400, 470, zoom)} h={lerp(560, 480, zoom)} t={t} v="old" lean={-6} face={face} flip />
      {zoom < 0.5 && <Sci x={790} y={470} h={470} t={t} v="track" lean={-4} face={face} flip />}
    </g>
  );
};
const B10: React.FC<BoardProps> = ({t}) => (
  <Scene bg="linear-gradient(180deg,#E4E9EE 0%,#D2D9E0 100%)">
    <Lab t={t} squig={0} scroll={t} face="smile" />
  </Scene>
);

// ================================================================== 11 — an insurance office: a man in a grey suit shakes his head and stamps "مرفوض" on "ولا شركة تأمين"
const B11: React.FC<BoardProps> = ({t, b0}) => {
  const eS = wi(96) - b0;
  const shake = 4 * Math.sin(t * 9) * seg(t, eS - 0.6, eS - 0.4) * (1 - seg(t, eS + 1.2, eS + 1.5));
  const press = eS - t > 0 && eS - t < 0.25 ? -60 * (1 - (eS - t) / 0.25) : 0;
  return (
    <Scene bg="linear-gradient(180deg,#D7DEE4 0%,#C3CCD4 100%)">
      <rect x={90} y={140} width={260} height={200} rx={10} fill="#fff" stroke={INK} strokeWidth={7} />
      <path d="M 150 270 Q 220 160 290 270 Z" fill="#2F9BE0" stroke={INK} strokeWidth={6} /><line x1={220} y1={270} x2={220} y2={310} stroke={INK} strokeWidth={6} />
      <rect x={760} y={150} width={200} height={260} rx={10} fill="#E9E4D6" stroke={INK} strokeWidth={7} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={790} y1={200 + i * 50} x2={930} y2={200 + i * 50} stroke="#9AA3AD" strokeWidth={8} />)}
      <g transform={`rotate(${shake} 540 330)`}>
        <Person x={540} y={250} h={620} t={t} v="track" tc="#7D8590" pc="#5A6270" armXY={[[40, 560], [319, 500 + press]]} face="smile" />
        <g transform={`translate(${540 + (319 - 150) * 0.8857} ${250 + (500 + press) * 0.8857})`}><rect x={-16} y={-70} width={32} height={60} rx={10} fill="#8A5A33" stroke={INK} strokeWidth={5} /><rect x={-34} y={-14} width={68} height={22} rx={5} fill={RED} stroke={INK} strokeWidth={5} /></g>
        <g transform="translate(540 250) scale(0.8857) translate(-150 0)">
          <path d="M 130 196 L 150 230 L 170 196 Z" fill="#fff" stroke={INK} strokeWidth={4} />
          <path d="M 142 214 L 158 214 L 154 300 L 150 312 L 146 300 Z" fill="#B9373A" stroke={INK} strokeWidth={3.5} />
        </g>
      </g>
      <rect x={160} y={760} width={760} height={260} rx={10} fill="#8A5A33" stroke={INK} strokeWidth={9} />
      <rect x={140} y={740} width={800} height={40} rx={10} fill="#A8743F" stroke={INK} strokeWidth={8} />
      <rect x={560} y={680} width={260} height={66} fill="#fff" stroke={INK} strokeWidth={5} transform="rotate(-4 690 713)" />
      <StampMark x={690} y={600} dt={t - eS} text="مرفوض" />
    </Scene>
  );
};

// ================================================================== 12 — the children all jump together; then the seismograph: SECOND REVEAL, zoom on the paper, a tiny squiggle on "شخبطة"; faces drop
const B12: React.FC<BoardProps> = ({t, b0}) => {
  const eR = wi(107) - b0, eS = wi(108) - b0;
  if (t < eR) {
    return (
      <Scene bg={UK}>
        <rect x={0} y={620} width={W} height={600} fill="#A9AFB5" />
        <School hh={11} mm={2} cs={1} />
        <KidRows t={t} walk={0} lift={(i) => jumpAt(t, 0.05 + (i % 3) * 0.03, 0.8)} face="laugh" />
      </Scene>
    );
  }
  const lt = t - eR;
  return (
    <Scene bg="linear-gradient(180deg,#E4E9EE 0%,#D2D9E0 100%)">
      <Lab t={t} squig={seg(t, eS, eS + 0.5)} scroll={t} face={t > eS + 0.45 ? 'shock' : 'smile'} zoom={easeInOut(seg(lt, 0, 0.6))} />
    </Scene>
  );
};

// ================================================================== 13 — a plain gold record certificate "رقم قياسي" (no logo); the children cheer on "أكبر نطة"
const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eC = wi(114) - b0, eB = wi(116) - b0;
  const cs = popIn(t - eC + 0.05, 0.35);
  const kids = [[110, 0], [270, 3], [810, 5], [970, 6]] as const;
  return (
    <Scene bg={UK}>
      <rect x={0} y={900} width={W} height={400} fill="#A9AFB5" />
      <Confetti dt={t - eB} />
      {kids.map(([x, ci], i) => <Child key={i} c={KIDS[ci]} x={x} ground={985} h={380} t={t} arms={t > eB ? 'up' : 'down'} lift={jumpAt(t, eB + i * 0.06, 0.6) * 0.6} face={t > eB ? 'laugh' : 'smile'} flip={i > 1} />)}
      {cs > 0 && <g transform={`translate(540 450) scale(${cs})`}>
        <rect x={-330} y={-250} width={660} height={480} rx={20} fill="#000" opacity={0.25} transform="translate(12 14)" />
        <rect x={-330} y={-250} width={660} height={480} rx={20} fill="#F6D777" stroke={INK} strokeWidth={10} />
        <rect x={-296} y={-216} width={592} height={412} rx={12} fill="#FFF7DA" stroke="#C99A2E" strokeWidth={8} />
        <T x={0} y={-60} size={120} color="#B8860B" stroke={10}>رقم قياسي</T>
        <line x1={-200} y1={50} x2={200} y2={50} stroke="#C99A2E" strokeWidth={6} />
        <line x1={-140} y1={90} x2={140} y2={90} stroke="#C99A2E" strokeWidth={6} />
        <g transform="translate(220 180)">
          <path d="M -30 20 L -50 110 L -10 90 L 10 120 L 20 30 Z" fill={RED} stroke={INK} strokeWidth={5} />
          <circle r={62} fill="#F2B233" stroke={INK} strokeWidth={7} /><circle r={42} fill="#F6D777" stroke="#C99A2E" strokeWidth={5} />
        </g>
      </g>}
    </Scene>
  );
};

// ================================================================== 14 — CTA: split board (حمادة ready to jump / hiding under a bed); a comment icon bounces on "هتنط ولا هتستخبى";
// on "وابعته" a send arrow flies to the tracksuit friend, who jumps proudly and looks down waiting for the ground to shake;
// a small "اشترك عشان الجاية" label (copied from #20) (+ bell) on the top corner from "وابعته" until just before the ending
const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eQ = wi(127) - b0, eS = wi(130) - b0, eN = wi(136) - b0, eA = wi(137) - b0, END14 = wi(139) - b0;
  const out = easeInOut(seg(t, eS - 0.05, eS + 0.35));
  const arrowU = easeInOut(seg(t, eS + 0.15, eS + 0.75));
  const fl = jumpAt(t, eN, 0.7);
  const sub = popIn(t - eS, 0.3) * (1 - seg(t, END14 - 0.35, END14 - 0.15));
  const bob = Math.abs(Math.sin((t - eQ) * 6)) * 18;
  return (
    <Scene bg={DAY}>
      <rect x={0} y={930} width={W} height={300} fill="#9ED36A" /><rect x={0} y={930} width={W} height={10} fill="#7DB84E" />
      {out < 1 && <g transform={`translate(${-out * 1100} 0)`}>
        <rect x={0} y={0} width={538} height={1200} fill="#BFE3FA" opacity={0.6} />
        <rect x={542} y={0} width={538} height={1200} fill="#2D3550" />
        <rect x={538} y={0} width={4} height={1200} fill={INK} />
        <HamadaJ x={260} ground={960} h={540} t={t} lift={0} slip={0} id="h14a" face="happy" arms={[{tx: -10, ty: 460, bend: 1}, {tx: 310, ty: 470, bend: -1}]} />
        <rect x={542} y={930} width={538} height={300} fill="#3A3226" />
        <Hamada x={820} y={690} h={255} t={t} face="worried" sit id="h14b" />
        <Bed x={810} y={660} s={1} L={270} />
        <CommentIcon x={540} y={150} s={popIn(t - eQ, 0.3) * (1 + 0.05 * Math.sin(t * 8))} />
        <DownArrow x={540} y={290 + (t > eQ ? bob : 0)} s={popIn(t - eQ - 0.15, 0.3)} />
      </g>}
      {out > 0 && <g transform={`translate(${(1 - out) * 1100} 0)`}>
        <Person x={760} y={960 - 560 * 0.985 - fl * 150 * 0.8} h={560} t={t} v="track" arm={fl > 0.05 ? 'up' : 'down'} face={t > eA ? 'smile' : 'laugh'} />
        <Shadow x={760} y={964} w={100} lift={fl} />
        <Motion x={760} y={960 - fl * 120} k={1} o={fl > 0.05 ? fl : 0} />
        {t > eA && <g opacity={seg(t, eA, eA + 0.2)}>{[0, 1, 2].map((i) => <circle key={i} cx={700 + i * 60} cy={1000 + i * 6} r={8} fill={INK} opacity={0.5} />)}</g>}
      </g>}
      <SendArrow x={lerp(160, 640, arrowU)} y={lerp(560, 430, arrowU) - Math.sin(arrowU * Math.PI) * 120} s={arrowU > 0 && arrowU < 1 ? 1.1 : 0} rot={-15 + 30 * arrowU} />
      {sub > 0 && <g transform={`translate(300 80) scale(${sub})`}>
        <rect x={-250} y={-46} width={500} height={92} rx={46} fill={RED} stroke={INK} strokeWidth={7} />
        <T x={24} y={4} size={44} color="#fff">{'اشترك عشان الجاية'}</T>
        <Bell x={-205} y={-2} s={0.95} t={t} />
      </g>}
    </Scene>
  );
};

// ================================================================== 15 — the ending: back to the frame-0 board (the crowd on the ground, full board); the loop board takes over
// in the last 0.4 s (same drawing as frame 0 with the hook card)
const B15: React.FC<BoardProps> = ({t, b0}) => <CrowdBoard t={-10 + 0 * t + 0 * b0} hk={0} />;

export const BOARDS_21: React.FC<BoardProps>[] = [B1 as React.FC<BoardProps>, B1, B2, B3, B4, B5, B6, B7 as React.FC<BoardProps>, B8, B9, B10, B11, B12, B13, B14, B15];
