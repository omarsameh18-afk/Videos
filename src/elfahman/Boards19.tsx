// The boards of الفهمان #19 "لو النت وقع عن الدنيا أسبوع". NO generated pictures: حمادة and the neighbours are the SAME code drawings as
// videos #17/#18 (imported from Boards17: `Hamada` with its face states, `Person` old / track / cap, recoloured with `tc`/`pc` where the
// same drawing appears twice); the mother is خالتي سعاد from #18 (`Suad`) with a beige headscarf. The little brother, the waiter, the
// cashier's counter and every object (globe, wifi icons, phone, chat, router, map pin, card machine, cash, office, loading circles, dinner
// table, bank, newspapers, ahwa, sea, cables, Alexandria, maps, ships, satellite) are drawn here in code. No brands, no logos.
// Board space: x 0..1080, y 0..1200 (shown 1:1 inside the wall board). The bottom centre (x ~300..780, y > ~860) sits behind الفهمان's head,
// so nothing important goes there.
import React from 'react';
import {clamp, easeIn, easeInOut, easeOut, lerp, popIn, rand, seg, wobble} from './lib/anim';
import {Scene} from './Boards14';
import {B12 as QBoard, Clock, Cross, DayPill, Glow, Hamada, Person, T, YEL, RED, GREEN, INK, stampK, Face} from './Boards17';
import {Suad} from './Boards18';
import WORDS from './videos/internet.words.json';

export type BoardProps = {t: number; d: number; b0: number};
const W = 1080, H = 1200;
const SEA = '#2F7FC0', SEA_D = '#1D5C93', WIFI = '#7FE3FF';
const ar = (n: number | string) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const words = WORDS as {w: string; s: number; e: number; sent: number}[];
export const wi = (i: number) => words[i].s;

// ------------------------------------------------------------------ small parts
// a wifi symbol: dot + 3 arcs; lv = how many arcs are lit (0..3, fractional = the outer arc fading), c = lit colour
const Wifi: React.FC<{x: number; y: number; s: number; lv?: number; c?: string; off?: string; glow?: number; rot?: number}> = ({x, y, s, lv = 3, c = WIFI, off = '#3A4660', glow = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0 && <circle cx={0} cy={-40} r={92} fill={c} opacity={0.18 * glow} />}
    {[1, 2, 3].map((k) => {
      const r = 26 + k * 26, a = clamp(lv - (k - 1));
      return <path key={k} d={`M ${-r * 0.74} ${-r * 0.68} A ${r} ${r} 0 0 1 ${r * 0.74} ${-r * 0.68}`} fill="none" stroke={a > 0.02 ? c : off} strokeWidth={15} strokeLinecap="round" opacity={a > 0.02 ? 0.35 + 0.65 * a : 0.55}
        style={{}} />;
    })}
    <circle cx={0} cy={-4} r={12} fill={lv > 0.02 ? c : off} />
  </g>
);
// the big red "no internet" sign: red arcs + a slash
const WifiOff: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill="#fff" stroke={INK} strokeWidth={12} />
    <g transform="translate(0 52)">
      {[1, 2, 3].map((k) => { const r = 26 + k * 30; return <path key={k} d={`M ${-r * 0.74} ${-r * 0.68} A ${r} ${r} 0 0 1 ${r * 0.74} ${-r * 0.68}`} fill="none" stroke={RED} strokeWidth={20} strokeLinecap="round" />; })}
      <circle cx={0} cy={-6} r={15} fill={RED} />
    </g>
    <line x1={-100} y1={-100} x2={100} y2={100} stroke="#fff" strokeWidth={40} strokeLinecap="round" />
    <line x1={-100} y1={-100} x2={100} y2={100} stroke={RED} strokeWidth={22} strokeLinecap="round" />
  </g>
));
// a loading circle (spins)
export const Spinner: React.FC<{x: number; y: number; r: number; t: number; c?: string; sp?: number}> = ({x, y, r, t, c = '#2F9BFF', sp = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 360 * sp})`}>
    <circle r={r} fill="none" stroke="#D5DCE3" strokeWidth={r * 0.26} />
    <circle r={r} fill="none" stroke={c} strokeWidth={r * 0.26} strokeDasharray={`${r * 1.9} ${r * 6.3}`} strokeLinecap="round" />
  </g>
);
const MapPin: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = '#9AA3AD'}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 60 Q -50 0 -50 -40 A 50 50 0 1 1 50 -40 Q 50 0 0 60 Z" fill={c} stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={-40} r={18} fill="#fff" stroke={INK} strokeWidth={4} />
  </g>
));
// a plain smartphone; children are drawn in screen coordinates (0,0 = top-left of the screen, sw x sh)
const BigPhone: React.FC<{x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode; id: string}> = ({x, y, w, h, rot = 0, children, id}) => {
  const sw = w - 36, sh = h - 80;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.12} fill="#000" opacity={0.25} transform="translate(12 14)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.12} fill="#2A2A2E" stroke={INK} strokeWidth={10} />
      <clipPath id={`ph-${id}`}><rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={w * 0.05} /></clipPath>
      <g clipPath={`url(#ph-${id})`}><g transform={`translate(${-sw / 2} ${-sh / 2})`}>{children}</g></g>
      <rect x={-w * 0.13} y={-h / 2 + 14} width={w * 0.26} height={14} rx={7} fill="#555" />
    </g>
  );
};
const Sun: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={-30} x2={0} y2={-44} stroke="#F2A20C" strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
    <circle r={22} fill="#FFC83A" stroke={INK} strokeWidth={4} />
  </g>
);
const Tick: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = '#8C969E'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M -14 0 L -4 10 L 16 -12" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
// the mother's face as a round chat avatar (خالتي سعاد's drawing, beige scarf)
const MomAvatar: React.FC<{x: number; y: number; r: number; t: number; id: string}> = ({x, y, r, t, id}) => (
  <g>
    <clipPath id={`av-${id}`}><circle cx={x} cy={y} r={r} /></clipPath>
    <circle cx={x} cy={y} r={r} fill="#F6E7C8" />
    <g clipPath={`url(#av-${id})`}><g transform={`translate(${x - r} ${y - r}) scale(${(2 * r) / 200})`}><g transform="translate(-50 -16)"><Suad x={150} y={0} h={700} t={t} reach={0} scarf="#D9C29A" /></g></g></g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={5} />
  </g>
);
const Strip: React.FC<{x: number; y: number; n: number; on: number[]; s?: number; bw?: number}> = ({x, y, n, on, s = 1, bw = 108}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-(n * bw) / 2 - 22} y={-74} width={n * bw + 44} height={148} rx={22} fill="#000" opacity={0.25} transform="translate(8 10)" />
    <rect x={-(n * bw) / 2 - 22} y={-74} width={n * bw + 44} height={148} rx={22} fill="#fff" stroke={INK} strokeWidth={8} />
    {Array.from({length: n}, (_, i) => {
      const cx = (n * bw) / 2 - bw / 2 - i * bw, f = clamp(on[i] ?? 0);
      return <g key={i}>
        <rect x={cx - bw / 2 + 8} y={-56} width={bw - 16} height={112} rx={12} fill={RED} stroke={INK} strokeWidth={6} opacity={0.14 + 0.86 * f} />
        <T x={cx} y={4} size={60} color={f > 0.5 ? '#fff' : INK}>{ar(i + 1)}</T>
      </g>;
    })}
  </g>
);
const Stars: React.FC<{t: number; n?: number; h?: number}> = ({t, n = 40, h = 1100}) => (
  <g>{Array.from({length: n}, (_, i) => <circle key={i} cx={rand(i + 3) * W} cy={rand(i + 77) * h} r={1.5 + rand(i + 9) * 2.5} fill="#fff" opacity={0.3 + 0.25 * Math.sin(t * 2 + i)} />)}</g>
);

// ------------------------------------------------------------------ the little brother (code-drawn: ~16, slim, curly black hair like حمادة, plain green t-shirt)
// Basis 300 x 800 (taller and slimmer than حمادة's 300 x 700): head centre (150,112), feet at y 790. x = centre, y = top, h = height.
const Teen: React.FC<{x: number; y: number; h: number; t: number; face?: 'smile' | 'shy' | 'proud'}> = ({x, y, h, t, face = 'smile'}) => {
  const k = h / 800, SK = '#C68B5B';
  const arm = (sx: number, tx: number, ty: number) => <g>
    <path d={`M ${sx} 232 Q ${(sx + tx) / 2 + (sx < 150 ? -14 : 14)} ${(232 + ty) / 2} ${tx} ${ty}`} stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
    <path d={`M ${sx} 232 Q ${(sx + tx) / 2 + (sx < 150 ? -14 : 14)} ${(232 + ty) / 2} ${tx} ${ty}`} stroke={SK} strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d={`M ${sx} 232 L ${sx + (tx - sx) * 0.3} ${232 + (ty - 232) * 0.3}`} stroke="#3BA55C" strokeWidth={30} strokeLinecap="round" />
    <circle cx={tx} cy={ty} r={15} fill={SK} stroke={INK} strokeWidth={4} /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-150 0)`}>
      {/* legs: jeans + sneakers */}
      {[-1, 1].map((s) => <g key={s}><rect x={150 + s * 26 - 20} y={520} width={40} height={250} rx={12} fill="#3B5A86" stroke={INK} strokeWidth={5} />
        <path d={`M ${150 + s * 26 - 26} 768 h 52 q 14 0 14 12 v 10 h -66 Z`} fill="#fff" stroke={INK} strokeWidth={5} /></g>)}
      {/* slim body: plain green t-shirt */}
      <rect x={134} y={188} width={32} height={30} fill={SK} stroke={INK} strokeWidth={4.5} />
      <path d="M 96 222 Q 150 204 204 222 L 210 530 L 90 530 Z" fill="#3BA55C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 126 212 Q 150 234 174 212" fill="none" stroke={INK} strokeWidth={4} />
      {arm(98, 80, 470)}{arm(202, 220, 470)}
      {/* head: young face, curly black hair like his brother */}
      <ellipse cx={88} cy={118} rx={11} ry={16} fill={SK} stroke={INK} strokeWidth={4.5} /><ellipse cx={212} cy={118} rx={11} ry={16} fill={SK} stroke={INK} strokeWidth={4.5} />
      <ellipse cx={150} cy={116} rx={62} ry={72} fill={SK} stroke={INK} strokeWidth={5.5} />
      {[[96, 80, 18], [106, 58, 19], [128, 44, 20], [152, 40, 20], [176, 44, 20], [196, 58, 19], [206, 80, 17], [140, 60, 14], [166, 62, 14]]
        .map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#16110E" stroke={INK} strokeWidth={3.5} />)}
      {[126, 174].map((ex) => <g key={ex}><ellipse cx={ex} cy={118} rx={6.5} ry={8} fill={INK} /><circle cx={ex - 2} cy={115} r={2} fill="#fff" /></g>)}
      <path d="M 112 98 Q 126 92 140 98 M 160 98 Q 174 92 188 98" stroke="#16110E" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={face === 'proud' ? 'M 128 152 Q 150 172 172 152' : 'M 132 154 Q 150 166 168 154'} stroke={INK} strokeWidth={5} fill={face === 'proud' ? '#7a2a20' : 'none'} strokeLinecap="round" />
      <ellipse cx={112} cy={140} rx={10} ry={6} fill="#E07A5F" opacity={face === 'shy' ? 0.55 : 0.25} /><ellipse cx={188} cy={140} rx={10} ry={6} fill="#E07A5F" opacity={face === 'shy' ? 0.55 : 0.25} />
      {void t}
    </g>
  );
};

// ------------------------------------------------------------------ the ahwa waiter (code-drawn: white shirt, black vest, tray of tea glasses)
const TeaGlass: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -14 -40 L 14 -40 L 10 0 L -10 0 Z" fill="#C0571E" stroke={INK} strokeWidth={4} opacity={0.95} />
    <path d="M -14 -40 L 14 -40 L 13 -30 L -13 -30 Z" fill="#F0D9B0" opacity={0.7} />
    <ellipse cx={0} cy={2} rx={14} ry={4} fill="#E8E2D6" stroke={INK} strokeWidth={3} />
  </g>
);
const Waiter: React.FC<{x: number; y: number; h: number; t: number; walk?: number}> = ({x, y, h, t, walk = 0}) => {
  const k = h / 700, SK = '#B07A52';
  const sw = Math.sin(t * 9) * walk;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(-150 0)`}>
      {[-1, 1].map((s) => <g key={s} transform={`rotate(${s * sw * 10} 150 440)`}><rect x={150 + s * 34 - 24} y={430} width={48} height={225} rx={14} fill="#2A2A30" stroke={INK} strokeWidth={5} />
        <path d={`M ${150 + s * 34 - 30} 652 h 60 q 12 0 12 12 v 8 h -72 Z`} fill="#111" stroke={INK} strokeWidth={5} /></g>)}
      <path d="M 82 196 Q 150 176 218 196 L 228 440 L 72 440 Z" fill="#FAFAF6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 82 200 L 130 200 L 150 300 L 170 200 L 218 200 L 228 440 L 72 440 Z" fill="#1E1E22" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[300, 350, 400].map((by) => <circle key={by} cx={150} cy={by} r={6} fill="#C9C9C9" />)}
      <path d="M 136 196 L 150 216 L 164 196" fill="none" stroke={INK} strokeWidth={4} />
      {/* left arm down with a towel, right arm up holding the tray */}
      <path d="M 86 214 Q 50 320 72 430" stroke={INK} strokeWidth={38} fill="none" strokeLinecap="round" /><path d="M 86 214 Q 50 320 72 430" stroke="#FAFAF6" strokeWidth={30} fill="none" strokeLinecap="round" />
      <circle cx={72} cy={430} r={17} fill={SK} stroke={INK} strokeWidth={4} /><rect x={56} y={430} width={34} height={60} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
      <path d="M 214 214 Q 290 200 286 110" stroke={INK} strokeWidth={38} fill="none" strokeLinecap="round" /><path d="M 214 214 Q 290 200 286 110" stroke="#FAFAF6" strokeWidth={30} fill="none" strokeLinecap="round" />
      <circle cx={286} cy={104} r={17} fill={SK} stroke={INK} strokeWidth={4} />
      <g transform={`translate(286 ${86 + Math.sin(t * 9) * 2 * walk})`}>
        <ellipse cx={0} cy={0} rx={110} ry={18} fill="#D9D9D9" stroke={INK} strokeWidth={6} />
        {[-70, -24, 22, 68].map((gx) => <TeaGlass key={gx} x={gx} y={-6} s={1.05} />)}
      </g>
      {/* head: neat short hair, small mustache, friendly */}
      <rect x={132} y={150} width={36} height={40} fill={SK} stroke={INK} strokeWidth={4.5} />
      <ellipse cx={150} cy={104} rx={64} ry={70} fill={SK} stroke={INK} strokeWidth={5.5} />
      <path d="M 86 96 Q 88 32 150 30 Q 212 32 214 96 Q 196 62 150 62 Q 104 62 86 96 Z" fill="#3A3A3A" stroke={INK} strokeWidth={4.5} />
      {[126, 174].map((ex) => <circle key={ex} cx={ex} cy={102} r={6} fill={INK} />)}
      <path d="M 128 136 Q 150 128 172 136 Q 150 144 128 136 Z" fill="#2A2A2A" />
      <path d="M 132 150 Q 150 162 168 150" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ================================================================== 1 — hook (frame 0 = the last frame): a big globe covered with glowing wifi signals. From frame 1 they
// flicker and by 1.2 s they go out one by one around the globe; a big red "no wifi" sign pops on "وقع"; the globe dims on "الدنيا كلها";
// a 7-day strip slides in on "أسبوع". The loop board runs this with t = t_abs - END (t < 0 => every signal lit and still = frame 0).
const GC: [number, number] = [540, 590];
const GR = 250;
// wifi icons: on the globe and on a ring around it; `off` = when it goes out (in angle order around the globe)
const SIGS = (() => {
  const out: {x: number; y: number; s: number; rot: number; off: number}[] = [];
  const ring = [-150, -120, -90, -60, -30, 0, 30, 150, 180];
  ring.forEach((a, i) => {
    const r = GR + 120, rad = (a * Math.PI) / 180;
    out.push({x: GC[0] + r * Math.cos(rad), y: GC[1] + r * Math.sin(rad), s: 0.95, rot: a + 90, off: 0});
    void i;
  });
  [[-120, -70], [20, -110], [110, -20], [-60, 70], [60, 110], [-150, 10]].forEach(([dx, dy]) => out.push({x: GC[0] + dx, y: GC[1] + dy + 30, s: 0.62, rot: 0, off: 0}));
  // go out one by one around the whole globe: by angle (clockwise from the left)
  const order = out.map((p, i) => [Math.atan2(p.y - GC[1], p.x - GC[0]), i] as [number, number]).sort((a, b) => a[0] - b[0]);
  order.forEach(([, i], k) => { out[i].off = 0.22 + (k / (order.length - 1)) * 0.98; });
  return out;
})();
const NetGlobe: React.FC<{t: number; dim: number}> = ({t, dim}) => (
  <g>
    <Glow x={GC[0]} y={GC[1]} r={GR * 2.1} o={1 - dim * 0.9} id="n1g" c="#7FD8FF" />
    <g transform={`translate(${GC[0]} ${GC[1]}) rotate(${t > 0 ? Math.sin(t * 0.8) * 3 : 0})`}>
      <circle r={GR} fill={dim > 0.5 ? '#3A4250' : '#3F8FE0'} stroke={INK} strokeWidth={14} />
      <g fill={dim > 0.5 ? '#262C36' : '#5CC36A'} stroke={INK} strokeWidth={9} strokeLinejoin="round">
        <path d="M -190 -120 Q -120 -190 -40 -170 Q 0 -120 -50 -80 Q -60 -20 -120 -10 Q -170 -40 -200 -60 Z" />
        <path d="M 20 -60 Q 110 -110 190 -60 Q 220 20 160 60 Q 120 150 60 190 Q 30 120 40 60 Q -10 20 20 -60 Z" />
        <path d="M -150 60 Q -100 40 -60 90 Q -70 160 -130 170 Q -170 120 -150 60 Z" />
      </g>
      {/* grid lines */}
      <g fill="none" stroke="#fff" strokeWidth={3} opacity={0.25}><ellipse rx={GR} ry={GR * 0.35} /><ellipse rx={GR * 0.4} ry={GR} /><line x1={-GR} y1={0} x2={GR} y2={0} /></g>
      {dim > 0 && dim < 1 && <circle r={GR} fill="#000" opacity={dim * 0.35} />}
    </g>
    {/* network lines between the signals (go dark with them) */}
    {SIGS.slice(0, 9).map((p, i) => { const q = SIGS[9 + (i % 6)]; const on = t < p.off; return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={on ? WIFI : '#3A4660'} strokeWidth={4} strokeDasharray="10 12" strokeDashoffset={t > 0 ? -t * 120 : 0} opacity={on ? 0.55 : 0.25} />; })}
    {SIGS.map((p, i) => {
      // fade out over 0.14 s (outer arc first); before that they flicker from frame 1 (t > 0); t < 0 (loop) = steady, fully lit
      const lv = t <= 0 ? 3 : t < p.off ? 3 * (0.72 + 0.28 * Math.abs(Math.sin(t * 38 + i * 2.1))) * (rand(i + Math.floor(t * 20)) > 0.12 ? 1 : 0.45) : 3 * (1 - clamp((t - p.off) / 0.14));
      return <Wifi key={i} x={p.x} y={p.y} s={p.s} rot={p.rot} lv={lv} glow={lv / 3} />;
    })}
  </g>
);
export const B1: React.FC<BoardProps> = ({t}) => {
  const eQ = wi(2), eD = wi(4), eA = wi(6);
  const dim = t < 0 ? 0 : seg(t, eD, eD + 0.5);
  const strip = t < eA ? 0 : easeOut(seg(t, eA, eA + 0.35));
  return (
    <Scene bg="radial-gradient(ellipse at 50% 48%,#1E3C6E 0%,#132546 60%,#0B1730 100%)">
      <Stars t={t} />
      <NetGlobe t={t} dim={dim} />
      {t > 0 && <WifiOff x={GC[0]} y={GC[1]} s={popIn(t - eQ, 0.3) * 1.18} />}
      {strip > 0 && <Strip x={lerp(1500, 540, strip)} y={112} s={0.8} n={7} bw={118} on={Array.from({length: 7}, (_, i) => popIn(t - eA - 0.25 - i * 0.07, 0.2))} />}
    </Scene>
  );
};

// ================================================================== 2 — حمادة in bed, sleepy, holding a BIG phone: a chat with "ماما", the bubble "صباح الخير ☀" pops on "بعت"
// with ONE grey tick that never becomes two; the tick pulses on "صح واحدة".
export const B2: React.FC<BoardProps> = ({t, b0}) => {
  const eB = wi(11) - b0, eS = wi(16) - b0;
  const bub = popIn(t - eB - 0.1, 0.3);
  const pulse = t > eS ? 1 + 0.45 * Math.abs(Math.sin((t - eS) * 7)) * Math.exp(-(t - eS) * 0.6) : 1;
  const face: Face = t < eS ? 'sleepy' : 'confused';
  const hx = 250, hy = 330, hh = 760;
  return (
    <Scene bg="linear-gradient(180deg,#FCE9CC 0%,#F2D3A6 100%)">
      {/* window: morning */}
      <g transform="translate(60 60)"><rect width={260} height={230} fill="#FFE0A6" stroke={INK} strokeWidth={10} /><circle cx={170} cy={170} r={46} fill="#FFC03A" />
        <line x1={130} y1={0} x2={130} y2={230} stroke={INK} strokeWidth={8} /><line x1={0} y1={115} x2={260} y2={115} stroke={INK} strokeWidth={8} /></g>
      {/* headboard + pillow */}
      <rect x={20} y={300} width={460} height={420} rx={40} fill="#A9744A" stroke={INK} strokeWidth={10} />
      <ellipse cx={250} cy={420} rx={170} ry={60} fill="#fff" stroke={INK} strokeWidth={8} />
      <Hamada x={hx} y={hy} h={hh} t={t} face={face} id="n2h" legsHidden r={{tx: 430, ty: 330}} l={{tx: 120, ty: 420, bend: -1}} />
      {/* blanket */}
      <path d="M -20 800 Q 250 740 560 800 L 560 1220 L -20 1220 Z" fill="#6FA8DC" stroke={INK} strokeWidth={10} />
      {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${20 + i * 110} 830 q 30 30 0 60 q -30 30 0 60`} stroke="#9CC6EC" strokeWidth={8} fill="none" />)}
      {t < eS + 0.2 && <g opacity={0.8}>{[0, 1, 2].map((i) => { const p = ((t * 0.6 + i / 3) % 1); return <T key={i} x={170 + i * 30} y={300 - p * 120} size={44 + i * 10} color="#6B6B8A" o={1 - p}>z</T>; })}</g>}
      {/* the BIG phone: generic green chat app, no name */}
      <BigPhone x={770} y={470} w={460} h={800} rot={4} id="n2">
        <rect x={0} y={0} width={424} height={720} fill="#EFE6D8" />
        {Array.from({length: 18}, (_, i) => <circle key={i} cx={rand(i + 4) * 424} cy={130 + rand(i + 40) * 580} r={6} fill="#E2D6C2" />)}
        <rect x={0} y={0} width={424} height={120} fill="#2FA866" />
        <MomAvatar x={330} y={62} r={40} t={t} id="n2a" />
        <T x={230} y={62} size={52} color="#fff">ماما</T>
        <path d="M 40 40 L 20 62 L 40 84" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
        {bub > 0 && <g transform={`translate(396 260) scale(${bub})`}>
          <path d="M -366 -70 Q -366 -100 -336 -100 L -6 -100 Q 20 -100 20 -70 L 20 60 Q 20 80 30 96 Q 0 90 -20 80 L -336 80 Q -366 80 -366 50 Z" fill="#D8F7C6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <T x={-140} y={-30} size={50} color={INK}>صباح الخير</T>
          <Sun x={-318} y={-30} s={0.85} />
          <T x={-230} y={46} size={30} color="#6E7A72" ltr>{'٨:٠٠'}</T>
          <g transform={`translate(-60 46) scale(${pulse})`}>
            {t > eS && <circle r={30} fill={RED} opacity={0.18 * (pulse - 1) * 2.2} />}
            <Tick x={0} y={0} s={1.6} c="#8C969E" />
          </g>
        </g>}
      </BigPhone>
    </Scene>
  );
};

// ================================================================== 3 — حمادة next to a plain router: on "يطفيه ويشغله" he presses its button again and again (faster), the lights
// blink, a counter in the corner counts up to "١٠"; his face gets more annoyed each time.
const Router: React.FC<{x: number; y: number; on: number; t: number; press: number}> = ({x, y, on, t, press}) => (
  <g transform={`translate(${x} ${y})`}>
    {[-120, 0, 120].map((ax, i) => <g key={i} transform={`rotate(${(i - 1) * 12} ${ax} -60)`}><rect x={ax - 12} y={-260} width={24} height={210} rx={12} fill="#3A3F48" stroke={INK} strokeWidth={7} /></g>)}
    <rect x={-210} y={-70} width={420} height={150} rx={26} fill="#000" opacity={0.25} transform="translate(10 12)" />
    <rect x={-210} y={-70} width={420} height={150} rx={26} fill="#F4F5F7" stroke={INK} strokeWidth={10} />
    <rect x={-210} y={30} width={420} height={50} rx={20} fill="#DDE1E6" stroke={INK} strokeWidth={8} />
    {/* lights: power, wifi, the internet light (red = no internet) */}
    {[-60, 10, 80, 150].map((lx, i) => {
      const lit = on > 0.5 && (i === 0 || (i < 3 ? Math.sin(t * (14 + i * 5)) > -0.2 : true));
      const c = i === 3 ? (on > 0.5 ? RED : '#7A3030') : lit ? GREEN : '#5C6470';
      return <g key={i}>{lit && <circle cx={lx} cy={-12} r={26} fill={c} opacity={0.3} />}<circle cx={lx} cy={-12} r={13} fill={c} stroke={INK} strokeWidth={4} /></g>;
    })}
    {/* the power button (left end) */}
    <g transform={`translate(-150 -12) scale(${1 - 0.18 * press})`}>
      <circle r={34} fill="#E9ECEF" stroke={INK} strokeWidth={7} />
      <path d="M -14 -10 A 18 18 0 1 0 14 -10" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /><line x1={0} y1={-22} x2={0} y2={-2} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  </g>
);
export const B3: React.FC<BoardProps> = ({t, b0}) => {
  const eR = wi(21) - b0, eY = wi(23) - b0, eEnd = wi(26) - b0 + 0.5;
  // 10 presses from "يطفيه" to the end of "مرات", getting faster (gaps shrink)
  const n = 10, span = eEnd - eY;
  const presses = Array.from({length: n}, (_, i) => eY + span * (1 - Math.pow(1 - i / (n - 1), 1.6)) * 0.98);
  const done = presses.filter((p) => t >= p).length;
  const last = done ? presses[done - 1] : -9;
  const press = t - last < 0.1 ? 1 : 0;
  const on = done === 0 ? 1 : (done % 2 === 1 ? (t - last < 0.25 ? 0 : 1) : 1);
  const face: Face = t < eR ? 'neutral' : done < 3 ? 'confused' : 'annoyed';
  const hx = 330, hy = 280, hh = 820;
  const rA = t >= eY ? {tx: 400 + (press ? 6 : -10), ty: press ? 372 : 330} : t > eR - 0.3 ? {tx: 360, ty: 250} : {tx: 228, ty: 432};
  const cnt = popIn(t - eY, 0.25);
  return (
    <Scene bg="linear-gradient(180deg,#E3EEF7 0%,#C9DCEB 100%)">
      {/* living room wall: a shelf + a socket */}
      <rect x={0} y={760} width={W} height={440} fill="#D7C2A3" />
      <rect x={560} y={150} width={360} height={24} rx={6} fill="#A9744A" stroke={INK} strokeWidth={6} />
      {[600, 660, 720].map((bx, i) => <rect key={i} x={bx} y={70 - i * 6} width={44} height={80 + i * 6} fill={['#E5484D', '#2F86C8', '#F2B233'][i]} stroke={INK} strokeWidth={5} />)}
      {/* small table */}
      <rect x={470} y={710} width={560} height={34} rx={8} fill="#A9744A" stroke={INK} strokeWidth={8} />
      {[500, 990].map((lx) => <rect key={lx} x={lx} y={744} width={24} height={300} fill="#8A5A33" stroke={INK} strokeWidth={6} />)}
      <Router x={740} y={630} on={on} t={t} press={press} />
      {/* blink sparks on each press */}
      {press > 0 && [0, 1, 2].map((i) => <line key={i} x1={590 + Math.cos(i * 2.1) * 50} y1={618 + Math.sin(i * 2.1) * 50} x2={590 + Math.cos(i * 2.1) * 80} y2={618 + Math.sin(i * 2.1) * 80} stroke={YEL} strokeWidth={8} strokeLinecap="round" />)}
      <Hamada x={hx} y={hy} h={hh} t={t} face={face} id="n3h" r={rA} />
      {/* anger marks grow with the count */}
      {done >= 4 && <g transform={`translate(${hx + 120} ${hy + 40}) scale(${0.6 + done * 0.06})`} opacity={0.9}>
        {[0, 90, 180, 270].map((a) => <path key={a} d="M 8 -8 Q 20 -20 32 -8" stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" transform={`rotate(${a})`} />)}</g>}
      {/* the counter in the corner */}
      {cnt > 0 && <g transform={`translate(890 150) scale(${cnt * (t - last < 0.15 ? 1.12 : 1)})`}>
        <circle r={110} fill="#000" opacity={0.25} transform="translate(8 10)" />
        <circle r={110} fill="#fff" stroke={INK} strokeWidth={10} />
        <path d="M -40 -62 A 72 72 0 1 1 -66 -24" stroke={GREEN} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.0} />
        <T x={0} y={8} size={done >= 10 ? 120 : 130} color={done >= 10 ? RED : INK}>{ar(Math.max(done, 0))}</T>
      </g>}
    </Scene>
  );
};

// ================================================================== 4 — street: حمادة (still in his pajamas) holds his phone: a map with a spinning loading circle and a grey pin;
// on "يسأل الناس" he puts the phone away and asks an old man on the sidewalk, who points in two different directions with both hands.
const Street: React.FC = () => (
  <g>
    {[{x: -20, w: 260, top: 120, c: '#E7C79A'}, {x: 240, w: 220, top: 60, c: '#D9B07E'}, {x: 460, w: 300, top: 140, c: '#E2BE8E'}, {x: 760, w: 340, top: 80, c: '#D4A97A'}].map((b, bi) => {
      const cols = Math.floor((b.w - 30) / 70), rows = 6;
      return <g key={bi}><rect x={b.x} y={b.top} width={b.w} height={760 - b.top} fill={b.c} stroke={INK} strokeWidth={7} />
        {Array.from({length: rows * cols}, (_, i) => <g key={i}><rect x={b.x + 26 + (i % cols) * 70} y={b.top + 30 + Math.floor(i / cols) * 92} width={40} height={56} rx={4} fill="#8FC3E6" stroke={INK} strokeWidth={3.5} />
          <rect x={b.x + 20 + (i % cols) * 70} y={b.top + 84 + Math.floor(i / cols) * 92} width={52} height={8} fill="#A57A50" /></g>)}</g>;
    })}
    <rect x={0} y={740} width={W} height={60} fill="#B9B4AA" stroke={INK} strokeWidth={7} />
    <rect x={0} y={800} width={W} height={420} fill="#6F737A" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 240} y={960} width={130} height={20} fill="#F3F3F3" />)}
    {/* a lamp post */}
    <rect x={1000} y={240} width={18} height={510} fill="#3E4652" stroke={INK} strokeWidth={5} /><path d="M 1009 250 Q 1009 210 960 214" stroke="#3E4652" strokeWidth={14} fill="none" /><ellipse cx={952} cy={222} rx={28} ry={12} fill="#FFE27A" stroke={INK} strokeWidth={5} />
  </g>
);
const MapScreen: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={300} height={560} fill="#EEF2E6" />
    {/* blank map: grey streets, a park, the river */}
    <path d="M -10 120 L 320 200 M 80 -10 L 160 580 M -10 380 L 320 330 M 240 -10 L 200 580" stroke="#fff" strokeWidth={22} />
    <path d="M -10 120 L 320 200 M 80 -10 L 160 580 M -10 380 L 320 330 M 240 -10 L 200 580" stroke="#D2D7DC" strokeWidth={14} />
    <rect x={180} y={420} width={110} height={90} rx={14} fill="#BFE0B0" />
    <path d="M -10 520 Q 120 470 320 540" stroke="#9CCBEB" strokeWidth={34} fill="none" />
    <MapPin x={150} y={250} s={1.1} />
    <rect x={0} y={0} width={300} height={560} fill="#fff" opacity={0.35} />
    <Spinner x={150} y={300} r={58} t={t} c="#2F9BFF" sp={1.4} />
  </g>
);
export const B4: React.FC<BoardProps> = ({t, b0}) => {
  const eF = wi(29) - b0, eA = wi(32) - b0;
  const away = easeInOut(seg(t, eA - 0.1, eA + 0.35));
  const ph = popIn(t - eF + 0.25, 0.3);
  const man = popIn(t - eA + 0.15, 0.35);
  const point = easeOut(seg(t, eA + 0.25, eA + 0.6));
  const hx = 290, hy = 300, hh = 780;
  const rA = t < eA ? {tx: 330, ty: 330} : {tx: lerp(330, 236, away), ty: lerp(330, 430, away)};
  const face: Face = t < eA ? 'annoyed' : 'confused';
  const ox = 820;
  const armXY: [number, number][] = [[lerp(70, -60, point), lerp(430, 180, point)], [lerp(230, 360, point), lerp(430, 180, point)]];
  return (
    <Scene bg="linear-gradient(180deg,#9FD3F2 0%,#D7ECF8 100%)">
      <Street />
      {man > 0 && <g opacity={clamp(man)}>
        <Person x={ox} y={330} h={680} t={t} v="old" armXY={armXY} face={point > 0.5 ? 'smile' : 'smile'} />
        {point > 0.3 && <>
          <path transform={`translate(${ox - 250} 470) scale(${point})`} d="M 40 -24 L -10 -24 L -10 -50 L -60 0 L -10 50 L -10 24 L 40 24 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path transform={`translate(${ox + 250} 470) scale(${point})`} d="M -40 -24 L 10 -24 L 10 -50 L 60 0 L 10 50 L 10 24 L -40 24 Z" fill={YEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </>}
      </g>}
      <Hamada x={hx} y={hy} h={hh} t={t} face={face} id="n4h" r={rA} look={t > eA ? 0.7 : 0} />
      {t > eA + 0.5 && <T x={hx + 40} y={hy - 30} size={120} color={RED} stroke={9} s={popIn(t - eA - 0.5, 0.3)} rot={-8}>؟</T>}
      {ph > 0 && away < 1 && <g transform={`translate(${lerp(560, 420, away)} ${lerp(440, 1100, away)}) scale(${ph * lerp(1, 0.4, away)})`}>
        <BigPhone x={0} y={0} w={336} h={640} rot={6} id="n4"><MapScreen t={t} /></BigPhone>
      </g>}
    </Scene>
  );
};

// ================================================================== 5 — shop checkout: the card machine shows a big red ✗ on "مرفوض"; حمادة opens his wallet: empty. The man behind him
// pulls out a thick stack of cash on "كاش" and a small gold crown pops on his head on "ملك"; حمادة looks at his empty wallet.
const CardMachine: React.FC<{x: number; y: number; s: number; st: number; t: number}> = ({x, y, s, st, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-190} width={220} height={360} rx={30} fill="#000" opacity={0.25} transform="translate(10 12)" />
    <rect x={-110} y={-190} width={220} height={360} rx={30} fill="#3A3F48" stroke={INK} strokeWidth={9} />
    <rect x={-84} y={-160} width={168} height={130} rx={12} fill={st > 0 ? '#FFE3DE' : '#CFEFFF'} stroke={INK} strokeWidth={6} />
    {st <= 0 && [0, 1, 2].map((i) => <circle key={i} cx={-36 + i * 36} cy={-95} r={11} fill="#2F86C8" opacity={0.35 + 0.65 * (Math.floor(t * 4) % 3 === i ? 1 : 0)} />)}
    {st > 0 && <g transform={`translate(0 -95) scale(${stampK(st)})`}><path d="M -40 -40 L 40 40 M 40 -40 L -40 40" stroke={RED} strokeWidth={22} strokeLinecap="round" /></g>}
    {Array.from({length: 9}, (_, i) => <rect key={i} x={-74 + (i % 3) * 54} y={0 + Math.floor(i / 3) * 46} width={40} height={32} rx={8} fill="#E9ECEF" stroke={INK} strokeWidth={4} />)}
  </g>
);
const PlainCard: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-50} width={160} height={100} rx={14} fill="#3D7DD8" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-22} width={34} height={26} rx={5} fill="#E9C04A" stroke={INK} strokeWidth={3} />
    <rect x={-60} y={22} width={100} height={10} rx={5} fill="#BFD6F5" />
  </g>
);
const CashStack: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: 6}, (_, i) => <g key={i} transform={`rotate(${-30 + i * 12 + Math.sin(t * 6 + i) * 2})`}>
      <rect x={-34} y={-130} width={68} height={130} rx={6} fill="#8FD18C" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-66} r={18} fill="#6DB36A" stroke="#3E7A3C" strokeWidth={3} /></g>)}
  </g>
));
const Crown: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 20 L -66 -40 L -30 -8 L 0 -54 L 30 -8 L 66 -40 L 60 20 Z" fill="#FFCC33" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-66, 0, 66].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -58 : -44} r={9} fill="#E5484D" stroke={INK} strokeWidth={4} />)}
    <rect x={-60} y={12} width={120} height={16} rx={6} fill="#F2B233" stroke={INK} strokeWidth={5} />
  </g>
));
const Wallet: React.FC<{x: number; y: number; s: number; open: number; t: number}> = ({x, y, s, open, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-50} width={160} height={100} rx={12} fill="#7A4A2A" stroke={INK} strokeWidth={6} />
    {open > 0 && <g transform={`translate(0 -50) scale(1 ${open})`}><rect x={-80} y={-90} width={160} height={90} rx={12} fill="#8E5A35" stroke={INK} strokeWidth={6} /></g>}
    {open > 0.5 && <rect x={-66} y={-40} width={132} height={70} rx={8} fill="#4E2E18" />}
    {open > 0.5 && [0, 1, 2].map((i) => { const p = ((t * 0.9 + i / 3) % 1); return <circle key={i} cx={-30 + i * 30 + Math.sin(t * 4 + i) * 10} cy={-60 - p * 120} r={8 - p * 5} fill="#C9C2B4" opacity={1 - p} />; })}
  </g>
));
export const B5: React.FC<BoardProps> = ({t, b0}) => {
  const eR = wi(39) - b0, eC = wi(42) - b0, eM = wi(44) - b0, eW = wi(40) - b0;
  const cardIn = easeOut(seg(t, 0.1, 0.6));
  const wal = popIn(t - eR - 0.35, 0.3), open = easeOut(seg(t, eR + 0.5, eR + 0.8));
  const cash = popIn(t - eC + 0.05, 0.3);
  const hx = 470, hy = 330, hh = 760;
  const face: Face = t < eR ? 'neutral' : t < eW ? 'amazed' : 'worried';
  const look = t > eC - 0.2 ? -0.8 : 0;
  const rA = t < eR + 0.3 ? {tx: lerp(228, 360, cardIn), ty: lerp(432, 240, cardIn)} : {tx: 230, ty: 420};
  const cx = 160;
  return (
    <Scene bg="linear-gradient(180deg,#F6F1E7 0%,#E7DFD0 100%)">
      {/* shelves with plain boxes (no brands) */}
      {[150, 330].map((sy) => <g key={sy}><rect x={0} y={sy} width={W} height={18} fill="#A9744A" stroke={INK} strokeWidth={5} />
        {Array.from({length: 13}, (_, i) => <rect key={i} x={10 + i * 82} y={sy - 86 + (i % 3) * 10} width={62} height={86 - (i % 3) * 10} rx={6} fill={['#F2B233', '#E5484D', '#5CC36A', '#3D7DD8', '#B07CC6'][i % 5]} stroke={INK} strokeWidth={4} />)}</g>)}
      {/* the man behind حمادة (#17's man with a cap) */}
      <Person x={cx} y={400} h={680} t={t} v="cap" tc="#B5803A" laugh={t > eM ? 0.5 : 0} armXY={cash > 0 ? [[70, 430], [250, 140]] : undefined} face={t > eM ? 'laugh' : 'smile'} />
      <CashStack x={cx + 104} y={540} s={cash * 1.05} t={t} />
      {cash > 0 && <Glow x={cx + 104} y={480} r={120} c="#B6F0A0" o={0.6} id="n5c" />}
      <Crown x={cx} y={428} s={popIn(t - eM, 0.3) * 0.82} />
      {/* counter + cashier */}
      <g transform="translate(860 260)"><Person x={0} y={0} h={600} t={t} v="operator" tc="#2E9D6A" face={t > eR && t < eR + 1 ? 'shock' : 'smile'} /></g>
      <rect x={600} y={650} width={500} height={560} fill="#C98B4E" stroke={INK} strokeWidth={10} />
      <rect x={590} y={630} width={520} height={34} rx={10} fill="#A86E37" stroke={INK} strokeWidth={8} />
      <CardMachine x={760} y={480} s={0.85} st={t - eR} t={t} />
      <Hamada x={hx} y={hy} h={hh} t={t} face={face} id="n5h" r={rA} l={{tx: 40, ty: 400}} look={look} />
      {t < eR + 0.3 && cardIn > 0 && <PlainCard x={hx + (rA.tx - 150) * (hh / 700) + 30} y={hy + rA.ty * (hh / 700) - 40} s={0.85} rot={-20} />}
      <Wallet x={hx - 120} y={hy + 420} s={wal} open={open} t={t} />
    </Scene>
  );
};

// ================================================================== 6 — "اليوم التاني": the office, a row of coworkers at their desks, chins on hands, all staring at the same spinning
// loading circle; the wall clock spins fast. حمادة is one of them (same pajamas).
const Desk: React.FC<{x: number; t: number; i: number}> = ({x, t, i}) => (
  <g>
    <rect x={x - 30} y={470} width={190} height={140} rx={14} fill="#2D3138" stroke={INK} strokeWidth={8} />
    <rect x={x - 18} y={482} width={166} height={112} rx={8} fill="#E8F1FA" />
    <Spinner x={x + 65} y={538} r={34} t={t + i * 0.1} sp={1.3} />
    <rect x={x + 50} y={610} width={30} height={40} fill="#2D3138" stroke={INK} strokeWidth={5} />
  </g>
);
export const B6: React.FC<BoardProps> = ({t, b0}) => {
  const eS = wi(50) - b0;
  const sink = 0.5 + 0.5 * Math.sin(t * 1.2);
  const xs = [140, 400, 660, 920];
  return (
    <Scene bg="linear-gradient(180deg,#E9EEF2 0%,#D3DDE5 100%)">
      <rect x={0} y={640} width={W} height={560} fill="#B9C3CC" />
      <Clock x={540} y={290} r={78} t={t} speed={4} />
      {xs.map((x, i) => {
        const dx = x - 70;
        if (i === 1) return <g key={i}><Hamada x={dx} y={300} h={560} t={t} face={t > eS ? 'annoyed' : 'sleepy'} id="n6h" legsHidden sit r={{tx: 168, ty: 230 + sink * 4}} /><Desk x={x - 10} t={t} i={i} /></g>;
        const v = (['old', 'track', 'cap'] as const)[i === 0 ? 0 : i === 2 ? 1 : 2];
        const tc = ['#7FA7C9', '', '#9A6FB0', '#D98C4A'][i] || undefined;
        return <g key={i}><Person x={dx} y={330} h={520} t={t} v={v} sit tc={tc} armXY={[[70, 430], [170, 166 + sink * 4]]} face="smile" /><Desk x={x - 10} t={t} i={i} /></g>;
      })}
      {/* long desk */}
      <rect x={0} y={650} width={W} height={44} fill="#C9A47A" stroke={INK} strokeWidth={8} />
      <rect x={0} y={694} width={W} height={300} fill="#B48A5E" stroke={INK} strokeWidth={8} />
      <g opacity={0.8}>{[0, 1, 2].map((i) => <path key={i} d={`M ${120 + i * 380} 760 q 40 30 80 0`} stroke="#8A6640" strokeWidth={6} fill="none" />)}</g>
      <DayPill text="اليوم التاني" />
    </Scene>
  );
};

// ================================================================== 7 — dinner at home: حمادة with his family for the first time without phones (the phones lie in a basket on the side);
// on "أخوه الصغير طول" the little brother stands up and he is a full head taller than حمادة; حمادة looks up, surprised.
const Basket: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    {[-50, -16, 18, 52].map((px, i) => <g key={i} transform={`rotate(${(i - 1.5) * 10} ${px} 0)`}><rect x={px - 22} y={-96} width={44} height={86} rx={9} fill="#2A2A2E" stroke={INK} strokeWidth={5} /><rect x={px - 16} y={-88} width={32} height={70} rx={5} fill="#3A4250" /></g>)}
    <path d="M -96 -30 L 96 -30 L 80 60 L -80 60 Z" fill="#C8955A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-60, -20, 20, 60].map((bx) => <line key={bx} x1={bx} y1={-30} x2={bx * 0.85} y2={60} stroke="#9A6A3A" strokeWidth={5} />)}
    <path d="M -96 -2 L 96 -2 M -90 28 L 90 28" stroke="#9A6A3A" strokeWidth={5} />
  </g>
);
export const B7: React.FC<BoardProps> = ({t, b0}) => {
  const eK = wi(59) - b0, eA = wi(61) - b0, eT = wi(63) - b0;
  const up = easeInOut(seg(t, eA - 0.1, eA + 0.55));
  const hUp = easeInOut(seg(t, eA + 0.05, eA + 0.6));
  const ruler = easeOut(seg(t, eT - 0.1, eT + 0.25));
  const face: Face = t < eK ? 'happy' : t < eA ? 'neutral' : 'amazed';
  const hy = lerp(380, 270, hUp), ty = lerp(340, 120, up);
  return (
    <Scene bg="linear-gradient(180deg,#F6D9A8 0%,#E9B978 100%)">
      {/* the lamp over the table */}
      <line x1={540} y1={0} x2={540} y2={90} stroke={INK} strokeWidth={6} />
      <path d="M 470 150 L 610 150 L 580 90 L 500 90 Z" fill="#F2B233" stroke={INK} strokeWidth={7} />
      <Glow x={540} y={260} r={420} c="#FFE7A0" o={0.55} id="n7g" />
      {/* family behind the table (mother, حمادة, the little brother, father) */}
      <Suad x={150} y={330} h={560} t={t} reach={0} scarf="#D9C29A" />
      <Hamada x={400} y={hy} h={600} t={t} face={face} id="n7h" legsHidden look={t > eA ? 0.8 : 0} />
      <Teen x={640} y={ty} h={620} t={t} face={t > eA ? 'proud' : 'smile'} />
      <Person x={900} y={360} h={560} t={t} v="old" sit face={t > eT ? 'laugh' : 'smile'} laugh={t > eT ? 0.6 : 0} />
      {/* table: cloth, plates, bread, tea */}
      <rect x={20} y={690} width={1040} height={520} fill="#F3EDE2" stroke={INK} strokeWidth={10} />
      {Array.from({length: 9}, (_, i) => <rect key={i} x={40 + i * 116} y={700} width={58} height={500} fill="#E9C9C1" opacity={0.6} />)}
      <rect x={0} y={660} width={W} height={40} rx={12} fill="#B07A48" stroke={INK} strokeWidth={8} />
      {[160, 400, 640, 900].map((px, i) => <g key={i}><ellipse cx={px} cy={668} rx={86} ry={18} fill="#fff" stroke={INK} strokeWidth={6} /><ellipse cx={px} cy={664} rx={50} ry={9} fill={['#C8863E', '#9B5A2E', '#D9A441', '#B86A34'][i]} /></g>)}
      <ellipse cx={530} cy={650} rx={60} ry={20} fill="#E3B472" stroke={INK} strokeWidth={6} />
      {[270, 780].map((gx) => <TeaGlass key={gx} x={gx} y={660} s={1.2} />)}
      <Basket x={150} y={880} />
      {/* the height ruler: a dashed line from the brother's head over حمادة's */}
      {ruler > 0 && <g opacity={ruler}>
        <line x1={330} y1={hy + 40} x2={720} y2={hy + 40} stroke={INK} strokeWidth={6} strokeDasharray="16 12" />
        <line x1={560} y1={ty + 50} x2={720} y2={ty + 50} stroke={RED} strokeWidth={7} strokeDasharray="16 12" />
        <path d={`M 740 ${ty + 50} L 740 ${hy + 40}`} stroke={RED} strokeWidth={9} markerEnd="" />
        <path d={`M 724 ${ty + 74} L 740 ${ty + 50} L 756 ${ty + 74} M 724 ${hy + 16} L 740 ${hy + 40} L 756 ${hy + 16}`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>}
      {t > eA + 0.4 && <T x={340} y={hy - 30} size={110} color={YEL} stroke={9} s={popIn(t - eA - 0.4, 0.3)} rot={-10}>!</T>}
    </Scene>
  );
};

// ================================================================== 8 — "اليوم الخامس" (a little grey/tense): a long queue in front of a plain bank building; on "والناس" the board pans to a
// newspaper kiosk where people grab newspapers; the big headline shows only "النت لسه واقع" (the only words on this board).
const Bank: React.FC = () => (
  <g>
    <path d="M 300 250 L 780 250 L 540 120 Z" fill="#D8D2C4" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <circle cx={540} cy={205} r={30} fill="#E9C04A" stroke={INK} strokeWidth={6} />
    <rect x={300} y={250} width={480} height={30} fill="#C8C1B2" stroke={INK} strokeWidth={8} />
    {[340, 430, 520, 610, 700].map((cx) => <rect key={cx} x={cx} y={280} width={40} height={330} fill="#ECE7DC" stroke={INK} strokeWidth={6} />)}
    <rect x={500} y={460} width={80} height={150} fill="#5A6470" stroke={INK} strokeWidth={7} />
    <rect x={280} y={610} width={520} height={34} fill="#C8C1B2" stroke={INK} strokeWidth={8} />
  </g>
);
const Paper: React.FC<{x: number; y: number; s: number; rot?: number; big?: boolean}> = ({x, y, s, rot = 0, big = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-160} y={-210} width={320} height={420} fill="#000" opacity={0.2} transform="translate(10 12)" />
    <rect x={-160} y={-210} width={320} height={420} fill="#F7F4EC" stroke={INK} strokeWidth={8} />
    <rect x={-136} y={-188} width={272} height={20} fill="#3A3A3A" />
    {big && <rect x={-136} y={-150} width={272} height={120} fill="#fff" stroke={INK} strokeWidth={4} />}
    {!big && <rect x={-136} y={-150} width={272} height={50} fill="#9A9A9A" />}
    <rect x={-136} y={-14} width={130} height={110} fill="#C9C9C9" />
    {Array.from({length: 7}, (_, i) => <rect key={i} x={10} y={-10 + i * 18} width={126} height={8} fill="#B5B5B5" />)}
    {Array.from({length: 4}, (_, i) => <rect key={i} x={-136} y={112 + i * 18} width={272} height={8} fill="#B5B5B5" />)}
  </g>
);
export const B8: React.FC<BoardProps> = ({t, b0}) => {
  const eN = wi(69) - b0, eJ = wi(72) - b0;
  const pan = easeInOut(seg(t, eN - 0.15, eN + 0.4));
  const grab = (i: number) => easeOut(seg(t, eN + 0.4 + i * 0.25, eN + 0.75 + i * 0.25));
  const head = popIn(t - eJ + 0.1, 0.35);
  const Q: {v: 'old' | 'track' | 'cap'; tc?: string}[] = [{v: 'cap'}, {v: 'old', tc: '#9FB7C9'}, {v: 'track', tc: '#6F8D5E'}, {v: 'old'}, {v: 'cap', tc: '#8A6FA8'}, {v: 'track'}];
  return (
    <Scene bg="linear-gradient(180deg,#C7CDD3 0%,#AEB6BE 100%)">
      <g transform={`translate(${-1080 * pan} 0)`}>
        {/* the bank + the queue */}
        <rect x={0} y={640} width={2160} height={560} fill="#9EA4AA" />
        <Bank />
        {Q.map((q, i) => <Person key={i} x={180 + i * 150} y={420 + (i % 2) * 14} h={420} t={t} v={q.v} tc={q.tc} face={i % 2 ? 'smile' : 'shock'} flip={i % 2 === 1} />)}
        {Q.slice(0, 4).map((q, i) => <Person key={`b${i}`} x={60 + i * 300} y={600} h={460} t={t} v={q.v} tc={['#C96F5A', '#5A8FC9', '#C9B25A', '#7AA86A'][i]} face="shock" />)}
        <Clock x={940} y={190} r={60} t={t} speed={0.5} />
        {/* the kiosk (x 1080..2160) */}
        <g transform="translate(1080 0)">
          <rect x={120} y={180} width={840} height={470} fill="#3F7F5A" stroke={INK} strokeWidth={10} />
          <path d="M 90 180 L 990 180 L 950 100 L 130 100 Z" fill="#E5484D" stroke={INK} strokeWidth={9} />
          {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${130 + i * 140} 100 L ${200 + i * 140} 180`} stroke="#fff" strokeWidth={14} />)}
          {Array.from({length: 8}, (_, i) => <Paper key={i} x={200 + (i % 4) * 200} y={300 + Math.floor(i / 4) * 140} s={0.32} rot={(i % 3 - 1) * 4} />)}
          {[0, 1, 2].map((i) => <g key={i}>
            <Person x={260 + i * 280} y={520 - grab(i) * 20} h={480} t={t} v={(['old', 'track', 'cap'] as const)[i]} tc={['#C96F5A', '#5A8FC9', undefined][i]} arm={grab(i) > 0.5 ? 'up' : 'down'} face="shock" />
            {grab(i) > 0.5 && <Paper x={260 + i * 280} y={470} s={0.3} rot={-6 + i * 6} />}
          </g>)}
        </g>
      </g>
      {/* the big headline, held up in front */}
      {head > 0 && <g transform={`translate(540 520) scale(${head})`}>
        <Paper x={0} y={0} s={1.45} rot={-3} big />
        <g transform="rotate(-3)"><T x={0} y={-130} size={60} color={RED}>النت لسه واقع</T></g>
      </g>}
      <DayPill text="اليوم الخامس" />
    </Scene>
  );
};

// ================================================================== 9 — "اليوم السابع": a cozy, packed Egyptian ahwa at night (warm light): old men playing dominoes, a waiter with a tray of tea
// glasses, people talking and laughing, little speech bubbles ("…" and laughing faces, no words); حمادة sits down smiling on "راح القهوة";
// a small retro "٨٠s" frame on "التمانينات".
const Bubble: React.FC<{x: number; y: number; s: number; kind: 'dots' | 'laugh'; t: number}> = ({x, y, s, kind, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y + Math.sin(t * 3 + x) * 6}) scale(${s})`}>
    <path d="M -70 -46 Q -70 -70 -46 -70 L 46 -70 Q 70 -70 70 -46 L 70 18 Q 70 40 46 40 L -6 40 L -30 70 L -26 40 L -46 40 Q -70 40 -70 18 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {kind === 'dots' ? [-30, 0, 30].map((cx, i) => <circle key={cx} cx={cx} cy={-14} r={9} fill={INK} opacity={0.4 + 0.6 * (Math.floor(t * 4) % 3 === i ? 1 : 0.4)} />)
      : <g><circle cx={0} cy={-14} r={30} fill={YEL} stroke={INK} strokeWidth={4} /><path d="M -14 -22 q 6 -8 12 0 M 2 -22 q 6 -8 12 0" stroke={INK} strokeWidth={4} fill="none" /><path d="M -16 -6 Q 0 14 16 -6 Z" fill="#7a2a20" stroke={INK} strokeWidth={3} /></g>}
  </g>
));
const Domino: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><rect x={-12} y={-22} width={24} height={44} rx={4} fill="#FAFAF6" stroke={INK} strokeWidth={3} /><line x1={-12} y1={0} x2={12} y2={0} stroke={INK} strokeWidth={2} />
    <circle cx={0} cy={-11} r={3} fill={INK} /><circle cx={-5} cy={11} r={3} fill={INK} /><circle cx={5} cy={11} r={3} fill={INK} /></g>
);
const AhwaTable: React.FC<{x: number; y: number; dom?: boolean; t: number}> = ({x, y, dom = false, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-10} y={10} width={20} height={150} fill="#6A4A2E" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={0} rx={150} ry={28} fill="#E9E2D2" stroke={INK} strokeWidth={7} />
    {dom && [-70, -40, -10, 20, 50].map((dx, i) => <Domino key={i} x={dx} y={-6} rot={90 + (i % 2) * 90} />)}
    {dom && <g transform={`translate(${72 + Math.sin(t * 5) * 3} -14)`}><Domino x={0} y={0} rot={20} /></g>}
    {!dom && [-50, 40].map((gx) => <TeaGlass key={gx} x={gx} y={-6} s={1.1} />)}
  </g>
);
export const B9: React.FC<BoardProps> = ({t, b0}) => {
  const eR = wi(76) - b0, eT = wi(81) - b0, eK = wi(82) - b0;
  const hm = popIn(t - eR, 0.35);
  const retro = popIn(t - eT, 0.3);
  const wx = lerp(1150, 420, seg(t, 0, 4.2));
  return (
    <Scene bg="linear-gradient(180deg,#3B2A4A 0%,#6A3E2E 45%,#B9733A 100%)">
      {/* back wall + string lights + lanterns */}
      <rect x={0} y={180} width={W} height={520} fill="#8A4E2A" opacity={0.6} />
      {Array.from({length: 4}, (_, i) => <rect key={i} x={40 + i * 270} y={250} width={190} height={240} rx={95} fill="#2A1A2E" stroke={INK} strokeWidth={6} />)}
      <path d="M -20 150 Q 270 230 540 160 Q 810 230 1100 150" stroke={INK} strokeWidth={4} fill="none" />
      {Array.from({length: 14}, (_, i) => { const x = i * 80 + 20; const y = 150 + 50 * Math.sin((i / 13) * Math.PI * 2) * 0.6 + 34; return <g key={i}><circle cx={x} cy={y} r={20} fill="#FFD27A" opacity={0.35} /><circle cx={x} cy={y} r={10} fill={i % 3 ? '#FFD27A' : '#FF8A5A'} stroke={INK} strokeWidth={3} /></g>; })}
      <Glow x={540} y={520} r={600} c="#FFC46A" o={0.45} id="n9g" />
      {/* left table: two old men playing dominoes */}
      <Person x={130} y={430} h={500} t={t} v="old" sit face="laugh" laugh={0.4} armXY={[[70, 430], [260, 380]]} />
      <Person x={430} y={430} h={500} t={t} v="old" tc="#BFA88A" sit face="smile" flip armXY={[[70, 430], [260, 380]]} />
      <AhwaTable x={280} y={720} dom t={t} />
      {/* right table: a laughing neighbour + حمادة (sits down on "راح القهوة") */}
      <Person x={960} y={430} h={500} t={t} v="cap" tc="#4E7A9A" sit face="laugh" laugh={1} flip />
      {hm > 0 && <g opacity={clamp(hm)} transform={`translate(0 ${(1 - clamp(hm)) * 60})`}><Hamada x={720} y={420} h={520} t={t} face={t > eK ? 'laugh' : 'happy'} id="n9h" sit /></g>}
      <AhwaTable x={830} y={740} t={t} />
      {/* the waiter crossing with a tray of tea glasses */}
      <Waiter x={wx} y={260} h={540} t={t} walk={wx > 430 ? 1 : 0} />
      {/* speech bubbles: no words */}
      <Bubble x={150} y={330} s={popIn(t - 0.4, 0.3) * 0.8} kind="laugh" t={t} />
      <Bubble x={420} y={320} s={popIn(t - 1.2, 0.3) * 0.8} kind="dots" t={t} />
      <Bubble x={980} y={320} s={popIn(t - 0.8, 0.3) * 0.8} kind="laugh" t={t} />
      <Bubble x={700} y={330} s={popIn(t - eK, 0.3) * 0.8} kind="dots" t={t} />
      {/* retro 80s frame */}
      {retro > 0 && <g opacity={clamp(retro)}>
        <rect x={18} y={18} width={W - 36} height={H - 36} rx={40} fill="none" stroke="#F3E2B8" strokeWidth={26} />
        <rect x={18} y={18} width={W - 36} height={H - 36} rx={40} fill="#C9A060" opacity={0.12} />
        <g transform={`translate(910 150) rotate(8) scale(${retro})`}><rect x={-100} y={-50} width={200} height={100} rx={20} fill="#F3E2B8" stroke={INK} strokeWidth={7} /><T x={0} y={4} size={60} color="#B5452A" ltr>{'٨٠s'}</T></g>
      </g>}
      <DayPill text="اليوم السابع" dark />
    </Scene>
  );
};

// ================================================================== 10 — the mystery: the #17 dark "؟" board (big pulsing ؟; holds still in the pause except the pulse)
export const B10 = QBoard;

// ================================================================== 11 — TWIST on "فعلا": the board flashes back to light; on "مصر" a map of Egypt appears; on "ألفين وتمانية" a big calendar page
// lands in the CENTRE showing "٢٠٠٨" in big red and is held big until the next line (>= 0.8 s).
// Egypt, simplified: north coast, Sinai, the Red Sea coast, straight west and south borders (in a 480 x 440 box)
const EGYPT = 'M 0 26 L 70 10 L 150 0 L 230 12 L 300 6 L 340 18 L 372 14 L 470 4 L 450 100 L 420 168 L 396 150 L 372 70 L 352 60 L 350 110 L 380 196 L 430 300 L 480 400 L 480 440 L 0 440 Z';
const EgyptMap: React.FC<{x: number; y: number; s: number; nile?: boolean; o?: number}> = ({x, y, s, nile = true, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d={EGYPT} fill="#000" opacity={0.2} transform="translate(8 10)" />
    <path d={EGYPT} fill="#E9C27A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {nile && <path d="M 300 440 Q 290 340 270 260 Q 250 160 260 60 Q 240 30 220 14 M 260 60 Q 280 30 300 10" stroke="#3D8FD0" strokeWidth={9} fill="none" strokeLinecap="round" />}
    {nile && <><circle cx={258} cy={74} r={10} fill={RED} stroke={INK} strokeWidth={3} /><circle cx={150} cy={6} r={8} fill={INK} /></>}
  </g>
);
const CalPage: React.FC<{x: number; y: number; s: number; year: number; red: boolean}> = ({x, y, s, year, red}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-300} width={660} height={620} rx={30} fill="#000" opacity={0.25} transform="translate(12 14)" />
    <rect x={-330} y={-300} width={660} height={620} rx={30} fill="#fff" stroke={INK} strokeWidth={12} />
    <rect x={-330} y={-300} width={660} height={140} rx={30} fill={RED} stroke={INK} strokeWidth={12} />
    <T x={0} y={-226} size={80} color="#fff">سنة</T>
    {[-180, 180].map((rx) => <rect key={rx} x={rx - 16} y={-340} width={32} height={90} rx={16} fill="#ddd" stroke={INK} strokeWidth={8} />)}
    <T x={0} y={90} size={250} color={red ? RED : INK}>{ar(year)}</T>
  </g>
);
export const B11: React.FC<BoardProps> = ({t, b0}) => {
  const eF = wi(91) - b0, eM = wi(93) - b0, eY = wi(95) - b0;
  const flash = t >= eF ? clamp(1 - (t - eF) / 0.3) : 0;
  const light = t >= eF ? 1 : 0;
  const map = easeOut(seg(t, eM - 0.1, eM + 0.35));
  const land = eY + 0.12;
  const drop = seg(t, eY - 0.15, land);
  const cs = t < eY - 0.15 ? 0 : t < land ? lerp(2.2, 1, easeIn(drop)) : 1 + wobble(t - land, 3, 7) * 0.05;
  const year = t < land ? Math.round(lerp(2026, 2008, easeOut(drop))) : 2008;
  return (
    <Scene bg={light ? 'linear-gradient(180deg,#CFE8F8 0%,#9CCFEF 100%)' : 'radial-gradient(ellipse at 50% 45%,#232A3A 0%,#10141C 70%,#07090D 100%)'}>
      {(!light || t < eM) && <g opacity={light ? 0.25 * (1 - seg(t, eF, eM)) : 1}><QMark2 t={t} /></g>}
      {light > 0 && map > 0 && <g opacity={map * (t > land ? 0.55 : 1)}>
        <rect x={0} y={0} width={W} height={260} fill="#7FBDEA" opacity={0.6} />
        <EgyptMap x={540 - 230 * 2} y={160 + (1 - map) * 60} s={1.95} />
      </g>}
      {cs > 0 && <CalPage x={540} y={540} s={cs * 0.95} year={year} red={t >= land} />}
      {flash > 0 && <rect x={0} y={0} width={W} height={H} fill="#fff" opacity={flash} />}
    </Scene>
  );
};
const QMark2: React.FC<{t: number}> = ({t}) => (
  <text x={540} y={420 + 560 * 0.35} textAnchor="middle" fontFamily="Cairo" fontWeight={900} fontSize={560 * (1 + 0.06 * Math.sin(t * 5))} fill={YEL} stroke={INK} strokeWidth={34} paintOrder="stroke">؟</text>
);

// ================================================================== 12 — underwater off Alexandria (corniche skyline above the waterline, label "إسكندرية"): two thick cables on the sea floor;
// on "اتقطعوا" both snap with a small spark; on "سبعين في المية" an Egypt-shaped bar fills and 70% of it turns dark, "٧٠٪" big next to it.
const Alex: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={W} height={230} fill="#BFE3F7" />
    {Array.from({length: 14}, (_, i) => { const w = 56 + rand(i + 2) * 30, h = 60 + rand(i + 8) * 90, x = 300 + i * 56; return <rect key={i} x={x} y={200 - h} width={w} height={h} fill={['#F4EBDD', '#E7D3B6', '#D9E3EA'][i % 3]} stroke={INK} strokeWidth={4} />; })}
    {/* the old fort on the left */}
    <g transform="translate(150 200)"><rect x={-90} y={-80} width={180} height={80} fill="#E2CFA8" stroke={INK} strokeWidth={5} /><rect x={-40} y={-130} width={80} height={50} fill="#E2CFA8" stroke={INK} strokeWidth={5} />
      {[-90, -60, -30, 0, 30, 60].map((cx) => <rect key={cx} x={cx} y={-92} width={18} height={14} fill="#E2CFA8" stroke={INK} strokeWidth={3} />)}</g>
    <rect x={0} y={196} width={W} height={18} fill="#CFC6B4" stroke={INK} strokeWidth={4} />
    <path d={`M 0 230 ${Array.from({length: 19}, (_, i) => `Q ${i * 60 + 30} ${222 + 6 * Math.sin(t * 3 + i)} ${(i + 1) * 60} 230`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={6} />
  </g>
);
const CABLE = (y: number) => `M -40 ${y} C 200 ${y - 40} 380 ${y + 30} 560 ${y} S 900 ${y - 30} 1120 ${y + 10}`;
const Cable: React.FC<{y: number; cut: number; c: string; id: string}> = ({y, cut, c, id}) => {
  const gap = 70 * cut;
  return (
    <g>
      <clipPath id={`cl-${id}`}><rect x={-50} y={0} width={590 - gap} height={H} /></clipPath>
      <clipPath id={`cr-${id}`}><rect x={590 + gap} y={0} width={700} height={H} /></clipPath>
      {[`cl-${id}`, `cr-${id}`].map((cp, k) => <g key={cp} clipPath={`url(#${cp})`} transform={`rotate(${cut * (k ? 4 : -4)} ${k ? 1120 : -40} ${y})`}>
        <path d={CABLE(y)} stroke={INK} strokeWidth={44} fill="none" strokeLinecap="round" />
        <path d={CABLE(y)} stroke={c} strokeWidth={32} fill="none" strokeLinecap="round" />
        <path d={CABLE(y)} stroke="#fff" strokeWidth={6} fill="none" strokeDasharray="30 40" opacity={0.5} transform="translate(0 -8)" />
      </g>)}
    </g>
  );
};
const Fish: React.FC<{x: number; y: number; s: number; c: string; flip?: boolean}> = ({x, y, s, c, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M -40 0 Q 0 -30 40 0 Q 0 30 -40 0 Z M 40 0 L 66 -20 L 66 20 Z" fill={c} stroke={INK} strokeWidth={4} /><circle cx={-20} cy={-4} r={4} fill={INK} /></g>
);
const EG_BAR = 'M 0 26 L 70 10 L 150 0 L 230 12 L 300 6 L 340 18 L 372 14 L 470 4 L 450 100 L 420 168 L 396 150 L 372 70 L 352 60 L 350 110 L 380 196 L 430 300 L 480 400 L 480 440 L 0 440 Z';
export const B12: React.FC<BoardProps> = ({t, b0}) => {
  const eC = wi(102) - b0, eS = wi(104) - b0;
  const cut = easeOut(seg(t, eC, eC + 0.25));
  const spark = t > eC && t < eC + 0.6 ? 1 - (t - eC) / 0.6 : 0;
  const bar = easeOut(seg(t, eS - 0.6, eS - 0.05)); // the card appears after the snap has been seen
  const dark = easeInOut(seg(t, eS, eS + 0.7));
  const pct = popIn(t - eS - 0.15, 0.35);
  return (
    <Scene bg="linear-gradient(180deg,#5BB0E6 0%,#2F7FC0 40%,#1D5C93 100%)">
      <Alex t={t} />
      <g transform="translate(170 300)"><rect x={-140} y={-46} width={280} height={92} rx={46} fill={YEL} stroke={INK} strokeWidth={7} /><T x={0} y={4} size={56} color={INK}>إسكندرية</T></g>
      {/* light rays + bubbles + fish */}
      {[200, 520, 840].map((x, i) => <path key={i} d={`M ${x - 40} 230 L ${x + 40} 230 L ${x + 160} 900 L ${x - 60} 900 Z`} fill="#fff" opacity={0.06} />)}
      <Fish x={(t * 60) % 1300 - 100} y={420} s={1} c="#F2B233" />
      <Fish x={1180 - ((t * 45 + 400) % 1300)} y={540} s={0.8} c="#F27A5A" flip />
      {Array.from({length: 10}, (_, i) => { const p = ((t * 0.35 + rand(i)) % 1); return <circle key={i} cx={80 + rand(i + 5) * 920 + Math.sin(t * 2 + i) * 8} cy={980 - p * 740} r={5 + rand(i + 9) * 8} fill="none" stroke="#CFEFFF" strokeWidth={3} opacity={0.7} />; })}
      {/* sea floor + the two cables */}
      <path d="M 0 760 Q 270 720 540 760 T 1080 750 L 1080 1200 L 0 1200 Z" fill="#D9C08A" stroke={INK} strokeWidth={7} />
      <Cable y={640} cut={cut} c="#3A3F48" id="c1" />
      <Cable y={720} cut={cut} c="#4A4F5A" id="c2" />
      {spark > 0 && [640, 720].map((cy) => <g key={cy} transform={`translate(590 ${cy}) scale(${0.6 + spark})`} opacity={spark}>
        {Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.8) * 60} y2={Math.sin(i * 0.8) * 60} stroke={YEL} strokeWidth={8} strokeLinecap="round" />)}
        <circle r={22} fill="#FFF6B0" /></g>)}
      {/* the Egypt-shaped bar: fills, then 70% of it turns dark */}
      {bar > 0 && <g transform={`translate(110 330) scale(${0.95 * popIn(t - eS + 0.6, 0.3)})`}>
        <rect x={-30} y={-30} width={940} height={520} rx={30} fill="#fff" opacity={0.92} stroke={INK} strokeWidth={8} />
        <clipPath id="egb"><path d={EG_BAR} /></clipPath>
        <path d={EG_BAR} fill="#E3E8EC" />
        <g clipPath="url(#egb)">
          <rect x={0} y={440 - 440 * bar} width={480} height={440 * bar} fill={GREEN} />
          <rect x={0} y={0} width={480} height={440 * 0.7 * dark} fill="#2B2F38" />
        </g>
        <path d={EG_BAR} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {dark > 0.9 && <line x1={-10} y1={308} x2={490} y2={308} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />}
        <T x={700} y={230} size={190} color={RED} stroke={12} s={pct}>{'٧٠٪'}</T>
      </g>}
    </Scene>
  );
};

// ================================================================== 13 — a simple map from Egypt to the Gulf and India; the broken cable glows red near Alexandria, and dark patches spread over
// the Gulf and India on "اتأثروا".
const MED = 'M -10 -10 L 430 -10 L 430 240 Q 330 300 220 282 Q 100 276 -10 312 Z';
const EGYPT_M = 'M -10 312 Q 100 276 220 282 Q 300 290 330 296 L 480 600 L 480 720 L -10 720 Z';
const RED_SEA = 'M 318 292 L 372 300 L 626 790 L 566 822 Z';
const GULF = 'M 640 330 Q 730 318 800 372 L 836 440 L 900 540 L 870 556 L 812 470 Q 750 440 700 404 Q 650 378 640 330 Z';
const ARAB_SEA = 'M 566 822 L 626 790 Q 780 770 870 556 L 900 540 L 920 600 L 986 900 L 1090 880 L 1090 1210 L 440 1210 Z';
const BENGAL = 'M 1090 380 L 1090 880 L 986 900 Q 1030 700 1090 380 Z';
const ROUTE = 'M 150 270 Q 240 262 330 290 Q 400 420 470 560 Q 540 720 600 806 Q 700 820 800 760 Q 870 700 930 640';
const Label: React.FC<{x: number; y: number; s: number; children: string}> = ({x, y, s, children}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-96} y={-38} width={192} height={76} rx={38} fill="#fff" stroke={INK} strokeWidth={6} /><T x={0} y={3} size={46} color={INK}>{children}</T></g>
));
export const B13: React.FC<BoardProps> = ({t, b0}) => {
  const eA = wi(113) - b0, eH = wi(111) - b0, eG = wi(112) - b0;
  const glow = 0.6 + 0.4 * Math.sin(t * 8);
  const draw = easeOut(seg(t, 0, 0.8));
  const sea = (d: string) => <path d={d} fill="#3D8FD0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
  return (
    <Scene bg="#E9D3A6">
      <path d={EGYPT_M} fill="#E9B86A" />
      {sea(MED)}{sea(RED_SEA)}{sea(GULF)}{sea(ARAB_SEA)}{sea(BENGAL)}
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M ${60 + ((t * 25 + i * 130) % 1000)} ${i % 2 ? 120 : 1000 + (i % 3) * 50} q 20 -10 40 0 t 40 0`} stroke="#9AD2F5" strokeWidth={5} fill="none" />)}
      {/* the cable route (dashed), the cut near Alexandria glowing red */}
      <path d={ROUTE} stroke="#fff" strokeWidth={18} fill="none" strokeDasharray="1700" strokeDashoffset={1700 * (1 - draw)} opacity={0.7} strokeLinecap="round" />
      <path d={ROUTE} stroke={RED} strokeWidth={10} fill="none" strokeDasharray="24 16" strokeDashoffset={-t * 60} />
      <circle cx={170} cy={268} r={64 * glow} fill={RED} opacity={0.35} />
      <g transform="translate(170 268)"><path d="M -26 -26 L 26 26 M 26 -26 L -26 26" stroke={RED} strokeWidth={15} strokeLinecap="round" /></g>
      <Label x={170} y={470} s={popIn(t - 0.1, 0.3)}>مصر</Label>
      {/* dark patches spread over the Gulf and India on "اتأثروا" */}
      {[[740, 430, 190, eA], [1000, 600, 220, eA + 0.2]].map(([x, y, r, tt], i) => {
        const s2 = easeOut(seg(t, tt, tt + 0.9));
        return s2 > 0 && <g key={i}>
          <circle cx={x} cy={y} r={r * s2} fill="#1E2430" opacity={0.62} />
          {s2 > 0.5 && <WifiOff x={x} y={y} s={0.36 * popIn(t - tt - 0.35, 0.3)} />}
        </g>;
      })}
      <Label x={700} y={250} s={popIn(t - eG, 0.3)}>الخليج</Label>
      <Label x={975} y={330} s={popIn(t - eH, 0.3)}>الهند</Label>
    </Scene>
  );
};

// ================================================================== 14 — calm, serious: an official desk with a plain paper and a stamp; the sea next to it is empty; a big ✗ over an outline of a ship
// on "ولا مركب".
const ShipOutline: React.FC<{x: number; y: number; s: number; dashed?: boolean; fill?: string}> = ({x, y, s, dashed = true, fill = 'none'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -200 0 L 200 0 L 160 70 L -170 70 Z" fill={fill} stroke={dashed ? '#fff' : INK} strokeWidth={9} strokeDasharray={dashed ? '20 14' : undefined} strokeLinejoin="round" />
    {[-150, -90, -30, 30].map((cx) => <rect key={cx} x={cx} y={-56} width={56} height={56} fill={fill === 'none' ? 'none' : '#C9C9C9'} stroke={dashed ? '#fff' : INK} strokeWidth={7} strokeDasharray={dashed ? '14 10' : undefined} />)}
    <rect x={110} y={-90} width={60} height={90} fill={fill === 'none' ? 'none' : '#E9E9E9'} stroke={dashed ? '#fff' : INK} strokeWidth={7} strokeDasharray={dashed ? '14 10' : undefined} />
  </g>
);
export const B14: React.FC<BoardProps> = ({t, b0}) => {
  const eQ = wi(119) - b0, eW = wi(122) - b0, eM = wi(123) - b0;
  const stamp = t - eQ;
  const handY = stamp < 0 ? -80 : stamp < 0.15 ? lerp(-80, 0, stamp / 0.15) : stamp < 0.4 ? 0 : lerp(0, -120, clamp((stamp - 0.4) / 0.3));
  return (
    <Scene bg="linear-gradient(180deg,#B8C7D3 0%,#93A6B6 100%)">
      {/* window on the empty sea (right) */}
      <rect x={520} y={70} width={520} height={560} rx={18} fill="#7FB3D9" stroke={INK} strokeWidth={10} />
      <rect x={530} y={80} width={500} height={240} fill="#CFE3F0" />
      <rect x={530} y={320} width={500} height={300} fill="#3D7DB0" />
      {Array.from({length: 5}, (_, i) => <path key={i} d={`M ${560 + ((t * 20 + i * 100) % 440)} ${360 + i * 50} q 20 -10 40 0 t 40 0`} stroke="#9AD2F5" strokeWidth={5} fill="none" />)}
      <ShipOutline x={780} y={400} s={0.8} />
      {t > eW && <Cross x={780} y={420} dt={t - eM + 0.1} r={150} />}
      <line x1={780} y1={70} x2={780} y2={630} stroke={INK} strokeWidth={8} />
      {/* the official desk (left) */}
      <rect x={0} y={640} width={W} height={560} fill="#6B4A2E" stroke={INK} strokeWidth={10} />
      <rect x={0} y={620} width={W} height={36} fill="#8A6038" stroke={INK} strokeWidth={8} />
      <g transform="translate(270 470) rotate(-4)">
        <rect x={-190} y={-250} width={380} height={480} fill="#000" opacity={0.2} transform="translate(10 12)" />
        <rect x={-190} y={-250} width={380} height={480} fill="#FBF8F0" stroke={INK} strokeWidth={8} />
        <circle cx={0} cy={-180} r={34} fill="none" stroke="#9A9A9A" strokeWidth={6} />
        {Array.from({length: 9}, (_, i) => <rect key={i} x={-150} y={-120 + i * 32} width={i % 3 === 2 ? 200 : 300} height={10} fill="#C4C4C4" />)}
        {stamp > 0.15 && <g transform={`translate(80 160) rotate(-12) scale(${stampK(stamp - 0.15)})`}><circle r={62} fill="none" stroke={RED} strokeWidth={10} /><circle r={42} fill="none" stroke={RED} strokeWidth={5} /></g>}
      </g>
      {/* the stamp */}
      <g transform={`translate(350 ${600 + handY})`}>
        <rect x={-40} y={-20} width={80} height={30} rx={6} fill="#2A2A2E" stroke={INK} strokeWidth={6} />
        <rect x={-16} y={-110} width={32} height={90} rx={10} fill="#8A5A33" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-120} r={26} fill="#8A5A33" stroke={INK} strokeWidth={6} />
      </g>
      {/* a small desk flag stand (plain) + pen */}
      <rect x={60} y={560} width={120} height={18} rx={9} fill="#3A3A3A" />
      <rect x={760} y={680} width={200} height={14} rx={7} fill="#2A2A2E" transform="rotate(-8 860 687)" />
    </Scene>
  );
};

// ================================================================== 15 — a satellite in the top corner sends a beam down; a black-and-white "satellite photo" of the sea appears; on "مركبين" it zooms in:
// two cargo ships exactly where the cables were cut, a red circle draws around them (SECOND REVEAL); on "اتحجزوا" a big padlock + chain closes on them.
const Satellite: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${-20 + Math.sin(t) * 3}) scale(${s})`}>
    {[-1, 1].map((k) => <g key={k}><rect x={k * 70 - (k > 0 ? 0 : 130)} y={-34} width={130} height={68} fill="#2F5DA8" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <line key={i} x1={k * 70 - (k > 0 ? 0 : 130) + 32 + i * 32} y1={-34} x2={k * 70 - (k > 0 ? 0 : 130) + 32 + i * 32} y2={34} stroke="#7FA7E0" strokeWidth={3} />)}</g>)}
    <rect x={-70} y={-50} width={140} height={100} rx={14} fill="#D9D9D9" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={56} r={22} fill="#BFBFBF" stroke={INK} strokeWidth={5} />
  </g>
);
const CargoShip: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -110 -24 L 90 -24 Q 130 0 90 24 L -110 24 Z" fill="#3A3A3A" stroke="#111" strokeWidth={5} />
    {[-90, -60, -30, 0, 30].map((cx, i) => <rect key={cx} x={cx} y={-16} width={26} height={32} fill={['#8A8A8A', '#B5B5B5', '#6E6E6E', '#A0A0A0', '#7A7A7A'][i]} stroke="#111" strokeWidth={3} />)}
    <rect x={62} y={-16} width={22} height={32} fill="#E5E5E5" stroke="#111" strokeWidth={3} />
    <path d={`M -110 -10 L -170 -18 M -110 10 L -170 18`} stroke="#E8E8E8" strokeWidth={4} opacity={0.6} />
  </g>
);
export const B15: React.FC<BoardProps> = ({t, b0}) => {
  const eP = wi(129) - b0, eS = wi(133) - b0, eH = wi(134) - b0;
  const beam = easeOut(seg(t, eP - 0.5, eP));
  const photo = easeOut(seg(t, eP - 0.1, eP + 0.35));
  const zoom = easeInOut(seg(t, eS - 0.25, eS + 0.25));
  const ring = easeInOut(seg(t, eS + 0.15, eS + 0.65));
  const lock = popIn(t - eH, 0.3);
  const chain = easeOut(seg(t, eH - 0.1, eH + 0.25));
  // photo frame x 100..980, y 300..960 (bottom centre behind the head is just sea); the cut point (photo coords) = (560, 470)
  const Z = lerp(1, 2.4, zoom), P: [number, number] = [560, 470];
  return (
    <Scene bg="linear-gradient(180deg,#0E1630 0%,#1C2A52 100%)">
      <Stars t={t} n={30} h={300} />
      <Satellite x={900} y={130} s={0.9} t={t} />
      {beam > 0 && <path d={`M 880 170 L ${lerp(880, 140, beam)} 300 L ${lerp(880, 940, beam)} 300 Z`} fill="#FFE27A" opacity={0.28 * (1 - zoom * 0.6)} />}
      {photo > 0 && <g opacity={photo}>
        <rect x={90} y={290} width={900} height={680} fill="#fff" stroke={INK} strokeWidth={10} />
        <clipPath id="satp"><rect x={100} y={300} width={880} height={660} /></clipPath>
        <g clipPath="url(#satp)">
          <g transform={`translate(${P[0]} ${P[1]}) scale(${Z}) translate(${-P[0]} ${-P[1]})`}>
            <rect x={-200} y={0} width={1500} height={1300} fill="#5A5A5A" />
            {/* coast (top-left) + grainy sea texture */}
            <path d="M -200 300 Q 120 260 300 330 Q 420 300 500 300 L 500 -100 L -200 -100 Z" fill="#B5B5B5" stroke="#2A2A2A" strokeWidth={4} />
            {Array.from({length: 120}, (_, i) => <circle key={i} cx={-100 + rand(i + 3) * 1300} cy={300 + rand(i + 50) * 900} r={2 + rand(i) * 4} fill={rand(i + 7) > 0.5 ? '#6A6A6A' : '#4E4E4E'} />)}
            {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${-100 + i * 90} ${420 + (i % 5) * 120} q 20 -8 40 0`} stroke="#777" strokeWidth={3} fill="none" />)}
            {/* faint cable lines with the cut */}
            <path d="M 0 460 L 535 470 M 585 471 L 1200 480" stroke="#8A8A8A" strokeWidth={5} strokeDasharray="12 10" />
            <path d="M 0 500 L 535 506 M 585 507 L 1200 516" stroke="#8A8A8A" strokeWidth={5} strokeDasharray="12 10" />
            {/* the two ships (black-and-white, top-down) */}
            <CargoShip x={520} y={455} s={0.55} rot={-8} />
            <CargoShip x={610} y={505} s={0.55} rot={6} />
          </g>
        </g>
        {/* corner marks of the photo (no text) */}
        {[[110, 310], [970, 310], [110, 950], [970, 950]].map(([x, y], i) => <path key={i} d={`M ${x + (i % 2 ? -40 : 40)} ${y} L ${x} ${y} L ${x} ${y + (i < 2 ? 40 : -40)}`} stroke="#fff" strokeWidth={6} fill="none" />)}
        {zoom > 0 && <g opacity={zoom}><line x1={540} y1={290} x2={540} y2={330} stroke="#fff" strokeWidth={4} /><line x1={540} y1={930} x2={540} y2={970} stroke="#fff" strokeWidth={4} /></g>}
      </g>}
      {/* SECOND REVEAL: the red circle draws around the two ships */}
      {ring > 0 && <ellipse cx={P[0]} cy={P[1] + 12} rx={290} ry={180} fill="none" stroke={RED} strokeWidth={14} strokeDasharray={`${ring * 1500} 1600`} transform={`rotate(-90 ${P[0]} ${P[1] + 12})`} />}
      {/* the padlock + chain */}
      {chain > 0 && <g>
        <path d={`M ${lerp(P[0], 280, chain)} ${P[1] - 120} Q ${P[0]} ${P[1] + 40} ${lerp(P[0], 840, chain)} ${P[1] - 120}`} stroke="#C9CDD2" strokeWidth={22} fill="none" strokeDasharray="34 12" />
        <path d={`M ${lerp(P[0], 280, chain)} ${P[1] - 120} Q ${P[0]} ${P[1] + 40} ${lerp(P[0], 840, chain)} ${P[1] - 120}`} stroke={INK} strokeWidth={4} fill="none" strokeDasharray="34 12" />
      </g>}
      {lock > 0 && <g transform={`translate(${P[0]} ${P[1] + 60}) scale(${lock * 1.6})`}>
        <path d="M -36 -14 L -36 -52 Q -36 -94 0 -94 Q 36 -94 36 -52 L 36 -14" stroke={INK} strokeWidth={16} fill="none" />
        <path d="M -36 -14 L -36 -52 Q -36 -94 0 -94 Q 36 -94 36 -52 L 36 -14" stroke="#BFC5CC" strokeWidth={8} fill="none" />
        <rect x={-60} y={-20} width={120} height={96} rx={16} fill="#E9C04A" stroke={INK} strokeWidth={9} />
        <circle cx={0} cy={20} r={13} fill={INK} /><rect x={-5} y={20} width={10} height={28} fill={INK} />
      </g>}
    </Scene>
  );
};

// ================================================================== 16 — CTA: حمادة back at the ahwa table, his phone face-down; a comment icon bounces on "أول حاجة هتعملها إيه"; on "وابعته" a send arrow ➤
// flies from his phone to a friend whose face is glued to his phone (phone almost touching his nose), not noticing anything. A small label
// "الجزء ٤ قريب… اشترك 🔔" pops in on "وابعته" and is gone before the ending.
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 12) * 12})`}>
    <path d="M -26 14 Q -26 -30 0 -32 Q 26 -30 26 14 L 32 22 L -32 22 Z" fill={YEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={28} r={7} fill={YEL} stroke={INK} strokeWidth={4} /><rect x={-4} y={-40} width={8} height={10} rx={3} fill={INK} />
  </g>
);
export const B16: React.FC<BoardProps> = ({t, b0}) => {
  const eO = wi(140) - b0, eB = wi(144) - b0, eEnd = wi(150) - b0;
  const ic = popIn(t - eO, 0.3);
  const bounce = ic > 0 ? Math.abs(Math.sin((t - eO) * 5)) * -20 : 0;
  const fly = seg(t, eB, eB + 0.7);
  const lab = t < eEnd - 0.25 ? popIn(t - eB, 0.3) : 0;
  const fx = 840;
  return (
    <Scene bg="linear-gradient(180deg,#5A3550 0%,#8A4E36 50%,#C98445 100%)">
      {Array.from({length: 12}, (_, i) => <g key={i}><circle cx={i * 92 + 30} cy={70 + 26 * Math.sin(i * 0.9)} r={20} fill="#FFD27A" opacity={0.3} /><circle cx={i * 92 + 30} cy={70 + 26 * Math.sin(i * 0.9)} r={10} fill="#FFD27A" stroke={INK} strokeWidth={3} /></g>)}
      <Glow x={540} y={560} r={560} c="#FFC46A" o={0.4} id="n16g" />
      <Hamada x={250} y={380} h={640} t={t} face={t > eB ? 'happy' : 'laugh'} id="n16h" sit r={{tx: 250, ty: 400}} />
      {/* the friend glued to his phone */}
      <Person x={fx} y={380} h={600} t={t} v="track" sit face="smile" armXY={[[120, 196], [180, 196]]} />
      <g transform={`translate(${fx} ${380 + 150 * (600 / 700)})`}>
        <circle r={70} fill="#9AD8FF" opacity={0.3 + 0.1 * Math.sin(t * 6)} />
        <rect x={-30} y={-48} width={60} height={100} rx={10} fill="#2A2A2E" stroke={INK} strokeWidth={5} transform="rotate(-6)" />
        <rect x={-24} y={-40} width={48} height={82} rx={6} fill="#BFE6FF" transform="rotate(-6)" />
      </g>
      {/* table + his phone face-down */}
      <rect x={0} y={700} width={W} height={34} rx={10} fill="#E9E2D2" stroke={INK} strokeWidth={8} />
      <rect x={60} y={734} width={22} height={300} fill="#6A4A2E" stroke={INK} strokeWidth={5} /><rect x={998} y={734} width={22} height={300} fill="#6A4A2E" stroke={INK} strokeWidth={5} />
      <g transform="translate(330 690)"><rect x={-60} y={-18} width={120} height={22} rx={8} fill="#2A2A2E" stroke={INK} strokeWidth={5} /></g>
      {[170, 950].map((gx) => <TeaGlass key={gx} x={gx} y={700} s={1.2} />)}
      {/* the comment icon + arrow down to the comments */}
      {ic > 0 && <g transform={`translate(540 ${250 + bounce}) scale(${ic})`}>
        <path d="M -110 -80 Q -110 -120 -70 -120 L 70 -120 Q 110 -120 110 -80 L 110 14 Q 110 54 70 54 L -14 54 L -60 100 L -52 54 L -70 54 Q -110 54 -110 14 Z" fill="#2F9BFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[-46, 0, 46].map((cx) => <circle key={cx} cx={cx} cy={-34} r={15} fill="#fff" />)}
      </g>}
      {ic > 0 && <g transform={`translate(540 ${470 + bounce * 0.6}) scale(${0.75 * ic})`}><path d="M -30 -70 L 30 -70 L 30 0 L 70 0 L 0 80 L -70 0 L -30 0 Z" fill={YEL} stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>}
      {/* the send arrow flies from his phone to the friend */}
      {fly > 0 && fly < 1 && <g transform={`translate(${lerp(360, fx - 40, easeInOut(fly))} ${lerp(660, 500, fly) - Math.sin(fly * Math.PI) * 220}) rotate(${-20 + fly * 30}) scale(${1.4 - 0.4 * fly})`}>
        <path d="M -60 -50 L 70 0 L -60 50 L -36 0 Z" fill="#2F9BFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>}
      {fly >= 1 && t < eB + 1.6 && <g transform={`translate(${fx + 60} 470) scale(${popIn(t - eB - 0.7, 0.25)})`}><circle r={26} fill={RED} stroke={INK} strokeWidth={5} /><T x={0} y={3} size={34} color="#fff">١</T></g>}
      {lab > 0 && <g transform={`translate(300 140) scale(${lab})`}>
        <rect x={-250} y={-46} width={500} height={92} rx={46} fill={RED} stroke={INK} strokeWidth={7} />
        <T x={24} y={4} size={44} color="#fff">{'الجزء ٤ قريب… اشترك'}</T>
        <Bell x={-205} y={-2} s={0.95} t={t} />
      </g>}
    </Scene>
  );
};

// ================================================================== 17 — "الفهمان كسبان": the exact hook board again (loop): t = t_abs - END, so the last frame is frame 0.
export const makeLoop = (END: number): React.FC<BoardProps> => ({t, b0}) => <B1 t={b0 + t - END} d={3} b0={0} />;
export const BOARDS_19 = [B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B14, B15, B16];
void Cross; void easeIn; void SEA; void SEA_D;
