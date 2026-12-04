// The boards of الفهمان #20 "إيه اللي هيحصل لو حفرت لحد الناحية التانية من الأرض؟". NO generated pictures: حمادة and the
// neighbours are the SAME code drawings as videos #17-#19 (imported unchanged from Boards17: `Hamada` with its face states, `Person`
// old / track / cap); the mother is #19's mother drawing (`Suad` from Boards18 with the beige scarf #D9C29A). The Russian scientists are
// #17's 3 neighbours recoloured in grey work coats + a fur hat with ear flaps drawn on top; the friend with the suitcase is #17's young
// guy in a tracksuit. His props (shovel, hard hat with a head lamp, sweat drops, water drips, map) are drawn here on top of the same
// picture. Everything else (Earth cross-section, layers, house, pipes, tunnel, lava, sun, timer, ocean, fish, Russia outline, drill tower,
// trench, thermometer, cap, plate, suitcase) is drawn in code. No brands, no logos, no flags.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). The bottom centre (x ~300..780, y > ~860) sits behind
// الفهمان's head, so nothing important goes there.
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from '../../../../../src/elfahman/lib/anim';
import {Scene} from '../../../../../src/elfahman/Boards14';
import {B12 as QBoard, Cross, Drop, Glow, Hamada, Person, QMark, T, YEL, RED, INK, stampK, hand} from '../../../../../src/elfahman/Boards17';
import type {ArmT, Face} from '../../../../../src/elfahman/Boards17';
import {Suad} from '../../../../../src/elfahman/Boards18';
import WORDS from './dig.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const W = 1080, H = 1200;
const ar = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;
const SPACE = 'radial-gradient(ellipse at 50% 45%,#1E3C6E 0%,#132546 60%,#0B1730 100%)';
const SNOW_BG = 'linear-gradient(180deg,#DCE7EF 0%,#C4D3DE 55%,#AFC0CC 100%)';
const CRUST = '#8B5A2B', MANTLE = '#F08A24', OUTER = '#FFB830', INNER = '#FFF6D8', OCEAN = '#3F8FE0', LAND = '#5CC36A';

// ------------------------------------------------------------------ small parts
const Stars: React.FC<{t: number; n?: number}> = ({t, n = 46}) => (
  <g>{Array.from({length: n}, (_, i) => <circle key={i} cx={rand(i + 5) * W} cy={rand(i + 77) * H} r={1.5 + rand(i + 9) * 3} fill="#fff" opacity={0.35 + 0.45 * Math.abs(Math.sin(t * (1 + rand(i) * 2) + i))} />)}</g>
);
const Pill: React.FC<{x: number; y: number; s: number; text: string; bg?: string; fg?: string; size?: number; w?: number}> = ({x, y, s, text, bg = YEL, fg = INK, size = 52, w = 200}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2} y={-44} width={w} height={88} rx={44} fill="#000" opacity={0.28} transform="translate(5 7)" />
    <rect x={-w / 2} y={-44} width={w} height={88} rx={44} fill={bg} stroke={INK} strokeWidth={7} />
    <T x={0} y={4} size={size} color={fg}>{text}</T>
  </g>
));
// a shovel held at (hx,hy), blade at (bx,by)
const Shovel: React.FC<{hx: number; hy: number; bx: number; by: number; k?: number}> = ({hx, hy, bx, by, k = 1}) => {
  const a = (Math.atan2(by - hy, bx - hx) * 180) / Math.PI;
  const ex = hx - (bx - hx) * 0.18, ey = hy - (by - hy) * 0.18;
  return (
    <g>
      <line x1={ex} y1={ey} x2={bx} y2={by} stroke={INK} strokeWidth={18 * k} strokeLinecap="round" />
      <line x1={ex} y1={ey} x2={bx} y2={by} stroke="#B07A45" strokeWidth={10 * k} strokeLinecap="round" />
      <g transform={`translate(${bx} ${by}) rotate(${a - 90}) scale(${k})`}>
        <path d="M -30 -6 L 30 -6 L 26 40 Q 0 62 -26 40 Z" fill="#AEB7BF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -16 4 L -14 36" stroke="#fff" strokeWidth={4} opacity={0.6} />
      </g>
    </g>
  );
};
// yellow hard hat with a head lamp, on حمادة's head (x, y, h = the same values given to <Hamada>)
const HardHat: React.FC<{x: number; y: number; h: number; beam?: number; flip?: boolean}> = ({x, y, h, beam = 0, flip = false}) => {
  const k = h / 700;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * k} ${k}) translate(-150 0)`}>
      {beam > 0 && <path d="M 150 40 L 620 -40 L 620 260 Z" fill="#FFF3A0" opacity={0.28 * beam} />}
      <path d="M 52 78 Q 56 -6 150 -8 Q 244 -6 248 78 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 150 -8 L 150 74" stroke="#E0B21E" strokeWidth={10} />
      <rect x={34} y={70} width={232} height={22} rx={11} fill="#F2C21A" stroke={INK} strokeWidth={7} />
      <rect x={128} y={14} width={44} height={34} rx={8} fill="#9AA3AD" stroke={INK} strokeWidth={5} />
      <circle cx={150} cy={31} r={11} fill="#FFF8C8" stroke={INK} strokeWidth={3} />
    </g>
  );
};
// fur hat with ear flaps on a #17 neighbour (same x, y, h as the <Person>)
const FurHat: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => {
  const k = h / 700;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-150 0)`}>
      <path d="M 82 74 Q 84 6 150 4 Q 216 6 218 74 Z" fill="#6B5A4A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[[80, 64, 28, 92], [192, 64, 28, 92]].map(([fx, fy, fw, fh], i) => <rect key={i} x={fx} y={fy} width={fw} height={fh} rx={13} fill="#8A7764" stroke={INK} strokeWidth={5} />)}
      <rect x={78} y={52} width={144} height={30} rx={14} fill="#8A7764" stroke={INK} strokeWidth={6} />
      {[100, 130, 160, 190].map((fx) => <path key={fx} d={`M ${fx} 58 l 6 10`} stroke="#5A4A3C" strokeWidth={3} />)}
    </g>
  );
};
const COAT = '#8D949B', COAT_P = '#4A4E58';
// a Russian scientist = one of #17's 3 neighbours in a grey work coat + fur hat
const Sci: React.FC<{x: number; y: number; h: number; t: number; v: 'old' | 'track' | 'cap'; arm?: 'down' | 'up' | 'hold'; face?: 'smile' | 'shock'; flip?: boolean}> = ({x, y, h, t, v, arm = 'down', face = 'smile', flip}) => (
  <g><Person x={x} y={y} h={h} t={t} v={v} tc={COAT} pc={COAT_P} arm={arm} face={face} flip={flip} /><FurHat x={x} y={y} h={h} /></g>
);
// Earth cross-section: left half = the planet (ocean + land), right half = the layers
const EarthCut: React.FC<{cx: number; cy: number; R: number; t: number; id: string; boil?: number; core?: number}> = ({cx, cy, R, t, id, boil = 0, core = 0}) => (
  <g>
    <Glow x={cx} y={cy} r={R * 1.6} c="#9AD8FF" o={0.55} id={`${id}g`} />
    <circle cx={cx + 12} cy={cy + 16} r={R} fill="#000" opacity={0.25} />
    <clipPath id={`${id}L`}><rect x={cx - R - 20} y={cy - R - 20} width={R + 20} height={2 * R + 40} /></clipPath>
    <clipPath id={`${id}R`}><rect x={cx} y={cy - R - 20} width={R + 20} height={2 * R + 40} /></clipPath>
    <g clipPath={`url(#${id}L)`}>
      <circle cx={cx} cy={cy} r={R} fill={OCEAN} />
      <g fill={LAND} stroke={INK} strokeWidth={R * 0.022} strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${R / 300})`}>
        <path d="M -250 -130 Q -190 -220 -100 -230 Q -40 -190 -70 -130 Q -60 -70 -130 -50 Q -200 -60 -250 -130 Z" />
        <path d="M -210 20 Q -150 -10 -100 30 Q -80 110 -140 170 Q -200 150 -220 90 Z" />
        <path d="M -60 -10 Q -10 -40 0 20 Q -10 80 -40 120 Q -70 60 -60 -10 Z" />
      </g>
      <g fill="none" stroke="#fff" strokeWidth={3} opacity={0.22}><ellipse cx={cx} cy={cy} rx={R} ry={R * 0.35} /><ellipse cx={cx} cy={cy} rx={R * 0.45} ry={R} /></g>
    </g>
    <g clipPath={`url(#${id}R)`}>
      <circle cx={cx} cy={cy} r={R} fill={CRUST} />
      <circle cx={cx} cy={cy} r={R * 0.93} fill={MANTLE} />
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${cx + R * (0.15 + 0.1 * i)} ${cy - R * 0.85} q ${R * 0.08} ${R * 0.3} 0 ${R * 0.6}`} stroke="#E06A10" strokeWidth={R * 0.02} fill="none" opacity={0.5} />)}
      <circle cx={cx} cy={cy} r={R * 0.55} fill={boil > 0 ? `rgb(255,${Math.round(lerp(184, 96, boil))},${Math.round(lerp(48, 26, boil))})` : OUTER} />
      {boil > 0 && Array.from({length: 16}, (_, i) => {
        const ph = (t * (0.7 + rand(i) * 0.6) + rand(i + 3)) % 1, ang = -Math.PI / 2 + rand(i + 11) * Math.PI, rr = R * (0.38 + rand(i + 7) * 0.14);
        return <circle key={i} cx={cx + Math.cos(ang) * rr} cy={cy + Math.sin(ang) * rr - ph * R * 0.04} r={R * (0.015 + 0.03 * Math.sin(ph * Math.PI))} fill="#FFE07A" stroke="#B83A0A" strokeWidth={R * 0.008} opacity={boil} />;
      })}
      <circle cx={cx} cy={cy} r={R * 0.35} fill={INNER} />
      <circle cx={cx} cy={cy} r={R * 0.35} fill="#FFFFFF" opacity={0.3 + 0.25 * core * Math.abs(Math.sin(t * 4))} />
    </g>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={R * 0.03} />
    <g stroke={INK} strokeWidth={R * 0.012} fill="none" clipPath={`url(#${id}R)`}>
      <circle cx={cx} cy={cy} r={R * 0.93} /><circle cx={cx} cy={cy} r={R * 0.55} /><circle cx={cx} cy={cy} r={R * 0.35} />
    </g>
    <Glow x={cx} y={cy} r={R * 0.6} c="#FFF4C0" o={0.6 + 0.3 * core} id={`${id}c`} />
  </g>
);
// the dashed hole line from the top of the globe; p = how far down (0..1 of the diameter)
const DashLine: React.FC<{cx: number; cy: number; R: number; p: number; t: number}> = ({cx, cy, R, p, t}) => (p <= 0 ? null : (
  <g>
    <line x1={cx} y1={cy - R} x2={cx} y2={cy - R + 2 * R * p} stroke={INK} strokeWidth={18} strokeLinecap="round" strokeDasharray="30 22" strokeDashoffset={-t * 60} />
    <line x1={cx} y1={cy - R} x2={cx} y2={cy - R + 2 * R * p} stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeDasharray="30 22" strokeDashoffset={-t * 60} />
  </g>
));
// vertical depth meter at the right edge: fill 0..1 + its label
const Meter: React.FC<{x: number; y: number; h: number; v: number; label: string; s?: number; dark?: boolean}> = ({x, y, h, v, label, s = 1, dark}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={0} width={60} height={h} rx={30} fill={dark ? '#2A2320' : '#fff'} stroke={INK} strokeWidth={8} />
    <rect x={-20} y={10} width={40} height={Math.max(0, (h - 20) * v)} rx={20} fill={RED} />
    {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={-30} y1={h * f} x2={-12} y2={h * f} stroke={INK} strokeWidth={5} />)}
    <path d="M 0 -60 L 0 -14 M -16 -30 L 0 -12 L 16 -30" stroke={dark ? '#fff' : INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <Pill x={0} y={h + 66} s={1} text={label} w={label.length > 5 ? 250 : 190} size={48} />
  </g>
));
const Skyline: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -170 -110 Q -200 -170 -130 -180 Q -110 -240 -30 -225 Q 30 -270 100 -220 Q 180 -230 180 -160 Q 230 -110 170 -60 Q 180 10 100 10 Q 40 50 -30 20 Q -110 40 -150 -10 Q -220 -40 -170 -110 Z" fill="#fff" stroke={INK} strokeWidth={8} />
    <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
      {[[-130, 50, 120], [-85, 40, 175], [-42, 46, 130], [6, 36, 200], [44, 44, 150], [92, 40, 110]].map(([bx, bw, bh], i) => (
        <g key={i}><rect x={bx} y={-10 - bh} width={bw} height={bh} fill={['#9DB7D5', '#B8C7DA', '#8FA9C9', '#A9BBD3', '#94AECF', '#B5C4D8'][i]} />
          {Array.from({length: Math.floor(bh / 30)}, (_, r) => <rect key={r} x={bx + 8} y={-bh + r * 30} width={bw - 16} height={8} fill="#FFF4B8" stroke="none" />)}</g>
      ))}
      <line x1={21} y1={-210} x2={24} y2={-240} />
    </g>
    <circle cx={-190} cy={40} r={22} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={-225} cy={82} r={13} fill="#fff" stroke={INK} strokeWidth={5} />
  </g>
));
const House: React.FC<{x: number; y: number; balcony?: boolean}> = ({x, y, balcony = true}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={340} height={600} fill="#E8D2A8" stroke={INK} strokeWidth={8} />
    <rect x={-10} y={-18} width={360} height={26} fill="#CDB487" stroke={INK} strokeWidth={7} />
    {[60, 250, 440].map((wy) => [40, 210].map((wx) => <g key={`${wx}${wy}`}><rect x={wx} y={wy} width={90} height={100} fill="#7FB6DE" stroke={INK} strokeWidth={6} /><line x1={wx + 45} y1={wy} x2={wx + 45} y2={wy + 100} stroke={INK} strokeWidth={4} /><rect x={wx - 8} y={wy + 96} width={106} height={12} fill="#CDB487" stroke={INK} strokeWidth={4} /></g>))}
    {balcony && <g><rect x={190} y={330} width={170} height={16} fill="#9C7A4E" stroke={INK} strokeWidth={5} />{[200, 230, 260, 290, 320, 350].map((bx) => <line key={bx} x1={bx} y1={346} x2={bx} y2={400} stroke={INK} strokeWidth={5} />)}<rect x={190} y={396} width={170} height={12} fill="#9C7A4E" stroke={INK} strokeWidth={5} /></g>}
    <rect x={130} y={500} width={80} height={100} fill="#8A5A34" stroke={INK} strokeWidth={6} />
  </g>
);
const Pipe: React.FC<{y: number; x0: number; x1: number; r?: number}> = ({y, x0, x1, r = 26}) => (
  <g>
    <rect x={x0} y={y - r} width={x1 - x0} height={2 * r} fill="#8E979E" stroke={INK} strokeWidth={6} />
    <rect x={x0} y={y - r + 6} width={x1 - x0} height={8} fill="#C5CCD2" />
    {[x0 + 60, x0 + (x1 - x0) * 0.55].map((jx, i) => <g key={i}><rect x={jx} y={y - r - 6} width={26} height={2 * r + 12} fill="#7A8389" stroke={INK} strokeWidth={5} /><circle cx={jx + 34} cy={y + 8} r={7} fill="#A85A2A" opacity={0.7} /></g>)}
  </g>
);
const BigFish: React.FC<{x: number; y: number; s: number; t: number; look?: number}> = ({x, y, s, t, look = 1}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2.5) * 10}) scale(${-s} ${s}) rotate(${Math.sin(t * 2) * 4})`}>
    <path d="M -90 0 Q -20 -70 70 -10 L 120 -50 L 110 0 L 120 50 L 70 10 Q -20 70 -90 0 Z" fill="#FF9F43" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -10 -40 Q 10 -70 40 -40" fill="#F57F17" stroke={INK} strokeWidth={6} />
    <circle cx={-42} cy={-10} r={20} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={-48 - 3 * look} cy={-12} r={9} fill={INK} />
    <path d="M -86 6 Q -78 14 -70 8" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const RUSSIA = 'M 0 120 L 40 80 L 90 90 L 120 50 L 190 40 L 230 10 L 300 20 L 340 0 L 420 30 L 470 20 L 540 40 L 600 30 L 660 60 L 700 110 L 660 140 L 700 190 L 640 200 L 600 240 L 560 200 L 500 230 L 430 210 L 380 240 L 320 220 L 260 240 L 200 220 L 150 250 L 100 230 L 60 250 L 20 200 Z';
const Russia: React.FC<{x: number; y: number; s: number; draw?: number; fill?: string; o?: number}> = ({x, y, s, draw = 1, fill = '#F4F7FA', o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {draw >= 1 && <path d={RUSSIA} fill={fill} opacity={0.95} />}
    <path d={RUSSIA} fill="none" stroke={INK} strokeWidth={8 / s * 0.6} strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1`} />
    {draw >= 1 && <T x={350} y={128} size={70} color={INK}>روسيا</T>}
  </g>
);
const Tower: React.FC<{x: number; y: number; h: number; lights: number; t: number}> = ({x, y, h, lights, t}) => {
  const w = h * 0.36;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-w / 2} ${h} L 0 0 L ${w / 2} ${h}`} fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
      <path d={`M ${-w / 2} ${h} L 0 0 L ${w / 2} ${h}`} fill="none" stroke="#7D868E" strokeWidth={7} strokeLinejoin="round" />
      {Array.from({length: 6}, (_, i) => { const y0 = (h * (i + 1)) / 7, x0 = (w / 2) * (y0 / h); const y1 = (h * (i + 2)) / 7, x1 = (w / 2) * (y1 / h); return <g key={i} stroke="#5E666D" strokeWidth={5}><line x1={-x0} y1={y0} x2={x0} y2={y0} /><line x1={-x0} y1={y0} x2={x1} y2={y1} /><line x1={x0} y1={y0} x2={-x1} y2={y1} /></g>; })}
      <rect x={-w * 0.7} y={h - 10} width={w * 1.4} height={50} rx={8} fill="#6E7780" stroke={INK} strokeWidth={7} />
      {[0.12, 0.4, 0.7].map((f, i) => { const on = lights * (0.75 + 0.25 * Math.sin(t * 6 + i)); return <g key={i}>{on > 0.05 && <circle cx={0} cy={h * f} r={26} fill="#FFE27A" opacity={0.35 * on} />}<circle cx={0} cy={h * f} r={11} fill={on > 0.05 ? '#FFE27A' : '#5B6168'} stroke={INK} strokeWidth={4} /></g>; })}
    </g>
  );
};
const Snow: React.FC<{t: number; n?: number}> = ({t, n = 40}) => (
  <g>{Array.from({length: n}, (_, i) => { const sp = 40 + rand(i + 3) * 60; const y = ((rand(i + 17) * H + t * sp) % H); return <circle key={i} cx={(rand(i + 29) * W + Math.sin(t + i) * 20) % W} cy={y} r={3 + rand(i) * 5} fill="#fff" opacity={0.85} />; })}</g>
);
const CalPage: React.FC<{x: number; y: number; s: number; text: string; red: boolean; head?: string; size?: number}> = ({x, y, s, text, red, head = 'سنة', size = 250}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-300} width={660} height={620} rx={30} fill="#000" opacity={0.25} transform="translate(12 14)" />
    <rect x={-330} y={-300} width={660} height={620} rx={30} fill="#fff" stroke={INK} strokeWidth={12} />
    <rect x={-330} y={-300} width={660} height={140} rx={30} fill={RED} stroke={INK} strokeWidth={12} />
    <T x={0} y={-226} size={80} color="#fff">{head}</T>
    {[-180, 180].map((rx) => <rect key={rx} x={rx - 16} y={-340} width={32} height={90} rx={16} fill="#ddd" stroke={INK} strokeWidth={8} />)}
    <T x={0} y={90} size={size} color={red ? RED : INK}>{text}</T>
  </g>
));
const Timer: React.FC<{x: number; y: number; r: number; v: number; t: number; s: number}> = ({x, y, r, v, t, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={-r - 44} width={44} height={34} rx={8} fill="#9AA3AD" stroke={INK} strokeWidth={7} />
    <circle r={r + 12} fill="#000" opacity={0.25} transform="translate(8 10)" />
    <circle r={r} fill="#fff" stroke={INK} strokeWidth={12} />
    <path d={`M 0 0 L 0 ${-r + 16} A ${r - 16} ${r - 16} 0 ${v > 0.5 ? 1 : 0} 1 ${(r - 16) * Math.sin(v * 2 * Math.PI)} ${-(r - 16) * Math.cos(v * 2 * Math.PI)} Z`} fill={YEL} opacity={v > 0 ? 0.9 : 0} />
    <line x1={0} y1={0} x2={(r - 30) * Math.sin(t * 9)} y2={-(r - 30) * Math.cos(t * 9)} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <T x={0} y={-6} size={r * 0.78} color={INK} stroke={10} sw="#fff">{ar(Math.round(v * 40))}</T>
    <Pill x={0} y={r + 70} s={1} text="دقيقة" w={230} size={52} />
  </g>
));
const Thermo: React.FC<{x: number; y: number; h: number; v: number; s?: number}> = ({x, y, h, v, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-46} y={0} width={92} height={h} rx={46} fill="#fff" stroke={INK} strokeWidth={10} />
    <circle cx={0} cy={h + 40} r={80} fill={RED} stroke={INK} strokeWidth={10} />
    <rect x={-26} y={h - (h - 30) * v} width={52} height={(h - 30) * v + 60} fill={RED} />
    {Array.from({length: 7}, (_, i) => <line key={i} x1={46} y1={30 + i * (h - 60) / 6} x2={80} y2={30 + i * (h - 60) / 6} stroke={INK} strokeWidth={6} />)}
    <circle cx={-26} cy={h + 20} r={18} fill="#fff" opacity={0.5} />
  </g>
);
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 12) * 12})`}>
    <path d="M -26 14 Q -26 -30 0 -32 Q 26 -30 26 14 L 32 22 L -32 22 Z" fill={YEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={28} r={7} fill={YEL} stroke={INK} strokeWidth={4} /><rect x={-4} y={-40} width={8} height={10} rx={3} fill={INK} />
  </g>
);
const Dirt: React.FC<{x: number; y: number; t: number; on: boolean; dir?: number}> = ({x, y, t, on, dir = 1}) => (!on ? null : (
  <g>{Array.from({length: 9}, (_, i) => { const ph = (t * 1.6 + i / 9) % 1; return <circle key={i} cx={x + dir * (40 + ph * (120 + rand(i) * 120))} cy={y - Math.sin(ph * Math.PI) * (110 + rand(i + 4) * 80) + ph * 40} r={9 + rand(i + 8) * 10} fill="#7A4E2A" stroke={INK} strokeWidth={3} opacity={1 - ph * 0.6} />; })}</g>
));
// حمادة digging: arms + shovel on a 0.62 s cycle
const digArms = (t: number, on: boolean): {l: ArmT; r: ArmT; blade: [number, number]} => {
  const c = on ? (Math.sin(t * 2 * Math.PI * 1.6) + 1) / 2 : 0.3;
  return {l: {tx: 150, ty: 380 - 60 * c, bend: -1}, r: {tx: 250, ty: 330 - 90 * c}, blade: [300 + 40 * c, 690 - 90 * c]};
};
const Digger: React.FC<{x: number; y: number; h: number; t: number; face: Face; on: boolean; id: string; legsHidden?: boolean}> = ({x, y, h, t, face, on, id, legsHidden}) => {
  const {l, r, blade} = digArms(t, on);
  const k = h / 700;
  const hr = hand(x, y, h, r as {tx: number; ty: number});
  return (
    <g>
      <Shovel hx={hr[0]} hy={hr[1]} bx={x + (blade[0] - 150) * k} by={y + blade[1] * k} k={k * 1.6} />
      <Hamada x={x} y={y} h={h} t={t} face={face} id={id} l={l} r={r} legsHidden={legsHidden} />
    </g>
  );
};

// ================================================================== 1 — HOOK (frame 0 and the last frame): the Earth cut in half, tiny حمادة with a shovel on top (on "مصر"),
// the dashed line already drawing down from frame 1; the big "؟" pops on "الناحية".
const H1 = {cx: 540, cy: 540, R: 370};
export const B1: React.FC<BoardProps> = ({t}) => {
  const eN = wi(6);
  // t < 0 = the loop ending (t -> 0 on the last frame): the line draws in from 0 to its frame-0 length
  const p = t < 0 ? 0.14 * clamp(1 + t / 1.4) : 0.14 + 0.86 * easeInOut(seg(t, 0, eN + 0.1));
  const q = t > 0 ? popIn(t - eN, 0.3) : 0;
  const {cx, cy, R} = H1;
  const hh = 150;
  return (
    <Scene bg={SPACE}>
      <Stars t={t} />
      <EarthCut cx={cx} cy={cy} R={R} t={t} id="e1" />
      <DashLine cx={cx} cy={cy} R={R} p={p} t={t} />
      <Digger x={cx + 6} y={cy - R - hh + 8} h={hh} t={t} face="annoyed" on={t > 0} id="h1" />
      <Pill x={cx - 190} y={cy - R - 40} s={1} text="مصر" w={170} size={50} />
      {q > 0 && <g transform={`translate(${cx + 210} ${cy + R - 70}) scale(${q})`}><QMark x={0} y={0} s={1} size={260} /></g>}
      {q > 0 && <circle cx={cx} cy={cy + R} r={20} fill={YEL} stroke={INK} strokeWidth={6} opacity={q > 0 ? 1 : 0} />}
    </Scene>
  );
};

// ================================================================== 2 — in front of the house: حمادة digging, dirt flying; on "أمريكا" a thought bubble with a generic skyline, he grins
export const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eA = wi(20) - b0;
  const bub = popIn(t - eA + 0.05, 0.3);
  return (
    <Scene bg="linear-gradient(180deg,#9FD6F5 0%,#CBEAFB 60%,#F2E3C0 100%)">
      <circle cx={140} cy={120} r={60} fill="#FFE27A" stroke={INK} strokeWidth={6} />
      <House x={40} y={140} />
      <rect x={0} y={740} width={W} height={H - 740} fill="#C89A64" stroke={INK} strokeWidth={8} />
      <ellipse cx={700} cy={760} rx={150} ry={34} fill="#5A3A22" stroke={INK} strokeWidth={6} />
      <path d="M 860 760 Q 930 660 1010 760 Z" fill="#7A4E2A" stroke={INK} strokeWidth={6} />
      <Digger x={620} y={300} h={480} t={t} face={t > eA ? 'happy' : 'annoyed'} on={true} id="h2" />
      <Dirt x={760} y={720} t={t} on={true} />
      <Skyline x={850} y={290} s={bub * 0.95} />
    </Scene>
  );
};

// ================================================================== 3 — side view of the shallow hole: mud + old pipes, حمادة's head pokes out; his mother waves angrily from the balcony ("!!!")
export const B3: React.FC<BoardProps> = ({t, b0}) => {
  const eM = wi(26) - b0, eZ = wi(27) - b0;
  const wave = t > eZ ? 0.5 + 0.5 * Math.sin((t - eZ) * 2 * Math.PI * 2.4) : 0;
  const ex = popIn(t - eZ, 0.25);
  const GY = 330;
  return (
    <Scene bg="linear-gradient(180deg,#9FD6F5 0%,#CBEAFB 100%)">
      <House x={-80} y={-20} />
      <g transform={`translate(${60 - 80 + 180} ${-20 + 330})`} opacity={popIn(t - eM + 0.3, 0.3) > 0 ? 1 : 0}>
        <g transform="translate(95 -300)"><Suad x={0} y={0} h={420} t={t} reach={wave} scarf="#D9C29A" /></g>
        <rect x={10} y={0} width={170} height={16} fill="#9C7A4E" stroke={INK} strokeWidth={5} />
        {[20, 50, 80, 110, 140, 170].map((bx) => <line key={bx} x1={bx} y1={16} x2={bx} y2={70} stroke={INK} strokeWidth={5} />)}
        <rect x={10} y={66} width={170} height={12} fill="#9C7A4E" stroke={INK} strokeWidth={5} />
      </g>
      {ex > 0 && <g transform={`translate(400 90) scale(${ex}) rotate(${Math.sin(t * 14) * 4})`}><T x={0} y={0} size={110} color={RED} stroke={12}>!!!</T></g>}
      {/* ground in cut */}
      <rect x={0} y={GY} width={W} height={H - GY} fill="#B8834E" />
      <rect x={0} y={GY} width={W} height={26} fill="#6FB04B" stroke={INK} strokeWidth={6} />
      <path d={`M 0 520 ${Array.from({length: 12}, (_, i) => `Q ${i * 90 + 45} ${505 + 18 * Math.sin(i * 1.7)} ${(i + 1) * 90} 520`).join(' ')} L ${W} 700 L 0 700 Z`} fill="#6E4A2C" stroke={INK} strokeWidth={6} />
      {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={rand(i + 2) * W} cy={560 + rand(i + 9) * 120} rx={18 + rand(i) * 20} ry={8} fill="#4F341F" opacity={0.7} />)}
      <Pipe y={470} x0={-20} x1={600} />
      <Pipe y={620} x0={760} x1={1100} r={22} />
      {/* the shaft */}
      <rect x={560} y={GY} width={200} height={420} fill="#3A2616" stroke={INK} strokeWidth={8} />
      <Digger x={660} y={GY - 160} h={420} t={t} face="annoyed" on={t < eZ} id="h3" />
      <rect x={556} y={GY + 4} width={208} height={0} />
      <Dirt x={720} y={GY - 10} t={t} on={t < eZ} />
      {t > eZ && <circle cx={720} cy={GY - 110} r={0} />}
    </Scene>
  );
};

// ================================================================== 4 — 4 km down: rock tunnel glowing orange, حمادة in a hard hat with a head lamp, sweating; on "بالبيجامة" the striped pajama pants are circled
export const B4: React.FC<BoardProps> = ({t, b0}) => {
  const e4 = wi(32) - b0, eP = wi(41) - b0;
  const meter = popIn(t - e4 + 0.05, 0.3);
  const ring = popIn(t - eP, 0.3);
  const hx = 420, hy = 230, hh = 590;
  return (
    <Scene bg="radial-gradient(ellipse at 45% 55%,#8A4A24 0%,#4A2614 60%,#26140B 100%)">
      {Array.from({length: 11}, (_, i) => <path key={i} d={`M ${rand(i + 1) * W} ${rand(i + 4) * H} l ${30 + rand(i) * 60} ${40 + rand(i + 2) * 70} l ${-20 + rand(i + 6) * 50} ${50 + rand(i + 3) * 50}`} stroke="#FF9A3A" strokeWidth={8} fill="none" opacity={0.55 + 0.35 * Math.sin(t * 3 + i)} strokeLinecap="round" />)}
      <ellipse cx={440} cy={560} rx={420} ry={470} fill="#7A4A2A" stroke={INK} strokeWidth={10} />
      <ellipse cx={440} cy={600} rx={340} ry={400} fill="#A0683C" />
      {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={160 + rand(i + 3) * 560} cy={260 + rand(i + 8) * 600} rx={30 + rand(i) * 30} ry={18} fill="#C9884C" opacity={0.6} />)}
      <Glow x={440} y={600} r={500} c="#FF8A2A" o={0.35 + 0.1 * Math.sin(t * 3)} id="b4g" />
      <Digger x={hx} y={hy} h={hh} t={t} face="worried" on={true} id="h4" />
      <HardHat x={hx} y={hy} h={hh} beam={1} />
      {[0, 1, 2].map((i) => { const ph = ((t * 0.9 + i / 3) % 1); return <Drop key={i} x={hx + (i === 1 ? 140 : -130 + i * 10)} y={hy + 80 + ph * 120} s={1.3} c="#9AD8FF" />; })}
      {ring > 0 && <g><ellipse cx={hx} cy={hy + 620 * (hh / 700)} rx={150 * ring} ry={175 * ring} fill="none" stroke={YEL} strokeWidth={14} strokeDasharray="34 18" strokeDashoffset={-t * 80} />
        <g transform={`translate(${hx + 230} ${hy + 520}) scale(${ring})`}><path d="M 80 -40 L 0 0 L 80 40 L 80 14 L 150 14 L 150 -14 L 80 -14 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" transform="rotate(10)" /></g></g>}
      <Meter x={970} y={190} h={360} v={0.12 * meter} label="٤ كم" s={meter} dark />
    </Scene>
  );
};

// ================================================================== 5 — back to the cross-section: the line goes past the orange mantle; "٣٠٠٠ كم"; on "الحديد السايح" the outer core boils
const H5 = {cx: 470, cy: 520, R: 360};
export const B5: React.FC<BoardProps> = ({t, b0}) => {
  const e3 = wi(44) - b0, eH = wi(50) - b0;
  const p = lerp(0.1, 0.3, easeInOut(seg(t, 0, e3 + 0.5)));
  const boil = seg(t, eH - 0.1, eH + 0.4);
  const meter = popIn(t - e3, 0.3);
  const {cx, cy, R} = H5;
  return (
    <Scene bg="radial-gradient(ellipse at 45% 45%,#8A2A12 0%,#5A160A 60%,#2E0905 100%)">
      <EarthCut cx={cx} cy={cy} R={R} t={t} id="e5" boil={boil} />
      <DashLine cx={cx} cy={cy} R={R} p={p} t={t} />
      <circle cx={cx} cy={cy - R + 2 * R * p} r={18} fill={YEL} stroke={INK} strokeWidth={6} />
      {boil > 0 && <Glow x={cx} y={cy} r={R * 0.9} c="#FF5A1A" o={0.5 * boil * (0.8 + 0.2 * Math.sin(t * 6))} id="b5g" />}
      <Meter x={975} y={190} h={360} v={0.5 * meter} label="٣٠٠٠ كم" s={meter} dark />
    </Scene>
  );
};

// ================================================================== 6 — zoom to the centre: a white-hot ball; on "سطح الشمس" a small sun appears next to it with "=" between
export const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eS = wi(59) - b0;
  const sun = popIn(t - eS, 0.35), eq = popIn(t - eS - 0.25, 0.3);
  const z = 0.85 + 0.15 * easeOut(seg(t, 0, 0.6));
  return (
    <Scene bg="radial-gradient(ellipse at 40% 45%,#C2410C 0%,#7A1E08 60%,#3A0A04 100%)">
      {Array.from({length: 18}, (_, i) => <circle key={i} cx={rand(i + 3) * W} cy={rand(i + 13) * 820} r={4 + rand(i) * 6} fill="#FFB05A" opacity={0.3 + 0.3 * Math.sin(t * 3 + i)} />)}
      <g transform={`translate(330 440) scale(${z})`}>
        <Glow x={0} y={0} r={420} c="#FFF2B0" o={0.85 + 0.15 * Math.sin(t * 5)} id="b6a" />
        <circle r={230} fill="#FFE9A8" stroke={INK} strokeWidth={10} />
        <circle r={180} fill="#FFF8DE" />
        <circle r={110} fill="#FFFFFF" opacity={0.85 + 0.15 * Math.sin(t * 7)} />
      </g>
      {eq > 0 && <g transform={`translate(640 440) scale(${eq})`}><rect x={-50} y={-38} width={100} height={22} rx={8} fill="#fff" stroke={INK} strokeWidth={6} /><rect x={-50} y={16} width={100} height={22} rx={8} fill="#fff" stroke={INK} strokeWidth={6} /></g>}
      {sun > 0 && <g transform={`translate(870 440) scale(${sun}) rotate(${t * 20})`}>
        <Glow x={0} y={0} r={300} c="#FFF2B0" o={0.85 + 0.15 * Math.sin(t * 5)} id="b6b" />
        {Array.from({length: 12}, (_, i) => <path key={i} d="M -18 -150 L 0 -200 L 18 -150 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
        <circle r={140} fill="#FFE9A8" stroke={INK} strokeWidth={9} />
        <circle r={100} fill="#FFF8DE" />
      </g>}
    </Scene>
  );
};

// ================================================================== 7 — he jumps in (arms up) and falls down the dashed line; a big timer counts up fast to "٤٠ دقيقة"
const H7 = {cx: 380, cy: 540, R: 320};
const UP: {l: ArmT; r: ArmT} = {l: {tx: 40, ty: 60}, r: {tx: 260, ty: 60}};
export const B7: React.FC<BoardProps> = ({t, b0, d}) => {
  const eJ = wi(65) - b0, eT = wi(68) - b0, eD = wi(72) - b0;
  const {cx, cy, R} = H7;
  const hh = 130;
  const f = easeIn(seg(t, eJ, d - 0.05) ** 0.9);
  const jump = t < eJ ? 0 : t < eJ + 0.3 ? Math.sin(((t - eJ) / 0.3) * Math.PI) * 50 : 0;
  const hy = t < eJ ? cy - R - hh + 8 : cy - R - hh * 0.6 + f * 2 * R - jump;
  const tv = clamp((t - eT + 0.4) / (eD - eT + 0.4));
  return (
    <Scene bg="linear-gradient(180deg,#7CC4F2 0%,#BFE3FA 100%)">
      {Array.from({length: 5}, (_, i) => <ellipse key={i} cx={(i * 260 + t * 30) % 1200 - 60} cy={110 + (i % 2) * 70} rx={90} ry={34} fill="#fff" opacity={0.8} />)}
      <EarthCut cx={cx} cy={cy} R={R} t={t} id="e7" />
      <DashLine cx={cx} cy={cy} R={R} p={1} t={t} />
      <g transform={`rotate(${t > eJ ? Math.sin(t * 9) * 8 : 0} ${cx} ${hy + hh / 2})`}>
        <Hamada x={cx} y={hy} h={hh} t={t} face={t > eJ ? 'amazed' : 'happy'} id="h7" l={t > eJ - 0.1 ? UP.l : null} r={t > eJ - 0.1 ? UP.r : null} />
      </g>
      {t > eJ && f < 1 && <path d={`M ${cx - 22} ${hy - 20} l 0 -60 M ${cx + 22} ${hy - 10} l 0 -70`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />}
      <Timer x={860} y={360} r={150} v={tv} t={t} s={popIn(t - eT + 0.4, 0.3)} />
    </Scene>
  );
};

// ================================================================== 8 — he pops out at the bottom: the skyline bubble gets a red ✗ on "مش في أمريكا"; on "المحيط الهادي" he lands
// splashing in an endless blue ocean with one curious fish
const H8 = {cx: 400, cy: 380, R: 270};
export const B8: React.FC<BoardProps> = ({t, b0}) => {
  const eX = wi(78) - b0, eO = wi(84) - b0;
  const sea = t >= eO - 0.06;
  const {cx, cy, R} = H8;
  if (!sea) {
    const pop = easeOut(seg(t, 0.1, 0.9));
    return (
      <Scene bg="linear-gradient(180deg,#7CC4F2 0%,#BFE3FA 100%)">
        <EarthCut cx={cx} cy={cy} R={R} t={t} id="e8" />
        <DashLine cx={cx} cy={cy} R={R} p={1} t={t} />
        <g transform={`translate(0 ${-pop * 0})`}><Hamada x={cx} y={cy + R - 40 + pop * 40} h={150} t={t} face="amazed" id="h8a" l={UP.l} r={UP.r} /></g>
        <Skyline x={830} y={310} s={popIn(t - 0.2, 0.3) * 0.95} />
        <Cross x={830} y={200} dt={t - eX} r={110} />
      </Scene>
    );
  }
  const ts = t - eO;
  return (
    <Scene bg="linear-gradient(180deg,#9BD5F8 0%,#D2EEFC 34%,#2F86C8 34.1%,#1C5E99 100%)">
      <circle cx={940} cy={110} r={56} fill="#FFE27A" stroke={INK} strokeWidth={6} />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-60 + ((i * 140 + ts * 40) % 1200)} ${450 + (i % 3) * 140} q 30 -20 60 0 q 30 20 60 0`} stroke="#9CD3F6" strokeWidth={6} fill="none" opacity={0.7} />)}
      <clipPath id="b8c"><rect x={0} y={0} width={W} height={412 + Math.sin(ts * 3) * 6} /></clipPath>
      <g clipPath="url(#b8c)"><Hamada x={380} y={150 + Math.max(0, 1 - ts / 0.35) * -200 + Math.sin(ts * 3) * 6} h={500} t={t} face={ts < 0.6 ? 'amazed' : 'confused'} id="h8b" l={ts < 0.5 ? UP.l : {tx: 20, ty: 330}} r={ts < 0.5 ? UP.r : {tx: 280, ty: 330}} /></g>
      <path d={`M 160 412 ${Array.from({length: 10}, (_, i) => `Q ${185 + i * 45} ${398 + 10 * Math.sin(ts * 4 + i)} ${210 + i * 45} 412`).join(' ')}`} stroke="#fff" strokeWidth={8} fill="none" />
      {ts < 1.4 && Array.from({length: 12}, (_, i) => { const a = -Math.PI * (0.15 + 0.7 * rand(i + 2)); const v = 300 + rand(i) * 260; const tt = ts; return <circle key={i} cx={380 + Math.cos(a) * v * tt} cy={410 + Math.sin(a) * v * tt + 600 * tt * tt} r={10 + rand(i + 5) * 10} fill="#CFEFFF" stroke={INK} strokeWidth={3} opacity={clamp(1 - tt / 1.4)} />; })}
      <BigFish x={820} y={600} s={popIn(ts - 0.4, 0.35) * 1.05} t={t} />
      {ts > 0.9 && <T x={890} y={470} size={80} color={YEL} stroke={9} s={popIn(ts - 0.9, 0.25)}>؟</T>}
    </Scene>
  );
};

// ================================================================== 9 — the mystery: dark board, one big "؟" pulsing in the centre (= #17-#19)
export const B9 = QBoard;

// ================================================================== 10 — TWIST on "فعلا": the board flashes to a snowy Arctic site: drilling tower, the outline "روسيا"; on "ألف" a big calendar lands
// in the CENTRE showing "١٩٧٠" in big red (held to the end of the line)
export const B10: React.FC<BoardProps> = ({t, b0}) => {
  const eR = wi(92) - b0, eF = wi(94) - b0, eY = wi(96) - b0;
  const light = t >= eF;
  const flash = light ? clamp(1 - (t - eF) / 0.3) : 0;
  const land = eY + 0.12, drop = seg(t, eY - 0.15, land);
  const cs = t < eY - 0.15 ? 0 : t < land ? lerp(2.2, 1, easeIn(drop)) : 1 + wobble(t - land, 3, 7) * 0.05;
  const year = t < land ? Math.round(lerp(2026, 1970, easeOut(drop))) : 1970;
  if (!light) {
    return (
      <Scene bg="radial-gradient(ellipse at 50% 45%,#232A3A 0%,#10141C 70%,#07090D 100%)">
        <Russia x={190} y={330} s={1.0} draw={easeOut(seg(t, eR - 0.1, eF))} fill="#3A4558" />
      </Scene>
    );
  }
  return (
    <Scene bg={SNOW_BG}>
      <path d={`M 0 700 Q 270 660 540 690 T 1080 680 L 1080 1200 L 0 1200 Z`} fill="#F7FAFC" stroke={INK} strokeWidth={8} />
      <Russia x={600} y={150} s={0.6} />
      <Tower x={260} y={130} h={560} lights={1} t={t} />
      <Sci x={720} y={430} h={330} t={t} v="old" face={t < eY ? 'shock' : 'smile'} />
      <Sci x={860} y={420} h={340} t={t} v="track" />
      <Sci x={1000} y={430} h={330} t={t} v="cap" flip />
      <Snow t={t} />
      <CalPage x={540} y={560} s={cs * 0.95} text={ar(year)} red={t >= land} />
      {flash > 0 && <rect x={0} y={0} width={W} height={H} fill="#fff" opacity={flash} />}
    </Scene>
  );
};

// ================================================================== 11 — split: left the drill pipe goes down, depth counting fast to "١٢ كم", a small calendar flips to "٢٠ سنة";
// right the deepest ocean trench for scale; on "أعمق من قاع أعمق محيط" the drill passes below the trench bottom
const PX = 50; // px per km
const Y0 = 210;
export const B11: React.FC<BoardProps> = ({t, b0}) => {
  const e20 = wi(102) - b0, e12 = wi(105) - b0, eD = wi(107) - b0;
  const dep = 12 * easeInOut(seg(t, 0.2, e12 + 0.3));
  const years = Math.round(20 * easeOut(seg(t, 0.3, e20 + 0.2)));
  const tip = Y0 + dep * PX;
  const below = seg(t, eD - 0.1, eD + 0.4);
  const TB = Y0 + 11 * PX;
  return (
    <Scene bg={SNOW_BG}>
      {/* right: ocean + trench */}
      <rect x={540} y={Y0} width={540} height={H - Y0} fill="#7A6A5A" />
      <path d={`M 540 ${Y0} L 1080 ${Y0} L 1080 ${Y0 + 4 * PX} L 900 ${Y0 + 4 * PX} L 830 ${TB} L 790 ${TB} L 720 ${Y0 + 4 * PX} L 540 ${Y0 + 4 * PX} Z`} fill="#2F86C8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${570 + i * 100} ${Y0 + 50 + (i % 2) * 40} q 20 -12 40 0`} stroke="#9CD3F6" strokeWidth={5} fill="none" />)}
      <T x={810} y={TB - 60} size={44} color="#fff" stroke={8}>أعمق محيط</T>
      {/* left: snowy ground + rock */}
      <rect x={0} y={Y0} width={540} height={H - Y0} fill="#9A8A7A" />
      {Array.from({length: 6}, (_, i) => <line key={i} x1={0} y1={Y0 + 100 + i * 120} x2={540} y2={Y0 + 120 + i * 120} stroke="#857565" strokeWidth={6} />)}
      <rect x={0} y={Y0 - 26} width={540} height={34} fill="#F7FAFC" stroke={INK} strokeWidth={6} />
      <line x1={540} y1={Y0 - 20} x2={540} y2={H} stroke={INK} strokeWidth={8} />
      <Tower x={300} y={Y0 - 200} h={190} lights={1} t={t} />
      <Sci x={150} y={Y0 - 190} h={180} t={t} v="track" />
      {/* the drill */}
      <line x1={300} y1={Y0} x2={300} y2={tip} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={300} y1={Y0} x2={300} y2={tip} stroke="#C5CCD2" strokeWidth={12} strokeLinecap="round" />
      <path d={`M 284 ${tip - 6} L 316 ${tip - 6} L 300 ${tip + 26} Z`} fill={YEL} stroke={INK} strokeWidth={5} transform={`rotate(${t * 400} 300 ${tip + 6})`} />
      {/* the trench-bottom line, carried across */}
      {below > 0 && <g opacity={below}><line x1={40} y1={TB} x2={1060} y2={TB} stroke={RED} strokeWidth={8} strokeDasharray="24 14" /><Glow x={300} y={tip} r={90} c="#FFE27A" o={0.9} id="b11g" /></g>}
      <Pill x={430} y={Math.min(tip, 800)} s={t > 0.25 ? 1 : 0} text={`${ar(Math.round(dep))} كم`} bg={dep >= 11.95 ? RED : YEL} fg={dep >= 11.95 ? '#fff' : INK} w={210} size={54} />
      <g transform="translate(900 110) scale(0.36)"><CalPage x={0} y={0} s={1} text={`${ar(years)}`} red={years >= 20} head="سنة" size={300} /></g>
    </Scene>
  );
};

// ================================================================== 12 — the bottom: a big thermometer rises to "١٨٠ درجة" (held big in the centre); on "طري زي البلاستيك" the rock droops and the bit bends;
// on "فوقفوا" a scientist raises a hand and the tower lights go off
export const B12: React.FC<BoardProps> = ({t, b0}) => {
  const eH = wi(116) - b0, e18 = wi(118) - b0, eR = wi(121) - b0, eS = wi(123) - b0, eO = wi(126) - b0;
  const v = easeOut(seg(t, eH, e18 + 0.3));
  const num = popIn(t - e18, 0.3);
  const shrink = easeInOut(seg(t, eR - 0.05, eR + 0.4));
  const sag = easeOut(seg(t, eS, eS + 0.9));
  const off = t >= eO ? 1 : 0;
  const lights = 1 - off;
  const temp = Math.round(180 * v);
  return (
    <Scene bg="linear-gradient(180deg,#DCE7EF 0%,#C4D3DE 22%,#8E8478 22.1%,#7A6E62 60%,#6A2E1E 100%)">
      <Tower x={540} y={40} h={210} lights={lights} t={t} />
      <Sci x={880} y={20} h={250} t={t} v="old" arm={off ? 'up' : 'down'} face={off ? 'shock' : 'smile'} />
      {/* rock layers that droop like soft plastic */}
      {Array.from({length: 7}, (_, i) => {
        const y = 330 + i * 88, dd = sag * (40 + i * 12);
        return <path key={i} d={`M 0 ${y} C 300 ${y + dd * 0.4} 420 ${y + dd} 540 ${y + dd} S 780 ${y + dd * 0.4} 1080 ${y}`} stroke="#5E554C" strokeWidth={9} fill="none" opacity={shrink} />;
      })}
      {/* the drill pipe + its bending bit */}
      <g opacity={shrink}>
        <path d={`M 540 270 L 540 600 Q 540 ${660 + sag * 20} ${540 + sag * 70} ${700 + sag * 10}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M 540 270 L 540 600 Q 540 ${660 + sag * 20} ${540 + sag * 70} ${700 + sag * 10}`} stroke="#C5CCD2" strokeWidth={14} fill="none" strokeLinecap="round" />
        <Glow x={560} y={700} r={200} c="#FF6A2A" o={0.6} id="b12g" />
      </g>
      {/* thermometer + "١٨٠ درجة": big in the centre, then to the corner */}
      <g transform={`translate(${lerp(250, 110, shrink)} ${lerp(290, 330, shrink)}) scale(${lerp(0.95, 0.42, shrink)})`}><Thermo x={0} y={0} h={480} v={v} /></g>
      {num > 0 && <g transform={`translate(${lerp(650, 900, shrink)} ${lerp(540, 400, shrink)}) scale(${num * lerp(1, 0.45, shrink)})`}>
        <rect x={-260} y={-170} width={520} height={300} rx={40} fill="#fff" stroke={INK} strokeWidth={12} />
        <T x={0} y={-50} size={190} color={RED}>{ar(temp)}</T>
        <T x={0} y={80} size={84} color={INK}>درجة</T>
      </g>}
      {off > 0 && <rect x={0} y={0} width={W} height={264} fill="#0B1220" opacity={0.25 * clamp((t - eO) / 0.2)} />}
    </Scene>
  );
};

// ================================================================== 13 — back to the cross-section: the 12 km hole is a tiny scratch at the very top; a zoom-in circle shows it;
// a red "أقل من" arrow and a big "١٪"
const H13 = {cx: 380, cy: 560, R: 320};
export const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eL = wi(129) - b0, e1 = wi(131) - b0;
  const zc = popIn(t - 0.35, 0.35), lt = popIn(t - eL, 0.3), one = popIn(t - e1, 0.3);
  const {cx, cy, R} = H13;
  const sx = cx, sy = cy - R;
  return (
    <Scene bg={SNOW_BG}>
      <EarthCut cx={cx} cy={cy} R={R} t={t} id="e13" />
      <line x1={sx} y1={sy - 2} x2={sx} y2={sy + 3} stroke={RED} strokeWidth={6} />
      {zc > 0 && <g>
        <line x1={sx + 14} y1={sy - 10} x2={760 - 150 * zc} y2={230} stroke={INK} strokeWidth={6} />
        <circle cx={sx} cy={sy} r={22} fill="none" stroke={INK} strokeWidth={7} />
        <g transform={`translate(800 230) scale(${zc})`}>
          <clipPath id="b13z"><circle r={170} /></clipPath>
          <circle r={176} fill="#000" opacity={0.25} transform="translate(8 10)" />
          <g clipPath="url(#b13z)">
            <rect x={-200} y={-200} width={400} height={400} fill="#BFE3FA" />
            <rect x={-200} y={-60} width={400} height={260} fill={CRUST} />
            <rect x={-200} y={-60} width={400} height={30} fill={LAND} />
            <rect x={-200} y={140} width={400} height={80} fill={MANTLE} />
            <line x1={0} y1={-60} x2={0} y2={-10} stroke={RED} strokeWidth={14} strokeLinecap="round" />
            <T x={70} y={-30} size={40} color="#fff" stroke={7}>١٢ كم</T>
          </g>
          <circle r={170} fill="none" stroke={INK} strokeWidth={14} />
          <rect x={110} y={110} width={30} height={110} rx={14} fill={INK} transform="rotate(-45 125 165)" />
        </g>
      </g>}
      {lt > 0 && <g transform={`translate(860 560) scale(${lt * 1.3})`}>
        <path d="M -150 -50 L 110 -50 L 110 -86 L 180 0 L 110 86 L 110 50 L -150 50 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" transform="rotate(90)" />
        <T x={0} y={-6} size={62} color="#fff" stroke={7}>أقل من</T>
      </g>}
      {one > 0 && <T x={860} y={830} size={230} color={RED} stroke={16} s={one}>١٪</T>}
    </Scene>
  );
};

// ================================================================== 14 — SECOND REVEAL: the abandoned snowy site; the board camera zooms into a small rusty round cap welded to the ground;
// on "قد الطبق" a dinner plate slides next to it, the same size (no shake, no punch)
const CAP: [number, number] = [520, 660];
export const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eZ = wi(141) - b0, eP = wi(144) - b0;
  const z = lerp(1, 3.3, easeInOut(seg(t, eZ - 0.1, eP - 0.05)));
  const fx = lerp(540, CAP[0] + 50, easeInOut(seg(t, eZ - 0.1, eP - 0.05)));
  const fy = lerp(560, CAP[1], easeInOut(seg(t, eZ - 0.1, eP - 0.05)));
  const slide = easeOut(seg(t, eP - 0.05, eP + 0.4));
  const px = lerp(CAP[0] + 330, CAP[0] + 108, slide);
  return (
    <Scene bg={SNOW_BG}>
      <g transform={`translate(540 520) scale(${z}) translate(${-fx} ${-fy})`}>
        {/* the ruin */}
        <g opacity={0.9}><rect x={40} y={260} width={300} height={300} fill="#9AA0A6" stroke={INK} strokeWidth={7} />
          <path d="M 40 260 L 120 200 L 160 250 L 230 190 L 340 260" fill="#9AA0A6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          {[80, 200].map((wx) => <rect key={wx} x={wx} y={320} width={80} height={90} fill="#3A4048" stroke={INK} strokeWidth={5} />)}
          <path d="M 90 330 L 150 400 M 210 330 L 270 395" stroke="#9AA0A6" strokeWidth={6} /></g>
        <Tower x={850} y={210} h={360} lights={0} t={0} />
        <path d="M -100 580 Q 300 540 600 570 T 1300 560 L 1300 1400 L -100 1400 Z" fill="#F7FAFC" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><line x1={120 + i * 70} y1={520 + i * 4} x2={126 + i * 70} y2={600} stroke="#6B4A2E" strokeWidth={8} /><line x1={120 + i * 70} y1={540} x2={190 + i * 70} y2={548} stroke="#6B4A2E" strokeWidth={5} /></g>)}
        {/* the welded cap */}
        <g transform={`translate(${CAP[0]} ${CAP[1]})`}>
          <ellipse cx={0} cy={6} rx={50} ry={20} fill="#8A8F94" opacity={0.6} />
          <ellipse cx={0} cy={0} rx={46} ry={18} fill="#9C4A1E" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-3} rx={36} ry={13} fill="#B65A26" />
          {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 40} cy={Math.sin(a) * 15} r={3} fill="#5A2A10" stroke={INK} strokeWidth={1} />; })}
          {Array.from({length: 10}, (_, i) => <circle key={i} cx={-30 + rand(i + 3) * 60} cy={-8 + rand(i + 7) * 12} r={1.5 + rand(i) * 3} fill="#6E2E10" />)}
          <path d="M -44 4 Q 0 26 44 4" stroke="#7A3A16" strokeWidth={3} fill="none" strokeDasharray="3 2" />
        </g>
        {/* the plate */}
        {slide > 0 && <g transform={`translate(${px} ${CAP[1]})`}>
          <ellipse cx={0} cy={6} rx={50} ry={20} fill="#8A8F94" opacity={0.4} />
          <ellipse cx={0} cy={0} rx={46} ry={18} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-1} rx={30} ry={11} fill="#EEF3F7" stroke="#B8C3CC" strokeWidth={2} />
        </g>}
      </g>
      <Snow t={t} n={26} />
      {slide >= 1 && <g opacity={clamp((t - eP - 0.4) / 0.2)}><T x={540} y={220} size={84} color={INK} stroke={0}>=</T></g>}
    </Scene>
  );
};

// ================================================================== 15 — CTA: حمادة, wet from the ocean, sits on his hole's edge with a map; a comment icon bounces on "نفسك تطلع فين"; on "وابعته" a send
// arrow ➤ flies to a friend sitting on a packed suitcase; a small label "اشترك عشان الجاية" + bell in the top corner (on "وابعته", gone before the ending)
export const B15: React.FC<BoardProps> = ({t, b0, d}) => {
  const eN = wi(152) - b0, eB = wi(155) - b0;
  const ic = popIn(t - eN, 0.3);
  const bounce = ic > 0 ? Math.abs(Math.sin((t - eN) * 5)) * -20 : 0;
  const fly = seg(t, eB, eB + 0.7);
  const lab = t < d - 0.25 ? popIn(t - eB, 0.3) : 0;
  const fx = 860, hx = 290, hy = 300, hh = 470;
  return (
    <Scene bg={SPACE}>
      <Stars t={t} />
      <rect x={0} y={690} width={W} height={H - 690} fill="#8A5A34" stroke={INK} strokeWidth={8} />
      <rect x={0} y={690} width={W} height={24} fill="#6FB04B" stroke={INK} strokeWidth={6} />
      <ellipse cx={hx + 40} cy={712} rx={170} ry={36} fill="#140D08" stroke={INK} strokeWidth={6} />
      <ellipse cx={hx - 60} cy={736} rx={90} ry={14} fill="#5DB7F0" opacity={0.7} />
      <Hamada x={hx} y={hy} h={hh} t={t} face={t > eB ? 'happy' : 'confused'} id="h15" sit l={{tx: 120, ty: 380}} r={{tx: 250, ty: 360}} />
      {/* wet: drips */}
      {Array.from({length: 6}, (_, i) => { const ph = (t * 0.8 + i / 6) % 1; return <Drop key={i} x={hx + (i % 2 ? 1 : -1) * (150 + (i % 3) * 22)} y={hy + 120 + ph * 260} s={1.0} c="#7CC4F4" />; })}
      {/* the map */}
      <g transform={`translate(${hx + 20} ${hy + 330}) rotate(-6)`}>
        <rect x={-110} y={-80} width={220} height={150} rx={8} fill="#F4E4BC" stroke={INK} strokeWidth={6} />
        <path d="M -80 40 Q -40 -40 10 10 T 80 -40" stroke="#8A5A34" strokeWidth={5} fill="none" strokeDasharray="10 8" />
        <path d="M 66 -54 l 28 28 M 94 -54 l -28 28" stroke={RED} strokeWidth={7} strokeLinecap="round" />
        <circle cx={-80} cy={40} r={9} fill={RED} />
      </g>
      {/* the friend on his packed suitcase */}
      <g transform={`translate(${fx} 560)`}>
        <rect x={-130} y={0} width={260} height={150} rx={20} fill="#B5651D" stroke={INK} strokeWidth={8} />
        <rect x={-34} y={-24} width={68} height={30} rx={10} fill="none" stroke={INK} strokeWidth={8} />
        {[-70, 70].map((sx) => <rect key={sx} x={sx - 10} y={0} width={20} height={150} fill="#7A3E10" stroke={INK} strokeWidth={4} />)}
        {[[-100, 120], [90, 30]].map(([sx, sy], i) => <rect key={i} x={sx} y={sy} width={28} height={20} rx={4} fill="#5DB7F0" stroke={INK} strokeWidth={3} />)}
      </g>
      <Person x={fx} y={180} h={460} t={t} v="track" sit face={fly >= 1 ? 'laugh' : 'smile'} laugh={fly >= 1 ? 0.4 : 0} />
      {/* comment icon + arrow down to the comments */}
      {ic > 0 && <g transform={`translate(560 ${230 + bounce}) scale(${ic})`}>
        <path d="M -110 -80 Q -110 -120 -70 -120 L 70 -120 Q 110 -120 110 -80 L 110 14 Q 110 54 70 54 L -14 54 L -60 100 L -52 54 L -70 54 Q -110 54 -110 14 Z" fill="#2F9BFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[-46, 0, 46].map((cx) => <circle key={cx} cx={cx} cy={-34} r={15} fill="#fff" />)}
      </g>}
      {ic > 0 && <g transform={`translate(560 ${440 + bounce * 0.6}) scale(${0.7 * ic})`}><path d="M -30 -70 L 30 -70 L 30 0 L 70 0 L 0 80 L -70 0 L -30 0 Z" fill={YEL} stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>}
      {fly > 0 && fly < 1 && <g transform={`translate(${lerp(hx + 60, fx - 40, easeInOut(fly))} ${lerp(560, 300, fly) - Math.sin(fly * Math.PI) * 200}) rotate(${-20 + fly * 30}) scale(${1.4 - 0.4 * fly})`}>
        <path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>}
      {fly >= 1 && t < eB + 1.8 && <g transform={`translate(${fx + 70} 250) scale(${popIn(t - eB - 0.7, 0.25)})`}><circle r={26} fill={RED} stroke={INK} strokeWidth={5} /><T x={0} y={3} size={34} color="#fff">١</T></g>}
      {lab > 0 && <g transform={`translate(800 80) scale(${lab})`}>
        <rect x={-250} y={-46} width={500} height={92} rx={46} fill={RED} stroke={INK} strokeWidth={7} />
        <T x={24} y={4} size={44} color="#fff">{'اشترك عشان الجاية'}</T>
        <Bell x={-205} y={-2} s={0.95} t={t} />
      </g>}
    </Scene>
  );
};

// ================================================================== 16 — "الفهمان كسبان": the exact hook board again (loop): t = t_abs - END, so the last frame is frame 0.
export const makeLoop = (END: number): React.FC<BoardProps> => ({t, b0}) => <B1 t={b0 + t - END} d={3} b0={0} />;
export const BOARDS_20 = [B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B14, B15];
void stampK; void easeIn;
