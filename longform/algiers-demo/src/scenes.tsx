// Scenes for the Algiers demo, drawn in 1920x1080 scene units (some extend beyond for pans and tilts).
import React from 'react';
import {Bag, Cow, FRIEND, GIRL_SIL, GUARD, MAN_SIL, OFFICER, Person, Steam, WOMAN_SIL} from '../../remotion/lib/people';
import {blinkAt, clamp, eout, rand, ramp} from '../../remotion/lib/core';

const FONT = "'Cairo', sans-serif";
export const NIGHT = {sky0: '#070c22', sky1: '#18264f', wall: '#27345e', wall2: '#1f2a4e', ground: '#121a33', warm: '#ffcf6b'};

export const Stars: React.FC<{x0: number; x1: number; y0: number; y1: number; t: number; n?: number}> = ({x0, x1, y0, y1, t, n = 80}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = x0 + rand(i * 1.3) * (x1 - x0), y = y0 + rand(i * 2.7 + 5) * (y1 - y0);
      const tw = 0.45 + 0.4 * Math.sin(t * (1 + rand(i) * 2) + i);
      return <circle key={i} cx={x} cy={y} r={1 + rand(i * 9) * 1.8} fill="#fff" opacity={tw} />;
    })}
  </g>
);

const SkyRect: React.FC<{x: number; y: number; w: number; h: number; id: string}> = ({x, y, w, h, id}) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NIGHT.sky0} /><stop offset="1" stopColor={NIGHT.sky1} /></linearGradient></defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
  </g>
);

// ---------------------------------------------------------------- 1. night aerial of central Algiers + red pin
export const PIN = {x: 1010, y: 600};
export const AerialScene: React.FC<{t: number; pinAt: number}> = ({t, pinAt}) => {
  const blocks: JSX.Element[] = [];
  let k = 0;
  for (let gy = 0; gy < 15; gy++) for (let gx = 0; gx < 26; gx++) {
    k++;
    const coastY = 300 + 120 * Math.sin(gx / 26 * Math.PI) - gx * 4;
    const bx = -100 + gx * 85 + (gy % 2) * 20, by = coastY + 70 + gy * 62 - gx * 6;
    if (by < coastY + 40) continue;
    const w = 52 + rand(k) * 22, h = 36 + rand(k * 3) * 16;
    const lit = Array.from({length: 4}, (_, j) => rand(k * 7 + j) > 0.45);
    blocks.push(<g key={k} transform={`rotate(${-4 + gx * 0.4} ${bx} ${by})`}>
      <rect x={bx} y={by} width={w} height={h} rx={3} fill={rand(k * 5) > 0.5 ? '#3a4a78' : '#33416b'} />
      <rect x={bx} y={by} width={w} height={6} fill="#4c5d92" />
      {lit.map((l, j) => l && <rect key={j} x={bx + 8 + (j % 2) * (w / 2 - 4)} y={by + 12 + Math.floor(j / 2) * (h / 2 - 6)} width={8} height={6}
        fill={NIGHT.warm} opacity={0.55 + 0.45 * Math.sin(t * 0.7 + k + j)} />)}
    </g>);
  }
  const drop = ramp(t, pinAt, pinAt + 0.45, eout);
  const bounce = t > pinAt + 0.45 ? Math.max(0, 1 - (t - pinAt - 0.45) / 0.25) * Math.sin((t - pinAt - 0.45) * 30) * 6 : 0;
  const pulse = t > pinAt + 0.4 ? ((t - pinAt - 0.4) % 1.2) / 1.2 : 0;
  return (
    <g>
      <rect x={-400} y={-300} width={2800} height={1700} fill="#0d1530" />
      {/* sea at the top, coastline */}
      <path d={`M -400 -300 L 2400 -300 L 2400 ${300 + 0} ${Array.from({length: 30}, (_, i) => {
        const gx = 26 - i * 26 / 29; return `L ${-100 + gx * 85} ${300 + 120 * Math.sin(gx / 26 * Math.PI) - gx * 4 + 20}`;
      }).join(' ')} L -400 340 Z`} fill="#123a78" />
      <path d="M -400 -300 L 2400 -300 L 2400 60 L -400 60 Z" fill="#0b2a5c" opacity={0.6} />
      {Array.from({length: 14}, (_, i) => <rect key={'m' + i} x={1380 - 60 + rand(i * 9) * 120 + Math.sin(t * 2 + i) * 10} y={-40 + i * 22} width={80 - i * 3} height={4} fill="#f4e7b0" opacity={0.5} />)}
      {Array.from({length: 40}, (_, i) => <rect key={i} x={-300 + rand(i) * 2600 + ((t * 12 + i * 30) % 60)} y={-250 + rand(i * 4) * 520}
        width={30 + rand(i * 2) * 40} height={3} fill="#6f96d8" opacity={0.45} />)}
      {/* hills */}
      <ellipse cx={1500} cy={1350} rx={1200} ry={420} fill="#101a3a" />
      {blocks}
      {/* main boulevards glowing */}
      <path d="M -200 520 Q 700 400 1400 470 T 2300 380" stroke="#f0a64a" strokeWidth={7} fill="none" opacity={0.55} />
      <path d="M 300 1300 Q 700 900 1010 620 Q 1200 450 1300 300" stroke="#f0a64a" strokeWidth={6} fill="none" opacity={0.5} />
      <path d="M -200 900 Q 800 760 2300 820" stroke="#f0a64a" strokeWidth={5} fill="none" opacity={0.4} />
      {/* pin */}
      {t >= pinAt && <g transform={`translate(${PIN.x} ${PIN.y - (1 - drop) * 500 + bounce})`}>
        <ellipse cx={0} cy={4} rx={18 + 40 * pulse} ry={7 + 14 * pulse} fill="none" stroke="#ff5a4e" strokeWidth={4} opacity={1 - pulse} />
        <ellipse cx={0} cy={4} rx={16} ry={6} fill="rgba(0,0,0,0.5)" />
        <path d="M 0 0 C -10 -30 -36 -48 -36 -78 A 36 36 0 1 1 36 -78 C 36 -48 10 -30 0 0 Z" fill="#ff4a3d" stroke="#8a1a14" strokeWidth={3} />
        <circle cx={0} cy={-80} r={13} fill="#fff" />
      </g>}
    </g>
  );
};

// ---------------------------------------------------------------- 2. family line-up of silhouettes
export const LINEUP = [
  {x: 1500, h: 1.18, o: MAN_SIL, name: 'الأب'},
  {x: 1270, h: 1.06, o: WOMAN_SIL, name: 'الأم'},
  {x: 1060, h: 0.98, o: GIRL_SIL, name: 'بنت'},
  {x: 870, h: 0.94, o: GIRL_SIL, name: 'بنت'},
  {x: 690, h: 0.9, o: GIRL_SIL, name: 'بنت'},
  {x: 470, h: 1.12, o: MAN_SIL, name: 'جوز البنت'},
];
export const LineupScene: React.FC<{t: number; litAt: number[]; dim?: number; tags?: boolean}> = ({t, litAt, dim = 0, tags = true}) => (
  <g>
    <defs>
      <radialGradient id="spot" cx="0.5" cy="0.2" r="0.8"><stop offset="0" stopColor="#2c3a6e" /><stop offset="1" stopColor="#080b1c" /></radialGradient>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
    </defs>
    <rect x={-400} y={-300} width={2800} height={1700} fill="url(#spot)" />
    <rect x={-400} y={880} width={2800} height={500} fill="#0b0f24" />
    <ellipse cx={980} cy={890} rx={760} ry={40} fill="#141b3a" />
    {LINEUP.map((m, i) => {
      const lit = litAt[i] !== undefined ? ramp(t, litAt[i], litAt[i] + 0.3, eout) : 0;
      const col = lit > 0 ? mix('#141a35', '#f0a94e', lit) : '#141a35';
      const b = Math.sin(t * 1.6 + i) * 1.5;
      return (
        <g key={i} opacity={1 - dim * 0.6}>
          {lit > 0 && <ellipse cx={m.x} cy={880 - 150 * m.h} rx={70 * m.h} ry={200 * m.h} fill="#ffb54d" opacity={0.28 * lit} filter="url(#glow)" />}
          <Person x={m.x} y={880} s={m.h * 1.25} dir={-1} o={m.o} sil={col} bob={b} />
          {tags && lit > 0 && <text x={m.x} y={940} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={40}
            fill="#ffd23f" opacity={lit}>{m.name}</text>}
        </g>
      );
    })}
  </g>
);

function mix(a: string, b: string, k: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k));
  return `rgb(${c.join(',')})`;
}

// ---------------------------------------------------------------- 3. vault door
export const VAULT = {x: 1000, y: 520};
export const VaultScene: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-400} y={-300} width={2800} height={1700} fill="#1a2140" />
    {Array.from({length: 12}, (_, i) => <rect key={i} x={-400} y={-300 + i * 140} width={2800} height={4} fill="#151b36" />)}
    <circle cx={VAULT.x} cy={VAULT.y} r={400} fill="#3c4566" />
    <circle cx={VAULT.x} cy={VAULT.y} r={360} fill="#7d879f" stroke="#4d566f" strokeWidth={16} />
    {Array.from({length: 16}, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return <circle key={i} cx={VAULT.x + Math.cos(a) * 320} cy={VAULT.y + Math.sin(a) * 320} r={14} fill="#a9b2c6" stroke="#4d566f" strokeWidth={3} />;
    })}
    <circle cx={VAULT.x} cy={VAULT.y} r={230} fill="#8e98b0" stroke="#5f6983" strokeWidth={10} />
    <g transform={`rotate(${t * 30} ${VAULT.x} ${VAULT.y})`}>
      {[0, 60, 120].map((a) => <rect key={a} x={VAULT.x - 170} y={VAULT.y - 14} width={340} height={28} rx={14} fill="#c7cede" stroke="#5f6983" strokeWidth={4}
        transform={`rotate(${a} ${VAULT.x} ${VAULT.y})`} />)}
      <circle cx={VAULT.x} cy={VAULT.y} r={56} fill="#c7cede" stroke="#5f6983" strokeWidth={6} />
    </g>
    <path d={`M ${VAULT.x - 300} ${VAULT.y - 200} Q ${VAULT.x - 100} ${VAULT.y - 330} ${VAULT.x + 120} ${VAULT.y - 340}`} stroke="#fff" strokeWidth={14} opacity={0.18} fill="none" strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- 4. four bags on the floor (empty -> full)
export const BAGS = [520, 840, 1160, 1480];
export const BagsScene: React.FC<{t: number; fullAt: number}> = ({t, fullAt}) => {
  const full = t >= fullAt;
  return (
    <g>
      <rect x={-400} y={-300} width={2800} height={1700} fill="#1a2140" />
      <rect x={-400} y={-300} width={2800} height={900} fill="#232b52" />
      <circle cx={1000} cy={360} r={380} fill="#2e3864" />
      <circle cx={1000} cy={360} r={330} fill="#3b4570" />
      <rect x={-400} y={600} width={2800} height={900} fill="#4a5070" />
      <ellipse cx={1000} cy={880} rx={900} ry={160} fill="#ffd27a" opacity={0.12} />
      {Array.from({length: 18}, (_, i) => <line key={i} x1={-400 + i * 170} y1={600} x2={-1400 + i * 290} y2={1400} stroke="#3d425c" strokeWidth={4} />)}
      {[700, 790, 900, 1040].map((y) => <line key={y} x1={-400} y1={y} x2={2400} y2={y} stroke="#3d425c" strokeWidth={4} />)}
      {BAGS.map((x, i) => {
        const p = full ? ramp(t, fullAt + i * 0.12, fullAt + i * 0.12 + 0.25, eout) : 0;
        const sq = full && p < 1 ? 1 + 0.15 * Math.sin(p * Math.PI) : 1;
        return <g key={i} transform={`translate(${x} 880) scale(${1 / sq} ${sq}) translate(${-x} -880)`}>
          <Bag x={x} y={880} s={1.2} full={p > 0.3} t={t} />
        </g>;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- 5. police officer pointing at a blurred "?" suspect
export const PoliceScene: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs><filter id="blur"><feGaussianBlur stdDeviation="9" /></filter></defs>
    <rect x={-400} y={-300} width={2800} height={1700} fill="#1b2246" />
    <rect x={-400} y={-300} width={2800} height={1000} fill="#222c58" />
    {[-300, 300, 900, 1500, 2100].map((x) => <rect key={x} x={x} y={80} width={220} height={300} rx={6} fill="#151c3b" />)}
    <rect x={-400} y={880} width={2800} height={600} fill="#141a33" />
    {/* the wrong suspect: generic blurred figure, no face */}
    <g filter="url(#blur)" opacity={0.9}>
      <Person x={560} y={880} s={1.45} dir={1} o={MAN_SIL} sil="#5a6488" bob={Math.sin(t * 1.5) * 2} />
    </g>
    <text x={560} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={260} fill="#ffd23f" stroke="#10142a" strokeWidth={10}
      paintOrder="stroke" transform={`rotate(${Math.sin(t * 2) * 4} 560 330)`}>?</text>
    <Person x={1420} y={880} s={1.55} dir={-1} o={OFFICER} point blink={blinkAt(t, 3)} smile={-0.2} look={-1} bob={Math.sin(t * 1.2) * 1.5} />
  </g>
);

// ---------------------------------------------------------------- 6. one cow / the herd of 32 (daylight: a hard contrast)
const HERD = Array.from({length: 31}, (_, i) => {
  const row = Math.floor(i / 8), col = i % 8;
  return {x: -40 + col * 290 + (row % 2) * 140 + (rand(i * 3) - 0.5) * 60, y: 480 + row * 150 + (rand(i * 7) - 0.5) * 30, s: 0.42 + row * 0.12, dir: rand(i * 11) > 0.5 ? 1 : -1};
}).filter((c) => Math.hypot(c.x - 960, c.y - 720) > 260);
export const COW = {x: 960, y: 700};
export const CowScene: React.FC<{t: number; herdAt?: number}> = ({t, herdAt}) => (
  <g>
    <defs><linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc4f2" /><stop offset="1" stopColor="#d9f0ff" /></linearGradient></defs>
    <rect x={-600} y={-400} width={3200} height={900} fill="url(#day)" />
    <circle cx={1650} cy={130} r={70} fill="#fff4c2" />
    <ellipse cx={300} cy={470} rx={900} ry={120} fill="#7fb85a" />
    <ellipse cx={1700} cy={480} rx={900} ry={110} fill="#74ad50" />
    <rect x={-600} y={460} width={3200} height={1200} fill="#8cc463" />
    {Array.from({length: 60}, (_, i) => <path key={i} d={`M ${-500 + rand(i) * 3000} ${520 + rand(i * 5) * 600} l 6 -18 l 6 18`} stroke="#6aa046" strokeWidth={4} fill="none" />)}
    {herdAt !== undefined && HERD.map((c, i) => {
      const k = ramp(t, herdAt + 0.03 * i, herdAt + 0.03 * i + 0.3, eout);
      if (k <= 0) return null;
      return <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}><Cow x={c.x} y={c.y} s={c.s} dir={c.dir as 1 | -1} t={t} seed={i} /></g>;
    }).sort((a, b) => 0)}
    <Cow x={COW.x} y={COW.y} s={1.25} t={t} dir={-1} seed={99} />
  </g>
);

// ---------------------------------------------------------------- 7. street: the sign on the corner, then the bank front (wide, for the pan)
export const SIGN = {x: 430, y: 420};
export const BANKSIGN = {x: 1900, y: 330};
export const StreetScene: React.FC<{t: number}> = ({t}) => (
  <g>
    <SkyRect x={-400} y={-400} w={3600} h={1100} id="sk7" />
    <Stars x0={-400} x1={3200} y0={-380} y1={150} t={t} n={70} />
    {/* white Algiers building on the corner */}
    <rect x={-200} y={60} width={900} height={900} fill="#c9cfdf" />
    <rect x={-200} y={60} width={900} height={900} fill="#16224d" opacity={0.55} />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
      <g key={r + '-' + c}>
        <rect x={-150 + c * 210} y={120 + r * 230} width={110} height={150} fill={(r + c) % 3 === 0 ? NIGHT.warm : '#24305a'} opacity={(r + c) % 3 === 0 ? 0.85 : 1} />
        <rect x={-162 + c * 210} y={270 + r * 230} width={134} height={14} fill="#9aa3bd" opacity={0.6} />
        {[0, 1, 2, 3, 4].map((b) => <rect key={b} x={-150 + c * 210 + b * 26} y={240 + r * 230} width={6} height={30} fill="#2b2f45" />)}
      </g>
    )))}
    {/* street sign plaque */}
    <g transform={`translate(${SIGN.x} ${SIGN.y})`}>
      <rect x={-270} y={-66} width={540} height={132} rx={12} fill="#1f5fb0" stroke="#fff" strokeWidth={8} />
      <text x={0} y={18} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#fff">شارع علي بومنجل</text>
    </g>
    {/* street lamp */}
    <rect x={960} y={200} width={14} height={760} fill="#0d1226" />
    <path d="M 967 210 Q 1020 170 1080 200" stroke="#0d1226" strokeWidth={12} fill="none" />
    <ellipse cx={1080} cy={214} rx={26} ry={12} fill="#ffe3a0" />
    <path d="M 1056 220 L 980 960 L 1180 960 L 1104 220 Z" fill="#ffd27a" opacity={0.12} />
    {/* the bank */}
    <BankFacade x0={1300} />
    <rect x={-400} y={950} width={3600} height={500} fill={NIGHT.ground} />
    <rect x={-400} y={950} width={3600} height={10} fill="#2a355e" />
  </g>
);

const BankFacade: React.FC<{x0: number; door?: boolean}> = ({x0}) => (
  <g>
    <rect x={x0} y={180} width={1300} height={780} fill="#d4d6de" />
    <rect x={x0} y={180} width={1300} height={780} fill="#14204a" opacity={0.5} />
    <rect x={x0 + 40} y={260} width={1220} height={130} rx={10} fill="#0f6b4f" stroke="#e8c45a" strokeWidth={6} />
    <text x={x0 + 650} y={350} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#fff">بنك التنمية المحلية</text>
    {[0, 1, 3, 4].map((i) => <g key={i}>
      <rect x={x0 + 80 + i * 240} y={460} width={150} height={240} fill="#1a2550" />
      {[0, 1, 2, 3, 4].map((b) => <rect key={b} x={x0 + 88 + i * 240 + b * 30} y={460} width={8} height={240} fill="#5b6280" />)}
    </g>)}
    {/* door */}
    <rect x={x0 + 545} y={560} width={210} height={400} fill="#0d1430" stroke="#7a7f96" strokeWidth={8} />
    <rect x={x0 + 560} y={575} width={85} height={370} fill="#26365f" opacity={0.8} />
    <rect x={x0 + 655} y={575} width={85} height={370} fill="#26365f" opacity={0.8} />
    <ellipse cx={x0 + 650} cy={530} rx={30} ry={14} fill="#ffe3a0" />
    <path d={`M ${x0 + 620} 536 L ${x0 + 480} 960 L ${x0 + 820} 960 L ${x0 + 680} 536 Z`} fill="#ffd27a" opacity={0.14} />
  </g>
);
export const BANK_X0 = 1300; // StreetScene bank facade start

// ---------------------------------------------------------------- 8. bank front at night: guard + friend (main stage of chapter 1)
// scene units: ground y = 940, sky goes up to y = -700 for the tilt
export const GUARD_POS = {x: 560, y: 940};
export const FRIEND_POS = {x: 820, y: 940};
export const BankFrontScene: React.FC<{t: number; guard: {pose: 'sit' | 'stand'; tea?: number; smile?: number; mouth?: number; look?: number; x?: number};
  friend?: {x: number; pose: 'walk' | 'sit' | 'stand'; phase?: number; mouth?: number; look?: number; dir?: 1 | -1} | null; chairs?: boolean;
  bubble?: number; moonGlow?: number}> = ({t, guard, friend, chairs = true, bubble = 0}) => (
  <g>
    <SkyRect x={-500} y={-800} w={3000} h={1300} id="sk8" />
    <Stars x0={-500} x1={2500} y0={-780} y1={0} t={t} n={110} />
    <circle cx={1500} cy={-420} r={90} fill="#f4f0d8" />
    <circle cx={1530} cy={-440} r={90} fill={NIGHT.sky0} opacity={0.0} />
    <circle cx={1500} cy={-420} r={150} fill="#f4f0d8" opacity={0.08} />
    {/* bank facade, door on the right of the chairs */}
    <rect x={-300} y={100} width={2400} height={840} fill="#d4d6de" />
    <rect x={-300} y={100} width={2400} height={840} fill="#14204a" opacity={0.5} />
    <rect x={-200} y={150} width={2200} height={120} rx={10} fill="#0f6b4f" stroke="#e8c45a" strokeWidth={6} />
    <text x={900} y={236} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={72} fill="#fff">بنك التنمية المحلية</text>
    {[-120, 160, 1500, 1780].map((x) => <g key={x}>
      <rect x={x} y={360} width={160} height={260} fill="#1a2550" />
      {[0, 1, 2, 3, 4].map((b) => <rect key={b} x={x + 8 + b * 32} y={360} width={8} height={260} fill="#5b6280" />)}
    </g>)}
    <rect x={1060} y={500} width={240} height={440} fill="#0d1430" stroke="#7a7f96" strokeWidth={8} />
    <rect x={1076} y={516} width={98} height={410} fill="#26365f" opacity={0.85} />
    <rect x={1186} y={516} width={98} height={410} fill="#26365f" opacity={0.85} />
    <ellipse cx={1180} cy={470} rx={32} ry={15} fill="#ffe3a0" />
    <path d="M 1150 476 L 900 940 L 1460 940 L 1210 476 Z" fill="#ffd27a" opacity={0.13} />
    <ellipse cx={690} cy={935} rx={420} ry={40} fill="#ffd27a" opacity={0.08} />
    <rect x={-500} y={940} width={3000} height={600} fill={NIGHT.ground} />
    <rect x={-500} y={940} width={3000} height={10} fill="#2a355e" />
    {/* small table with the tea tray */}
    <rect x={668} y={820} width={44} height={120} fill="#3b2b22" />
    <ellipse cx={690} cy={820} rx={60} ry={12} fill="#5a4030" />
    <ellipse cx={690} cy={812} rx={40} ry={8} fill="#b8b8c4" />
    <path d="M 672 800 l 6 -34 q 12 -10 24 0 l 6 34 z" fill="#c9c9d6" />
    <Steam x={690} y={760} t={t} />
    {chairs && [GUARD_POS.x, FRIEND_POS.x].map((x, i) => <g key={i} transform={`translate(${x} 940) scale(${i ? -1 : 1} 1)`}>
      <rect x={-40} y={-128} width={100} height={14} rx={4} fill="#4a3426" />
      <rect x={-44} y={-250} width={14} height={250} fill="#3b2b22" />
      <rect x={44} y={-118} width={12} height={118} fill="#3b2b22" />
      <rect x={-30} y={-118} width={12} height={118} fill="#3b2b22" />
    </g>)}
    <Person x={guard.x ?? GUARD_POS.x} y={940} s={1} dir={1} pose={guard.pose} o={GUARD} tea={guard.tea ?? -1} smile={guard.smile ?? 0.8}
      mouth={guard.mouth ?? 0} look={guard.look ?? 0.6} blink={blinkAt(t, 11)} bob={Math.sin(t * 1.4) * 1.5} />
    {friend && <Person x={friend.x} y={940} s={1} dir={friend.dir ?? -1} pose={friend.pose} phase={friend.phase ?? 0} o={FRIEND}
      mouth={friend.mouth ?? 0} look={friend.look ?? -0.5} smile={0.25} blink={blinkAt(t, 23)} bob={friend.pose === 'walk' ? 0 : Math.sin(t * 1.3 + 1) * 1.5} />}
    {bubble > 0 && <g transform={`translate(${GUARD_POS.x + 250} ${560}) scale(${bubble})`}>
      <path d="M -440 -110 Q -450 -190 -360 -190 L 360 -190 Q 450 -190 440 -110 L 440 -10 Q 450 60 360 60 L -150 60 L -230 130 L -200 60 L -360 60 Q -450 60 -440 -10 Z"
        fill="#fff" stroke="#10142a" strokeWidth={8} />
      <text x={0} y={-36} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#10142a">البنك ده جوّاه فلوس كتير</text>
    </g>}
  </g>
);

// ---------------------------------------------------------------- 9. walk home: street of houses, a lit window at the left end
export const WalkScene: React.FC<{t: number; fx: number; phase: number}> = ({t, fx, phase}) => (
  <g>
    <SkyRect x={-1200} y={-400} w={4400} h={1100} id="sk9" />
    <Stars x0={-1200} x1={3200} y0={-380} y1={200} t={t} n={90} />
    {Array.from({length: 9}, (_, i) => {
      const x = -1100 + i * 440, h = 420 + rand(i * 3) * 260;
      return <g key={i}>
        <rect x={x} y={940 - h} width={400} height={h} fill={i % 2 ? '#2b3766' : '#24305a'} />
        {[0, 1].map((r) => [0, 1].map((c) => <rect key={r + '' + c} x={x + 70 + c * 170} y={940 - h + 70 + r * 160} width={90} height={110}
          fill={i === 0 && r === 1 ? NIGHT.warm : '#18204a'} opacity={i === 0 && r === 1 ? 0.95 : 1} />))}
      </g>;
    })}
    <path d="M -980 760 L -900 940 L -600 940 L -660 760 Z" fill="#ffd27a" opacity={0.1} />
    <rect x={-1200} y={940} width={4400} height={500} fill={NIGHT.ground} />
    <rect x={-1200} y={940} width={4400} height={10} fill="#2a355e" />
    <Person x={fx} y={940} s={1} dir={-1} pose="walk" phase={phase} o={FRIEND} look={-1} smile={0.1} blink={blinkAt(t, 5)} />
  </g>
);

// ---------------------------------------------------------------- 10. living room: the family appears one by one (silhouettes, backlit)
export const ROOM_FAMILY = [
  {x: 560, s: 1.12, o: MAN_SIL, sit: true, dir: 1 as const},     // the ex-gendarme
  {x: 1500, s: 1.06, o: WOMAN_SIL, sit: true, dir: -1 as const},  // wife
  {x: 1240, s: 0.98, o: GIRL_SIL, sit: false, dir: -1 as const},  // daughters
  {x: 1080, s: 0.94, o: GIRL_SIL, sit: false, dir: -1 as const},
  {x: 920, s: 0.9, o: GIRL_SIL, sit: false, dir: -1 as const},
  {x: 760, s: 1.1, o: MAN_SIL, sit: false, dir: 1 as const},      // son-in-law
];
export const RoomScene: React.FC<{t: number; inAt: number[]; papers?: boolean; lean?: number}> = ({t, inAt, lean = 0}) => (
  <g>
    <rect x={-400} y={-300} width={2800} height={1700} fill="#3a2a24" />
    <rect x={-400} y={-300} width={2800} height={1240} fill="#5a3f33" />
    {Array.from({length: 14}, (_, i) => <rect key={i} x={-400 + i * 200} y={-300} width={90} height={1240} fill="#634538" opacity={0.5} />)}
    {/* window with the night outside */}
    <rect x={160} y={150} width={300} height={360} fill="#101a3c" stroke="#2c1d16" strokeWidth={18} />
    <line x1={310} y1={150} x2={310} y2={510} stroke="#2c1d16" strokeWidth={10} />
    {/* lamp */}
    <rect x={1720} y={420} width={16} height={520} fill="#2a1d16" />
    <path d="M 1660 420 L 1796 420 L 1760 320 L 1696 320 Z" fill="#ffd27a" />
    <circle cx={1728} cy={430} r={260} fill="#ffcf6b" opacity={0.18} />
    {/* sofa + table */}
    <rect x={-400} y={940} width={2800} height={600} fill="#2c1f1a" />
    {ROOM_FAMILY.map((m, i) => {
      const k = ramp(t, inAt[i], inAt[i] + 0.3, eout);
      if (k <= 0) return null;
      return <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 40})`}>
        <Person x={m.x} y={940} s={m.s} dir={m.dir} pose={m.sit ? 'sit' : 'stand'} o={m.o} sil="#120c12" bob={Math.sin(t * 1.5 + i) * 1.5}
          headTilt={lean * (m.dir === 1 ? 12 : -12)} />
      </g>;
    })}
    <rect x={820} y={800} width={520} height={30} rx={8} fill="#7a5238" />
    <rect x={850} y={830} width={22} height={110} fill="#4a3224" /><rect x={1288} y={830} width={22} height={110} fill="#4a3224" />
    {/* papers on the table */}
    <g transform="rotate(-4 1080 796)"><rect x={960} y={776} width={130} height={22} fill="#f2ead8" /><rect x={1100} y={780} width={110} height={18} fill="#e6dcc4" /></g>
  </g>
);

// ---------------------------------------------------------------- 11. top-down table: the pencil sketch of the bank's wall
const SKETCH: [number, number][][] = [
  [[560, 760], [560, 330], [1360, 330], [1360, 760]],
  [[880, 760], [880, 520], [1040, 520], [1040, 760]],
  [[620, 400], [780, 400], [780, 500], [620, 500], [620, 400]],
  [[1140, 400], [1300, 400], [1300, 500], [1140, 500], [1140, 400]],
  [[500, 820], [1420, 820]],
];
const plLen = (pl: [number, number][]) => pl.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pl[i][0], q[1] - pl[i][1]), 0);
const SKETCH_LEN = SKETCH.reduce((a, q) => a + plLen(q), 0);
export const TableScene: React.FC<{t: number; drawAt: number}> = ({t, drawAt}) => {
  const k = ramp(t, drawAt, drawAt + 1.0, (x) => x);
  // the pencil tip follows the outline being drawn (wall: up, across, down), then rests by the door
  let rem = k * SKETCH_LEN, px = 1420, py = 820;
  outer: for (const pl of SKETCH) for (let j = 1; j < pl.length; j++) {
    const [ax, ay] = pl[j - 1], [bx, by] = pl[j];
    const seg = Math.hypot(bx - ax, by - ay);
    if (rem <= seg) { px = ax + (bx - ax) * rem / seg; py = ay + (by - ay) * rem / seg; break outer; }
    rem -= seg;
  }
  return (
    <g>
      <rect x={-400} y={-300} width={2800} height={1700} fill="#6e4a32" />
      {Array.from({length: 22}, (_, i) => <path key={i} d={`M -400 ${-280 + i * 80} Q 900 ${-260 + i * 80 + Math.sin(i) * 20} 2400 ${-280 + i * 80}`} stroke="#5f3f2a" strokeWidth={4} fill="none" />)}
      <g transform="rotate(-6 960 540)">
        <rect x={430} y={150} width={1060} height={760} fill="#f4eedf" stroke="#cfc4a8" strokeWidth={4} />
        {Array.from({length: 18}, (_, i) => <line key={i} x1={450} y1={200 + i * 40} x2={1470} y2={200 + i * 40} stroke="#c9d6e8" strokeWidth={2} />)}
        {/* the sketch: wall, door, windows, an arrow */}
        {SKETCH.map((pl, n) => {
          const before = SKETCH.slice(0, n).reduce((a, q) => a + plLen(q), 0), len = plLen(pl);
          const f = clamp((k * SKETCH_LEN - before) / len);
          if (f <= 0) return null;
          return <polyline key={n} points={pl.map((q) => q.join(',')).join(' ')} stroke="#3b3b46" strokeWidth={7} fill="none" strokeLinecap="round"
            strokeLinejoin="round" strokeDasharray={len + 1} strokeDashoffset={len * (1 - f)} />;
        })}
        {k > 0.85 && <g opacity={ramp(t, drawAt + 0.85, drawAt + 1.1)}>
          <path d="M 1200 640 Q 1100 700 1050 650" stroke="#d63a2f" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M 1050 650 l 30 -4 l -14 26 z" fill="#d63a2f" />
          <circle cx={960} cy={640} r={140} stroke="#d63a2f" strokeWidth={7} fill="none" strokeDasharray="20 14" />
        </g>}
        {/* pencil */}
        <g transform={`translate(${px} ${py}) rotate(-35)`}>
          <rect x={0} y={-14} width={300} height={28} fill="#f2c230" /><rect x={300} y={-14} width={34} height={28} fill="#e7a3a3" />
          <path d="M 0 -14 L -40 0 L 0 14 Z" fill="#e8cfa0" /><path d="M -28 -4 L -40 0 L -28 4 Z" fill="#333" />
        </g>
      </g>
      {/* a second sheet and a coffee cup for life */}
      <g transform="rotate(10 1650 250)"><rect x={1520} y={80} width={360} height={260} fill="#ece4d0" /></g>
      <circle cx={300} cy={850} r={90} fill="#eee" /><circle cx={300} cy={850} r={68} fill="#5a3216" />
    </g>
  );
};

// ---------------------------------------------------------------- 12. wall calendar: the pages flip to the weekend
const DAYS = ['السبت', 'الحد', 'الاتنين', 'التلات', 'الأربع', 'آخر الأسبوع'];
export const CalendarScene: React.FC<{t: number; at: number; end: number}> = ({t, at, end}) => {
  const n = DAYS.length;
  const p = ramp(t, at, end, eio2);
  const idx = Math.min(n - 1, Math.floor(p * n));
  const flip = (p * n) % 1;
  const last = idx === n - 1;
  return (
    <g>
      <rect x={-400} y={-300} width={2800} height={1700} fill="#5a3f33" />
      {Array.from({length: 14}, (_, i) => <rect key={i} x={-400 + i * 200} y={-300} width={90} height={1700} fill="#634538" opacity={0.5} />)}
      <circle cx={960} cy={160} r={14} fill="#2a1d16" />
      <rect x={660} y={190} width={600} height={720} rx={18} fill="#f6f1e4" stroke="#2a1d16" strokeWidth={6} />
      <rect x={660} y={190} width={600} height={170} rx={18} fill="#d63a2f" />
      <text x={960} y={300} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#fff">ألفين</text>
      <text x={960} y={690} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={last ? 96 : 130} fill={last ? '#d63a2f' : '#2a2a35'}>{DAYS[idx]}</text>
      {last && <ellipse cx={960} cy={655} rx={300} ry={115} fill="none" stroke="#d63a2f" strokeWidth={10} opacity={ramp(t, end, end + 0.3)}
        strokeDasharray="1600" strokeDashoffset={1600 * (1 - ramp(t, end, end + 0.4))} />}
      {!last && p > 0 && <path d={`M 670 ${370 + flip * 0} L 1250 370 L 1250 ${900 - flip * 530} L 670 ${900 - flip * 530} Z`} fill="#ece5d2" opacity={1 - flip * 0.5} />}
    </g>
  );
};
const eio2 = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

// ---------------------------------------------------------------- 13. that night: four figures walk to the bank (from behind, no faces)
export const ApproachScene: React.FC<{t: number; walk: number}> = ({t, walk}) => {
  const z = walk; // 0..1 progress toward the bank
  return (
    <g>
      <SkyRect x={-600} y={-400} w={3200} h={1100} id="sk13" />
      <Stars x0={-600} x1={2600} y0={-380} y1={250} t={t} n={90} />
      {/* bank far away at the end of the street */}
      <g transform="translate(960 600) scale(0.36) translate(-1950 -600)">
        <BankFacade x0={1300} />
      </g>
      <path d="M -600 1400 L 760 610 L 1160 610 L 2600 1400 Z" fill="#141c38" />
      <path d="M 940 620 L 980 620 L 1000 1400 L 920 1400 Z" fill="#2a355e" opacity={0.5} />
      {[[-200, 0], [2100, 1]].map(([x, s], i) => <g key={i}>
        <path d={s ? `M 1160 610 L 2600 200 L 2600 1400 Z` : `M 760 610 L -600 200 L -600 1400 Z`} fill="#1d2750" />
      </g>)}
      {/* lamps along the street */}
      {[0.2, 0.45, 0.7].map((d, i) => {
        const lx = 760 - (760 + 600) * (1 - d) * 0.8, ly = 610 - 260 * (1 - d) * 0.8;
        return <g key={i}><circle cx={lx} cy={ly} r={10 + 20 * (1 - d)} fill="#ffe3a0" opacity={0.8} /></g>;
      })}
      {/* four figures from behind */}
      {[0, 1, 2, 3].map((i) => {
        const sc = 1.1 - z * 0.45;
        const x = 960 + (i - 1.5) * 150 * sc + Math.sin(i * 2) * 10;
        const y = 1060 - z * 280 + (i % 2) * 16;
        return <Person key={i} x={x} y={y} s={sc} dir={i % 2 ? 1 : -1} pose="walk" phase={t * 1.1 + i * 0.25} o={MAN_SIL}
          sil="#06081a" bag="empty" />;
      })}
    </g>
  );
};

export {clamp};
