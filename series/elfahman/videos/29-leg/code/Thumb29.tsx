// Thumbnail for الفهمان #29 (1080x1920 still), the #28 thumbnail system (../../28-cotton/code/Thumb28.tsx). 0 credits, no new pictures:
// the leg is leg.png cut out with leg_d.png and lit by the episode's own 3D kit (./Stage29.ts) at full beat; الفهمان is the library's `shocked` pose, unchanged.
// Safe area = the centre 4:5 box (y 285..1635), nothing important in the right 15% (x > 918).
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {CANVAS, Character} from '../../../../../src/elfahman/lib/Character';
import {loadPic} from '../../../../../src/elfahman/lib3d/pic3d';
import {relief} from '../../../../../src/elfahman/lib3d/relief3d';

const RED = '#FF5A4E', W = 1080, H = 1920, TX = 459;
const Line: React.FC<{y: number; size: number; color: string; children: string}> = ({y, size, color, children}) => (
  <text x={TX} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={size} fill={color}
    stroke="#000" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" dominantBaseline="middle"
    style={{filter: 'drop-shadow(0 12px 10px rgba(0,0,0,0.55))'}}>{children}</text>
);
const S = 1020, LX = 60, LY = 590; // the 2048 px picture drawn S px wide, its top left corner; the trousers run off the frame's right edge
const LegCut: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null), [h] = useState(() => delayRender('leg'));
  useLayoutEffect(() => { (async () => {
    const [m, d] = await Promise.all([loadPic('elfahman/29/leg.png'), loadPic('elfahman/29/leg_d.png')]);
    const r = new THREE.WebGLRenderer({canvas: ref.current!, antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setSize(S, S, false);
    const L = relief(m, {h: 1, cutout: true, relief: 0, depth: d, muscles: [{c: [1090, 720], r: [180, 250]}]}); L.set({t: 0}); L.u.beat.value.set(1, 0); L.u.awake.value.set(1, 1);
    const s = new THREE.Scene(); s.add(L.mesh); const c = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 10); c.position.z = 2; r.render(s, c); continueRender(h);
  })(); }, []); // eslint-disable-line
  return <canvas ref={ref} width={S} height={S} style={{position: 'absolute', left: LX, top: LY, width: S, height: S, filter: 'drop-shadow(0 0 22px rgba(255,190,150,0.45))'}} />;
};
const CS = 0.56, RX = LX + 1090 / 2048 * S, RY = LY + 720 / 2048 * S;
export const Thumb29: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 48%, #24506A 0%, #0F2636 55%, #060D14 100%)'}}>
    <Fonts />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs><radialGradient id="g29"><stop offset="0" stopColor="#FF5A3C" stopOpacity="0.75" /><stop offset="1" stopColor="#FF5A3C" stopOpacity="0" /></radialGradient></defs>
      <circle cx={RX} cy={RY} r={370} fill="url(#g29)" /><circle cx={RX} cy={RY} r={262} fill="none" stroke="#FF6A50" strokeWidth={16} opacity={0.95} />
    </svg>
    <LegCut />
    <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(255,190,120,0.6))'}}>
      <Character pose="shocked" mouth={0} blink={false} x={765 - (CANVAS[0] * CS) / 2} y={1215} scale={CS} t={0} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Line y={366} size={126} color="#fff">قلبك التاني</Line>
      <Line y={530} size={176} color={RED}>في رجلك!</Line>
    </svg>
  </AbsoluteFill>
);
