// Thumbnail for الفهمان #22 (1080x1920 still). 0 credits, no generated pictures: the pot + THE GERM are #22's own board drawings (Boards22:
// Pot, Germ), الفهمان is the library's `shocked` pose (public/elfahman/lib/shocked.png via the series Character component), unchanged.
// Safe area = the centre 4:5 box (y 285..1635). Text top (y ~300..620), pot centre (y ~620..1350), الفهمان bottom-left (y ~1200..1635).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {Character} from '../../../../../src/elfahman/lib/Character';
import {Germ, Pot} from './Boards22';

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
export const Thumb22: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 55% 52%, #5A3820 0%, #2E1A0E 55%, #120A05 100%)'}}>
    <Fonts />
    {/* the pot (frame-0 drawing, big) with a light rim-glow; THE GERM peeks over the rim with 2 more behind it */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 18px rgba(255,214,150,0.55))'}}>
      <ellipse cx={590} cy={1395} rx={430} ry={60} fill="#000" opacity={0.45} />
      <Pot x={590} y={955} w={760} t={0.35} lid={1} steam={1} sk={0.32} id="th"
        peek={<g>
          <Germ x={575} y={890} s={0.85} t={1.1} eyes="open" smug={0.4} rot={10} look={-0.5} />
          <Germ x={258} y={905} s={0.8} t={0.6} eyes="open" smug={0.5} rot={-14} look={0.5} />
          <Germ x={410} y={850} s={1.5} t={0.2} eyes="open" smug={0.8} rot={-4} look={-0.8} />
        </g>} />
    </svg>
    {/* الفهمان: shocked wide-eyed stare, upper body, bottom-left of the safe area */}
    <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(255,190,120,0.6))'}}>
      <Character pose="shocked" mouth={0} blink={false} x={300 - (1351 * CS) / 2} y={1170} scale={CS} t={0} />
    </div>
    {/* text */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Line y={372} size={140} color="#fff">رز امبارح</Line>
      <Line y={572} size={224} color={RED}>سم؟</Line>
    </svg>
  </AbsoluteFill>
);
