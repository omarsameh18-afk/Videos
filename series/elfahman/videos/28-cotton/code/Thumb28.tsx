// Thumbnail for الفهمان #28 (1080x1920 still), the #27 thumbnail system (../../27-knuckles/code/Thumb27.tsx). 0 credits, no new pictures:
// the lit cotton is canal.png inside a round opening with a thick dark edge, الفهمان is the library's `shocked` pose, unchanged.
// Safe area = the centre 4:5 box (y 285..1635), nothing important in the right 15% (x > 918).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {CANVAS, Character} from '../../../../../src/elfahman/lib/Character';

const RED = '#FF5A4E', W = 1080, H = 1920, TX = 459;
const Line: React.FC<{y: number; size: number; color: string; children: string}> = ({y, size, color, children}) => (
  <text x={TX} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={size} fill={color}
    stroke="#000" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" dominantBaseline="middle"
    style={{filter: 'drop-shadow(0 12px 10px rgba(0,0,0,0.55))'}}>{children}</text>
);
const CS = 0.6, F2 = 210, CX = 470, CY = 890, R = 300, K = 1.5; // the cotton's centre in canal.png is (356, 626)
export const Thumb28: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 48%, #3A3F4A 0%, #1C1F26 55%, #0A0B0E 100%)'}}>
    <Fonts />
    <div style={{position: 'absolute', left: CX - R - 34, top: CY - R - 34, width: 2 * R + 68, height: 2 * R + 68, borderRadius: '50%', background: '#1A0705', boxShadow: '0 0 60px 12px rgba(255,190,130,0.5)'}} />
    <div style={{position: 'absolute', left: CX - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', overflow: 'hidden'}}>
      <Img src={staticFile('elfahman/28/canal.png')} style={{position: 'absolute', width: 720 * K, height: 1280 * K, left: R - 356 * K, top: R - 610 * K, filter: 'brightness(1.12) contrast(1.05)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 60px 26px rgba(20,4,3,0.8)'}} />
    </div>
    <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(255,190,120,0.6))'}}>
      <Character pose="shocked" mouth={0} blink={false} x={470 - (CANVAS[0] * CS) / 2} y={1160} scale={CS} t={0} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Line y={366} size={Math.round(F2 / 1.6)} color="#fff">بطّل</Line>
      <Line y={560} size={F2} color={RED}>القطن!</Line>
    </svg>
  </AbsoluteFill>
);
