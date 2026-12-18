// الفهمان long-form cast, v2 style: one look for every character and prop, matched to الفهمان's art
// (thin dark-brown ink outline, flat base colour + one cel shadow tone, light from the upper left, semi-real proportions).
// Units: a standing adult is about 380 units tall, feet at y = 0. Every character breathes and blinks.
import React from 'react';
import {staticFile} from 'remotion';
import meta from '../../public/fahman/character.json';
import {blinkAt, clamp, lerp} from './core';

export const INK = '#2a1a14';
export const LW = 2.2;

const rad = (d: number) => (d * Math.PI) / 180;
// point at distance len from (x, y), angle measured from straight down, positive toward +x
export const fwd = (x: number, y: number, len: number, a: number): [number, number] => [x + len * Math.sin(rad(a)), y + len * Math.cos(rad(a))];

export function shade(hex: string, k = 0.22) {
  if (!hex.startsWith('#') || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(clamp(k >= 0 ? v * (1 - k) : v + (255 - v) * -k, 0, 255));
  return `#${((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1)}`;
}
export function mixHex(a: string, b: string, k: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k));
  return `#${((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1)}`;
}

// cel gradient: base colour on the lit side, one shadow tone on the far side (hard edge)
const celId = (c: string, dir: number) => `cel${c.replace('#', '')}${dir > 0 ? 'r' : 'l'}`;
export const CelDefs: React.FC<{colors: string[]}> = ({colors}) => (
  <defs>
    {colors.flatMap((c) => [1, -1].map((d) => (
      <linearGradient key={celId(c, d)} id={celId(c, d)} x1={d > 0 ? 0 : 1} y1={0} x2={d > 0 ? 1 : 0} y2={0.25}>
        <stop offset={0} stopColor={shade(c, -0.06)} /><stop offset={0.7} stopColor={c} /><stop offset={0.72} stopColor={shade(c, 0.2)} /><stop offset={1} stopColor={shade(c, 0.26)} />
      </linearGradient>
    )))}
  </defs>
);
const cel = (c: string, sil: string | undefined, d = 1) => (sil ? sil : `url(#${celId(c, d)})`);

// a limb segment: rounded bar from p along angle a, length len, width w (cel-shaded, inked)
export const Seg: React.FC<{p: [number, number]; a: number; len: number; w: number; c: string; sil?: string; ink?: string; lw?: number}> =
  ({p, a, len, w, c, sil, ink = INK, lw = LW}) => (
    <rect x={-w / 2} y={-w / 2} width={w} height={len + w} rx={w / 2} transform={`translate(${p[0]} ${p[1]}) rotate(${-a})`}
      fill={cel(c, sil)} stroke={ink} strokeWidth={lw} />
  );

// ---------------------------------------------------------------- people
export type Look = {
  skin: string; hair: string; top: string; pants: string; shoes: string;
  h?: number; sh?: number; waist?: number; headRx?: number; headRy?: number;
  hairStyle?: 'short' | 'crop' | 'bun' | 'pony' | 'scarf' | 'none'; scarf?: string;
  cap?: string; mustache?: boolean; badge?: boolean; jacket?: boolean; dress?: string; brows?: 'soft' | 'sharp'; cheeks?: boolean;
};
export type Rig = {
  x: number; y: number; s?: number; dir?: 1 | -1; t: number; seed?: number;
  pose?: 'stand' | 'sit' | 'walk'; phase?: number;
  // arms: angles from straight down (+ = toward facing side). Defaults hang relaxed.
  armF?: [number, number]; armB?: [number, number];
  tea?: number; // 0 = glass held low, 1 = at the mouth (front hand)
  gaze?: number; tilt?: number; mouth?: number; smile?: number; squint?: number; laugh?: number; blink?: boolean;
  sil?: string; rim?: string; walkBag?: 'empty' | 'full' | null; noFace?: boolean; lean?: number; back?: boolean;
};

export const Person: React.FC<{look: Look} & Rig> = (p) => {
  const L = p.look;
  const {x, y, s = 1, dir = 1, t, seed = 0, pose = 'stand', phase = 0, tea = -1, gaze: lk = 0, tilt = 0, mouth = 0, smile = 0.5,
    squint = 0, laugh = 0, sil, rim, walkBag = null, noFace = false, lean = 0, back = false} = p;
  const H = L.h ?? 380;
  const k = H / 380;
  const sh = (L.sh ?? 44) * k, waist = (L.waist ?? 36) * k;
  const rx = (L.headRx ?? 27) * k * 0.9, ry = (L.headRy ?? 33) * k * 0.9;
  const sit = pose === 'sit', walk = pose === 'walk';
  const sw = walk ? Math.sin(phase * Math.PI * 2) : 0;
  const breathe = Math.sin(t * 2 * Math.PI * 0.32 + seed) * 1.4;
  const bob = walk ? -Math.abs(Math.cos(phase * Math.PI * 2)) * 5 * k : 0;
  const hipY0 = -0.475 * H;
  const drop = sit ? hipY0 + 0.27 * H : 0; // seated hips sit at chair height
  const hipY = hipY0 - drop + bob;
  const shY = -H + 0.235 * H - drop + bob - breathe * 0.5;
  const headCY = -H + ry - drop + bob - breathe * 0.6;
  const thigh = 0.25 * H, shin = 0.235 * H, legW = (L.dress ? 30 : 30) * k;
  const upper = 0.21 * H, fore = 0.2 * H, armW = 23 * k;
  const blink = p.blink ?? blinkAt(t, 3 + seed * 1.7, 3.4);
  const D = (c: string) => (sil ? sil : c);
  const ink = sil ? 'none' : INK;

  // legs
  type Leg = {hip: [number, number]; ka: number; sa: number};
  let legs: Leg[];
  if (sit) legs = [-1, 1].map((m) => ({hip: [m * 13 * k, hipY], ka: dir * 88, sa: dir * 4} as Leg));
  else legs = [-1, 1].map((m) => {
    const a = walk ? m * 24 * sw : m * 3;
    const bend = walk ? Math.max(0, -m * sw) * 26 : 0;
    return {hip: [m * 14 * k, hipY], ka: dir * a, sa: dir * (a - bend)} as Leg;
  });
  // arms
  const shF: [number, number] = [dir * (sh - 13 * k), shY + 10 * k];
  const shB: [number, number] = [-dir * (sh - 13 * k), shY + 10 * k];
  const relax = (m: number): [number, number] => (walk ? [-m * 24 * sw, -m * 24 * sw + 12] : [m * 7, m * 7 + 8]);
  let aF: [number, number] = p.armF ?? relax(1), aB: [number, number] = p.armB ?? relax(-1);
  if (tea >= 0 && !p.armF) aF = [lerp(12, 34, tea), lerp(118, 172, tea)];
  const elF = fwd(shF[0], shF[1], upper, aF[0] * dir), haF = fwd(elF[0], elF[1], fore, aF[1] * dir);
  const elB = fwd(shB[0], shB[1], upper, -aB[0] * dir), haB = fwd(elB[0], elB[1], fore, -aB[1] * dir);
  const pantsC = L.pants, topC = L.top;
  const shoe = (lg: Leg, i: number) => {
    const kn = fwd(lg.hip[0], lg.hip[1], thigh, lg.ka);
    const an = fwd(kn[0], kn[1], shin, lg.sa);
    return {kn, an, i};
  };
  const legPts = legs.map(shoe);

  const body = (
    <g>
      {/* back arm */}
      <Seg p={shB} a={-aB[0] * dir} len={upper} w={armW} c={shade(topC, 0.12)} sil={sil} ink={ink} />
      <Seg p={elB} a={-aB[1] * dir} len={fore} w={armW * 0.9} c={shade(topC, 0.12)} sil={sil} ink={ink} />
      <Hand at={haB} r={10.5 * k} c={shade(L.skin, 0.12)} sil={sil} ink={ink} />
      {/* legs: back leg first */}
      {[0, 1].map((n) => {
        const i = dir > 0 ? n : 1 - n;
        const lg = legs[i], q = legPts[i];
        return (
          <g key={i}>
            <Seg p={lg.hip} a={lg.ka} len={thigh} w={legW} c={i === 0 ? shade(pantsC, 0.1) : pantsC} sil={sil} ink={ink} />
            <Seg p={q.kn} a={lg.sa} len={shin} w={legW * 0.86} c={i === 0 ? shade(pantsC, 0.1) : pantsC} sil={sil} ink={ink} />
            <path d={`M ${q.an[0] - 12 * k} ${q.an[1] - 4 * k} Q ${q.an[0] - 12 * k} ${q.an[1] + 12 * k} ${q.an[0] + dir * 6 * k} ${q.an[1] + 12 * k} L ${q.an[0] + dir * 30 * k} ${q.an[1] + 12 * k} Q ${q.an[0] + dir * 34 * k} ${q.an[1] + 2 * k} ${q.an[0] + dir * 14 * k} ${q.an[1] - 6 * k} Z`}
              fill={D(L.shoes)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
          </g>
        );
      })}
      {/* skirt / dress */}
      {L.dress && !sit && <path d={`M ${-waist} ${hipY - 30 * k} L ${waist} ${hipY - 30 * k} Q ${waist + 14 * k} ${-50 * k} ${waist + 18 * k} ${-14 * k} L ${-waist - 18 * k} ${-14 * k} Q ${-waist - 14 * k} ${-50 * k} ${-waist} ${hipY - 30 * k} Z`}
        fill={cel(L.dress, sil, dir)} stroke={ink} strokeWidth={LW} />}
      {L.dress && sit && <path d={`M ${-waist} ${hipY - 30 * k} L ${waist} ${hipY - 30 * k} L ${dir * (thigh + 14 * k)} ${hipY - 10 * k} L ${dir * (thigh + 18 * k)} ${-40 * k} L ${dir * (thigh - 20 * k)} ${-40 * k} L ${dir * (thigh - 24 * k)} ${hipY + 16 * k} L ${-waist} ${hipY + 16 * k} Z`}
        fill={cel(L.dress, sil, dir)} stroke={ink} strokeWidth={LW} />}
      {/* torso */}
      <g transform={`rotate(${lean * dir} 0 ${hipY})`}>
        <path d={`M ${-sh} ${shY + 24 * k} C ${-sh} ${shY + 2 * k} ${-sh + 10 * k} ${shY - 5 * k} ${-sh * 0.5} ${shY - 6 * k} L ${sh * 0.5} ${shY - 6 * k}
          C ${sh - 10 * k} ${shY - 5 * k} ${sh} ${shY + 2 * k} ${sh} ${shY + 24 * k} L ${waist + 2 * k} ${hipY + 6 * k} Q 0 ${hipY + 12 * k} ${-waist - 2 * k} ${hipY + 6 * k} Z`} fill={cel(topC, sil, dir)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
        {!sil && L.jacket && <g>
          <path d={`M ${dir * 2} ${shY + 2 * k} L ${dir * 6 * k} ${hipY + 8 * k}`} stroke={INK} strokeWidth={1.6} />
          <path d={`M ${-12 * k} ${shY - 3 * k} L 0 ${shY + 26 * k} L ${12 * k} ${shY - 3 * k}`} fill={shade(topC, -0.25)} stroke={INK} strokeWidth={1.6} />
          <path d={`M ${-24 * k} ${shY - 2 * k} L ${-6 * k} ${shY + 40 * k} M ${24 * k} ${shY - 2 * k} L ${6 * k} ${shY + 40 * k}`} stroke={INK} strokeWidth={1.6} fill="none" />
        </g>}
        {!sil && !L.jacket && <path d={`M ${-10 * k} ${shY - 3 * k} Q 0 ${shY + 10 * k} ${10 * k} ${shY - 3 * k}`} fill={shade(topC, 0.3)} stroke={INK} strokeWidth={1.4} />}
        {!sil && L.badge && <g>
          <path d={`M ${dir * 20 * k} ${shY + 26 * k} l ${5 * k} ${-7 * k} l ${5 * k} ${7 * k} l ${-5 * k} ${7 * k} z`} fill="#f2c94c" stroke={INK} strokeWidth={1.2} />
          <rect x={-sh + 6 * k} y={shY + 12 * k} width={14 * k} height={6 * k} fill="#f2c94c" stroke={INK} strokeWidth={1} />
          <rect x={sh - 20 * k} y={shY + 12 * k} width={14 * k} height={6 * k} fill="#f2c94c" stroke={INK} strokeWidth={1} />
          <rect x={-waist} y={hipY - 8 * k} width={waist * 2} height={8 * k} fill={shade(topC, 0.45)} stroke={INK} strokeWidth={1.2} />
          <circle cx={dir * 2} cy={shY + 34 * k} r={2.2 * k} fill="#f2c94c" /><circle cx={dir * 2} cy={shY + 58 * k} r={2.2 * k} fill="#f2c94c" />
        </g>}
        {/* neck + head */}
        <g transform={`rotate(${tilt} 0 ${headCY + ry})`}>
          <rect x={-9 * k} y={headCY + ry - 12 * k} width={18 * k} height={20 * k} fill={D(shade(L.skin, 0.18))} stroke={ink} strokeWidth={LW} />
          <Head back={back} L={L} cx={lk * 4 * k * dir} cy={headCY} rx={rx} ry={ry} dir={dir} k={k} sil={sil} ink={ink} noFace={noFace || !!sil}
            blink={blink} mouth={mouth} smile={smile} squint={squint} laugh={laugh} look={lk} />
        </g>
      </g>
      {/* front arm (+ tea) */}
      <Seg p={shF} a={aF[0] * dir} len={upper} w={armW} c={topC} sil={sil} ink={ink} />
      <Seg p={elF} a={aF[1] * dir} len={fore} w={armW * 0.9} c={topC} sil={sil} ink={ink} />
      {tea >= 0 && <TeaGlass x={haF[0] + dir * 3 * k} y={haF[1] - 10 * k} s={k} sil={sil} />}
      <Hand at={haF} r={11 * k} c={L.skin} sil={sil} ink={ink} />
      {walkBag && <Bag x={haF[0]} y={haF[1] + 4} s={0.5 * k} full={walkBag === 'full'} hang t={t} sway={-sw} />}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={rim ? `url(#rim${dir > 0 ? 'R' : 'L'})` : sil ? 'url(#inkOutline)' : undefined}>{body}</g>
  );
};

// rim light for silhouettes at home: an orange edge on the lamp side (feOffset + "out" composite), plus a soft glow
export const RimDefs: React.FC<{color?: string; lampLeft?: boolean}> = ({color = '#ff9a3c'}) => (
  <defs>
    {[['R', 6], ['L', -6]].map(([id, dx]) => (
      <filter key={id as string} id={`rim${id}`} x="-30%" y="-30%" width="160%" height="160%">
        <feOffset in="SourceAlpha" dx={dx as number} dy={3} result="o" />
        <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
        <feFlood floodColor={color} result="c" />
        <feComposite in="c" in2="edge" operator="in" result="rim" />
        <feGaussianBlur in="rim" stdDeviation={3} result="glow" />
        <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="glow" /><feMergeNode in="rim" /></feMerge>
      </filter>
    ))}
    <filter id="inkOutline" x="-10%" y="-10%" width="120%" height="120%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={1.6} result="d" />
      <feFlood floodColor={INK} result="c" />
      <feComposite in="c" in2="d" operator="in" result="o" />
      <feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
);

const Hand: React.FC<{at: [number, number]; r: number; c: string; sil?: string; ink: string}> = ({at, r, c, sil, ink}) => (
  <ellipse cx={at[0]} cy={at[1] + r * 0.2} rx={r} ry={r * 1.12} fill={sil ?? c} stroke={ink} strokeWidth={LW} />
);

const Head: React.FC<{back?: boolean; L: Look; cx: number; cy: number; rx: number; ry: number; dir: number; k: number; sil?: string; ink: string; noFace: boolean;
  blink: boolean; mouth: number; smile: number; squint: number; laugh: number; look: number}> =
  ({back, L, cx, cy, rx, ry, dir, k, sil, ink, noFace, blink, mouth, smile, squint, laugh, look}) => {
    const D = (c: string) => sil ?? c;
    if (back) return (
      <g>
        {[-1, 1].map((m) => <ellipse key={m} cx={cx + m * rx * 0.98} cy={cy + 3 * k} rx={6 * k} ry={9 * k} fill={D(shade(L.skin, 0.1))} stroke={ink} strokeWidth={LW} />)}
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={D(L.skin)} stroke={ink} strokeWidth={LW} />
        <path d={`M ${cx - rx - 1} ${cy + ry * 0.35} Q ${cx - rx - 4 * k} ${cy - ry - 8 * k} ${cx} ${cy - ry - 5 * k} Q ${cx + rx + 4 * k} ${cy - ry - 8 * k} ${cx + rx + 1} ${cy + ry * 0.35} Q ${cx} ${cy + ry * 0.62} ${cx - rx - 1} ${cy + ry * 0.35} Z`}
          fill={D(L.hair)} stroke={ink} strokeWidth={LW} />
      </g>
    );
    const fx = cx + dir * 5 * k; // face centre is turned a little toward the facing side
    const ey = cy + 2 * k;
    const ex = 12.5 * k;
    const hs = L.hairStyle ?? 'short';
    return (
      <g>
        {hs === 'scarf' && <path d={`M ${cx - rx - 9 * k} ${cy + 6 * k} Q ${cx - rx - 10 * k} ${cy - ry - 12 * k} ${cx} ${cy - ry - 13 * k} Q ${cx + rx + 10 * k} ${cy - ry - 12 * k} ${cx + rx + 9 * k} ${cy + 6 * k}
          L ${cx + rx + 14 * k} ${cy + ry + 26 * k} Q ${cx} ${cy + ry + 40 * k} ${cx - rx - 14 * k} ${cy + ry + 26 * k} Z`} fill={cel(L.scarf ?? '#6b3b5a', sil, dir)} stroke={ink} strokeWidth={LW} />}
        {hs === 'pony' && <path d={`M ${cx - dir * (rx - 4 * k)} ${cy - 8 * k} Q ${cx - dir * (rx + 26 * k)} ${cy + 4 * k} ${cx - dir * (rx + 14 * k)} ${cy + 40 * k}`}
          stroke={D(L.hair)} strokeWidth={14 * k} strokeLinecap="round" fill="none" />}
        {hs === 'bun' && <circle cx={cx - dir * 6 * k} cy={cy - ry - 4 * k} r={13 * k} fill={D(L.hair)} stroke={ink} strokeWidth={LW} />}
        {/* ears */}
        {hs !== 'scarf' && [-1, 1].map((m) => <ellipse key={m} cx={cx + m * rx * 0.98} cy={cy + 3 * k} rx={6 * k} ry={9 * k} fill={D(shade(L.skin, 0.08))} stroke={ink} strokeWidth={LW} />)}
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={cel(L.skin, sil, dir)} stroke={hs === 'scarf' ? 'none' : ink} strokeWidth={LW} />
        {hs === 'scarf' && <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={ink} strokeWidth={LW} />}
        {/* hair */}
        {(hs === 'short' || hs === 'crop' || hs === 'pony' || hs === 'bun') && !L.cap && <path d={`M ${cx - rx - 1} ${cy - 2 * k}
          Q ${cx - rx - 3 * k} ${cy - ry - 8 * k} ${cx} ${cy - ry - (hs === 'crop' ? 3 : 8) * k} Q ${cx + rx + 3 * k} ${cy - ry - 8 * k} ${cx + rx + 1} ${cy - 2 * k}
          Q ${cx + rx - 4 * k} ${cy - ry * 0.55} ${cx + dir * 4 * k} ${cy - ry * 0.62} Q ${cx - rx + 6 * k} ${cy - ry * 0.5} ${cx - rx - 1} ${cy - 2 * k} Z`}
          fill={D(L.hair)} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />}
        {L.cap && <g>
          <path d={`M ${cx - rx - 3 * k} ${cy - ry * 0.35} Q ${cx - rx} ${cy - ry - 16 * k} ${cx} ${cy - ry - 16 * k} Q ${cx + rx} ${cy - ry - 16 * k} ${cx + rx + 3 * k} ${cy - ry * 0.35} Z`}
            fill={cel(L.cap, sil, dir)} stroke={ink} strokeWidth={LW} />
          <path d={`M ${cx - rx - 3 * k} ${cy - ry * 0.35} Q ${cx} ${cy - ry * 0.25} ${cx + rx + 3 * k} ${cy - ry * 0.35} L ${cx + dir * (rx + 14 * k)} ${cy - ry * 0.22} Q ${cx} ${cy - ry * 0.1} ${cx - rx - 3 * k} ${cy - ry * 0.3} Z`}
            fill={D(shade(L.cap, 0.35))} stroke={ink} strokeWidth={LW} strokeLinejoin="round" />
          {!sil && <path d={`M ${cx + dir * 2 * k} ${cy - ry - 4 * k} l ${5 * k} ${-6 * k} l ${5 * k} ${6 * k} l ${-5 * k} ${6 * k} z`} fill="#f2c94c" stroke={INK} strokeWidth={1.1} />}
        </g>}
        {!noFace && <Face L={L} fx={fx} ey={ey} ex={ex} cy={cy} ry={ry} dir={dir} k={k} blink={blink} mouth={mouth} smile={smile} squint={squint} laugh={laugh} look={look} />}
      </g>
    );
  };

const Face: React.FC<{L: Look; fx: number; ey: number; ex: number; cy: number; ry: number; dir: number; k: number; blink: boolean; mouth: number;
  smile: number; squint: number; laugh: number; look: number}> = ({L, fx, ey, ex, cy, ry, dir, k, blink, mouth, smile, squint, laugh, look}) => {
  const sharp = L.brows === 'sharp';
  const open = blink ? 0 : clamp(1 - squint * 0.62 - laugh * 0.55);
  const eh = 6.2 * k * open;
  const px = (dir * 1.5 + look * 3.2) * k;
  return (
    <g>
      {L.cheeks && <g opacity={0.35}>{[-1, 1].map((m) => <ellipse key={m} cx={fx + m * 17 * k} cy={ey + 13 * k} rx={6 * k} ry={4 * k} fill="#e0605a" />)}</g>}
      {[-1, 1].map((m) => {
        const x0 = fx + m * ex;
        return (
          <g key={m}>
            {open > 0.08 ? <g>
              <ellipse cx={x0} cy={ey} rx={6.6 * k} ry={eh} fill="#fbf3e6" stroke={INK} strokeWidth={1.3} />
              <circle cx={x0 + px} cy={ey + 0.5 * k} r={Math.min(4.2 * k, eh)} fill="#4a2a18" />
              <circle cx={x0 + px} cy={ey + 0.5 * k} r={Math.min(2.2 * k, eh * 0.6)} fill="#140c08" />
              <circle cx={x0 + px - 1.4 * k} cy={ey - 1.4 * k} r={1.1 * k} fill="#fff" />
              {/* upper lid */}
              <path d={`M ${x0 - 7.4 * k} ${ey - eh * 0.2} Q ${x0} ${ey - eh - 1.6 * k} ${x0 + 7.4 * k} ${ey - eh * 0.2}`} stroke={INK} strokeWidth={2.4 * k} fill="none" strokeLinecap="round" />
            </g> : <path d={`M ${x0 - 7 * k} ${ey} Q ${x0} ${ey + (laugh > 0.5 ? -4 : 3) * k} ${x0 + 7 * k} ${ey}`} stroke={INK} strokeWidth={2.2 * k} fill="none" strokeLinecap="round" />}
            {/* brow */}
            <path d={sharp ? `M ${x0 - m * 8 * k} ${ey - 11 * k} L ${x0 + m * 8 * k} ${ey - 8 * k - squint * 3 * k}`
              : `M ${x0 - 8 * k} ${ey - 10 * k - laugh * 2 * k} Q ${x0} ${ey - 14 * k - laugh * 2 * k} ${x0 + 8 * k} ${ey - 10 * k - laugh * 2 * k}`}
              stroke={L.hair} strokeWidth={(sharp ? 4 : 4.4) * k} strokeLinecap="round" fill="none" />
          </g>
        );
      })}
      {/* nose */}
      <path d={`M ${fx + dir * 1 * k} ${ey + 2 * k} Q ${fx + dir * 6 * k} ${ey + 12 * k} ${fx + dir * 1 * k} ${ey + 14 * k}`} stroke={shade(L.skin, 0.45)} strokeWidth={1.8 * k} fill="none" strokeLinecap="round" />
      {L.mustache && <path d={`M ${fx - 15 * k} ${ey + 21 * k} Q ${fx - 10 * k} ${ey + 13 * k} ${fx} ${ey + 16 * k} Q ${fx + 10 * k} ${ey + 13 * k} ${fx + 15 * k} ${ey + 21 * k}
        Q ${fx + 8 * k} ${ey + 20 * k} ${fx} ${ey + 21 * k} Q ${fx - 8 * k} ${ey + 20 * k} ${fx - 15 * k} ${ey + 21 * k} Z`} fill={L.hair} stroke={INK} strokeWidth={1} />}
      {/* mouth */}
      {mouth > 0.12 || laugh > 0.3 ? <path d={`M ${fx - 8 * k} ${ey + 24 * k} Q ${fx} ${ey + 24 * k + (5 + 7 * Math.max(mouth, laugh)) * k} ${fx + 8 * k} ${ey + 24 * k} Z`}
        fill="#5a1d1d" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
        : <path d={`M ${fx - (8 + 4 * smile) * k} ${ey + 24 * k - 2 * smile * k} Q ${fx} ${ey + 24 * k + 8 * smile * k} ${fx + (8 + 4 * smile) * k} ${ey + 24 * k - 2 * smile * k}`} stroke="#5a2418" strokeWidth={1.9 * k} fill="none" strokeLinecap="round" />}
      {/* chin / jaw shadow */}
      <path d={`M ${fx - 12 * k} ${cy + ry - 5 * k} Q ${fx} ${cy + ry + 1 * k} ${fx + 12 * k} ${cy + ry - 5 * k}`} stroke={shade(L.skin, 0.25)} strokeWidth={1.4 * k} fill="none" />
    </g>
  );
};

// ---------------------------------------------------------------- props
export const TeaGlass: React.FC<{x: number; y: number; s?: number; sil?: string; level?: number}> = ({x, y, s = 1, sil, level = 0.75}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -9 -13 L 9 -13 L 6.5 13 L -6.5 13 Z" fill={sil ?? 'rgba(235,245,255,0.35)'} stroke={sil ? 'none' : INK} strokeWidth={1.4} />
    {!sil && <path d={`M ${-9 + 2.5 * (1 - level)} ${13 - 26 * level} L ${9 - 2.5 * (1 - level)} ${13 - 26 * level} L 6.5 13 L -6.5 13 Z`} fill="#b8641c" />}
    {!sil && <path d="M -6 -10 L -5 10" stroke="#fff" strokeWidth={1.4} opacity={0.7} />}
  </g>
);

export const Steam: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g opacity={0.55} transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((k) => {
      const ph = (t * 0.55 + k * 0.33) % 1;
      return <path key={k} d={`M ${k * 6 - 6} ${-ph * 44} q 6 -9 0 -18 q -6 -9 0 -18`} stroke="#fff" strokeWidth={2.6} fill="none"
        opacity={Math.sin(ph * Math.PI)} strokeLinecap="round" />;
    })}
  </g>
);

// duffel bag. hang: handle at (x, y). Empty bags hang limp and thin, full ones bulge with notes at the zip
export const Bag: React.FC<{x: number; y: number; s?: number; full: boolean; hang?: boolean; sil?: string; t: number; sway?: number; open?: number}> =
  ({x, y, s = 1, full, hang, sil, t, sway = 0, open = 0}) => {
    const c = sil ?? '#3b3f4c';
    const rot = sway * (full ? 4 : 12) + Math.sin(t * 3.1) * (full ? 1 : 3);
    if (hang) return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        <path d="M -14 0 Q 0 -16 14 0" stroke={sil ?? INK} strokeWidth={5} fill="none" />
        {full ? <g>
          <path d="M -58 8 Q -74 66 -44 100 L 44 100 Q 74 66 58 8 Q 0 -4 -58 8 Z" fill={cel('#3b3f4c', sil)} stroke={sil ? 'none' : INK} strokeWidth={LW / s} />
          {!sil && <path d="M -44 18 Q 0 10 44 18" stroke="#a7acb8" strokeWidth={3} strokeDasharray="5 4" fill="none" />}
          {!sil && <rect x={-20} y={2} width={34} height={16} rx={2} fill="#6aa864" stroke={INK} strokeWidth={1.5} transform="rotate(-12)" />}
        </g> : <g>
          <path d={`M -40 6 Q -42 70 -34 150 Q 0 ${156 + Math.sin(t * 4) * 4} 34 150 Q 42 70 40 6 Q 0 0 -40 6 Z`} fill={cel('#3b3f4c', sil)} stroke={sil ? 'none' : INK} strokeWidth={LW / s} />
          {!sil && <path d="M -30 40 Q 0 52 28 44 M -26 92 Q 4 100 30 90" stroke={shade(c, 0.35)} strokeWidth={3} fill="none" />}
        </g>}
      </g>
    );
    // standing on the floor
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={4} rx={full ? 128 : 136} ry={full ? 15 : 9} fill="rgba(0,0,0,0.38)" />
        {full ? <g>
          <path d="M -118 0 Q -130 -96 -58 -112 L 58 -112 Q 130 -96 118 0 Z" fill={cel('#3b3f4c', sil)} stroke={sil ? 'none' : INK} strokeWidth={3} />
          <path d="M -40 -112 Q -30 -158 0 -158 Q 30 -158 40 -112" stroke={sil ?? INK} strokeWidth={10} fill="none" />
          {!sil && <path d="M -70 -108 Q 0 -124 70 -108" stroke="#a7acb8" strokeWidth={5} fill="none" strokeDasharray="6 5" />}
          {!sil && [[-50, -118, -18], [-8, -128 - open * 30, 6], [34, -120, 20]].map(([bx, by, r], i) => (
            <g key={i} transform={`translate(${bx} ${by}) rotate(${r})`}>
              <rect x={-26} y={-14} width={52} height={28} rx={3} fill="#6aa864" stroke={INK} strokeWidth={2} />
              <circle cx={0} cy={0} r={7} fill="none" stroke="#2f5d2d" strokeWidth={2} />
            </g>
          ))}
        </g> : <g>
          <path d="M -138 0 Q -128 -22 -98 -26 Q -40 -18 0 -30 Q 50 -18 98 -26 Q 132 -22 138 0 Z" fill={cel('#3b3f4c', sil)} stroke={sil ? 'none' : INK} strokeWidth={3} />
        </g>}
      </g>
    );
  };

// Cow, inked to match the cast. Centre of the body at (x, y)
export const Cow: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; t: number; seed?: number}> = ({x, y, s = 1, dir = 1, t, seed = 0}) => {
  const chew = Math.sin(t * 9 + seed) * 3;
  const tail = Math.sin(t * 2.4 + seed * 1.7) * 14;
  const blink = ((t + seed * 0.37) % 3.4) < 0.1;
  const head = Math.sin(t * 0.8 + seed) * 4;
  const br = 1 + 0.012 * Math.sin(t * 2 + seed);
  const st = {stroke: INK, strokeWidth: 3.4};
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={118} rx={124} ry={14} fill="rgba(0,0,0,0.22)" />
      {[-80, -50, 50, 80].map((lx, i) => <rect key={i} x={lx - 11} y={20} width={22} height={95} rx={9} fill={i % 2 ? '#f4f1ea' : '#d9d3c6'} {...st} />)}
      {[-80, -50, 50, 80].map((lx, i) => <rect key={'h' + i} x={lx - 12} y={104} width={24} height={14} rx={4} fill="#3a2f2a" {...st} />)}
      <path d={`M -112 -14 Q -150 ${30 + tail} -140 ${70 + tail}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
      <path d={`M -112 -14 Q -150 ${30 + tail} -140 ${70 + tail}`} stroke="#f4f1ea" strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={-140} cy={74 + tail} r={10} fill="#2b2b2b" {...st} />
      <g transform={`scale(1 ${br})`}>
        <ellipse cx={0} cy={0} rx={120} ry={66} fill="#f6f3ec" {...st} />
        <path d="M -120 0 A 120 66 0 0 0 120 0 L 120 20 Q 0 70 -120 20 Z" fill="#d9d2c2" opacity={0.6} />
        <path d="M -60 -50 Q -20 -70 0 -40 Q 10 -10 -30 0 Q -70 10 -80 -20 Z" fill="#2b2b2b" />
        <path d="M 40 10 Q 80 0 90 30 Q 80 60 50 50 Q 30 30 40 10 Z" fill="#2b2b2b" />
        <path d="M -100 20 Q -90 40 -110 50 Q -118 30 -100 20 Z" fill="#2b2b2b" />
      </g>
      <ellipse cx={-10} cy={58} rx={22} ry={12} fill="#f3b6bd" {...st} />
      <g transform={`translate(118 ${-34 + head}) rotate(${head})`}>
        <path d="M -16 -34 L -24 -54 L -8 -40 Z" fill="#e8dcc0" {...st} /><path d="M 22 -34 L 30 -54 L 14 -40 Z" fill="#e8dcc0" {...st} />
        <ellipse cx={-26} cy={-26} rx={18} ry={9} fill="#2b2b2b" transform="rotate(-20 -26 -26)" />
        <ellipse cx={34} cy={-26} rx={18} ry={9} fill="#2b2b2b" transform="rotate(20 34 -26)" />
        <ellipse cx={4} cy={0} rx={38} ry={44} fill="#f6f3ec" {...st} />
        <ellipse cx={8} cy={30 + chew * 0.3} rx={32} ry={20} fill="#f3b6bd" {...st} />
        <ellipse cx={-2} cy={28} rx={4} ry={5} fill="#a35b66" /><ellipse cx={18} cy={28} rx={4} ry={5} fill="#a35b66" />
        <path d={`M -6 ${44 + chew} Q 8 ${48 + chew} 22 ${44 + chew}`} stroke="#a35b66" strokeWidth={3} fill="none" />
        {blink ? <g stroke={INK} strokeWidth={3}><line x1={-16} y1={-12} x2={-4} y2={-12} /><line x1={14} y1={-12} x2={26} y2={-12} /></g>
          : <g><circle cx={-10} cy={-12} r={6} fill="#1b1b22" /><circle cx={20} cy={-12} r={6} fill="#1b1b22" />
            <circle cx={-8} cy={-14} r={2} fill="#fff" /><circle cx={22} cy={-14} r={2} fill="#fff" /></g>}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- looks (generic cartoons; no real person is drawn)
export const GUARD: Look = {skin: '#d08a58', hair: '#2a1d16', top: '#2b3f73', pants: '#22325c', shoes: '#1d1a1c', cap: '#1f2d57',
  mustache: true, badge: true, headRx: 35, headRy: 36, sh: 47, waist: 44, cheeks: true, h: 372};
export const FRIEND: Look = {skin: '#b97a50', hair: '#1c1614', top: '#2c2f37', pants: '#23252b', shoes: '#141416', jacket: true,
  hairStyle: 'crop', brows: 'sharp', headRx: 27, headRy: 38, sh: 40, waist: 30, h: 418};
// family silhouettes: one design (no faces), used lit (orange) outside and rim-lit at home
export const FAMILY: {name: string; look: Look}[] = [
  {name: 'الأب', look: {skin: '#000', hair: '#000', top: '#000', pants: '#000', shoes: '#000', h: 392, sh: 48, waist: 42, headRx: 32, hairStyle: 'short'}},
  {name: 'الأم', look: {skin: '#000', hair: '#000', top: '#000', pants: '#000', shoes: '#000', h: 360, sh: 40, waist: 38, hairStyle: 'scarf', dress: '#000'}},
  {name: 'بنت', look: {skin: '#000', hair: '#000', top: '#000', pants: '#000', shoes: '#000', h: 348, sh: 36, waist: 30, hairStyle: 'scarf', dress: '#000'}},
  {name: 'بنت', look: {skin: '#000', hair: '#000', top: '#000', pants: '#000', shoes: '#000', h: 326, sh: 34, waist: 29, hairStyle: 'pony', dress: '#000'}},
  {name: 'بنت', look: {skin: '#000', hair: '#000', top: '#000', pants: '#000', shoes: '#000', h: 300, sh: 32, waist: 27, hairStyle: 'bun', dress: '#000'}},
  {name: 'جوز البنت', look: {skin: '#000', hair: '#000', top: '#000', pants: '#000', shoes: '#000', h: 402, sh: 44, waist: 36, headRx: 29, hairStyle: 'crop', jacket: true}},
];
export const ORANGE = '#f0a24a';
export const CAST_COLORS = ['#d08a58', '#2b3f73', '#22325c', '#1f2d57', '#b97a50', '#2c2f37', '#23252b', '#3b3f4c', '#6b3b5a',
  shade('#2b3f73', 0.12), shade('#22325c', 0.1), shade('#2c2f37', 0.12), shade('#23252b', 0.1), '#c97b45', '#f58a2c', shade('#d08a58', 0.12), shade('#b97a50', 0.12), '#34333a', '#2a2c33'];

// ---------------------------------------------------------------- الفهمان, full body
// His torso art is the Shorts pose library (waist up). Legs, hands below the frame edge, sneakers, the chair and
// raised arms are drawn here in the same colours and ink, in the PNG's pixel units (canvas 675 x 914).
export type FPose = 'hero' | 'explain' | 'point_up' | 'shocked' | 'thinking' | 'worried' | 'handsHead';
const LAY = meta.layers as Record<string, {x: number; y: number; w: number; h: number}>;
const SKIN = '#d67c43', SKIN_D = '#b8612f', HOOD = '#f5701d', HOOD_D = '#d25812', JEANS = '#302f34', JEANS_D = '#252428', FINK = '#3a2216';
const FULL_H = 1640; // standing: hair top (8) to the soles
const pngOf = (p: FPose) => (p === 'handsHead' ? 'shocked' : p);
// which poses have a hand hanging at the bottom edge (left side of the picture / right side)
const HANDS: Record<string, [boolean, boolean]> = {
  hero: [true, true], explain: [false, false], point_up: [false, true], shocked: [true, true], thinking: [false, true], worried: [true, true], handsHead: [false, false],
};

const FImg: React.FC<{k: string; op?: number; clip?: string}> = ({k, op = 1, clip}) => {
  const g = LAY[k];
  if (!g) return null;
  return <image href={staticFile(`fahman/${k}.png`)} x={g.x} y={g.y} width={g.w} height={g.h} opacity={op} clipPath={clip} />;
};

const FLegs: React.FC<{sit: boolean; walk: number; phase: number}> = ({sit, walk, phase}) => {
  if (sit) return (
    <g stroke={FINK} strokeWidth={4} strokeLinejoin="round">
      {/* thighs come toward the camera (short), knees, shins down to the floor */}
      {[[-1, 236], [1, 434]].map(([m, cx]) => (
        <g key={m}>
          <path d={`M ${cx - 92} 900 L ${cx + 92} 900 Q ${cx + 104} 960 ${cx + 92} 1010 Q ${cx} 1034 ${cx - 92} 1010 Q ${cx - 104} 960 ${cx - 92} 900 Z`} fill={JEANS} />
          <path d={`M ${cx - 70} 1000 L ${cx + 70} 1000 L ${cx + 58} 1330 L ${cx - 58} 1330 Z`} fill={m < 0 ? JEANS_D : JEANS} />
          <path d={`M ${cx - 74} 1322 L ${cx + 70} 1322 Q ${cx + 96} 1330 ${cx + 92} 1376 L ${cx - 92} 1376 Q ${cx - 98} 1334 ${cx - 74} 1322 Z`} fill="#eceae4" />
          <path d={`M ${cx - 92} 1376 L ${cx + 92} 1376 L ${cx + 90} 1392 L ${cx - 90} 1392 Z`} fill="#c8c1b5" />
          <path d={`M ${cx - 40} 1010 Q ${cx} 1030 ${cx + 40} 1010`} fill="none" stroke="#45444b" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
  const sw = Math.sin(phase * Math.PI * 2) * walk;
  return (
    <g stroke={FINK} strokeWidth={4} strokeLinejoin="round">
      <path d="M 150 900 L 520 900 L 524 990 L 146 990 Z" fill={JEANS} />
      {[[-1, 244], [1, 428]].map(([m, cx]) => {
        const a = m * 9 * sw;
        return (
          <g key={m} transform={`rotate(${a} ${cx} 960)`}>
            <path d={`M ${cx - 92} 940 L ${cx + 90} 940 L ${cx + 62} 1555 L ${cx - 58} 1555 Z`} fill={m < 0 ? JEANS_D : JEANS} />
            <path d={`M ${cx + (m < 0 ? 40 : -40)} 1000 Q ${cx + (m < 0 ? 30 : -30)} 1250 ${cx + (m < 0 ? 20 : -20)} 1540`} fill="none" stroke="#45444b" strokeWidth={3} />
            <path d={`M ${cx - 70} 1548 L ${cx + 70} 1548 Q ${cx + 100 * m + (m < 0 ? 40 : -40)} 1560 ${cx + m * 104} 1612 L ${cx - m * 70} 1612 Q ${cx - m * 82} 1566 ${cx - 70} 1548 Z`} fill="#eceae4" />
            <path d={`M ${cx - m * 74} 1612 L ${cx + m * 108} 1612 L ${cx + m * 106} 1630 L ${cx - m * 72} 1630 Z`} fill="#c8c1b5" />
          </g>
        );
      })}
    </g>
  );
};

// the bottoms of hands that hang at the PNG's lower edge (fingers curl under)
const FHands: React.FC<{p: FPose}> = ({p}) => {
  const [l, r] = HANDS[p] ?? [false, false];
  const hand = (x0: number, x1: number, m: number) => (
    <g stroke={FINK} strokeWidth={3.2} strokeLinejoin="round">
      <path d={`M ${x0} 906 L ${x1} 906 Q ${x1 + m * 4} 960 ${(x0 + x1) / 2 + m * 10} 986 Q ${(x0 + x1) / 2 - m * 22} 990 ${x0 + 2} 948 Z`} fill={SKIN} />
      <path d={`M ${x0 + 14} 944 Q ${x0 + 30} 958 ${x0 + 46} 952 M ${x0 + 18} 964 Q ${x0 + 34} 976 ${x0 + 50} 968`} fill="none" stroke={SKIN_D} strokeWidth={2.6} />
    </g>
  );
  return <g>{l && hand(66, 148, -1)}{r && hand(522, 603, 1)}</g>;
};

// both arms raised, hands on top of the head (drawn over the shocked torso with its hanging arms clipped away)
const RaisedArms: React.FC<{k: number}> = ({k}) => {
  const up = (m: number) => {
    const sx = m < 0 ? 168 : 504, sy = 560; // shoulder
    const ex = m < 0 ? 40 - 40 * (1 - k) : 635 + 40 * (1 - k), ey = 330 + 200 * (1 - k); // elbow out to the side
    const hx = m < 0 ? 228 : 446, hy = 92 + 460 * (1 - k); // hand on the hair
    const d = `M ${sx} ${sy} Q ${sx + m * -30} ${sy - 60} ${ex} ${ey} Q ${(ex + hx) / 2 + m * -10} ${hy + 40} ${hx} ${hy + 40}`;
    return (
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={d} stroke={FINK} strokeWidth={104} />
        <path d={d} stroke={m < 0 ? HOOD : HOOD_D} strokeWidth={96} />
        <path d={`M ${sx + m * 20} ${sy + 10} Q ${sx + m * -10} ${sy - 50} ${ex + m * 28} ${ey + 14}`} stroke={m < 0 ? HOOD_D : '#b84c0e'} strokeWidth={22} opacity={0.6} />
        <path d={`M ${hx - m * 6} ${hy + 64} L ${hx + m * 24} ${hy + 20}`} stroke={FINK} strokeWidth={96} />
        <path d={`M ${hx - m * 6} ${hy + 64} L ${hx + m * 24} ${hy + 20}`} stroke="#e15f17" strokeWidth={88} />
        <g transform={`rotate(${m * 30} ${hx} ${hy})`}>
          <ellipse cx={hx} cy={hy - 4} rx={62} ry={40} fill={SKIN} stroke={FINK} strokeWidth={4} />
          <path d={`M ${hx - 34} ${hy - 22} Q ${hx - 26} ${hy - 4} ${hx - 32} ${hy + 14} M ${hx - 10} ${hy - 30} Q ${hx - 2} ${hy - 8} ${hx - 8} ${hy + 18} M ${hx + 14} ${hy - 28} Q ${hx + 22} ${hy - 6} ${hx + 16} ${hy + 18}`}
            stroke={SKIN_D} strokeWidth={4} />
        </g>
      </g>
    );
  };
  return <g>{up(-1)}{up(1)}</g>;
};

export const Fahman: React.FC<{
  x: number; y: number; h?: number; t: number; pose: FPose; prev?: FPose; swapAt?: number; sit?: boolean; walk?: number; phase?: number;
  mouth?: number; flip?: boolean; seed?: number; shadow?: boolean; armsUp?: number; chair?: boolean; lean?: number;
}> = ({x, y, h = 420, t, pose, prev, swapAt = -1, sit = false, walk = 0, phase = 0, mouth = 0, flip = false, seed = 0, shadow = true, armsUp = 1, chair = false, lean = 0}) => {
  const s = h / FULL_H;
  const sw = 7 / 30; // 7-frame eased pose swap
  const kk = clamp((t - swapAt) / sw);
  const ease = kk * kk * (3 - 2 * kk);
  const showPrev = prev && prev !== pose && kk < 1;
  const breathe = Math.sin(t * 2 * Math.PI * 0.3 + seed);
  const squash = showPrev ? 1 - 0.025 * Math.sin(Math.PI * ease) : 1;
  const bodyDrop = sit ? 1640 - 1392 : 0; // seated: soles at 1392 instead of 1630
  const bob = walk ? -Math.abs(Math.cos(phase * Math.PI * 2)) * 14 * walk : 0;
  const blink = blinkAt(t, 7 + seed, 3.3) && pose !== 'shocked' && pose !== 'handsHead';
  const m = mouth > 0.6 ? '__mouth_open' : mouth > 0.28 ? '__mouth_half' : '';
  const layer = (p: FPose, op: number) => {
    const png = pngOf(p);
    const clip = p === 'handsHead' ? 'url(#fhClip)' : undefined;
    return (
      <g opacity={op}>
        <FHands p={p} />
        <FImg k={png} clip={clip} />
        {m && LAY[png + m] && <FImg k={png + m} />}
        {blink && LAY[png + '__blink'] && <FImg k={png + '__blink'} />}
        {p === 'handsHead' && <path d="M 161 600 L 161 905 M 511 600 L 511 905" stroke={FINK} strokeWidth={4} />}
        {p === 'handsHead' && <RaisedArms k={armsUp} />}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <defs>
        <clipPath id="fhClip"><path d="M 160 914 L 160 600 Q 140 520 90 500 L 90 0 L 585 0 L 585 500 Q 535 520 512 600 L 512 914 Z" /></clipPath>
      </defs>
      {shadow && <ellipse cx={0} cy={0} rx={300} ry={34} fill="rgba(0,0,0,0.35)" />}
      <g transform={`translate(${-337} ${-(sit ? 1392 : 1630) + bob}) rotate(${lean} 337 900)`}>
        {chair && sit && <FChair />}
        <FLegs sit={sit} walk={walk} phase={phase} />
        <g transform={`translate(337 ${900 + bodyDrop * 0}) scale(1 ${(1 + 0.007 * breathe) * squash}) translate(-337 -900)`}>
          {showPrev && layer(prev!, 1 - ease)}
          {layer(pose, showPrev ? ease : 1)}
        </g>
      </g>
    </g>
  );
};

// plain wooden chair, seen from the front, in الفهمان's pixel units (seat at y ~ 900)
const FChair: React.FC = () => (
  <g stroke={FINK} strokeWidth={5} strokeLinejoin="round">
    <rect x={92} y={440} width={30} height={950} rx={8} fill="#7a4a2a" />
    <rect x={548} y={440} width={30} height={950} rx={8} fill="#6a3e22" />
    <rect x={92} y={470} width={486} height={60} rx={10} fill="#8a5632" />
    <path d="M 70 880 L 600 880 L 620 940 L 50 940 Z" fill="#9a6238" />
  </g>
);
