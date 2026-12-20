// Thumbnail for الفهمان #26 (1080x1920 still). 0 credits, no new pictures: the pump, the ✗ and the stuck cars are this video's own frame-0 board art
// (Boards26 `Pump` / `MiniCar`, #17 `Cross`), الفهمان is the library's `shocked` pose (public/elfahman/lib/shocked.png via the series Character component), unchanged.
// Safe area = the centre 4:5 box (y 285..1635). Text top (y ~300..620), the pump + cars centre (y ~620..1350), الفهمان bottom (y ~1200..1635).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {CANVAS, Character} from '../../../../../src/elfahman/lib/Character';
import {Cross} from '../../../../../src/elfahman/Boards17';
import {MiniCar, Pump} from './Boards26';

const RED = '#FF5A4E';
const W = 1080, H = 1920;
const TX = 459; // centred left of x 540 so nothing reaches the right 15% (x > 918)
const Line: React.FC<{y: number; size: number; color: string; children: string}> = ({y, size, color, children}) => (
  <text x={TX} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={size} fill={color}
    stroke="#000" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" dominantBaseline="middle"
    style={{filter: 'drop-shadow(0 12px 10px rgba(0,0,0,0.55))'}}>{children}</text>
);
const CS = 0.6; // الفهمان bigger than in the video (0.42)
const CARS = ['#E2574C', '#4A90E2', '#F6BD60'];
export const Thumb26: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 52%, #3A3F4A 0%, #1C1F26 55%, #0A0B0E 100%)'}}>
    <Fonts />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 18px rgba(255,214,150,0.55))'}}>
      <rect x={0} y={1262} width={W} height={26} fill="#5E626B" />
      {CARS.map((c, i) => <MiniCar key={i} x={640 + i * 300} y={1290} s={1.25} c={c} t={0} seed={i} honk={i === 0 ? 1 : 0} />)}
      <Pump x={300} y={1290} s={1.85} t={0} blink={false} />
      <Cross x={300} y={1000} dt={2} r={130} />
    </svg>
    <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(255,190,120,0.6))'}}>
      <Character pose="shocked" mouth={0} blink={false} x={700 - (CANVAS[0] * CS) / 2} y={1235} scale={CS} t={0} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {/* sizes from the measured widths (fuel.wordw.json): line 2 = 590 px at 100 px -> 140 px fills x ~30..888 (nothing in the right 15%); line 1 = 140 / 1.6 */}
      <Line y={365} size={88} color="#fff">البنزين خلص</Line>
      <Line y={525} size={140} color={RED}>أسبوع كامل!</Line>
    </svg>
  </AbsoluteFill>
);
