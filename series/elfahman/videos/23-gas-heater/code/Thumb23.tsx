// Thumbnail for الفهمان #23 (1080x1920 still). 0 credits, no generated pictures: the heater + THE CO GHOSTS are #23's own board drawings
// (Boards23: Heater, Ghost), الفهمان is the library's `shocked` pose (public/elfahman/lib/shocked.png via the series Character component), unchanged.
// Safe area = the centre 4:5 box (y 285..1635). Text top (y ~300..620), heater centre (y ~620..1350), الفهمان bottom-left (y ~1200..1635).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {Character} from '../../../../../src/elfahman/lib/Character';
import {Ghost, Heater} from './Boards23';

const RED = '#FF5A4E';
const W = 1080, H = 1920;
// text: Cairo Black (= the captions), white + ~14 px black outline + soft drop shadow; centred at x 459 so nothing reaches the right 15% (x > 918)
const TX = 459;
const Line: React.FC<{y: number; size: number; color: string; children: string}> = ({y, size, color, children}) => (
  <text x={TX} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={size} fill={color}
    stroke="#000" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" dominantBaseline="middle"
    style={{filter: 'drop-shadow(0 12px 10px rgba(0,0,0,0.55))'}}>{children}</text>
);
const CS = 0.6; // الفهمان bigger than in the video (0.42)
export const Thumb23: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 55% 52%, #3A3F4A 0%, #1C1F26 55%, #0A0B0E 100%)'}}>
    <Fonts />
    {/* the white wall gas heater, big, with a big YELLOW-ORANGE flame in its window; 3 CO ghosts drift out of it; light rim-glow */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 18px rgba(255,200,140,0.55))'}}>
      <Heater x={610} y={650} w={540} t={0.4} hungry={1} face glow={1.3} />
      <Ghost x={210} y={800} s={1.45} t={0.3} look={1} />
      <Ghost x={960} y={930} s={1.2} t={1.4} ph={2} look={-1} />
      <Ghost x={190} y={1060} s={1.0} t={2.2} ph={4} look={1} />
    </svg>
    {/* الفهمان: shocked wide-eyed stare, upper body, bottom-left of the safe area */}
    <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(255,190,120,0.6))'}}>
      <Character pose="shocked" mouth={0} blink={false} x={300 - (1351 * CS) / 2} y={1170} scale={CS} t={0} />
    </div>
    {/* text */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Line y={360} size={104} color="#fff">ناره صفرا؟</Line>
      <Line y={520} size={166} color={RED}>اطلع فورا!</Line>
    </svg>
  </AbsoluteFill>
);
