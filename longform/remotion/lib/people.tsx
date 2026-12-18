// Generic cartoon people, silhouettes, cows and bags, drawn in SVG (no generated pictures).
// Person: feet at (x, y), about 340 units tall standing at s = 1. Limbs are thick round strokes.
import React from 'react';

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (x: number, y: number, len: number, ang: number): [number, number] => [x + len * Math.sin(rad(ang)), y + len * Math.cos(rad(ang))];

export type Outfit = {
  shirt: string; pants: string; skin: string; hair: string; shoes?: string;
  hat?: 'cap' | 'kepi' | null; hatColor?: string; mustache?: boolean; brows?: number; badge?: boolean;
  skirt?: string; scarf?: string; bun?: boolean;
};

export type PersonProps = {
  x: number; y: number; s?: number; dir?: 1 | -1; pose?: 'stand' | 'sit' | 'walk'; phase?: number;
  o: Outfit; blink?: boolean; smile?: number; mouth?: number; look?: number; tea?: number; point?: boolean;
  sil?: string; // silhouette fill: draws everything in one colour, no face
  bag?: 'empty' | 'full' | null; armWave?: number; headTilt?: number; bob?: number;
};

const Limb: React.FC<{pts: [number, number][]; w: number; c: string}> = ({pts, w, c}) => (
  <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

export const Person: React.FC<PersonProps> = (p) => {
  const {x, y, s = 1, dir = 1, pose = 'stand', phase = 0, o, blink = false, smile = 0.6, mouth = 0, look = 0, tea = -1,
    point = false, sil, bag = null, armWave = 0, headTilt = 0, bob = 0} = p;
  const C = (c: string) => sil ?? c;
  const sit = pose === 'sit';
  const walk = pose === 'walk';
  const sw = walk ? Math.sin(phase * Math.PI * 2) : 0;
  const by = (walk ? -Math.abs(Math.cos(phase * Math.PI * 2)) * 6 : 0) + bob;
  const hipY = sit ? -118 : -138;
  const shY = sit ? -238 : -255;
  const headY = sit ? -285 : -302;
  const fx = dir * 8;

  // legs
  let legs: [number, number][][] = [];
  if (sit) {
    legs = [-1, 1].map((k) => [[k * 14, hipY], [dir * 70 + k * 10, hipY + 6], [dir * 74 + k * 10, -10]] as [number, number][]);
  } else {
    legs = [-1, 1].map((k) => {
      const a = walk ? k * 24 * sw : 0;
      const hip: [number, number] = [k * 16, hipY];
      const knee = pt(hip[0], hip[1], 66, a);
      const foot = pt(knee[0], knee[1], 64, a - (walk ? Math.max(0, k * sw) * 18 : 0));
      return [hip, knee, foot];
    });
  }
  // arms: back arm first, front arm last
  const shB: [number, number] = [-dir * 38, shY + 10];
  const shF: [number, number] = [dir * 38, shY + 10];
  const swingB = walk ? -26 * sw : 6 * -dir;
  const elB = pt(shB[0], shB[1], 56, swingB);
  const haB = pt(elB[0], elB[1], 52, swingB + (walk ? 10 : 4) * dir);
  let elF: [number, number], haF: [number, number];
  if (point) {
    elF = pt(shF[0], shF[1], 60, dir * 92);
    haF = pt(elF[0], elF[1], 60, dir * 96);
  } else if (tea >= 0) {
    // forearm lifts the tea glass from the lap (0) to the mouth (1)
    const a1 = dir * (10 + 25 * tea);
    elF = pt(shF[0], shF[1], 56, a1);
    haF = pt(elF[0], elF[1], 50, dir * (115 + 60 * tea));
  } else if (armWave) {
    elF = pt(shF[0], shF[1], 56, dir * (40 + 20 * armWave));
    haF = pt(elF[0], elF[1], 50, dir * (140 + 20 * armWave));
  } else {
    const a = walk ? 26 * sw : 6 * dir;
    elF = pt(shF[0], shF[1], 56, a);
    haF = pt(elF[0], elF[1], 52, a + 4 * dir);
  }
  const shoe = C(o.shoes ?? '#15151c');
  return (
    <g transform={`translate(${x} ${y + by * s}) scale(${s})`}>
      {/* back arm */}
      <Limb pts={[shB, elB, haB]} w={24} c={C(darken(o.shirt))} />
      <circle cx={haB[0]} cy={haB[1]} r={11} fill={C(darken(o.skin))} />
      {walk && bag && <Bag x={haB[0]} y={haB[1] + 6} s={0.42} full={bag === 'full'} hang sil={sil} />}
      {/* legs */}
      {legs.map((l, i) => <Limb key={i} pts={l} w={28} c={C(i === 0 ? darken(o.pants) : o.pants)} />)}
      {legs.map((l, i) => <ellipse key={'s' + i} cx={l[2][0] + dir * 8} cy={l[2][1] + 4} rx={22} ry={10} fill={shoe} />)}
      {/* skirt / dress over legs */}
      {o.skirt && !sit && <path d={`M -44 ${hipY - 10} L 44 ${hipY - 10} L 54 -22 L -54 -22 Z`} fill={C(o.skirt)} />}
      {o.skirt && sit && <path d={`M -44 ${hipY - 10} L 44 ${hipY - 10} L ${dir * 96} ${hipY + 20} L ${dir * 96} -40 L ${dir * 60} -40 L ${dir * 50} ${hipY + 26} L -40 ${hipY + 26} Z`} fill={C(o.skirt)} />}
      {/* torso */}
      <path d={`M ${-46} ${shY + 6} Q 0 ${shY - 14} 46 ${shY + 6} L 44 ${hipY + 4} Q 0 ${hipY + 14} -44 ${hipY + 4} Z`} fill={C(o.shirt)} />
      {!sil && o.badge && <path d={`M ${dir * 22} ${shY + 34} l 7 -10 l 7 10 l -7 10 z`} fill="#f2c94c" />}
      {!sil && <rect x={-44} y={hipY - 6} width={88} height={10} rx={4} fill={darken(o.shirt, 0.35)} />}
      {/* neck + head */}
      <g transform={`rotate(${headTilt} 0 ${headY + 40})`}>
        <rect x={-12} y={headY + 30} width={24} height={24} fill={C(darken(o.skin))} />
        {o.scarf && <path d={`M -56 ${headY + 6} Q -54 ${headY - 58} 0 ${headY - 60} Q 54 ${headY - 58} 56 ${headY + 6} L 50 ${headY + 66} Q 0 ${headY + 84} -50 ${headY + 66} Z`} fill={C(o.scarf)} />}
        <circle cx={0} cy={headY} r={44} fill={C(o.skin)} />
        <circle cx={-dir * 40} cy={headY + 4} r={10} fill={C(darken(o.skin))} />
        {o.bun && <circle cx={-dir * 30} cy={headY - 40} r={20} fill={C(o.hair)} />}
        {!o.hat && !o.scarf && <path d={`M -45 ${headY - 2} Q -46 ${headY - 52} 0 ${headY - 50} Q 46 ${headY - 52} 45 ${headY - 2} Q 30 ${headY - 26} ${-dir * 6} ${headY - 30} Q -30 ${headY - 26} -45 ${headY - 2} Z`} fill={C(o.hair)} />}
        {o.hat === 'cap' && <g>
          <path d={`M -46 ${headY - 12} Q -44 ${headY - 58} 0 ${headY - 58} Q 44 ${headY - 58} 46 ${headY - 12} Z`} fill={C(o.hatColor ?? '#1b264a')} />
          <path d={`M ${dir * 10} ${headY - 14} L ${dir * 66} ${headY - 8} Q ${dir * 64} ${headY - 18} ${dir * 30} ${headY - 22} Z`} fill={C('#0f1530')} />
          {!sil && <circle cx={dir * 8} cy={headY - 36} r={7} fill="#f2c94c" />}
        </g>}
        {o.hat === 'kepi' && <g>
          <path d={`M -42 ${headY - 16} L -38 ${headY - 74} L 38 ${headY - 74} L 42 ${headY - 16} Z`} fill={C(o.hatColor ?? '#203a6b')} />
          <rect x={-42} y={headY - 30} width={84} height={12} fill={C('#f2c94c')} opacity={sil ? 1 : 0.9} />
          <path d={`M ${dir * 6} ${headY - 18} L ${dir * 62} ${headY - 10} L ${dir * 30} ${headY - 24} Z`} fill={C('#0f1530')} />
        </g>}
        {!sil && <Face fx={fx} headY={headY} dir={dir} blink={blink} smile={smile} mouth={mouth} look={look} o={o} />}
      </g>
      {/* front arm + hand (+ tea glass) */}
      <Limb pts={[shF, elF, haF]} w={24} c={C(o.shirt)} />
      <circle cx={haF[0]} cy={haF[1]} r={12} fill={C(o.skin)} />
      {tea >= 0 && <TeaGlass x={haF[0] + dir * 4} y={haF[1] - 8} sil={sil} />}
      {walk && bag && <Bag x={haF[0]} y={haF[1] + 6} s={0.42} full={bag === 'full'} hang sil={sil} />}
    </g>
  );
};

const Face: React.FC<{fx: number; headY: number; dir: number; blink: boolean; smile: number; mouth: number; look: number; o: Outfit}> =
  ({fx, headY, dir, blink, smile, mouth, look, o}) => {
    const ey = headY - 6;
    const px = dir * 3 + look * 4;
    return (
      <g>
        {[-1, 1].map((k) => (
          <g key={k}>
            {blink ? <path d={`M ${fx + k * 17 - 8} ${ey} Q ${fx + k * 17} ${ey + 4} ${fx + k * 17 + 8} ${ey}`} stroke="#1b1b22" strokeWidth={3} fill="none" />
              : <g><ellipse cx={fx + k * 17} cy={ey} rx={8.5} ry={10.5} fill="#fff" /><circle cx={fx + k * 17 + px} cy={ey + 1} r={5} fill="#1b1b22" /></g>}
            <path d={`M ${fx + k * 17 - 10} ${ey - 15 - (o.brows ?? 0)} L ${fx + k * 17 + 10} ${ey - 17 - (o.brows ?? 0) + k * 2}`} stroke={o.hair} strokeWidth={(o.brows ?? 0) > 2 ? 6 : 4} strokeLinecap="round" />
          </g>
        ))}
        <ellipse cx={fx + dir * 5} cy={headY + 9} rx={7} ry={6} fill={darken(o.skin, 0.18)} />
        {o.mustache && <path d={`M ${fx - 18} ${headY + 22} Q ${fx} ${headY + 10} ${fx + 18} ${headY + 22} Q ${fx} ${headY + 17} ${fx - 18} ${headY + 22} Z`} fill={o.hair} />}
        {mouth > 0.15 ? <ellipse cx={fx} cy={headY + 28} rx={8} ry={3 + 6 * mouth} fill="#5a1d1d" />
          : <path d={`M ${fx - 11} ${headY + 26} Q ${fx} ${headY + 26 + 9 * smile} ${fx + 11} ${headY + 26}`} stroke="#5a1d1d" strokeWidth={3.2} fill="none" strokeLinecap="round" />}
      </g>
    );
  };

export const TeaGlass: React.FC<{x: number; y: number; sil?: string}> = ({x, y, sil}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -10 -14 L 10 -14 L 7 14 L -7 14 Z" fill={sil ?? 'rgba(255,255,255,0.35)'} stroke={sil ? 'none' : '#fff'} strokeWidth={1.5} />
    {!sil && <path d="M -8.5 -4 L 8.5 -4 L 7 14 L -7 14 Z" fill="#c8741f" />}
  </g>
);

export const Steam: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g opacity={0.5}>
    {[0, 1].map((k) => {
      const ph = (t * 0.6 + k * 0.5) % 1;
      return <path key={k} d={`M ${x + k * 8 - 4} ${y - ph * 50} q 6 -10 0 -20 q -6 -10 0 -20`} stroke="#fff" strokeWidth={3} fill="none"
        opacity={Math.sin(ph * Math.PI)} strokeLinecap="round" />;
    })}
  </g>
);

export const Bag: React.FC<{x: number; y: number; s?: number; full: boolean; hang?: boolean; sil?: string; t?: number}> = ({x, y, s = 1, full, hang, sil}) => {
  const c = sil ?? '#2b2f3a';
  const d = sil ?? '#1c1f28';
  if (hang) {
    // carried: handle at (x, y); an empty bag hangs flat and thin
    const c2 = sil ? '#4a5272' : c;
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M -16 0 Q 0 -18 16 0" stroke={d} strokeWidth={6} fill="none" />
        {full ? <path d="M -60 6 Q -70 70 -40 96 L 40 96 Q 70 70 60 6 Z" fill={c} />
          : <path d="M -46 6 L 46 6 L 40 150 Q 0 160 -40 150 Z" fill={c2} />}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={full ? 130 : 140} ry={full ? 16 : 10} fill="rgba(0,0,0,0.4)" />
      {full ? <g>
        <path d="M -120 0 Q -132 -96 -60 -110 L 60 -110 Q 132 -96 120 0 Z" fill={c} />
        <path d="M -70 -108 Q 0 -126 70 -108" stroke="#8a8f9c" strokeWidth={5} fill="none" strokeDasharray="6 5" />
        <path d="M -40 -110 Q -30 -160 0 -160 Q 30 -160 40 -110" stroke={d} strokeWidth={12} fill="none" />
        {!sil && [[-50, -118, -18], [-8, -126, 6], [34, -120, 20]].map(([bx, by2, r], i) => (
          <g key={i} transform={`translate(${bx} ${by2}) rotate(${r})`}>
            <rect x={-26} y={-14} width={52} height={28} rx={3} fill="#5e9b5a" stroke="#2f5d2d" strokeWidth={2} />
            <circle cx={0} cy={0} r={7} fill="none" stroke="#2f5d2d" strokeWidth={2} />
          </g>
        ))}
      </g> : <g>
        <path d="M -140 0 Q -130 -22 -100 -26 Q -40 -18 0 -30 Q 50 -18 100 -26 Q 134 -22 140 0 Z" fill={c} />
        <path d="M -90 -18 Q -40 -8 0 -20 Q 40 -8 90 -18" stroke="#8a8f9c" strokeWidth={4} fill="none" strokeDasharray="6 5" />
        <path d="M -40 -24 Q -20 -50 0 -46 Q 20 -50 40 -24" stroke={d} strokeWidth={10} fill="none" />
      </g>}
    </g>
  );
};

// Cow: centre of the body at (x, y), facing dir. chew 0..1, tail phase, blink
export const Cow: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; t: number; seed?: number}> = ({x, y, s = 1, dir = 1, t, seed = 0}) => {
  const chew = Math.sin(t * 9 + seed) * 3;
  const tail = Math.sin(t * 2.4 + seed * 1.7) * 14;
  const blink = ((t + seed * 0.37) % 3.4) < 0.1;
  const head = Math.sin(t * 0.8 + seed) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={118} rx={120} ry={14} fill="rgba(0,0,0,0.25)" />
      {[-80, -50, 50, 80].map((lx, i) => <rect key={i} x={lx - 11} y={20} width={22} height={95} rx={9} fill={i % 2 ? '#f4f1ea' : '#dcd7cc'} />)}
      {[-80, -50, 50, 80].map((lx, i) => <rect key={'h' + i} x={lx - 12} y={104} width={24} height={14} rx={4} fill="#3a2f2a" />)}
      <path d={`M -112 -14 Q -150 ${30 + tail} -140 ${70 + tail}`} stroke="#f4f1ea" strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={-140} cy={74 + tail} r={10} fill="#2b2b2b" />
      <ellipse cx={0} cy={0} rx={120} ry={66} fill="#f6f3ec" />
      <path d="M -60 -50 Q -20 -70 0 -40 Q 10 -10 -30 0 Q -70 10 -80 -20 Z" fill="#2b2b2b" />
      <path d="M 40 10 Q 80 0 90 30 Q 80 60 50 50 Q 30 30 40 10 Z" fill="#2b2b2b" />
      <path d="M -100 20 Q -90 40 -110 50 Q -118 30 -100 20 Z" fill="#2b2b2b" />
      <ellipse cx={-10} cy={58} rx={22} ry={12} fill="#f3b6bd" />
      <g transform={`translate(118 ${-34 + head}) rotate(${head})`}>
        <path d="M -16 -34 L -24 -54 L -8 -40 Z" fill="#e8dcc0" /><path d="M 22 -34 L 30 -54 L 14 -40 Z" fill="#e8dcc0" />
        <ellipse cx={-26} cy={-26} rx={18} ry={9} fill="#2b2b2b" transform="rotate(-20 -26 -26)" />
        <ellipse cx={34} cy={-26} rx={18} ry={9} fill="#2b2b2b" transform="rotate(20 34 -26)" />
        <ellipse cx={4} cy={0} rx={38} ry={44} fill="#f6f3ec" />
        <ellipse cx={8} cy={30 + chew * 0.3} rx={32} ry={20} fill="#f3b6bd" />
        <ellipse cx={-2} cy={28} rx={4} ry={5} fill="#a35b66" /><ellipse cx={18} cy={28} rx={4} ry={5} fill="#a35b66" />
        <path d={`M -6 ${44 + chew} Q 8 ${48 + chew} 22 ${44 + chew}`} stroke="#a35b66" strokeWidth={3} fill="none" />
        {blink ? <g stroke="#1b1b22" strokeWidth={3}><line x1={-16} y1={-12} x2={-4} y2={-12} /><line x1={14} y1={-12} x2={26} y2={-12} /></g>
          : <g><circle cx={-10} cy={-12} r={6} fill="#1b1b22" /><circle cx={20} cy={-12} r={6} fill="#1b1b22" />
            <circle cx={-8} cy={-14} r={2} fill="#fff" /><circle cx={22} cy={-14} r={2} fill="#fff" /></g>}
      </g>
    </g>
  );
};

export function darken(hex: string, k = 0.2) {
  if (!hex.startsWith('#') || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * (1 - k));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// outfits (generic cartoons: no real person is drawn)
export const GUARD: Outfit = {shirt: '#2a3d6e', pants: '#1d2a4d', skin: '#c98d62', hair: '#2a1d16', hat: 'cap', hatColor: '#1d2a4d', mustache: true, badge: true};
export const FRIEND: Outfit = {shirt: '#6b4a33', pants: '#3b3a40', skin: '#b97f57', hair: '#3a3330', brows: 4};
export const OFFICER: Outfit = {shirt: '#2f5597', pants: '#1f3260', skin: '#c58b63', hair: '#1e1a18', hat: 'kepi', hatColor: '#1f3260', badge: true, mustache: true};
export const MAN_SIL: Outfit = {shirt: '#000', pants: '#000', skin: '#000', hair: '#000'};
export const WOMAN_SIL: Outfit = {shirt: '#000', pants: '#000', skin: '#000', hair: '#000', skirt: '#000', scarf: '#000'};
export const GIRL_SIL: Outfit = {shirt: '#000', pants: '#000', skin: '#000', hair: '#000', skirt: '#000', bun: true};
