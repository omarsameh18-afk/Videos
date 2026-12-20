// v2 (fix round): lines 7-9 replaced (garbage mountain + parked truck, generator 'الموتور', knees tapping his chin); every word index after line 9 is +2.
// The boards of الفهمان #26 "لو البنزين خلص من الدنيا أسبوع" (part 4 of the "لو … أسبوع" series, after #17 blackout / #18 water / #19 internet).
// Same flat cartoon board style as #17/#18: ONE big clear scene per sentence, thick dark outlines, flat colours. ZERO generated pictures:
// everything is drawn here in code. حمادة is the SAME code drawing as videos #17-#25 (`Hamada` from Boards17, unchanged; face states =
// his expressions: confident = neutral, happy = happy, shocked = amazed, scared = worried, tired = sleepy). The pump worker = #17's `Person`
// ('cap', plain green uniform, no logo). No brands, no logos, no flags, no text on vehicles or buildings.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). الفهمان's head covers about x 420..720, y > 990.
// The DAY COUNTER (top-left) and the subscribe label live in Fuel.tsx (they sit over the boards and flip between them).
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from '../../../../../src/elfahman/lib/anim';
import {Scene} from '../../../../../src/elfahman/Boards14';
import {Cross, Hamada, Person, T, YEL, RED, INK, hand as hamadaHand} from '../../../../../src/elfahman/Boards17';
import WORDS from './fuel_v2.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;
export const we = (i: number) => words[i].e;
const W = 1080, H = 1200;
const GREEN = '#43C463';
const BLUE = '#2E86C1';
const PAPER = 'linear-gradient(180deg,#FFFDF8 0%,#FBF6EA 100%)';
const DAYSKY = 'linear-gradient(180deg,#8FCBEB 0%,#CBE8F5 52%,#F2E5C6 100%)';
const MORNING = 'linear-gradient(180deg,#F7C59F 0%,#FBE3C2 40%,#CBE8F5 100%)';
const NIGHT = 'radial-gradient(ellipse at 50% 30%,#3A4478 0%,#1E2348 62%,#12152E 100%)';
const ZERO = '٠٠٠';

// ================================================================== small parts
const Wheel: React.FC<{x: number; y: number; r: number; rot?: number}> = ({x, y, r, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#2A2A2A" stroke={INK} strokeWidth={r * 0.22} />
    <circle r={r * 0.42} fill="#BFC5CC" stroke={INK} strokeWidth={r * 0.14} />
    <path d={`M ${-r * 0.4} 0 L ${r * 0.4} 0`} stroke={INK} strokeWidth={r * 0.1} />
  </g>
);
// a small plain car, side view, facing LEFT (front at -x); base (wheel bottoms) at y
export const MiniCar: React.FC<{x: number; y: number; s?: number; c: string; t?: number; seed?: number; honk?: number}> = ({x, y, s = 1, c, t = 0, seed = 0, honk = 0}) => {
  const bob = Math.sin(t * 5 + seed * 1.7) * 1.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`translate(0 ${bob - 26})`}>
        <path d="M -118 0 L -118 -46 Q -112 -62 -90 -64 L -56 -68 L -28 -108 Q -22 -116 -8 -116 L 60 -116 Q 72 -116 78 -106 L 100 -68 L 112 -62 Q 124 -56 124 -40 L 124 0 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M -18 -104 L 22 -104 L 22 -72 L -42 -72 Z" fill="#CFE6F5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 32 -104 L 60 -104 Q 66 -104 70 -98 L 86 -72 L 32 -72 Z" fill="#CFE6F5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={-108} cy={-34} r={8} fill="#FFE9A8" stroke={INK} strokeWidth={4} />
        <rect x={112} y={-40} width={14} height={14} rx={3} fill={RED} stroke={INK} strokeWidth={3} />
      </g>
      <Wheel x={-70} y={-24} r={26} /><Wheel x={78} y={-24} r={26} />
      {honk > 0 && [0, 1, 2].map((k) => (
        <path key={k} d={`M ${-140 - k * 16} ${-130 + k * 18} q -14 -10 -26 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={honk * (0.5 + 0.5 * Math.sin(t * 12 + k))} />
      ))}
    </g>
  );
};
// the generic gas pump (no brand): base on the ground at (x, y); display shows "٠٠٠" (blinking), nozzle hanging on its hose
export const Pump: React.FC<{x: number; y: number; s?: number; t: number; disp?: number; blink?: boolean; grey?: number; dark?: boolean}> = ({x, y, s = 1, t, disp = 1, blink = true, grey = 0, dark = false}) => {
  const on = blink ? 0.55 + 0.45 * Math.sin(2 * Math.PI * 1.6 * t) : 1; // sine: changes fastest at frame 0 (frame 1 already blinking), continuous into the loop
  const body = grey > 0.5 ? '#C9CCD2' : '#F4F1E8';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-120} y={-22} width={240} height={26} rx={8} fill="#9AA3AD" stroke={INK} strokeWidth={7} />
      <rect x={-92} y={-360} width={184} height={342} rx={22} fill={body} stroke={INK} strokeWidth={9} />
      <rect x={-92} y={-120} width={184} height={34} fill={grey > 0.5 ? '#9DA3AB' : BLUE} stroke={INK} strokeWidth={6} />
      <rect x={-68} y={-334} width={136} height={86} rx={12} fill={dark ? '#0E1013' : '#1A1D22'} stroke={INK} strokeWidth={7} />
      {disp > 0 && <T x={0} y={-296} size={86} color="#FF4B3E" o={on * disp}>{ZERO}</T>}
      {[-40, 0, 40].map((bx) => <rect key={bx} x={bx - 14} y={-226} width={28} height={22} rx={5} fill="#D6D2C4" stroke={INK} strokeWidth={4} />)}
      <path d="M 92 -250 Q 160 -244 160 -160 L 160 -78" stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" />
      <g transform={`translate(160 -78) rotate(${Math.sin(t * 2.1) * 4})`}>
        <rect x={-15} y={0} width={30} height={58} rx={7} fill="#3a3a3a" stroke={INK} strokeWidth={5} />
        <path d="M -6 58 L -6 88 L 6 88 L 6 58 Z" fill="#8C939C" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};
const Canopy: React.FC<{x0: number; x1: number; y: number; ground: number; pillars: number[]}> = ({x0, x1, y, ground, pillars}) => (
  <g>
    {pillars.map((px) => <rect key={px} x={px - 15} y={y + 60} width={30} height={ground - y - 60} fill="#D9D9D9" stroke={INK} strokeWidth={6} />)}
    <rect x={x0} y={y} width={x1 - x0} height={62} rx={10} fill={BLUE} stroke={INK} strokeWidth={8} />
    <rect x={x0 + 8} y={y + 40} width={x1 - x0 - 16} height={10} fill="#fff" opacity={0.85} />
  </g>
);
// fuel gauge icon (v: 1 = full, 0 = empty); a small pump glyph in the middle, red zone at the empty side
export const Gauge: React.FC<{x: number; y: number; r: number; v: number; s?: number; light?: number}> = ({x, y, r, v, s = 1, light = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r} fill="#fff" stroke={INK} strokeWidth={r * 0.1} />
    <path d={`M ${-r * 0.78 * Math.sin(Math.PI / 3)} ${-r * 0.78 * Math.cos(Math.PI / 3)} A ${r * 0.78} ${r * 0.78} 0 0 1 ${-r * 0.78 * Math.sin(Math.PI / 7)} ${-r * 0.78 * Math.cos(Math.PI / 7)}`} stroke={RED} strokeWidth={r * 0.16} fill="none" />
    {[-60, -30, 0, 30, 60].map((a) => <path key={a} transform={`rotate(${a})`} d={`M 0 ${-r * 0.86} L 0 ${-r * 0.66}`} stroke={INK} strokeWidth={r * 0.07} strokeLinecap="round" />)}
    <g transform={`translate(0 ${r * 0.36}) scale(${r / 100})`}>
      <rect x={-17} y={-22} width={26} height={40} rx={4} fill={light > 0.5 ? '#FFB52E' : INK} />
      <path d="M 9 -12 L 18 -6 L 18 12" stroke={light > 0.5 ? '#FFB52E' : INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
    {light > 0 && <circle r={r * 0.4} cy={r * 0.36} fill="#FFB52E" opacity={0.25 * light} />}
    <path transform={`rotate(${lerp(-62, 62, v)})`} d={`M -${r * 0.06} 0 L 0 ${-r * 0.72} L ${r * 0.06} 0 Z`} fill={RED} stroke={INK} strokeWidth={r * 0.04} strokeLinejoin="round" />
    <circle r={r * 0.1} fill={INK} />
  </g>
));
const Bubble: React.FC<{x: number; y: number; s: number; children: React.ReactNode; r?: number}> = ({x, y, s, children, r = 90}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M ${-r * 0.3} ${r * 0.92} L ${-r * 0.5} ${r * 1.35} L ${r * 0.05} ${r * 0.98} Z`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle r={r * 1.08} fill="#fff" stroke={INK} strokeWidth={7} />
    {children}
  </g>
));
const BigQ: React.FC<{x: number; y: number; s: number; size?: number}> = ({x, y, s, size = 420}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}><T x={0} y={0} size={size} color={YEL} stroke={size * 0.05}>؟</T></g>
));
const SweatD: React.FC<{x: number; y: number; dt: number}> = ({x, y, dt}) => {
  if (dt < 0) return null;
  const u = (dt % 0.9) / 0.9;
  return <path transform={`translate(${x} ${y + u * 60})`} opacity={1 - u} d="M 0 -18 Q 12 0 10 8 Q 6 16 0 16 Q -6 16 -10 8 Q -12 0 0 -18 Z" fill="#7CC4F4" stroke={INK} strokeWidth={4} />;
};
const Puff: React.FC<{x: number; y: number; dt: number; n?: number; c?: string}> = ({x, y, dt, n = 5, c = '#D9CBB0'}) => {
  if (dt < 0 || dt > 1.1) return null;
  const u = dt / 1.1;
  return <g opacity={1 - u}>{Array.from({length: n}, (_, i) => {
    const a = Math.PI * (0.9 + (i / (n - 1)) * 1.2);
    return <circle key={i} cx={x + Math.cos(a) * 90 * easeOut(u)} cy={y + Math.sin(a) * 40 * easeOut(u)} r={18 + 26 * u} fill={c} stroke={INK} strokeWidth={4} />;
  })}</g>;
};
// apartment block (plain, Cairo style): x, top y, width, base y
const Block: React.FC<{x: number; y: number; w: number; base: number; c: string; seed: number; lit?: number}> = ({x, y, w, base, c, seed, lit = 0}) => {
  const cols = Math.max(1, Math.floor((w - 30) / 54)), rows = Math.floor((base - y - 40) / 74);
  return (
    <g>
      <rect x={x} y={y} width={w} height={base - y} fill={c} stroke={INK} strokeWidth={7} />
      <rect x={x - 8} y={y - 14} width={w + 16} height={18} fill="#A88A6A" stroke={INK} strokeWidth={5} />
      {Array.from({length: rows * cols}, (_, i) => {
        const r = Math.floor(i / cols), cc = i % cols;
        const wx = x + 18 + cc * ((w - 36) / cols) + ((w - 36) / cols - 30) / 2, wy = y + 26 + r * 74;
        const on = lit > 0 && rand(i + seed * 13) > 0.35;
        return <g key={i}>
          <rect x={wx} y={wy} width={30} height={42} rx={3} fill={on ? '#FFD86B' : '#CFE6F5'} stroke={INK} strokeWidth={4} opacity={on ? 0.6 + 0.4 * lit : 1} />
          {rand(i + seed) > 0.7 && <rect x={wx - 8} y={wy + 42} width={46} height={10} fill="#8A6A4A" stroke={INK} strokeWidth={3} />}
        </g>;
      })}
    </g>
  );
};
const Sun: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.7} fill="#FFE9A0" opacity={0.4} />
    <g transform={`rotate(${t * 12})`}>{Array.from({length: 10}, (_, i) => <path key={i} transform={`rotate(${i * 36})`} d={`M ${r * 1.15} -${r * 0.14} L ${r * 1.55} 0 L ${r * 1.15} ${r * 0.14} Z`} fill="#FFB52E" stroke={INK} strokeWidth={5} />)}</g>
    <circle r={r} fill={YEL} stroke={INK} strokeWidth={7} />
  </g>
);
const Keys: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 5) * 12})`}>
    <circle cx={0} cy={14} r={14} fill="none" stroke="#8C939C" strokeWidth={6} />
    <path d="M -4 26 L -10 70 L 0 70 L 0 62 L -6 62 L -2 28" fill="#E5C14A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 8 26 L 18 62 L 26 60 L 24 52 L 18 54 L 12 26" fill="#C9CCD2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
// the hood-ground street pieces
const Road: React.FC<{y: number; h?: number; dash?: number}> = ({y, h = 220, dash = 0}) => (
  <g>
    <rect x={-400} y={y} width={W + 800} height={h} fill="#6E727B" />
    <rect x={-400} y={y - 14} width={W + 800} height={16} fill="#BDB6A8" stroke={INK} strokeWidth={5} />
    {Array.from({length: 16}, (_, i) => <rect key={i} x={-400 + i * 140 - (dash % 140)} y={y + h * 0.5 - 6} width={70} height={12} rx={4} fill="#F2F2F2" />)}
  </g>
);

// ================================================================== 0 — the frame-0 / hook board (also the ending + loop board)
// A gas station: the pump in front, its display blinking "٠٠٠", nozzle hanging, a big red ✗ over it; behind it a line of small cars stuck
// bumper to bumper, honk lines. hk = 1: the drawing in the board's upper part (board y ~0..640) with the hook card under it; hk = 0: the same
// drawing grown to the full board. Living motion from frame 1: the display blinks, the honk lines flicker, the nozzle sways.
const QCARS = ['#E2574C', '#4A90E2', '#F6BD60', '#43A36B', '#9B6BD0', '#E98AA6'];
const HookArt: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FCBEB" /><stop offset="1" stopColor="#D9EEF7" /></linearGradient>
    </defs>
    <rect x={-300} y={0} width={W + 600} height={500} fill="url(#hsky)" />
    {[[-40, 250, 170], [150, 300, 120], [700, 230, 160], [880, 280, 140], [1010, 240, 160]].map(([x, y, w], i) => (
      <rect key={i} x={x} y={y} width={w} height={500 - y} fill="#AFC3D3" stroke={INK} strokeWidth={5} opacity={0.9} />
    ))}
    <Road y={500} h={150} dash={0} />
    <Canopy x0={40} x1={560} y={70} ground={510} pillars={[80, 520]} />
    {QCARS.map((c, i) => <MiniCar key={i} x={520 + i * 228} y={620} s={0.95} c={c} t={t} seed={i} honk={i === 1 || i === 3 ? 1 : 0} />)}
    <Pump x={300} y={560} s={1.05} t={t} />
    <Cross x={300} y={430} dt={2} r={84} />
  </g>
);
export const HookBoard: React.FC<{t: number; hk: number}> = ({t, hk}) => {
  const sc = lerp(1.22, 1, hk), ty = lerp(150, 0, hk);
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(${540 * (1 - sc)} ${ty}) scale(${sc})`}><HookArt t={t} /></g>
      {/* below the drawing in hook mode: plain paper (the hook card sits there) */}
    </Scene>
  );
};

// ================================================================== 1 — day 1 morning: حمادة with his keys; the camera pans along a long queue of cars that runs out of the board
const B1: React.FC<BoardProps> = ({t, b0}) => {
  const eQ = wi(14) - b0, eEnd = wi(17) - b0;
  const pan = -easeInOut(seg(t, eQ - 0.1, eQ + 0.6)) * 420 - easeInOut(seg(t, eEnd - 0.1, eEnd + 1.0)) * 1500;
  const surprised = t > eQ + 0.1;
  const ra = {tx: 292, ty: 400};
  const [kx, ky] = hamadaHand(200, 270, 600, ra);
  return (
    <Scene bg={MORNING}>
      <Sun x={900} y={170} r={62} t={t} />
      <g transform={`translate(${pan} 0)`}>
        {[[-80, 330, 220, '#E8C9A0'], [150, 270, 200, '#D9B48A'], [360, 340, 190, '#E8C9A0'], [560, 300, 220, '#CFA77D'], [790, 350, 170, '#E3C29A'],
          [970, 300, 220, '#D9B48A'], [1200, 340, 200, '#E8C9A0'], [1410, 290, 220, '#CFA77D'], [1640, 330, 190, '#E3C29A'], [1840, 300, 230, '#D9B48A'],
          [2080, 340, 200, '#E8C9A0'], [2290, 290, 220, '#CFA77D'], [2520, 330, 200, '#E3C29A'], [2730, 300, 230, '#D9B48A']]
          .map(([x, y, w, c], i) => <Block key={i} x={x as number} y={y as number} w={w as number} base={760} c={c as string} seed={i} />)}
        <Road y={760} h={260} dash={0} />
        {Array.from({length: 13}, (_, i) => <MiniCar key={i} x={560 + i * 232} y={930} s={1.0} c={QCARS[i % QCARS.length]} t={t} seed={i} honk={i % 4 === 1 && t > eQ ? 1 : 0} />)}
        <Hamada x={200} y={270} h={600} t={t} face={surprised ? 'amazed' : 'happy'} r={ra} id="b1h" />
        <g transform={`translate(${kx} ${ky}) scale(1.7) translate(${-kx} ${-ky})`}><Keys x={kx} y={ky} t={t} /></g>
      </g>
    </Scene>
  );
};

// ================================================================== 2 — two hours in the queue (a small clock spins on "ساعتين"); he reaches the pump; the worker shrugs and the
// display shows "٠٠٠" on "خلص يا باشا"; حمادة's face goes from confident to shocked
const Clock: React.FC<{x: number; y: number; s: number; spin: number}> = ({x, y, s, spin}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={84} fill="#fff" stroke={INK} strokeWidth={10} />
    {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M 0 -70 L 0 -58" stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
    <path d="M 0 0 L 0 -56" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${spin * 720})`} />
    <path d="M 0 0 L 0 -36" stroke={RED} strokeWidth={10} strokeLinecap="round" transform={`rotate(${spin * 60})`} />
    <circle r={9} fill={INK} />
  </g>
));
const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eC = wi(21) - b0, eArr = wi(22) - b0, eK = wi(26) - b0;
  const arr = easeOut(seg(t, eArr - 0.1, eArr + 0.8));
  const hx = lerp(1220, 830, arr), bob = arr < 1 ? -Math.abs(Math.sin(t * 9)) * 12 : 0;
  const shrug = easeOut(seg(t, eK - 0.05, eK + 0.25));
  const sy = lerp(0, 1, shrug);
  return (
    <Scene bg={DAYSKY}>
      <Road y={880} h={340} />
      <Canopy x0={40} x1={1040} y={150} ground={890} pillars={[90, 990]} />
      <Pump x={330} y={900} s={1.25} t={t} disp={t > eK ? 1 : 0} blink />
      <Person x={600} y={460} h={430} t={t} v="cap" tc="#3E8E6E" pc="#2F4F44" face="smile"
        armXY={[[lerp(70, 26, sy), lerp(430, 200, sy)], [lerp(230, 274, sy), lerp(430, 200, sy)]]} />
      {shrug > 0.5 && [[-1], [1]].map(([s], i) => <path key={i} d={`M ${600 + s * 120} 470 q ${s * 20} -26 ${s * 6} -48`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={shrug} />)}
      <g transform={`translate(0 ${bob})`}><Hamada x={hx} y={300} h={600} t={t} face={t > eK + 0.05 ? 'amazed' : 'neutral'} id="b2h" /></g>
      <Clock x={880} y={90} s={popIn(t - eC + 0.05) * (1 - seg(t, eArr + 0.6, eArr + 0.9))} spin={easeInOut(seg(t, eC, eC + 0.9))} />
    </Scene>
  );
};

// ================================================================== 3 — the microbus stop: حمادة waving; the microbus is parked, door shut, no driver, a dust puff on "راكن"
const Microbus: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -300 -40 L -300 -236 Q -300 -270 -266 -274 L 214 -274 Q 262 -274 282 -232 L 316 -140 L 324 -40 Z" fill="#F6F6F2" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-300} y={-120} width={624} height={30} fill={BLUE} />
    <path d="M -300 -120 L 324 -120 M -300 -90 L 324 -90" stroke={INK} strokeWidth={5} />
    {[-270, -170, -70].map((wx) => <rect key={wx} x={wx} y={-246} width={82} height={86} rx={8} fill="#CFE6F5" stroke={INK} strokeWidth={6} />)}
    {/* sliding door, shut */}
    <rect x={36} y={-256} width={120} height={214} rx={6} fill="#ECECE6" stroke={INK} strokeWidth={7} />
    <rect x={46} y={-246} width={100} height={86} rx={6} fill="#CFE6F5" stroke={INK} strokeWidth={5} />
    <rect x={56} y={-140} width={30} height={10} rx={4} fill="#555" />
    {/* driver window: empty seat */}
    <path d="M 186 -246 L 244 -246 Q 258 -246 266 -232 L 292 -160 L 186 -160 Z" fill="#CFE6F5" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 196 -160 L 196 -222 Q 196 -232 208 -232 L 222 -232 Q 232 -232 232 -222 L 232 -160 Z" fill="#7A5A44" stroke={INK} strokeWidth={5} />
    <circle cx={316} cy={-82} r={12} fill="#FFE9A8" stroke={INK} strokeWidth={4} />
    <Wheel x={-190} y={-34} r={52} /><Wheel x={214} y={-34} r={52} />
  </g>
);
const B3: React.FC<BoardProps> = ({t, b0}) => {
  const eBus = wi(35) - b0, eP = wi(37) - b0, eSay = wi(32) - b0;
  const bus = easeOut(seg(t, eBus - 0.4, eBus + 0.2));
  const wave = Math.sin(t * 9) * 40;
  const parked = t > eP;
  return (
    <Scene bg={DAYSKY}>
      {[[60, 260, 240, '#E8C9A0'], [320, 220, 220, '#D9B48A'], [560, 280, 250, '#E3C29A'], [830, 240, 230, '#CFA77D']].map(([x, y, w, c], i) => <Block key={i} x={x as number} y={y as number} w={w as number} base={720} c={c as string} seed={i + 20} />)}
      <Road y={720} h={480} />
      {/* the stop: a plain pole with a round sign showing a tiny microbus */}
      <g transform="translate(110 0)">
        <rect x={-8} y={330} width={16} height={420} fill="#9AA3AD" stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={320} r={58} fill="#fff" stroke={INK} strokeWidth={8} />
        <g transform="translate(0 344) scale(0.16)"><Microbus x={0} y={0} s={1} /></g>
      </g>
      <Hamada x={270} y={330} h={560} t={t} face={parked ? 'confused' : t > eSay ? 'happy' : 'neutral'} r={parked ? null : {tx: 282, ty: 30 + wave * 0.3}} id="b3h" />
      <g transform={`translate(${lerp(1500, 0, bus)} 0)`}><Microbus x={740} y={1000} s={1.02} /></g>
      <Puff x={640} y={960} dt={t - eP} n={6} />
      {parked && <g opacity={popIn(t - eP - 0.15)}>{[0, 1, 2].map((k) => <T key={k} x={880 + k * 50} y={520 - k * 50 - 10 * Math.sin(t * 3 + k)} size={44 + k * 10} color="#6E7FA8" stroke={5}>z</T>)}</g>}
    </Scene>
  );
};

// ================================================================== 4 — day 3: an empty Cairo street, no cars at all; حمادة walks across it with a small bob + sweat drops on "على رجليه"
const B4: React.FC<BoardProps> = ({t, b0, d}) => {
  const eW = wi(43) - b0, eF = wi(46) - b0;
  const walk = seg(t, eW - 0.4, d + 0.4);
  const hx = lerp(960, 330, walk), bob = -Math.abs(Math.sin(t * 7)) * 14;
  return (
    <Scene bg={DAYSKY}>
      <Sun x={880} y={150} r={56} t={t} />
      {[[-30, 300, 230, '#E8C9A0'], [210, 250, 210, '#D9B48A'], [430, 320, 200, '#E3C29A'], [640, 270, 230, '#CFA77D'], [880, 330, 220, '#E8C9A0']].map(([x, y, w, c], i) => <Block key={i} x={x as number} y={y as number} w={w as number} base={700} c={c as string} seed={i + 40} />)}
      <Road y={700} h={500} />
      {/* wind lines + a rolling paper over the empty road */}
      {[0, 1, 2].map((k) => { const u = ((t * 0.45 + k / 3) % 1); return <path key={k} d={`M ${1100 - u * 1300} ${780 + k * 50} q 60 -24 120 0 q 60 24 120 0`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(Math.PI * u)} />; })}
      <g transform={`translate(${1150 - ((t * 160) % 1400)} 900) rotate(${-t * 220})`}><circle r={22} fill="#F2EEE2" stroke={INK} strokeWidth={5} /><path d="M -12 -6 L 10 8 M -6 12 L 12 -10" stroke={INK} strokeWidth={3} /></g>
      <g transform={`translate(0 ${bob})`}>
        <Hamada x={hx} y={330} h={620} t={t} face={t > eF ? 'worried' : 'neutral'} flip id="b4h"
          l={{tx: 70 + Math.sin(t * 7) * 30, ty: 430}} r={{tx: 230 - Math.sin(t * 7) * 30, ty: 430}} />
        <SweatD x={hx + 90} y={380} dt={t - eF} />
        <SweatD x={hx - 80} y={400} dt={t - eF - 0.45} />
      </g>
    </Scene>
  );
};

// ================================================================== 5 — day 4: the food truck stops, its gauge on E on "وقفت"; the supermarket shelves empty one by one and a wind line
// passes through them on "تصفر"
const Truck: React.FC<{x: number; y: number; s: number; kind: 'food' | 'garbage'; t: number; tongue?: number; rumble?: number}> = ({x, y, s, kind, t, tongue = 0, rumble = 0}) => {
  const sh = rumble * Math.sin(t * 70) * 2;
  const body = kind === 'food' ? '#F6F6F2' : '#4E8F4A';
  return (
    <g transform={`translate(${x + sh} ${y}) scale(${s})`}>
      {/* cab at the front (left) */}
      <path d="M -330 -40 L -330 -190 Q -326 -214 -300 -220 L -220 -226 L -210 -40 Z" fill={kind === 'food' ? '#E2574C' : '#3E7A3B'} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -312 -200 L -232 -206 L -230 -130 L -318 -130 Z" fill="#CFE6F5" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* grille */}
      <rect x={-344} y={-112} width={22} height={62} rx={4} fill="#9AA3AD" stroke={INK} strokeWidth={5} />
      {tongue > 0 && <g transform={`translate(-344 -70) scale(${tongue}) rotate(${10 * Math.sin(t * 10)})`}>
        <path d="M 0 -12 Q -56 -14 -60 16 Q -60 40 -32 34 Q -10 28 0 12 Z" fill="#F08080" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -12 2 Q -34 6 -44 22" stroke="#C85A5A" strokeWidth={4} fill="none" />
      </g>}
      {/* the box / the compactor body */}
      {kind === 'food'
        ? <><rect x={-214} y={-280} width={500} height={240} rx={10} fill={body} stroke={INK} strokeWidth={9} />
          <g transform="translate(-60 -160)"><circle r={46} fill={RED} stroke={INK} strokeWidth={6} /><path d="M 0 -46 q 6 -20 22 -24" stroke="#5B8C3A" strokeWidth={7} fill="none" /></g>
          <g transform="translate(110 -160)"><path d="M -70 30 L -70 -16 Q -70 -48 0 -48 Q 70 -48 70 -16 L 70 30 Z" fill="#E7B36A" stroke={INK} strokeWidth={6} /></g></>
        : <><path d="M -214 -40 L -214 -250 Q -214 -270 -190 -270 L 220 -270 Q 290 -270 296 -200 L 296 -40 Z" fill={body} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {[-140, -40, 60, 160].map((rx) => <rect key={rx} x={rx} y={-236} width={64} height={150} rx={8} fill="#5FA05A" stroke={INK} strokeWidth={5} />)}</>}
      <rect x={-344} y={-48} width={650} height={22} rx={6} fill="#555" stroke={INK} strokeWidth={5} />
      <Wheel x={-260} y={-20} r={48} /><Wheel x={140} y={-20} r={48} /><Wheel x={236} y={-20} r={48} />
    </g>
  );
};
const ITEMS = ['#E2574C', '#F6BD60', '#4A90E2', '#43A36B', '#9B6BD0', '#F08A4B', '#E98AA6', '#5BC0BE'];
const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eStop = wi(54) - b0, e0 = wi(55) - b0, eW = wi(58) - b0;
  const drive = easeOut(seg(t, -0.1, eStop));
  const gone = (i: number) => seg(t, e0 + i * ((eW - e0 + 0.1) / 18), e0 + i * ((eW - e0 + 0.1) / 18) + 0.18);
  const ORDER = [3, 10, 15, 7, 0, 12, 5, 17, 9, 1, 14, 6, 11, 2, 16, 8, 13, 4];
  const wind = seg(t, eW, eW + 1.3);
  return (
    <Scene bg={PAPER}>
      <rect x={0} y={0} width={W} height={470} fill="#CBE8F5" />
      <rect x={0} y={420} width={W} height={60} fill="#6E727B" />
      <g transform={`translate(${lerp(-700, 0, drive)} 0)`}><Truck x={560} y={470} s={0.95} kind="food" t={t} rumble={1 - seg(t, eStop, eStop + 0.2)} /></g>
      <Bubble x={900} y={160} s={popIn(t - eStop)} r={84}><Gauge x={0} y={0} r={78} v={lerp(0.3, 0, easeOut(seg(t, eStop, eStop + 0.6)))} /></Bubble>
      {/* shelves */}
      <rect x={70} y={520} width={940} height={460} rx={12} fill="#E9DCC3" stroke={INK} strokeWidth={9} />
      {[0, 1, 2].map((r) => <rect key={r} x={70} y={660 + r * 150} width={940} height={18} fill="#B08A5F" stroke={INK} strokeWidth={6} />)}
      {Array.from({length: 18}, (_, i) => {
        const r = Math.floor(i / 6), c = i % 6, k = 1 - gone(ORDER.indexOf(i));
        if (k <= 0) return null;
        const x = 150 + c * 156, y = 660 + r * 150, col = ITEMS[(i * 3) % ITEMS.length];
        return <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          {i % 3 === 0 ? <><rect x={-22} y={-104} width={44} height={104} rx={14} fill={col} stroke={INK} strokeWidth={5} /><rect x={-10} y={-122} width={20} height={20} fill="#fff" stroke={INK} strokeWidth={4} /></>
            : <><rect x={-46} y={-96} width={92} height={96} rx={6} fill={col} stroke={INK} strokeWidth={5} /><rect x={-30} y={-66} width={60} height={26} rx={4} fill="#fff" opacity={0.85} /></>}
        </g>;
      })}
      {wind > 0 && wind < 1 && [0, 1].map((k) => (
        <path key={k} d={`M ${lerp(1150, -250, wind) + k * 90} ${620 + k * 150} q 60 -30 120 0 q 60 30 120 0 q 40 -20 70 -6`} stroke="#9FC4DE" strokeWidth={9} fill="none" strokeLinecap="round" opacity={Math.sin(Math.PI * wind)} />
      ))}
    </Scene>
  );
};

// ================================================================== 6 — (v2) the black garbage bags grow into a tall mountain under the building on "جبل"; the garbage truck
// parks, its gauge on E and a small sad exhaust puff on "واقفة" (no tongue gag)
const Bag: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -60 0 Q -70 -70 -24 -92 L -14 -110 L 0 -98 L 14 -112 L 22 -92 Q 70 -70 60 0 Q 0 12 -60 0 Z" fill="#2B2E35" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -30 -60 Q -20 -30 -34 -12" stroke="#5A606C" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
));
// the pile: 3 bags at the start, then it grows into a tall mountain on "جبل" (bottom row first, up to y ~520)
const BAGS: [number, number, number][] = [[150, 960, -8], [290, 966, 6], [430, 962, -4],
  [560, 968, 10], [220, 884, 12], [360, 888, -10], [500, 884, 4], [290, 806, -6], [430, 810, 8], [150, 890, -6],
  [360, 730, 6], [250, 736, -8], [470, 734, 10], [310, 656, -4], [420, 660, 8], [365, 580, 2]];
const B6: React.FC<BoardProps> = ({t, b0}) => {
  const ePile = wi(61) - b0, eTr = wi(65) - b0, eW = wi(69) - b0;
  const park = easeOut(seg(t, eTr - 0.5, eTr + 0.2));
  return (
    <Scene bg={DAYSKY}>
      <Block x={70} y={170} w={500} base={1000} c="#E3C29A" seed={60} />
      <rect x={-20} y={990} width={W + 40} height={220} fill="#BDB6A8" stroke={INK} strokeWidth={6} />
      {BAGS.map(([x, y, r], i) => <Bag key={i} x={x} y={y} s={i < 3 ? popIn(t + 0.1 - i * 0.08, 0.22) : popIn(t - ePile + 0.3 - (i - 3) * 0.06, 0.2)} rot={r} />)}
      <g transform={`translate(${lerp(700, 0, park)} 0)`}>
        <Truck x={790} y={1000} s={0.72} kind="garbage" t={t} rumble={park < 1 ? 1 : 0} />
        <Bubble x={880} y={420} s={popIn(t - eW)} r={78}><Gauge x={0} y={0} r={72} v={lerp(0.25, 0, easeOut(seg(t, eW, eW + 0.5)))} /></Bubble>
        <Puff x={1010} y={950} dt={t - eW - 0.15} n={4} c="#9DA3AB" />
      </g>
    </Scene>
  );
};

// ================================================================== 7 — day 5: the hospital at night, lights on; on "الموتور" a generator rumbles beside it; on "قرب يفصل" its needle
// drops to E and the lights flicker once
const Hospital: React.FC<{x: number; y: number; lit: number; t: number}> = ({x, y, lit, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={560} height={640} fill="#EDEDE6" stroke={INK} strokeWidth={9} />
    <rect x={-12} y={-18} width={584} height={24} fill="#C9CCD2" stroke={INK} strokeWidth={6} />
    {Array.from({length: 20}, (_, i) => {
      const r = Math.floor(i / 5), c = i % 5;
      return <rect key={i} x={36 + c * 100} y={180 + r * 100} width={60} height={64} rx={4} fill={lit > 0.5 ? '#FFD86B' : '#2A3050'} stroke={INK} strokeWidth={4} opacity={lit > 0.5 ? 0.75 + 0.25 * Math.sin(t * 3 + i) : 1} />;
    })}
    {/* red crescent sign (no text) */}
    <circle cx={280} cy={88} r={62} fill="#fff" stroke={INK} strokeWidth={7} />
    <circle cx={270} cy={88} r={42} fill={RED} /><circle cx={290} cy={80} r={36} fill="#fff" />
    <rect x={220} y={540} width={120} height={100} rx={6} fill="#9ED0E6" stroke={INK} strokeWidth={6} />
  </g>
);
const B7: React.FC<BoardProps> = ({t, b0}) => {
  const eG = wi(75) - b0, eE = wi(78) - b0, eFl = wi(79) - b0; // "الموتور" / "قرب" / "يفصل"
  const gen = popIn(t - eG + 0.1, 0.3);
  const v = lerp(0.85, 0, easeIn(seg(t, eE, eFl + 0.35)));
  const flick = t > eFl + 0.2 && t < eFl + 0.5 ? (Math.sin((t - eFl) * 70) > 0 ? 0 : 1) : 1;
  const rumble = t > eG ? (t > eFl + 0.6 ? 0.4 : 1) : 0;
  return (
    <Scene bg={NIGHT}>
      {Array.from({length: 22}, (_, i) => <circle key={i} cx={rand(i + 7) * W} cy={30 + rand(i + 70) * 330} r={2 + rand(i + 9) * 2.5} fill="#fff" opacity={0.5 + 0.3 * Math.sin(t * 2 + i)} />)}
      <circle cx={900} cy={140} r={54} fill="#F4EFD6" stroke={INK} strokeWidth={6} />
      <rect x={-20} y={960} width={W + 40} height={260} fill="#3A3F52" />
      <Hospital x={90} y={330} lit={flick} t={t} />
      {gen > 0 && <g transform={`translate(${830 + rumble * Math.sin(t * 60) * 3} 960) scale(${gen})`}>
        <rect x={-170} y={-240} width={340} height={240} rx={16} fill="#6C8A5A" stroke={INK} strokeWidth={9} />
        {[-110, -70, -30].map((vy) => <rect key={vy} x={-140} y={vy - 120} width={130} height={14} rx={7} fill="#4E6A40" stroke={INK} strokeWidth={4} />)}
        <rect x={110} y={-320} width={30} height={90} fill="#8C939C" stroke={INK} strokeWidth={6} />
        {rumble > 0 && [0, 1, 2].map((k) => { const u = ((t * 1.4 + k / 3) % 1); return <circle key={k} cx={125 + u * 40} cy={-330 - u * 120} r={14 + u * 22} fill="#8D93A3" opacity={0.7 * (1 - u)} stroke={INK} strokeWidth={3} />; })}
        <Gauge x={70} y={-110} r={66} v={v} light={v < 0.05 ? 1 : 0} />
        <path d="M -170 -60 L -260 -60 L -260 -110 L -340 -110" stroke={INK} strokeWidth={12} fill="none" />
      </g>}
    </Scene>
  );
};

// ================================================================== 8 — day 7: حمادة pedals his nephew's tiny bicycle, wobbling, knees high up to his ears on "ودانه"
// His picture is the same `Hamada` (legs hidden) placed on a code-drawn child's bike; his pajama legs are drawn folded up in the same striped
// pattern + the same blue slippers.
const SKIN = '#C98D5E';
const FoldLegs: React.FC<{id: string; ky: number; ph: number; kin?: number}> = ({id, ky, ph, kin = 0}) => (
  <g>
    {[-1, 1].map((s) => {
      const hip = [150 + s * 40, 446], knee = [150 + s * lerp(112, 58, kin), ky];
      const pa = ph + (s > 0 ? 0 : Math.PI);
      const foot = [150 + s * 34 + Math.cos(pa) * 34, 592 + Math.sin(pa) * 34];
      const quad = (a: number[], b: number[], w: number) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = (-dy / L) * w, ny = (dx / L) * w;
        return `M ${a[0] + nx} ${a[1] + ny} L ${b[0] + nx} ${b[1] + ny} L ${b[0] - nx} ${b[1] - ny} L ${a[0] - nx} ${a[1] - ny} Z`;
      };
      return <g key={s}>
        <path d={quad(hip, knee, 34)} fill={`url(#st-${id})`} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={quad(knee, foot, 28)} fill={`url(#st-${id})`} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={knee[0]} cy={knee[1]} r={34} fill={`url(#st-${id})`} stroke={INK} strokeWidth={6} />
        <path d={`M ${foot[0] - 30} ${foot[1] + 4} Q ${foot[0]} ${foot[1] - 22} ${foot[0] + 30} ${foot[1] + 4} v 12 h -60 Z`} fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M ${foot[0] - 34} ${foot[1] + 14} h 68 v 10 h -68 Z`} fill="#2E86C1" stroke={INK} strokeWidth={5} />
      </g>;
    })}
  </g>
);
export const TAPS = () => [wi(91), wi(91) + 0.33, wi(91) + 0.66]; // 3 chin taps from "بتخبط"
const B8: React.FC<BoardProps> = ({t, b0, d}) => {
  const eT = wi(91) - b0, eL = we(89) - b0;
  const taps = TAPS().map((x) => x - b0);
  const tapK = Math.max(0, ...taps.map((x) => Math.exp(-Math.pow((t - x) / 0.07, 2))));
  const kin = easeOut(seg(t, eT - 0.25, eT));
  const ky = lerp(250, lerp(255, 196, tapK), kin);
  const ride = seg(t, 0, d + 0.3);
  const bx = lerp(330, 760, ride), wob = Math.sin(t * 3.4) * 5 + Math.sin(t * 7.3) * 2;
  const ph = t * 9;
  const k = 560 / 700, HT = 250; // حمادة: h 560, top y 250
  const face = t > eL && t < eT ? 'laugh' : 'worried';
  return (
    <Scene bg={DAYSKY}>
      {[[-40, 300, 230, '#E8C9A0'], [200, 250, 220, '#D9B48A'], [430, 310, 210, '#E3C29A'], [650, 260, 230, '#CFA77D'], [890, 320, 230, '#E8C9A0']].map(([x, y, w, c], i) => <Block key={i} x={x as number} y={y as number} w={w as number} base={760} c={c as string} seed={i + 80} />)}
      <Road y={760} h={460} />
      <g transform={`translate(${bx} 0) rotate(${wob} 0 ${HT + 620 * k})`}>
        {/* the tiny child's bike (side view): pink frame, tassels, small wheels */}
        <g transform={`translate(0 ${HT + 640 * k})`}>
          <Wheel x={-120} y={0} r={56} rot={t * 400} /><Wheel x={120} y={0} r={56} rot={t * 400} />
          <path d="M -120 0 L -20 -70 L 70 -70 L 120 0 M -20 -70 L 0 0 L 70 -70" stroke="#FF6FA8" strokeWidth={16} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M -20 -70 L -30 -96" stroke="#FF6FA8" strokeWidth={14} strokeLinecap="round" />
          <path d="M 70 -70 L 84 -150" stroke="#FF6FA8" strokeWidth={14} strokeLinecap="round" />
          {[0, 1, 2].map((q) => <path key={q} d={`M 92 -150 l ${10 + q * 6} ${18 + q * 4}`} stroke={['#FFD23F', '#43C463', '#4A90E2'][q]} strokeWidth={6} strokeLinecap="round" />)}
          <circle cx={0} cy={0} r={14} fill="#8C939C" stroke={INK} strokeWidth={4} />
        </g>
        <g transform={`translate(0 ${HT}) scale(${k}) translate(-150 0)`}>
          <ellipse cx={150} cy={462} rx={64} ry={16} fill="#5A3A2A" stroke={INK} strokeWidth={6} />
        </g>
        <Hamada x={0} y={HT} h={560} t={t} face={face} legsHidden id="b8h" l={{tx: 60, ty: 520}} r={{tx: 240, ty: 520}} />
        <g transform={`translate(0 ${HT}) scale(${k}) translate(-150 0)`}>
          <rect x={30} y={506} width={240} height={18} rx={9} fill="#9AA3AD" stroke={INK} strokeWidth={6} />
          <FoldLegs id="b8h" ky={ky} ph={ph} kin={kin} />
        </g>
      </g>
    </Scene>
  );
};

// ================================================================== 9 — the second loop: the board dims to a soft dream cloud around the week's small pictures; one big yellow "؟" pulses in
// the mystery pause; nothing else moves (the pictures are drawn at a frozen time)
const B9: React.FC<BoardProps & {tq?: number}> = ({t, b0, tq = t}) => {
  const eQ = wi(98) - b0;
  const dim = easeOut(seg(t, 0, 0.6));
  const p = (i: number) => popIn(t + 0.15 - i * 0.07);
  return (
    <Scene bg={`linear-gradient(180deg, rgba(76,70,128,${dim}) 0%, rgba(46,42,86,${dim}) 100%), ${PAPER}`}>
      <g opacity={0.92}>
        {[[540, 520, 420, 330]].map(([cx, cy, rx, ry], i) => (
          <g key={i}>{Array.from({length: 12}, (_, k) => { const a = (k / 12) * Math.PI * 2; return <circle key={k} cx={cx + Math.cos(a) * rx * 0.85} cy={cy + Math.sin(a) * ry * 0.85} r={130} fill="#F3F0FF" />; })}
            <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#F3F0FF" /></g>
        ))}
      </g>
      <g transform={`translate(250 330) scale(${0.42 * p(0)})`}><Pump x={0} y={180} s={1} t={0} blink={false} /><Cross x={0} y={-10} dt={2} r={80} /></g>
      <g transform={`translate(560 290) scale(${0.36 * p(1)})`}><Microbus x={0} y={120} s={1} /></g>
      <g transform={`translate(830 340) scale(${0.5 * p(2)})`}><Bag x={-50} y={80} s={1} rot={-6} /><Bag x={60} y={86} s={1} rot={8} /><Bag x={6} y={10} s={1} /></g>
      <g transform={`translate(260 700) scale(${0.32 * p(3)})`}><Hospital x={-280} y={-320} lit={1} t={0} /></g>
      <g transform={`translate(820 700) scale(${0.55 * p(4)})`}><Gauge x={0} y={0} r={90} v={0} /></g>
      <g transform={`translate(540 560) scale(${popIn(t - eQ) * (1 + 0.1 * Math.sin(tq * 7))})`}><BigQ x={0} y={0} s={1} size={360} /></g>
    </Scene>
  );
};

// ================================================================== the USA map (flat, no names) with one east-coast state, the long pipeline from the Gulf coast up the east coast
const USA = 'M 40 60 L 300 50 L 560 66 L 610 92 L 650 120 L 700 104 L 760 126 L 806 96 L 860 74 L 900 42 L 944 64 L 934 112 L 904 142 L 884 176 L 866 214 L 872 248 L 846 290 L 806 330 L 794 372 L 822 446 L 842 520 L 812 540 L 782 472 L 760 424 L 700 412 L 640 424 L 600 446 L 560 452 L 500 474 L 462 544 L 420 524 L 400 472 L 350 442 L 300 432 L 254 420 L 196 412 L 138 392 L 98 352 L 70 282 L 40 200 L 30 122 Z';
const STATE = 'M 742 306 L 790 288 L 848 272 L 878 258 L 870 290 L 842 304 L 800 314 L 760 318 Z';
const PIPE: [number, number][] = [[470, 470], [560, 446], [640, 420], [700, 392], [756, 340], [800, 300], [840, 240], [862, 190], [884, 150]];
const pipeD = 'M ' + PIPE.map(([x, y]) => `${x} ${y}`).join(' L ');
const pipeLen = PIPE.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - PIPE[i][0], p[1] - PIPE[i][1]), 0);
export const UsaMap: React.FC<{x: number; y: number; s: number; t: number; pipe?: number; flow?: number; hl?: number; valve?: number; fade?: number}> = ({x, y, s, t, pipe = 0, flow = 1, hl = 0, valve = 0, fade = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-490 -296)`}>
    <path d={USA} fill="#9FD18B" stroke={INK} strokeWidth={8} strokeLinejoin="round" opacity={1 - fade * 0.6} />
    {hl > 0 && <path d={STATE} fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={hl} />}
    {pipe > 0 && <g>
      <path d={pipeD} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${pipeLen * pipe} 9999`} />
      <path d={pipeD} stroke="#C9CED6" strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${pipeLen * pipe} 9999`} />
      {flow > 0 && <path d={pipeD} stroke="#FFB52E" strokeWidth={11} fill="none" strokeLinecap="round" strokeDasharray="20 20" strokeDashoffset={-t * 120} opacity={flow * clamp(pipe * 3 - 2)} />}
    </g>}
    {valve > 0 && <g transform={`translate(700 392) scale(${valve})`}>
      <circle r={30} fill={RED} stroke={INK} strokeWidth={6} />
      <path transform={`rotate(${lerp(0, 90, clamp(valve))})`} d="M -20 0 L 20 0" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
    </g>}
  </g>
);

// ================================================================== 10 — the real event starts (tint in Fuel.tsx): a year card flips and HOLDS big "٢٠٢١"; then the flat USA map slides in on "أمريكا"
const YearCard: React.FC<{x: number; y: number; s: number; flip: number}> = ({x, y, s, flip}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * flip})`}>
    <rect x={-300} y={-200} width={600} height={400} rx={22} fill="#000" opacity={0.18} transform="translate(10 12)" />
    <rect x={-300} y={-200} width={600} height={400} rx={22} fill="#fff" stroke={INK} strokeWidth={10} />
    <rect x={-300} y={-200} width={600} height={90} rx={22} fill={RED} stroke={INK} strokeWidth={10} />
    {[-170, 170].map((rx) => <rect key={rx} x={rx - 12} y={-232} width={24} height={64} rx={12} fill="#555" stroke={INK} strokeWidth={5} />)}
    <T x={0} y={60} size={210} color={INK}>٢٠٢١</T>
  </g>
));
const B10: React.FC<BoardProps> = ({t, b0}) => {
  const eA = wi(107) - b0, eTw = wi(104) - b0;
  const fl = easeOut(seg(t, 0, 0.3));
  const mv = easeInOut(seg(t, eA - 0.2, eA + 0.35));
  const punch = 1 + 0.06 * wobble(t - eTw, 3, 6);
  return (
    <Scene bg={DAYSKY}>
      <g transform={`translate(${lerp(1500, 0, easeOut(seg(t, eA - 0.15, eA + 0.4)))} 0)`}><UsaMap x={540} y={520} s={1.0} t={t} /></g>
      <YearCard x={lerp(540, 200, mv)} y={lerp(470, 150, mv)} s={lerp(1.15, 0.42, mv) * punch} flip={fl} />
    </Scene>
  );
};

// ================================================================== 11 — hackers (a hooded figure from behind at a laptop, red padlock on the screen); the pipeline lights up on "أكبر ماسورة",
// its flow stops with a red valve on "وقفت"; a calendar counter "٥ أيام" on "خمس أيام بس"
const Padlock: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -24 -6 L -24 -30 Q -24 -56 0 -56 Q 24 -56 24 -30 L 24 -6" stroke={INK} strokeWidth={10} fill="none" />
    <rect x={-36} y={-10} width={72} height={58} rx={10} fill={RED} stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={16} r={8} fill={INK} />
  </g>
));
const Hacker: React.FC<{x: number; y: number; s: number; t: number; lock: number}> = ({x, y, s, t, lock}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* laptop, screen facing us over his shoulder */}
    <path d="M 20 -40 L 250 -40 L 270 0 L 0 0 Z" fill="#9AA3AD" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={36} y={-230} width={210} height={190} rx={12} fill="#2B2F3A" stroke={INK} strokeWidth={8} />
    <rect x={50} y={-216} width={182} height={162} rx={6} fill="#14171E" />
    <g opacity={0.9}>{Array.from({length: 5}, (_, i) => <rect key={i} x={62} y={-204 + i * 14} width={60 + 70 * rand(i + Math.floor(t * 8))} height={6} fill="#43C463" opacity={0.5} />)}</g>
    <Padlock x={141} y={-120} s={lock} />
    {/* the hooded figure from behind */}
    <path d="M -150 40 Q -160 -60 -110 -110 Q -60 -140 0 -110 Q 50 -60 40 40 Z" fill="#3A3F4A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -96 -110 Q -110 -220 -50 -236 Q 10 -232 6 -150 Q 0 -110 -40 -104 Q -80 -100 -96 -110 Z" fill="#454B57" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 20 -20 Q 40 -40 60 -36" stroke="#3A3F4A" strokeWidth={26} strokeLinecap="round" transform={`translate(0 ${Math.sin(t * 20) * 3})`} />
  </g>
));
const B11: React.FC<BoardProps> = ({t, b0}) => {
  const eH = wi(109) - b0, eP = wi(110) - b0, eStop = wi(114) - b0, eD = wi(115) - b0;
  const pipe = easeInOut(seg(t, eP - 0.05, eP + 0.9));
  const flow = 1 - seg(t, eStop, eStop + 0.25);
  return (
    <Scene bg={DAYSKY}>
      <UsaMap x={540} y={400} s={1.0} t={t} pipe={pipe} flow={flow} valve={popIn(t - eStop, 0.25)} />
      <Hacker x={190} y={960} s={popIn(t - eH + 0.05) * 0.95} t={t} lock={popIn(t - eH - 0.25)} />
      <g transform={`translate(860 820) scale(${popIn(t - eD)})`}>
        <rect x={-150} y={-120} width={300} height={240} rx={16} fill="#fff" stroke={INK} strokeWidth={9} />
        <rect x={-150} y={-120} width={300} height={60} rx={16} fill={RED} stroke={INK} strokeWidth={9} />
        <T x={0} y={36} size={82} color={INK}>٥ أيام</T>
      </g>
    </Scene>
  );
};

// ================================================================== 12 — one east-coast state, big; ten small pumps in a row inside it; seven turn grey with "٠٠٠" one by one on "سبعة من كل عشر"
const PumpIco: React.FC<{x: number; y: number; s: number; off: number}> = ({x, y, s, off}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-34} y={-110} width={68} height={110} rx={10} fill={off ? '#9DA3AB' : '#F4F1E8'} stroke={INK} strokeWidth={6} />
    <rect x={-24} y={-98} width={48} height={30} rx={5} fill="#1A1D22" stroke={INK} strokeWidth={4} />
    {off > 0 && <T x={0} y={-84} size={30} color="#FF4B3E">{ZERO}</T>}
    {!off && <rect x={-20} y={-92} width={40} height={18} rx={3} fill={GREEN} />}
    <path d="M 34 -80 Q 52 -78 52 -50 L 52 -22" stroke={INK} strokeWidth={6} fill="none" />
    <rect x={-40} y={-6} width={80} height={10} rx={4} fill="#9AA3AD" stroke={INK} strokeWidth={4} />
  </g>
));
const OFF_ORDER = [0, 2, 3, 5, 6, 8, 9];
const BIG_STATE = 'M 50 520 Q 200 470 420 470 L 820 440 L 1010 400 L 1030 470 L 985 560 L 1010 640 L 910 705 L 600 725 L 300 725 L 70 705 Z';
const B12: React.FC<BoardProps> = ({t, b0}) => {
  const eS = wi(119) - b0, e0 = wi(122) - b0, e1 = we(125) - b0;
  const st = easeOut(seg(t, eS - 0.25, eS + 0.3));
  return (
    <Scene bg={DAYSKY}>
      <g transform={`translate(890 150) scale(${popIn(t + 0.05) * 0.3})`}><UsaMap x={0} y={0} s={1} t={0} hl={1} /></g>
      <path d={BIG_STATE} fill={YEL} stroke={INK} strokeWidth={10} strokeLinejoin="round" transform={`translate(540 560) scale(${st}) translate(-540 -560)`} />
      {Array.from({length: 10}, (_, i) => {
        const k = OFF_ORDER.indexOf(i);
        const off = k >= 0 && t >= e0 + k * ((e1 - e0) / 7) ? 1 : 0;
        return <PumpIco key={i} x={130 + i * 91} y={672} s={popIn(t - eS - 0.2 - i * 0.05) * 0.95} off={off} />;
      })}
    </Scene>
  );
};

// ================================================================== 13 — PAYOFF: a phone with a plain official-looking warning card (no logo, no account): an EMPTY clear plastic bag next
// to a pump; a big red ✗ stamps on it exactly on "أكياس بلاستيك". Nobody pours anything.
const Phone: React.FC<{x: number; y: number; s: number; rot?: number; screen?: string; children?: React.ReactNode}> = ({x, y, s, rot = 0, screen = '#fff', children}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-50} y={-90} width={100} height={180} rx={18} fill="#2B2F3A" stroke={INK} strokeWidth={7} />
    <rect x={-40} y={-76} width={80} height={152} rx={6} fill={screen} />
    {children}
  </g>
));
const ClearBag: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 -100 Q -66 -150 -36 -150 Q -20 -150 -24 -110 M 60 -100 Q 66 -150 36 -150 Q 20 -150 24 -110" stroke="#7FA7C2" strokeWidth={8} fill="none" />
    <path d="M -64 -104 L 64 -104 Q 80 0 60 90 Q 0 106 -60 90 Q -80 0 -64 -104 Z" fill="#DDEFFC" fillOpacity={0.55} stroke="#5E87A6" strokeWidth={7} strokeLinejoin="round" />
    <path d="M -36 -70 Q -44 0 -30 60" stroke="#fff" strokeWidth={8} fill="none" opacity={0.8} />
  </g>
));
const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eG = wi(132) - b0, eB = wi(136) - b0, eX = wi(139) - b0;
  const ph = easeOut(seg(t, -0.1, 0.35));
  return (
    <Scene bg={DAYSKY}>
      <Phone x={540} y={lerp(1400, 470, ph)} s={4.3}>
        {/* header bar: plain round emblem + grey lines (no text, no logo) */}
        <rect x={-40} y={-76} width={80} height={22} fill="#3D5A80" />
        <circle cx={26} cy={-65} r={7} fill="#fff" opacity={0.85} />
        <rect x={-34} y={-68} width={44} height={5} rx={2} fill="#fff" opacity={0.7} />
        <g transform={`translate(0 -30) scale(${popIn(t - eG) * 0.62})`}>
          <path d="M 0 -26 L 28 22 L -28 22 Z" fill={YEL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={-3} y={-10} width={6} height={18} rx={3} fill={INK} /><circle cx={0} cy={15} r={3.4} fill={INK} />
        </g>
        <g transform="translate(-16 36)"><ClearBag x={0} y={0} s={popIn(t - eB) * 0.32} /></g>
        <g transform="translate(22 70)"><g transform={`scale(${popIn(t - eB - 0.12) * 0.15})`}><Pump x={0} y={0} s={1} t={0} disp={0} blink={false} /></g></g>
      </Phone>
      <Cross x={471} y={624} dt={t - eX} r={135} />
    </Scene>
  );
};

// ================================================================== 14 — COMMENT QUESTION: a wall calendar flips to "الأسبوع الجاي" (fuel gauge on it, needle to E on "هيخلص"); a big
// yellow "؟" on "أول حاجة هتعملها إيه"; an empty comment bubble with three typing dots on "اكتبهالي"
const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eF = wi(143) - b0, eE = wi(146) - b0, eQ = wi(149) - b0, eC = wi(153) - b0;
  const flip = seg(t, eF, eF + 0.35);
  return (
    <Scene bg={PAPER}>
      <g transform={`translate(400 520) scale(${popIn(t + 0.05)})`}>
        <rect x={-260} y={-260} width={520} height={520} rx={22} fill="#000" opacity={0.15} transform="translate(10 12)" />
        <rect x={-260} y={-260} width={520} height={520} rx={22} fill="#fff" stroke={INK} strokeWidth={10} />
        <rect x={-260} y={-260} width={520} height={100} rx={22} fill={RED} stroke={INK} strokeWidth={10} />
        {[-150, 150].map((rx) => <rect key={rx} x={rx - 13} y={-292} width={26} height={70} rx={13} fill="#555" stroke={INK} strokeWidth={5} />)}
        {flip > 0.5 && <>
          <T x={0} y={-60} size={76} color={INK}>الأسبوع الجاي</T>
          <Gauge x={0} y={110} r={110} v={lerp(0.85, 0, easeInOut(seg(t, eE, eE + 0.6)))} />
        </>}
        {/* the old page lifting away */}
        {flip < 1 && <g transform={`translate(0 -160) scale(1 ${Math.abs(Math.cos(flip * Math.PI))}) translate(0 160)`} opacity={flip < 0.5 ? 1 : 0}>
          <rect x={-250} y={-160} width={500} height={410} fill="#fff" />
          {Array.from({length: 20}, (_, i) => <rect key={i} x={-220 + (i % 5) * 90} y={-130 + Math.floor(i / 5) * 92} width={70} height={70} rx={8} fill="#F1ECE0" stroke="#D8CFBC" strokeWidth={3} />)}
        </g>}
      </g>
      <BigQ x={860} y={430} s={popIn(t - eQ)} size={330} />
      <g transform={`translate(830 820) scale(${popIn(t - eC)})`}>
        <path d="M -130 -90 Q -130 -116 -104 -116 L 104 -116 Q 130 -116 130 -90 L 130 40 Q 130 66 104 66 L -10 66 L -60 116 L -52 66 L -104 66 Q -130 66 -130 40 Z" fill="#2F9BE0" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {[-56, 0, 56].map((x, i) => <circle key={x} cx={x} cy={-26} r={17} fill="#fff" opacity={0.35 + 0.65 * Math.max(0, Math.sin(t * 7 - i * 0.9))} />)}
      </g>
    </Scene>
  );
};

// ================================================================== 15 — SEND: a phone slides in and a send arrow flies to a friend icon on "ابعته"; a car dashboard, needle on E and the
// fuel light on, on "الاحتياطي"
const SendArrow: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BE0" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
));
const Friend: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={110} fill="#EAF6EE" stroke={INK} strokeWidth={8} />
    <clipPath id="frc"><circle r={106} /></clipPath>
    <g clipPath="url(#frc)">
      <path d="M -90 120 Q -90 40 0 40 Q 90 40 90 120 Z" fill="#4A90E2" stroke={INK} strokeWidth={7} />
      <circle cy={-14} r={50} fill="#B98458" stroke={INK} strokeWidth={7} />
      <path d="M -50 -26 Q -46 -74 0 -72 Q 46 -74 50 -26 Q 30 -50 0 -50 Q -30 -50 -50 -26 Z" fill="#1E1714" stroke={INK} strokeWidth={5} />
      <circle cx={-18} cy={-12} r={6} fill={INK} /><circle cx={18} cy={-12} r={6} fill={INK} />
      <path d={`M -16 12 Q 0 ${22 + 3 * Math.sin(t * 4)} 16 12`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  </g>
));
const B15: React.FC<BoardProps> = ({t, b0}) => {
  const eS = wi(154) - b0, eD = wi(156) - b0, eR = wi(160) - b0;
  const ph = easeOut(seg(t, -0.1, 0.35));
  const fly = easeInOut(seg(t, eS + 0.15, eS + 0.7));
  const dash = easeOut(seg(t, eD - 0.3, eD + 0.3));
  const v = lerp(0.5, 0, easeInOut(seg(t, eD + 0.2, eR + 0.1)));
  const light = t > eR ? (Math.sin((t - eR) * 12) > -0.3 ? 1 : 0.4) : 0;
  return (
    <Scene bg={PAPER}>
      <Phone x={lerp(-200, 250, ph)} y={330} s={1.9} screen="#DDF3FF">
        <path d="M -14 -22 L 20 0 L -14 22 Z" fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </Phone>
      <SendArrow x={lerp(380, 700, fly)} y={lerp(300, 250, fly) - Math.sin(fly * Math.PI) * 110} s={(t > eS + 0.15 ? 1 : 0) * (1 - seg(fly, 0.9, 1))} rot={-10} />
      <Friend x={830} y={270} s={popIn(t - 0.25)} t={t} />
      <g transform={`translate(540 ${lerp(1300, 760, dash)})`}>
        <path d="M -470 -170 Q -470 -210 -430 -210 L 430 -210 Q 470 -210 470 -170 L 470 170 L -470 170 Z" fill="#2B2F3A" stroke={INK} strokeWidth={10} />
        <circle cx={-200} cy={-20} r={140} fill="#1A1D22" stroke="#6E727B" strokeWidth={8} />
        {Array.from({length: 9}, (_, i) => <path key={i} transform={`translate(-200 -20) rotate(${-120 + i * 30})`} d="M 0 -120 L 0 -100" stroke="#fff" strokeWidth={6} />)}
        <path transform="translate(-200 -20) rotate(-100)" d="M -5 0 L 0 -104 L 5 0 Z" fill={RED} />
        <Gauge x={200} y={-20} r={140} v={v} light={light} />
        {light > 0 && <circle cx={200} cy={30} r={70} fill="#FFB52E" opacity={0.18 * light} />}
      </g>
    </Scene>
  );
};

// ================================================================== 16 — the ending: back to the frame-0 drawing at full board size; the loop board takes over in the last 0.4 s
const B16: React.FC<BoardProps> = ({t}) => <HookBoard t={t} hk={0} />;

export const BOARDS_26: React.FC<BoardProps>[] = [B16, B1, B2, B3, B4, B5, B6, B7, B8, B9 as React.FC<BoardProps>, B10, B11, B12, B13, B14, B15, B16];
export {B9};
