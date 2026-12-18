// Demo v2 scenes. Every scene is drawn in 1920x1080 units and takes the camera, so it can place its own parallax layers
// (background / mid / foreground move at different rates; foreground props give depth to every scene).
import React from 'react';
import {Bag, CAST_COLORS, CelDefs, Cow, FAMILY, Fahman, FPose, FRIEND, GUARD, INK, LW, ORANGE, Person, RimDefs, shade, Steam, TeaGlass, mixHex} from '../../remotion/lib/cast';
import {clamp, eio, eout, lerp, rand, ramp} from '../../remotion/lib/core';

export const FONT = "'Cairo', sans-serif";
export type Cam = {s: number; x: number; y: number; r?: number};
const NIGHT = {sky0: '#070b20', sky1: '#18244c', wall: '#2a3561', wall2: '#212b52', ground: '#12182f', warm: '#ffcf6b'};
const SIL = ORANGE; // lit family silhouettes
const DARK_SIL = '#140d0e';

// ---------------------------------------------------------------- shared defs + parallax layer
export const SceneDefs: React.FC = () => (
  <>
    <CelDefs colors={[...CAST_COLORS, '#7a4a2a', '#8a5632', '#cfd2dc', '#d9d4c7']} />
    <RimDefs />
    <defs>
      {Array.from({length: 16}, (_, i) => <filter key={i} id={`b${i + 1}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={i + 1} /></filter>)}
      <radialGradient id="lampGlow"><stop offset="0" stopColor="#ffd98a" stopOpacity={0.9} /><stop offset="0.35" stopColor="#ffb54d" stopOpacity={0.35} /><stop offset="1" stopColor="#ffb54d" stopOpacity={0} /></radialGradient>
      <radialGradient id="warmPool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffcf6b" stopOpacity={0.32} /><stop offset="1" stopColor="#ffcf6b" stopOpacity={0} /></radialGradient>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NIGHT.sky0} /><stop offset="1" stopColor={NIGHT.sky1} /></linearGradient>
      <linearGradient id="beamV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe0" stopOpacity={0.15} /><stop offset="1" stopColor="#fffbe0" stopOpacity={0.6} /></linearGradient>
    </defs>
  </>
);
export const Lyr: React.FC<{cam: Cam; d?: number; blur?: number; children: React.ReactNode}> = ({cam, d = 1, blur = 0, children}) => {
  const s = Math.pow(cam.s, d);
  const x = 960 + (cam.x - 960) * d, y = 540 + (cam.y - 540) * d;
  const b = Math.round(blur);
  return (
    <g transform={`translate(960 540) rotate(${(cam.r ?? 0) * Math.min(1, d)}) scale(${s}) translate(${-x} ${-y})`} filter={b > 0 ? `url(#b${Math.min(16, b)})` : undefined}>
      {children}
    </g>
  );
};
// scene point -> screen point (for screen-space UI pinned to something in the scene)
export const toScreen = (cam: Cam, px: number, py: number, d = 1) => {
  const s = Math.pow(cam.s, d);
  return {x: 960 + (px - (960 + (cam.x - 960) * d)) * s, y: 540 + (py - (540 + (cam.y - 540) * d)) * s};
};

const Stars: React.FC<{x0: number; x1: number; y0: number; y1: number; t: number; n?: number}> = ({x0, x1, y0, y1, t, n = 70}) => (
  <g>{Array.from({length: n}, (_, i) => <circle key={i} cx={x0 + rand(i * 1.3) * (x1 - x0)} cy={y0 + rand(i * 2.7 + 5) * (y1 - y0)} r={1 + rand(i * 9) * 1.6}
    fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * (1 + rand(i) * 2) + i)} />)}</g>
);

// street lamp: post foot at (x, y), head at the top; glow pulses very slightly
const Lamp: React.FC<{x: number; y: number; h?: number; t: number; on?: number; dir?: 1 | -1}> = ({x, y, h = 760, t, on = 1, dir = 1}) => {
  const hx = x + dir * 90, hy = y - h;
  const fl = on * (0.94 + 0.06 * Math.sin(t * 13) * Math.sin(t * 7.3));
  return (
    <g>
      <rect x={x - 9} y={hy} width={18} height={h} fill="#141a30" stroke={INK} strokeWidth={LW} />
      <path d={`M ${x} ${hy + 10} Q ${x + dir * 40} ${hy - 30} ${hx} ${hy}`} stroke="#141a30" strokeWidth={12} fill="none" />
      <path d={`M ${hx - 26} ${hy} L ${hx + 26} ${hy} L ${hx + 16} ${hy + 16} L ${hx - 16} ${hy + 16} Z`} fill="#1d2440" stroke={INK} strokeWidth={LW} />
      <ellipse cx={hx} cy={hy + 16} rx={16} ry={6} fill={fl > 0.1 ? '#fff1c4' : '#3a3a40'} />
      {fl > 0.05 && <>
        <circle cx={hx} cy={hy + 18} r={140} fill="url(#lampGlow)" opacity={fl} />
        <path d={`M ${hx - 14} ${hy + 20} L ${hx - 260} ${y + 10} L ${hx + 260} ${y + 10} L ${hx + 14} ${hy + 20} Z`} fill="#ffd27a" opacity={0.1 * fl} />
      </>}
    </g>
  );
};

// ---------------------------------------------------------------- the bank facade (night), used by several scenes
export const BANK = {door: 1250, x0: 260, w: 1640};
export const BankFacade: React.FC<{x0?: number; w?: number; t: number; doorLight?: number; signY?: number}> = ({x0 = BANK.x0, w = BANK.w, t, doorLight = 1, signY = 330}) => {
  const door = x0 + (BANK.door - BANK.x0);
  return (
    <g>
      <rect x={x0} y={120} width={w} height={840} fill="#4b5578" stroke={INK} strokeWidth={LW} />
      <rect x={x0} y={120} width={w} height={840} fill="#0d1636" opacity={0.42} />
      <rect x={x0} y={120} width={w} height={28} fill="#5d6890" stroke={INK} strokeWidth={LW} />
      {/* green sign */}
      <rect x={x0 + 120} y={signY - 70} width={w - 240} height={130} rx={10} fill="#0f6b4f" stroke="#e8c45a" strokeWidth={6} />
      <rect x={x0 + 120} y={signY - 70} width={w - 240} height={130} rx={10} fill="none" stroke={INK} strokeWidth={LW} />
      <text x={x0 + w / 2} y={signY + 22} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={78} fill="#fff">بنك التنمية المحلية</text>
      {/* barred windows */}
      {[0, 1, 2, 4, 5].map((i) => {
        const wx = x0 + 90 + i * 250;
        if (wx > door - 200 && wx < door + 120) return null;
        return <g key={i}>
          <rect x={wx} y={420} width={160} height={250} fill="#18234a" stroke={INK} strokeWidth={LW} />
          <rect x={wx + 8} y={428} width={144} height={60} fill="#2b3970" opacity={0.6} />
          {[0, 1, 2, 3, 4].map((b) => <rect key={b} x={wx + 10 + b * 32} y={420} width={8} height={250} fill="#646b88" stroke={INK} strokeWidth={1} />)}
        </g>;
      })}
      {/* door + porch light */}
      <rect x={door - 120} y={540} width={240} height={420} fill="#0c1330" stroke={INK} strokeWidth={LW * 2} />
      <rect x={door - 106} y={556} width={100} height={392} fill="#2a3a66" opacity={0.85} stroke={INK} strokeWidth={LW} />
      <rect x={door + 6} y={556} width={100} height={392} fill="#2a3a66" opacity={0.85} stroke={INK} strokeWidth={LW} />
      <rect x={door - 20} y={740} width={8} height={46} rx={3} fill="#c9ccd6" stroke={INK} strokeWidth={1} />
      <rect x={door + 12} y={740} width={8} height={46} rx={3} fill="#c9ccd6" stroke={INK} strokeWidth={1} />
      <path d={`M ${door - 40} 516 L ${door + 40} 516 L ${door + 28} 530 L ${door - 28} 530 Z`} fill="#1d2440" stroke={INK} strokeWidth={LW} />
      <ellipse cx={door} cy={532} rx={28} ry={8} fill="#fff1c4" opacity={doorLight} />
      <circle cx={door} cy={536} r={170} fill="url(#lampGlow)" opacity={0.85 * doorLight * (0.95 + 0.05 * Math.sin(t * 9))} />
      <path d={`M ${door - 30} 540 L ${door - 300} 962 L ${door + 300} 962 L ${door + 30} 540 Z`} fill="#ffd27a" opacity={0.13 * doorLight} />
      <rect x={x0} y={940} width={w} height={22} fill="#3a4266" stroke={INK} strokeWidth={LW} />
    </g>
  );
};

const NightStreetBack: React.FC<{t: number; x0?: number; x1?: number; y0?: number}> = ({t, x0 = -1400, x1 = 3400, y0 = -1400}) => (
  <g>
    <rect x={x0} y={y0} width={x1 - x0} height={2600} fill="url(#nightSky)" />
    <Stars x0={x0} x1={x1} y0={y0} y1={100} t={t} n={90} />
    <circle cx={x0 + (x1 - x0) * 0.72} cy={-60} r={46} fill="#f4ecd0" opacity={0.92} />
    <circle cx={x0 + (x1 - x0) * 0.72} cy={-60} r={110} fill="#f4ecd0" opacity={0.07} />
  </g>
);

// ---------------------------------------------------------------- 1. low angle: hands + bags walking (hook, coming out full, and at the bank)
export const HandsBags: React.FC<{t: number; cam: Cam; full: boolean; bg: 'street' | 'bank'; walkDir?: 1 | -1; lamp?: number; speed?: number; stopAt?: number}> =
  ({t, cam, full, bg, walkDir = -1, lamp = 1, speed = 260, stopAt = 1e9}) => {
    const scroll = (Math.min(t, stopAt) * speed) * -walkDir;
    const who = [0, 1, 2, 5];
    return (
      <g>
        <Lyr cam={cam} d={0.35}>
          <rect x={-1200} y={-1200} width={4400} height={2600} fill={NIGHT.sky0} />
          {bg === 'street' ? <g transform={`translate(${(scroll * 0.35) % 640} 0)`}>
            {Array.from({length: 9}, (_, i) => <g key={i} transform={`translate(${-1400 + i * 640} 0)`}>
              <rect x={0} y={-200} width={600} height={1000} fill={i % 2 ? '#1c2447' : '#202a52'} stroke={INK} strokeWidth={LW} />
              <rect x={60} y={360} width={480} height={300} fill="#151b38" stroke={INK} strokeWidth={LW} />
              {Array.from({length: 10}, (_, b) => <rect key={b} x={60} y={364 + b * 30} width={480} height={4} fill="#2a3360" />)}
              <rect x={90} y={40} width={110} height={160} fill={(i * 7) % 3 === 0 ? '#ffcf6b' : '#141c3b'} opacity={0.7} stroke={INK} strokeWidth={LW} />
              <rect x={380} y={40} width={110} height={160} fill={(i * 5) % 4 === 0 ? '#ffcf6b' : '#141c3b'} opacity={0.7} stroke={INK} strokeWidth={LW} />
            </g>)}
          </g> : <g transform="translate(-300 -560) scale(1.3)"><BankFacade t={t} /></g>}
        </Lyr>
        <Lyr cam={cam} d={0.6}>
          {bg === 'street' && <Lamp x={1500} y={760} h={900} t={t} on={lamp} dir={-1} />}
        </Lyr>
        <Lyr cam={cam} d={1}>
          <rect x={-1200} y={960} width={4400} height={800} fill="#151c36" />
          <g transform={`translate(${scroll % 220} 0)`}>
            {Array.from({length: 26}, (_, i) => <rect key={i} x={-1400 + i * 220} y={960} width={6} height={400} fill="#0e1328" transform={`skewX(${(i - 13) * 2})`} />)}
          </g>
          <rect x={-1200} y={956} width={4400} height={8} fill="#2a335c" />
          {who.map((fi, i) => {
            const L = FAMILY[fi].look;
            const ph = t * (speed / 200) + i * 0.27;
            const x = 320 + i * 430 + (i % 2) * 30;
            return <Person key={i} look={L} x={x} y={1010} s={2.55} dir={walkDir} t={t} seed={i} pose={t < stopAt ? 'walk' : 'stand'} phase={ph} sil={SIL} walkBag={full ? 'full' : 'empty'}
              armF={full ? [6, 4] : undefined} />;
          })}
        </Lyr>
        <Lyr cam={cam} d={1.6}>
          <g transform={`translate(${(scroll * 1.6) % 1400} 0)`}>
            {[-1600, -200, 1200, 2600].map((bx) => <g key={bx}>
              <rect x={bx} y={760} width={70} height={420} rx={14} fill="#0b0f22" stroke={INK} strokeWidth={LW} />
              <rect x={bx} y={800} width={70} height={18} fill="#c79a3a" opacity={0.6} />
            </g>)}
          </g>
        </Lyr>
        {/* the street light warms everything it reaches; before it comes on the frame is black */}
        <rect x={0} y={0} width={1920} height={1080} fill="#000" opacity={0.93 * (1 - lamp)} />
      </g>
    );
  };

// ---------------------------------------------------------------- 2. dark vault room: four walk in through the door (door frame in the foreground)
export const VaultRoom: React.FC<{t: number; cam: Cam; walk: number}> = ({t, cam, walk}) => (
  <g>
    <Lyr cam={cam} d={0.55}>
      <rect x={-800} y={-600} width={3600} height={2400} fill="#141a33" />
      {Array.from({length: 14}, (_, i) => <rect key={i} x={-800} y={-600 + i * 120} width={3600} height={3} fill="#10152b" />)}
      <g transform="translate(560 470)">
        <circle r={300} fill="#2b3354" stroke={INK} strokeWidth={4} />
        <circle r={262} fill="#58627f" stroke={INK} strokeWidth={4} />
        {Array.from({length: 16}, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 228} cy={Math.sin(a) * 228} r={11} fill="#8f98b0" stroke={INK} strokeWidth={2} />;
        })}
        <g transform={`rotate(${t * 12})`}>{[0, 60, 120].map((a) => <rect key={a} x={-130} y={-11} width={260} height={22} rx={11} fill="#a9b1c6" stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />)}</g>
        <circle r={44} fill="#a9b1c6" stroke={INK} strokeWidth={3} />
      </g>
      <rect x={1200} y={300} width={500} height={560} fill="#1b2241" stroke={INK} strokeWidth={LW} />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={r + '-' + c} x={1214 + c * 96} y={314 + r * 134} width={86} height={124} rx={4} fill="#262f55" stroke={INK} strokeWidth={1.5} />))}
    </Lyr>
    <Lyr cam={cam} d={1}>
      <path d="M -800 860 L 2800 860 L 2800 1600 L -800 1600 Z" fill="#1b2140" />
      {Array.from({length: 18}, (_, i) => <path key={i} d={`M ${960 + (i - 9) * 140} 860 L ${960 + (i - 9) * 520} 1600`} stroke="#151a34" strokeWidth={3} />)}
      {/* light from the open door behind the camera, and the four walking into it */}
      <path d="M 1500 1600 L 760 860 L 1180 860 L 2300 1600 Z" fill="#ffcf6b" opacity={0.11} />
      {[0, 1, 2, 5].map((fi, i) => {
        const x = 1900 - walk * 900 + i * 260;
        return <g key={i}>
          <ellipse cx={x} cy={1000} rx={70} ry={12} fill="#000" opacity={0.35} />
          <Person look={FAMILY[fi].look} x={x} y={1000} s={1.7} dir={-1} t={t} seed={i} pose="walk" phase={t * 1.4 + i * 0.3} sil={SIL} walkBag="empty" />
        </g>;
      })}
    </Lyr>
    <Lyr cam={cam} d={1.7}>
      <rect x={-500} y={-500} width={560} height={2200} fill="#080b18" stroke={INK} strokeWidth={6} />
      <rect x={1860} y={-500} width={700} height={2200} fill="#080b18" stroke={INK} strokeWidth={6} />
      <rect x={-500} y={-500} width={3200} height={420} fill="#080b18" />
      <rect x={40} y={-500} width={22} height={2200} fill="#2a3150" />
    </Lyr>
  </g>
);

// ---------------------------------------------------------------- 3. money bursts out of a bag toward the camera
export const MoneyBurst: React.FC<{t: number; cam: Cam; at: number}> = ({t, cam, at}) => {
  const age = t - at;
  return (
    <g>
      <Lyr cam={cam} d={0.4}>
        <rect x={-900} y={-700} width={3800} height={2600} fill="#0d1126" />
        <circle cx={960} cy={640} r={900} fill="url(#lampGlow)" opacity={0.35 + 0.1 * Math.sin(t * 3)} />
      </Lyr>
      <Lyr cam={cam} d={1}>
        <rect x={-900} y={880} width={3800} height={900} fill="#151a33" />
        <Bag x={960} y={900} s={2.2} full t={t} open={clamp(age * 2)} />
      </Lyr>
      <Lyr cam={cam} d={1.25}>
        {age > 0 && Array.from({length: 70}, (_, i) => {
          const a0 = -Math.PI / 2 + (rand(i * 3.1) - 0.5) * 2.6;
          const v = 0.5 + rand(i * 7.7) * 0.9;
          const delay = rand(i * 1.9) * 0.9;
          const g = Math.max(0, age - delay);
          if (g <= 0) return null;
          const z = 1 + g * 2.6 * v; // grows: it flies toward the lens
          const px = 960 + Math.cos(a0) * g * 760 * v;
          const py = 640 + Math.sin(a0) * g * 640 * v + g * g * 260;
          const rot = (rand(i) - 0.5) * 720 * g;
          const coin = i % 3 === 0;
          return <g key={i} transform={`translate(${px} ${py}) rotate(${rot}) scale(${z})`} opacity={clamp(2.2 - g * 0.9)}>
            {coin ? <g><circle r={15} fill="#f2c94c" stroke={INK} strokeWidth={2} /><circle r={9} fill="none" stroke="#b8902a" strokeWidth={2} /></g>
              : <g><rect x={-34} y={-17} width={68} height={34} rx={3} fill="#6aa864" stroke={INK} strokeWidth={2} /><circle r={8} fill="none" stroke="#2f5d2d" strokeWidth={2} /></g>}
          </g>;
        })}
      </Lyr>
    </g>
  );
};

// ---------------------------------------------------------------- 4. the six, in a line (lit one by one)
export const LINE_X = [1560, 1340, 1130, 930, 740, 500];
export const Lineup: React.FC<{t: number; cam: Cam; litAt: number[]; tags?: boolean; dim?: number; exclaim?: number; out?: boolean}> =
  ({t, cam, litAt, tags = true, dim = 0, exclaim = -1}) => (
    <g>
      <Lyr cam={cam} d={0.4}>
        <rect x={-900} y={-700} width={3800} height={2600} fill="#0a0d1f" />
        <ellipse cx={1030} cy={200} rx={1100} ry={700} fill="#1b2450" opacity={0.7} />
        <Stars x0={-900} x1={2900} y0={-600} y1={500} t={t} n={50} />
      </Lyr>
      <Lyr cam={cam} d={1}>
        <rect x={-900} y={900} width={3800} height={900} fill="#0b0f22" />
        <ellipse cx={1030} cy={905} rx={900} ry={46} fill="#161d3c" />
        {FAMILY.map((m, i) => {
          const lit = litAt[i] !== undefined ? ramp(t, litAt[i], litAt[i] + 0.28, eout) : 0;
          const col = mixHex('#1d1a33', SIL, lit * (1 - dim * 0.55));
          const x = LINE_X[i];
          return (
            <g key={i}>
              {lit > 0 && <ellipse cx={x} cy={900 - m.look.h! * 0.62} rx={130} ry={260} fill="url(#lampGlow)" opacity={0.6 * lit * (1 - dim)} />}
              <ellipse cx={x} cy={902} rx={70} ry={10} fill="#000" opacity={0.4} />
              <Person look={m.look} x={x} y={900} s={1.32} dir={-1} t={t} seed={i * 2.3} sil={col} gaze={0} />
              {tags && lit > 0 && <text x={x} y={968} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={44}
                fill="#ffd23f" stroke="#10142a" strokeWidth={6} paintOrder="stroke" opacity={lit}>{m.name}</text>}
            </g>
          );
        })}
        {exclaim >= 0 && t >= exclaim && <g transform={`translate(${LINE_X[0]} ${900 - 392 * 1.32 - 18}) scale(${1 + 0.35 * Math.max(0, 1 - (t - exclaim) / 0.18)})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#ff4a3d" stroke="#10142a" strokeWidth={10} paintOrder="stroke">!</text>
        </g>}
      </Lyr>
      <Lyr cam={cam} d={1.6}>
        <rect x={-900} y={1060} width={3800} height={200} fill="#05070f" />
      </Lyr>
    </g>
  );

// ---------------------------------------------------------------- 5. a police flashlight sweeps the dark city, passes over the six, stops far away on "؟"
export const Flashlight: React.FC<{t: number; cam: Cam; beamX: number; qAt: number}> = ({t, cam, beamX, qAt}) => {
  const lit = (x: number) => clamp(1 - Math.abs(x - beamX) / 260);
  return (
    <g>
      <Lyr cam={cam} d={0.5}>
        <rect x={-1500} y={-900} width={5400} height={2600} fill="url(#nightSky)" />
        <Stars x0={-1500} x1={3900} y0={-900} y1={300} t={t} n={80} />
        {Array.from({length: 22}, (_, i) => {
          const bx = -1200 + i * 230, h = 260 + rand(i * 4.1) * 300;
          return <g key={i}>
            <rect x={bx} y={760 - h} width={210} height={h + 300} fill={i % 2 ? '#1c2447' : '#222b53'} stroke={INK} strokeWidth={LW} />
            {Array.from({length: 6}, (_, j) => <rect key={j} x={bx + 24 + (j % 3) * 60} y={790 - h + Math.floor(j / 3) * 90} width={34} height={46}
              fill={rand(i * 9 + j) > 0.6 ? '#ffcf6b' : '#121937'} opacity={0.75} />)}
            {rand(i * 2.2) > 0.7 && <path d={`M ${bx + 40} ${760 - h} Q ${bx + 105} ${700 - h} ${bx + 170} ${760 - h} Z`} fill="#2a335e" stroke={INK} strokeWidth={LW} />}
          </g>;
        })}
      </Lyr>
      <Lyr cam={cam} d={1}>
        <rect x={-1500} y={880} width={5400} height={900} fill="#10152c" />
        {FAMILY.map((m, i) => {
          const x = 760 + i * 120;
          const k = lit(x);
          return <Person key={i} look={m.look} x={x} y={900} s={0.95} dir={-1} t={t} seed={i} sil={mixHex('#151327', SIL, k * 0.85)} />;
        })}
        {/* beam: from the top left corner, a cone hitting the ground at beamX */}
        <path d={`M -600 -500 L -560 -540 L ${beamX + 260} 920 L ${beamX - 260} 920 Z`} fill="url(#beamV)" opacity={0.7} />
        <ellipse cx={beamX} cy={905} rx={280} ry={50} fill="#fffbe0" opacity={0.45} />
        {t >= qAt && <g transform={`translate(${beamX} 640) scale(${0.6 + 0.4 * ramp(t, qAt, qAt + 0.25, eout)})`} opacity={ramp(t, qAt, qAt + 0.15)}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={240} fill="#ffd23f" stroke="#10142a" strokeWidth={12} paintOrder="stroke">؟</text>
        </g>}
      </Lyr>
      <Lyr cam={cam} d={1.5}>
        <rect x={-1500} y={1000} width={5400} height={400} fill="#070a16" />
        <rect x={-300} y={300} width={40} height={900} fill="#070a16" />
      </Lyr>
    </g>
  );
};

// ---------------------------------------------------------------- 6. daylight: one cow, then the herd of 32 (kept from v1, inked)
const HERD = Array.from({length: 31}, (_, i) => {
  const row = Math.floor(i / 8), col = i % 8;
  return {x: -40 + col * 290 + (row % 2) * 140 + (rand(i * 3) - 0.5) * 60, y: 480 + row * 150 + (rand(i * 7) - 0.5) * 30, s: 0.42 + row * 0.12, dir: rand(i * 11) > 0.5 ? 1 : -1};
}).filter((c) => Math.hypot(c.x - 960, c.y - 720) > 260);
export const COW = {x: 960, y: 700};
export const CowField: React.FC<{t: number; cam: Cam; herdAt?: number; night?: number; children?: React.ReactNode}> = ({t, cam, herdAt, night = 0, children}) => (
  <g>
    <Lyr cam={cam} d={0.5}>
      <defs><linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex('#7cc4f2', '#0b1230', night)} /><stop offset="1" stopColor={mixHex('#d9f0ff', '#1c2a55', night)} /></linearGradient></defs>
      <rect x={-1600} y={-800} width={5200} height={1400} fill="url(#day)" />
      <circle cx={1650} cy={130} r={70} fill={mixHex('#fff4c2', '#f4ecd0', night)} />
      <ellipse cx={300} cy={470} rx={900} ry={120} fill={mixHex('#7fb85a', '#1d2b33', night)} stroke={INK} strokeWidth={LW} />
      <ellipse cx={1700} cy={480} rx={900} ry={110} fill={mixHex('#74ad50', '#1a2830', night)} stroke={INK} strokeWidth={LW} />
    </Lyr>
    <Lyr cam={cam} d={1}>
      <rect x={-1600} y={460} width={5200} height={1400} fill={mixHex('#8cc463', '#16222e', night)} />
      {Array.from({length: 60}, (_, i) => <path key={i} d={`M ${-500 + rand(i) * 3000} ${520 + rand(i * 5) * 600} l 6 -18 l 6 18`} stroke={mixHex('#6aa046', '#0f1820', night)} strokeWidth={4} fill="none" />)}
      {herdAt !== undefined && HERD.map((c, i) => {
        const k = ramp(t, herdAt + 0.03 * i, herdAt + 0.03 * i + 0.3, eout);
        if (k <= 0) return null;
        return <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}><Cow x={c.x} y={c.y} s={c.s} dir={c.dir as 1 | -1} t={t} seed={i} /></g>;
      })}
      <Cow x={COW.x} y={COW.y} s={1.25} t={t} dir={-1} seed={99} />
      {children}
    </Lyr>
    <Lyr cam={cam} d={1.5}>
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${-300 + i * 190} 1120 q 10 -60 22 -90 q 4 40 -6 90 Z`} fill={mixHex('#5e9a3e', '#0c141a', night)} stroke={INK} strokeWidth={2} />)}
    </Lyr>
  </g>
);

// ---------------------------------------------------------------- 7. bridge: from the field to the night street (one long strip, day fades to night)
export const Bridge: React.FC<{t: number; cam: Cam; night: number; children?: React.ReactNode}> = ({t, cam, night, children}) => (
  <g>
    <Lyr cam={cam} d={0.5}>
      <defs><linearGradient id="brSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex('#7cc4f2', NIGHT.sky0, night)} /><stop offset="1" stopColor={mixHex('#d9f0ff', NIGHT.sky1, night)} /></linearGradient></defs>
      <rect x={-4200} y={-900} width={8400} height={1900} fill="url(#brSky)" />
      <g opacity={night}><Stars x0={-4200} x1={4200} y0={-900} y1={200} t={t} n={110} /></g>
      <circle cx={-900} cy={60} r={44} fill="#f4ecd0" opacity={night} />
      <circle cx={1500} cy={120} r={70} fill="#fff4c2" opacity={1 - night} />
    </Lyr>
    <Lyr cam={cam} d={1}>
      {/* field on the right */}
      <rect x={-200} y={760} width={4000} height={900} fill={mixHex('#8cc463', '#16222e', night)} />
      <ellipse cx={1400} cy={770} rx={1400} ry={90} fill={mixHex('#7fb85a', '#1a2830', night)} stroke={INK} strokeWidth={LW} />
      <Cow x={1900} y={640} s={0.7} t={t} dir={-1} seed={3} />
      <Cow x={2600} y={660} s={0.6} t={t} seed={5} />
      <g opacity={1 - night * 0.6}>{Array.from({length: 10}, (_, i) => <rect key={i} x={200 + i * 120} y={700} width={12} height={110} fill="#8a6a44" stroke={INK} strokeWidth={2} />)}
        <rect x={190} y={724} width={1220} height={10} fill="#8a6a44" stroke={INK} strokeWidth={2} /></g>
      {/* the street on the left: houses, a lamp, the bank far left */}
      <rect x={-4200} y={860} width={4000} height={900} fill={mixHex('#9a9488', NIGHT.ground, night)} />
      <rect x={-4200} y={850} width={4000} height={12} fill={mixHex('#c9c2b2', '#2a335c', night)} />
      {Array.from({length: 4}, (_, i) => {
        const bx = -1900 + i * 430;
        return <g key={i}>
          <rect x={bx} y={260 + (i % 2) * 60} width={400} height={600} fill={mixHex('#e9e4d8', '#273160', night)} stroke={INK} strokeWidth={LW} />
          {[0, 1].map((r) => [0, 1].map((c) => <rect key={r + '' + c} x={bx + 60 + c * 170} y={330 + (i % 2) * 60 + r * 200} width={110} height={140}
            fill={(r + c + i) % 3 === 0 ? mixHex('#7aa7c7', '#ffcf6b', night) : mixHex('#7aa7c7', '#151c3c', night)} stroke={INK} strokeWidth={LW} />))}
        </g>;
      })}
      <g transform="translate(-4500 0) scale(1.0)"><BankFacade x0={0} w={2300} t={t} doorLight={night} /></g>
      <Lamp x={-1000} y={860} h={700} t={t} on={night} />
      {children}
    </Lyr>
    <Lyr cam={cam} d={1.5}>
      <rect x={-6000} y={1020} width={12000} height={400} fill={mixHex('#5e9a3e', '#070a16', night)} />
    </Lyr>
  </g>
);

// ---------------------------------------------------------------- 8. bank front at night: the main stage of chapter 1
export const STAGE = {table: 940, guard: 780, fahman: 560, friendSeat: 1110, ground: 960};
export type GuardState = {x?: number; pose?: 'sit' | 'stand' | 'walk'; tea?: number; smile?: number; laugh?: number; mouth?: number; gaze?: number; tilt?: number;
  armF?: [number, number]; armB?: [number, number]; dir?: 1 | -1; phase?: number};
export type FriendState = GuardState & {squint?: number};
export const BankFront: React.FC<{t: number; cam: Cam; guard: GuardState; friend?: FriendState | null; fahman?: {pose: FPose; prev?: FPose; swapAt?: number; x?: number; sit?: boolean} | null;
  glasses?: number; blurBack?: number; lampFg?: boolean; sign?: boolean}> = ({t, cam, guard, friend, fahman, glasses = 2, blurBack = 0, lampFg = true, sign = false}) => (
  <g>
    <Lyr cam={cam} d={0.35} blur={blurBack}>
      <NightStreetBack t={t} />
    </Lyr>
    <Lyr cam={cam} d={0.7} blur={blurBack}>
      <rect x={-1400} y={940} width={4800} height={800} fill={NIGHT.ground} />
      <BankFacade t={t} />
      <rect x={-1400} y={120} width={1660} height={840} fill="#283260" stroke={INK} strokeWidth={LW} />
      {[0, 1].map((r) => [0, 1, 2].map((c) => <rect key={r + '' + c} x={-1300 + c * 500} y={260 + r * 300} width={170} height={200} fill={(r + c) % 2 ? '#ffcf6b' : '#151c3c'} opacity={0.7} stroke={INK} strokeWidth={LW} />))}
    </Lyr>
    <Lyr cam={cam} d={1}>
      <rect x={-1400} y={STAGE.ground} width={4800} height={800} fill="#161d38" />
      <rect x={-1400} y={STAGE.ground - 4} width={4800} height={8} fill="#2a335c" />
      <ellipse cx={1000} cy={STAGE.ground + 6} rx={520} ry={36} fill="url(#warmPool)" />
      {fahman && <Fahman x={fahman.x ?? STAGE.fahman} y={STAGE.ground} h={430} t={t} pose={fahman.pose} prev={fahman.prev} swapAt={fahman.swapAt} sit={fahman.sit ?? true} chair seed={2} />}
      {/* the friend's empty chair, the guard's chair */}
      <Chair x={(guard.x ?? STAGE.guard) - 10} y={STAGE.ground} dir={1} />
      {friend && friend.pose === 'sit' && <Chair x={(friend.x ?? 1150) + 10} y={STAGE.ground} dir={-1} />}
      <Person look={GUARD} x={guard.x ?? STAGE.guard} y={STAGE.ground} t={t} dir={guard.dir ?? 1} pose={guard.pose ?? 'sit'} tea={guard.tea ?? -1} smile={guard.smile ?? 0.8}
        laugh={guard.laugh ?? 0} mouth={guard.mouth ?? 0} gaze={guard.gaze ?? 0.3} tilt={guard.tilt ?? 0} armF={guard.armF} armB={guard.armB} phase={guard.phase} squint={0.2} seed={1} />
      <Table x={STAGE.table} y={STAGE.ground} t={t} glasses={glasses} />
      {friend && <Person look={FRIEND} x={friend.x ?? 1150} y={STAGE.ground} t={t} dir={friend.dir ?? -1} pose={friend.pose ?? 'sit'} tea={friend.tea ?? -1}
        smile={friend.smile ?? 0.35} mouth={friend.mouth ?? 0} gaze={friend.gaze ?? 0} squint={friend.squint ?? 0.25} armF={friend.armF} armB={friend.armB} phase={friend.phase} seed={4} />}
    </Lyr>
    {lampFg && <Lyr cam={cam} d={1.55}>
      <rect x={170} y={-900} width={36} height={2400} fill="#090c1a" stroke={INK} strokeWidth={LW} />
      <rect x={-1600} y={1110} width={5200} height={400} fill="#090c1a" />
    </Lyr>}
    {sign && <Lyr cam={cam} d={1.45}>
      {/* corner building close to the lens with the street plaque */}
      <rect x={-900} y={-1400} width={1200} height={1700} fill="#20294f" stroke={INK} strokeWidth={LW} />
      <rect x={-900} y={-1400} width={1200} height={1700} fill="#0a0f24" opacity={0.35} />
      <g transform="translate(-20 -300)">
        <rect x={-300} y={-74} width={600} height={148} rx={14} fill="#1f5fb0" stroke="#fff" strokeWidth={9} />
        <rect x={-300} y={-74} width={600} height={148} rx={14} fill="none" stroke={INK} strokeWidth={LW} />
        <text x={0} y={22} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#fff">شارع علي بومنجل</text>
      </g>
    </Lyr>}
  </g>
);

const Chair: React.FC<{x: number; y: number; dir: 1 | -1}> = ({x, y, dir}) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1)`} stroke={INK} strokeWidth={LW} strokeLinejoin="round">
    <rect x={-48} y={-190} width={12} height={190} fill="#5c3720" />
    <rect x={-48} y={-200} width={12} height={110} fill="#6a4026" transform="rotate(-6 -42 -90)" />
    <rect x={-48} y={-106} width={96} height={12} rx={3} fill="#8a5632" />
    <rect x={36} y={-100} width={10} height={100} fill="#6a4026" />
    <rect x={-38} y={-100} width={10} height={100} fill="#6a4026" />
  </g>
);
export const Table: React.FC<{x: number; y: number; t: number; glasses?: number; scale?: number}> = ({x, y, t, glasses = 2, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-8} y={-122} width={16} height={122} fill="#4a2c18" stroke={INK} strokeWidth={LW} />
    <ellipse cx={0} cy={-2} rx={44} ry={8} fill="#4a2c18" stroke={INK} strokeWidth={LW} />
    <ellipse cx={0} cy={-124} rx={74} ry={14} fill="#7a4a2a" stroke={INK} strokeWidth={LW} />
    <path d="M -36 -130 L -30 -150 L -22 -150 L -18 -132 Z" fill="#cfd2dc" stroke={INK} strokeWidth={1.4} />
    <ellipse cx={-26} cy={-152} rx={10} ry={4} fill="#cfd2dc" stroke={INK} strokeWidth={1.4} />
    {glasses >= 1 && <TeaGlass x={10} y={-140} s={0.85} />}
    {glasses >= 2 && <TeaGlass x={40} y={-140} s={0.85} />}
    {glasses >= 1 && <Steam x={12} y={-156} t={t} s={0.7} />}
  </g>
);

// ---------------------------------------------------------------- 9. close shots at the bank door (guard face, over-the-shoulder, friend face)
// who: the person facing the camera. fg: the other person's back + shoulder, huge and soft in the foreground
export const CloseAtDoor: React.FC<{t: number; cam: Cam; who: 'guard' | 'friend'; fg?: boolean; face: GuardState & {squint?: number};
  fahman?: {pose: FPose; prev?: FPose; swapAt?: number} | null; backBlur?: number; glassDown?: number}> =
  ({t, cam, who, fg = true, face, fahman, backBlur = 5, glassDown = -1}) => {
    const L = who === 'guard' ? GUARD : FRIEND;
    const O = who === 'guard' ? FRIEND : GUARD;
    const dir: 1 | -1 = who === 'guard' ? 1 : -1;
    const x = who === 'guard' ? 1180 : 760;
    return (
      <g>
        <Lyr cam={cam} d={0.5} blur={backBlur}>
          <NightStreetBack t={t} />
          <g transform="translate(-260 -560) scale(1.35)"><BankFacade t={t} /></g>
        </Lyr>
        <Lyr cam={cam} d={0.8} blur={Math.max(0, backBlur - 2)}>
          {fahman && <Fahman x={who === 'guard' ? 1680 : 260} y={1000} h={430} t={t} pose={fahman.pose} prev={fahman.prev} swapAt={fahman.swapAt} sit chair seed={2} />}
        </Lyr>
        <Lyr cam={cam} d={1}>
          <Person look={L} x={x} y={1330} s={2.5} t={t} dir={(-dir) as 1 | -1} pose="sit" tea={face.tea ?? -1} smile={face.smile ?? 0.6} laugh={face.laugh ?? 0}
            mouth={face.mouth ?? 0} gaze={face.gaze ?? 0} squint={face.squint ?? 0} tilt={face.tilt ?? 0} armF={face.armF} seed={who === 'guard' ? 1 : 4} />
          {glassDown >= 0 && <g>
            <rect x={who === 'guard' ? 1000 : 900} y={1150} width={520} height={40} rx={10} fill="#7a4a2a" stroke={INK} strokeWidth={LW} />
            <TeaGlass x={lerp(x - dir * 120, (who === 'guard' ? 1000 : 900) + 200, glassDown)} y={lerp(980, 1130, glassDown)} s={2.4} />
          </g>}
        </Lyr>
        {fg && <Lyr cam={cam} d={1.45} blur={4}>
          <g transform={`translate(${who === 'guard' ? 560 : 1420} 1230) scale(3.6)`}>
            <path d="M -120 40 Q -110 -60 -40 -80 L 40 -80 Q 110 -60 120 40 Z" fill={who === 'guard' ? '#2c2f37' : '#2b3f73'} stroke={INK} strokeWidth={LW} />
            <ellipse cx={0} cy={-120} rx={34} ry={40} fill={O.skin} stroke={INK} strokeWidth={LW} />
            <path d="M -35 -110 Q -38 -170 0 -168 Q 38 -170 35 -110 Q 0 -96 -35 -110 Z" fill={who === 'guard' ? O.hair : '#1f2d57'} stroke={INK} strokeWidth={LW} />
          </g>
        </Lyr>}
      </g>
    );
  };

// ---------------------------------------------------------------- 10. extreme close-up: the friend's eyes, then rack focus to the bank door behind
export const EyesECU: React.FC<{t: number; cam: Cam; narrow: number; slide: number; focus: number}> = ({t, cam, narrow, slide, focus}) => {
  const sk = FRIEND.skin;
  const open = 1 - 0.55 * narrow;
  return (
    <g>
      <Lyr cam={cam} d={0.6} blur={8 * (1 - focus)}>
        <rect x={-800} y={-600} width={3600} height={2400} fill="#0c1330" />
        <g transform="translate(-1500 -1100) scale(2.6)"><BankFacade t={t} /></g>
      </Lyr>
      <Lyr cam={cam} d={1} blur={7 * focus}>
        <g opacity={1}>
          <path d="M -400 180 Q 960 120 2400 200 L 2400 820 Q 960 900 -400 820 Z" fill={sk} stroke={INK} strokeWidth={4} />
          <path d="M -400 640 Q 960 600 2400 660 L 2400 820 Q 960 900 -400 820 Z" fill={shade(sk, 0.18)} />
          {[-1, 1].map((m) => {
            const cx = 960 + m * 380 - 140, cy = 500;
            const eh = 120 * open;
            return <g key={m}>
              <path d={`M ${cx - 230} ${cy - 210 - narrow * 40} L ${cx + 230} ${cy - 175 + m * -10 + narrow * 25}`} stroke={FRIEND.hair} strokeWidth={58} strokeLinecap="round" />
              <ellipse cx={cx} cy={cy} rx={190} ry={eh} fill="#fbf3e6" stroke={INK} strokeWidth={6} />
              <circle cx={cx - 60 + slide * 150} cy={cy + 6} r={Math.min(78, eh)} fill="#4a2a18" />
              <circle cx={cx - 60 + slide * 150} cy={cy + 6} r={Math.min(40, eh * 0.6)} fill="#120a06" />
              <circle cx={cx - 84 + slide * 150} cy={cy - 20} r={14} fill="#fff" />
              <path d={`M ${cx - 200} ${cy - eh * 0.1} Q ${cx} ${cy - eh - 30} ${cx + 200} ${cy - eh * 0.1}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
              <path d={`M ${cx - 170} ${cy + eh * 0.5} Q ${cx} ${cy + eh + 10} ${cx + 170} ${cy + eh * 0.5}`} stroke={shade(sk, 0.4)} strokeWidth={8} fill="none" />
            </g>;
          })}
        </g>
      </Lyr>
    </g>
  );
};

// ---------------------------------------------------------------- 11. he walks home: dark street from behind, a door at the end closes
export const WalkHome: React.FC<{t: number; cam: Cam; k: number; doorClose: number}> = ({t, cam, k, doorClose}) => {
  const vx = 960, vy = 520;
  const fz = lerp(1.7, 0.62, k);
  const fx = lerp(1000, 760, k), fy = lerp(1180, 760, k);
  return (
    <g>
      <Lyr cam={cam} d={0.5}>
        <rect x={-800} y={-600} width={3600} height={2400} fill="url(#nightSky)" />
        <Stars x0={-800} x1={2800} y0={-600} y1={300} t={t} n={60} />
      </Lyr>
      <Lyr cam={cam} d={1}>
        <path d={`M -800 1300 L ${vx - 40} ${vy} L ${vx + 40} ${vy} L 2800 1300 Z`} fill="#141a32" />
        {[-1, 1].map((m) => <g key={m}>
          {Array.from({length: 6}, (_, i) => {
            const z0 = 1 / (1 + i * 0.55), z1 = 1 / (1 + (i + 1) * 0.55);
            const xa = vx + m * 1500 * z0, xb = vx + m * 1500 * z1;
            const top0 = vy - 900 * z0, top1 = vy - 900 * z1, bot0 = vy + 760 * z0, bot1 = vy + 760 * z1;
            return <path key={i} d={`M ${xa} ${top0} L ${xb} ${top1} L ${xb} ${bot1} L ${xa} ${bot0} Z`} fill={i % 2 ? '#1e2750' : '#232d5a'} stroke={INK} strokeWidth={LW} />;
          })}
        </g>)}
        {/* the house door at the end of the street, warm light inside, closing */}
        <g transform={`translate(${vx - 150} ${vy - 10})`}>
          <rect x={-46} y={-130} width={92} height={150} fill="#ffcf6b" stroke={INK} strokeWidth={LW} />
          <rect x={-46} y={-130} width={92 * clamp(doorClose)} height={150} fill="#3b2418" stroke={INK} strokeWidth={LW} />
          <circle cx={0} cy={-60} r={140} fill="url(#lampGlow)" opacity={0.5 * (1 - doorClose)} />
        </g>
        <Person look={FRIEND} x={fx} y={fy} s={fz} t={t} dir={1} pose="walk" phase={t * 1.2} back noFace seed={4} />
      </Lyr>
    </g>
  );
};

// ---------------------------------------------------------------- 12. the living room at night: rim-lit silhouettes around the table
export const ROOM = [
  {fi: 0, x: 1390, y: 930}, {fi: 1, x: 1180, y: 860}, {fi: 2, x: 990, y: 850}, {fi: 3, x: 820, y: 860}, {fi: 4, x: 660, y: 880}, {fi: 5, x: 470, y: 930},
];
export const LivingRoom: React.FC<{t: number; cam: Cam; inAt: number[]; door?: number; lean?: number}> = ({t, cam, inAt, door = 1, lean = 0}) => (
  <g>
    <Lyr cam={cam} d={0.6}>
      <rect x={-800} y={-600} width={3600} height={1520} fill="#1a1114" />
      {Array.from({length: 30}, (_, i) => <rect key={i} x={-800 + i * 120} y={-600} width={2} height={1520} fill="#21161a" />)}
      <rect x={260} y={180} width={260} height={300} fill="#0e1430" stroke={INK} strokeWidth={LW} />
      <Stars x0={270} x1={510} y0={190} y1={470} t={t} n={10} />
      <path d="M 390 180 L 390 480 M 260 330 L 520 330" stroke="#2a1c1c" strokeWidth={10} />
      {/* the front door (left wall), closing */}
      <g transform="translate(-260 300)">
        <rect x={0} y={0} width={240} height={620} fill="#ffcf6b" opacity={0.85 * (1 - door)} />
        <rect x={0} y={0} width={240} height={620} fill="none" stroke={INK} strokeWidth={6} />
        <rect x={0} y={0} width={240 * Math.max(0.05, door)} height={620} fill="#3b2418" stroke={INK} strokeWidth={LW} />
      </g>
      {/* the lamp */}
      <g transform="translate(1720 300)">
        <rect x={-6} y={0} width={12} height={620} fill="#2a1c16" />
        <path d="M -70 0 L 70 0 L 44 -90 L -44 -90 Z" fill="#e8a24a" stroke={INK} strokeWidth={LW} />
        <circle cx={0} cy={-40} r={420} fill="url(#lampGlow)" opacity={0.55 + 0.04 * Math.sin(t * 5)} />
      </g>
    </Lyr>
    <Lyr cam={cam} d={1}>
      <rect x={-800} y={900} width={3600} height={800} fill="#120b0d" />
      <ellipse cx={1500} cy={920} rx={900} ry={120} fill="#ff9a3c" opacity={0.08} />
      {ROOM.map((m, i) => {
        const k = inAt[i] < 0 ? 1 : ramp(t, inAt[i], inAt[i] + 0.35, eout);
        if (k <= 0) return null;
        return <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}>
          <Person look={FAMILY[m.fi].look} x={m.x} y={m.y} s={1.05} dir={-1} t={t} seed={i * 1.7} sil={DARK_SIL} rim="#ff9a3c" lean={lean * (i % 2 ? 4 : -4)} />
        </g>;
      })}
      {/* table in front of them */}
      <rect x={560} y={820} width={800} height={40} rx={8} fill="#2a1a12" stroke="#ff9a3c" strokeWidth={2} />
      <rect x={600} y={860} width={20} height={220} fill="#1d120c" /><rect x={1300} y={860} width={20} height={220} fill="#1d120c" />
      <path d="M 820 822 L 1020 812 L 1040 820 L 840 830 Z" fill="#d8cfb8" opacity={0.6} />
    </Lyr>
    <Lyr cam={cam} d={1.6}>
      <path d="M 1640 1400 L 1660 760 Q 1760 700 1860 760 L 1880 1400 Z" fill="#0a0607" stroke="#ff9a3c" strokeWidth={2} opacity={0.95} />
    </Lyr>
  </g>
);

// ---------------------------------------------------------------- 13. top-down: the plan of the bank drawn in pencil, hands point
export const TopDown: React.FC<{t: number; cam: Cam; drawAt: number}> = ({t, cam, drawAt}) => {
  const k = ramp(t, drawAt, drawAt + 1.3, (x) => x);
  const P = 'M 640 300 L 1280 300 L 1280 780 L 1060 780 M 900 780 L 640 780 L 640 300';
  const V = 'M 1080 340 L 1250 340 L 1250 520 L 1080 520 Z';
  const len = 2400, vlen = 680;
  const tip = penAt(k);
  return (
    <g>
      <Lyr cam={cam} d={0.7}>
        <rect x={-900} y={-900} width={3800} height={2900} fill="#3a2416" />
        {Array.from({length: 26}, (_, i) => <rect key={i} x={-900} y={-900 + i * 110} width={3800} height={4} fill="#311e12" />)}
      </Lyr>
      <Lyr cam={cam} d={1}>
        <rect x={520} y={200} width={880} height={700} fill="#efe8d6" stroke={INK} strokeWidth={4} transform="rotate(-3 960 550)" />
        <g transform="rotate(-3 960 550)">
          {Array.from({length: 14}, (_, i) => <rect key={i} x={540} y={240 + i * 48} width={840} height={2} fill="#c9d3e6" />)}
          <path d={P} stroke="#3a3a46" strokeWidth={9} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - clamp(k * 1.35))} strokeLinecap="round" />
          <path d={V} stroke="#c8352b" strokeWidth={9} fill="none" strokeDasharray={vlen} strokeDashoffset={vlen * (1 - clamp((k - 0.72) / 0.28))} strokeLinecap="round" />
          {k > 0.95 && <circle cx={1165} cy={430} r={40} fill="none" stroke="#c8352b" strokeWidth={8} opacity={ramp(t, drawAt + 1.3, drawAt + 1.5)} />}
          <g transform={`translate(${tip[0]} ${tip[1]}) rotate(-35)`}>
            <rect x={-12} y={-300} width={24} height={280} fill="#f2c94c" stroke={INK} strokeWidth={3} />
            <path d="M -12 -20 L 12 -20 L 0 10 Z" fill="#e8cfa0" stroke={INK} strokeWidth={3} />
          </g>
        </g>
        {/* hands pointing at the vault (rim-lit, from the edge of the table) */}
        {[{x: 1620, y: 300, a: 70, at: 0.8}, {x: 1500, y: 980, a: 140, at: 1.2}, {x: 260, y: 620, a: -100, at: 1.5}].map((h, i) => {
          const kk = ramp(t, drawAt + h.at, drawAt + h.at + 0.4, eout);
          return <g key={i} transform={`translate(${lerp(h.x + Math.sin(rad(h.a)) * 300, h.x, kk)} ${lerp(h.y - Math.cos(rad(h.a)) * 300, h.y, kk)}) rotate(${h.a})`} filter="url(#rimR)">
            <rect x={-40} y={0} width={80} height={600} rx={36} fill="#140d0e" />
            <ellipse cx={0} cy={-10} rx={46} ry={56} fill="#140d0e" />
            <rect x={-8} y={-130} width={22} height={120} rx={11} fill="#140d0e" />
          </g>;
        })}
      </Lyr>
    </g>
  );
};
const rad = (d: number) => (d * Math.PI) / 180;
function penAt(k: number): [number, number] {
  const pts: [number, number][] = [[640, 300], [1280, 300], [1280, 780], [1060, 780], [900, 780], [640, 780], [640, 300], [1080, 340], [1250, 340], [1250, 520], [1080, 520]];
  const u = clamp(k) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(u));
  const f = u - i;
  return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
}

// ---------------------------------------------------------------- 14. wall calendar: pages tear off fast, stops on "آخر الأسبوع" (only the top two pages exist, opaque)
export const Calendar: React.FC<{t: number; cam: Cam; at: number; end: number}> = ({t, cam, at, end}) => {
  const pages = ['12', '13', '14', '15', '16', '17'];
  const n = pages.length;
  const u = clamp((t - at) / (end - at)) * n; // pages torn so far
  const cur = Math.min(n, Math.floor(u));
  const f = u - cur;
  const thud = t >= end ? Math.max(0, 1 - (t - end) / 0.25) : 0;
  const Page: React.FC<{label: string; last?: boolean}> = ({label, last}) => (
    <g>
      <rect x={-260} y={-300} width={520} height={600} rx={12} fill="#f6f1e4" stroke={INK} strokeWidth={4} />
      <rect x={-260} y={-300} width={520} height={120} rx={12} fill="#c8352b" stroke={INK} strokeWidth={4} />
      <text x={0} y={-218} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff">الأسبوع ده</text>
      {last ? <text x={0} y={70} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={88} fill="#c8352b">آخر الأسبوع</text>
        : <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={230} fill="#2a2a34">{label}</text>}
    </g>
  );
  return (
    <g>
      <Lyr cam={cam} d={0.7}>
        <rect x={-900} y={-700} width={3800} height={2600} fill="#2a1a1a" />
        {Array.from({length: 30}, (_, i) => <rect key={i} x={-900 + i * 130} y={-700} width={3} height={2600} fill="#331f1f" />)}
        <circle cx={1500} cy={140} r={500} fill="url(#lampGlow)" opacity={0.35} />
      </Lyr>
      <Lyr cam={cam} d={1}>
        <g transform={`translate(960 560) scale(${1 + 0.04 * thud}) rotate(${thud * 1.5})`}>
          <rect x={-250} y={-290} width={520} height={600} rx={12} fill="#000" opacity={0.35} transform="translate(14 14)" />
          {/* the page underneath (what the top page reveals) */}
          {cur + 1 <= n && <Page label={pages[cur + 1] ?? ''} last={cur + 1 >= n} />}
          {cur >= n && <Page label="" last />}
          {/* the page being torn: it lifts and flies off to the upper left */}
          {cur < n && <g transform={`translate(${-f * 700} ${-f * 520}) rotate(${-f * 50})`} opacity={1 - f * 0.6}><Page label={pages[cur]} /></g>}
          <rect x={-200} y={-318} width={400} height={26} rx={10} fill="#3a3a44" stroke={INK} strokeWidth={3} />
        </g>
      </Lyr>
      <Lyr cam={cam} d={1.5}>
        <rect x={1500} y={-300} width={600} height={1600} fill="#140c0c" />
      </Lyr>
    </g>
  );
};

// ---------------------------------------------------------------- 15. that night: the four walk toward the bank, seen from behind; their shadows reach the door
export const Approach: React.FC<{t: number; cam: Cam; k: number; stopAt: number}> = ({t, cam, k, stopAt}) => {
  const walking = t < stopAt;
  return (
    <g>
      <Lyr cam={cam} d={0.45}>
        <NightStreetBack t={t} />
      </Lyr>
      <Lyr cam={cam} d={0.75}>
        <rect x={-1400} y={700} width={4800} height={900} fill="#12182f" />
        <g transform="translate(560 260) scale(0.5)"><BankFacade t={t} /></g>
        <rect x={-1400} y={100} width={1940} height={640} fill="#202a52" stroke={INK} strokeWidth={LW} />
        <rect x={1380} y={100} width={1900} height={640} fill="#1c2447" stroke={INK} strokeWidth={LW} />
      </Lyr>
      <Lyr cam={cam} d={1}>
        <path d="M -1400 1700 L 900 738 L 1600 738 L 3400 1700 Z" fill="#161d38" />
        <path d="M 300 1500 L 1080 760 L 1420 760 L 2000 1500 Z" fill="#ffcf6b" opacity={0.16} />
        {[0, 1, 2, 5].map((fi, i) => {
          const x = 690 + i * 200 + Math.sin(i * 2) * 20;
          const y = lerp(1250, 1060, k) + (i % 2) * 20;
          const s = lerp(1.6, 1.15, k);
          return <g key={i}>
            {/* long shadow toward the bank door */}
            <g transform={`translate(${x} ${y}) skewX(${(x - 1250) / 9}) scale(${s * 0.9} ${-s * 1.05})`} opacity={0.75}>
              <Person look={FAMILY[fi].look} x={0} y={0} t={t} seed={i} pose={walking ? 'walk' : 'stand'} phase={t * 1.3 + i * 0.3} sil="#05070f" dir={1} />
            </g>
            <Person look={FAMILY[fi].look} x={x} y={y} s={s} t={t} seed={i} pose={walking ? 'walk' : 'stand'} phase={t * 1.3 + i * 0.3} sil={SIL} back noFace dir={1} walkBag="empty" />
          </g>;
        })}
      </Lyr>
      <Lyr cam={cam} d={1.6}>
        <rect x={-1400} y={1280} width={4800} height={300} fill="#060812" />
        <Lamp x={-80} y={1300} h={1500} t={t} />
      </Lyr>
    </g>
  );
};

// ---------------------------------------------------------------- 16. inside the bank: the guard pours two glasses and waits; the door handle
export const Inside: React.FC<{t: number; cam: Cam; pour: number; gaze: number; smile?: number; lookUp?: number}> = ({t, cam, pour, gaze, smile = 0.9, lookUp = 0}) => {
  const gx = 820;
  const fill1 = clamp(pour * 2), fill2 = clamp(pour * 2 - 1);
  const potX = lerp(1010, 1070, clamp(pour * 2 - 0.9)), potY = 700;
  return (
    <g>
      <Lyr cam={cam} d={0.55}>
        <rect x={-900} y={-600} width={3800} height={2400} fill="#20283f" />
        {Array.from({length: 10}, (_, i) => <rect key={i} x={-900 + i * 420} y={-600} width={8} height={1600} fill="#1a2135" />)}
        <rect x={-300} y={520} width={1100} height={320} fill="#2c3550" stroke={INK} strokeWidth={LW} />
        <rect x={-300} y={500} width={1100} height={30} fill="#3b4566" stroke={INK} strokeWidth={LW} />
        <rect x={-200} y={240} width={360} height={200} fill="#151b30" stroke={INK} strokeWidth={LW} />
        <text x={-20} y={360} textAnchor="middle" direction="rtl" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#3c4a72">الشبّاك</text>
        <circle cx={600} cy={120} r={380} fill="url(#lampGlow)" opacity={0.3} />
      </Lyr>
      <Lyr cam={cam} d={1}>
        <rect x={-900} y={940} width={3800} height={800} fill="#2a2f45" />
        {Array.from({length: 20}, (_, i) => <path key={i} d={`M ${-900 + i * 200} 940 L ${-1600 + i * 300} 1700`} stroke="#23283b" strokeWidth={3} />)}
        {/* glass door on the right with its handle */}
        <rect x={1500} y={160} width={520} height={800} fill="#0c1330" stroke={INK} strokeWidth={6} />
        <rect x={1520} y={180} width={480} height={760} fill="#1e2b55" opacity={0.75} />
        <rect x={1540} y={540} width={120} height={14} rx={6} fill="#c9ccd6" stroke={INK} strokeWidth={2} />
        <Person look={GUARD} x={gx} y={960} s={1.25} t={t} dir={1} pose="stand" smile={smile} gaze={gaze} squint={0.25} tilt={lookUp * -6}
          armF={pour > 0 && pour < 1 ? [58, 96] : [10, 30]} seed={1} />
        <Table x={1050} y={960} t={t} glasses={0} scale={1.25} />
        <g transform="translate(1050 960) scale(1.25)">
          <TeaGlass x={-20} y={-170} level={fill1 * 0.8} />
          <TeaGlass x={30} y={-170} level={fill2 * 0.8} />
          {fill1 > 0.2 && <Steam x={-20} y={-186} t={t} s={0.6} />}
          {fill2 > 0.2 && <Steam x={30} y={-186} t={t} s={0.6} />}
        </g>
        {pour > 0 && pour < 1 && <g>
          <g transform={`translate(${potX - 30} ${potY - 60}) rotate(-28)`}>
            <path d="M -40 0 Q -46 -60 0 -64 Q 46 -60 40 0 Z" fill="#cfd2dc" stroke={INK} strokeWidth={2.4} />
            <path d="M 38 -30 Q 70 -40 84 -66" stroke="#cfd2dc" strokeWidth={10} fill="none" />
            <path d="M 38 -30 Q 70 -40 84 -66" stroke={INK} strokeWidth={2} fill="none" />
          </g>
          <path d={`M ${potX + 20} ${potY - 130} Q ${potX + 30} ${potY - 60} ${potX + (pour < 0.5 ? -38 : 24)} ${potY - 2 + 60}`} stroke="#c8741f" strokeWidth={5} fill="none" opacity={0.9} />
        </g>}
      </Lyr>
      <Lyr cam={cam} d={1.6}>
        <rect x={-900} y={1120} width={3800} height={400} fill="#0b0e1a" />
        <rect x={-120} y={-400} width={60} height={2000} fill="#0b0e1a" />
      </Lyr>
    </g>
  );
};

export const Handle: React.FC<{t: number; cam: Cam; turn: number}> = ({t, cam, turn}) => (
  <g>
    <Lyr cam={cam} d={0.6} blur={5}>
      <rect x={-900} y={-600} width={3800} height={2400} fill="#1e2b55" />
      {/* someone behind the frosted glass */}
      <g opacity={0.5 + 0.1 * Math.sin(t * 2)}><Person look={FAMILY[0].look} x={1250} y={1500} s={2.4} t={t} sil="#0a0e1e" dir={-1} /></g>
    </Lyr>
    <Lyr cam={cam} d={1}>
      <rect x={-900} y={-600} width={900} height={2400} fill="#0c1330" stroke={INK} strokeWidth={8} />
      <rect x={0} y={-600} width={2900} height={2400} fill="#a8b8e0" opacity={0.08} />
      <g transform={`translate(820 560)`}>
        <rect x={-90} y={-170} width={180} height={340} rx={40} fill="#9ea3b2" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={0} r={52} fill="#c9ccd6" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${turn * 38})`}>
          <rect x={-20} y={-24} width={520} height={48} rx={22} fill="#d5d8e2" stroke={INK} strokeWidth={6} />
          <rect x={0} y={-18} width={480} height={10} rx={5} fill="#fff" opacity={0.6} />
        </g>
        <circle cx={0} cy={0} r={22} fill="#7c8192" stroke={INK} strokeWidth={4} />
      </g>
    </Lyr>
  </g>
);

export {clamp, eio};
