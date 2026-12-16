// Thumbnail for الفهمان #24 (1080x1920 still). 0 credits, no new pictures: HAND B is this video's own rigged board picture (Boards24 `Hand`),
// الفهمان is the library's `shocked` pose (public/elfahman/lib/shocked.png via the series Character component), unchanged.
// Safe area = the centre 4:5 box (y 285..1635). Text top (y ~300..620), HAND B centre (y ~620..1350), الفهمان bottom-left (y ~1200..1635).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {Character} from '../../../../../src/elfahman/lib/Character';
import {Hand, TIP_B} from './Boards24';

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
export const Thumb24: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 58% 55%, #3A3F4A 0%, #1C1F26 55%, #0A0B0E 100%)'}}>
    <Fonts />
    {/* HAND B, big, thumb hooked far back; light rim-glow */}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 20px rgba(255,214,150,0.6))'}}>
      <Hand x={600} y={1205} s={1.55} id="th" k={TIP_B} t={0} bob={0} />
    </svg>
    {/* الفهمان: shocked wide-eyed stare, upper body, bottom-left of the safe area, looking at the thumb */}
    <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(255,190,120,0.6))'}}>
      <Character pose="shocked" mouth={0} blink={false} x={250 - (1351 * CS) / 2} y={1150} scale={CS} t={0} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Line y={372} size={104} color="#fff">صباعك كده؟</Line>
      <Line y={530} size={166} color={RED}>مش صدفة!</Line>
    </svg>
  </AbsoluteFill>
);
