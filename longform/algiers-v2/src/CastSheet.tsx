// Review sheet for the v2 cast (not part of the video).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bag, CAST_COLORS, CelDefs, Cow, FAMILY, Fahman, FRIEND, GUARD, ORANGE, Person, RimDefs, TeaGlass} from '../../remotion/lib/cast';

export const CastSheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (useCurrentFrame() >= 20) return (
    <AbsoluteFill style={{background: '#3a4466'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <CelDefs colors={[...CAST_COLORS, ORANGE]} />
        <g transform="translate(330 1500) scale(3.6)"><Person look={GUARD} x={0} y={0} t={t} tea={0.3} smile={0.9} gaze={0.5} /></g>
        <g transform="translate(900 1640) scale(3.4)"><Person look={FRIEND} x={0} y={0} t={t} dir={-1} squint={0.6} smile={0.1} gaze={-0.6} /></g>
        <Fahman x={1500} y={1150} h={1100} t={t} pose="handsHead" />
      </svg>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: '#3a4466'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <CelDefs colors={[...CAST_COLORS, ORANGE]} />
        <RimDefs />
        <rect x={0} y={520} width={1920} height={560} fill="#262c44" />
        <Fahman x={170} y={500} h={440} t={t} pose="hero" />
        <Fahman x={420} y={500} h={440} t={t} pose="handsHead" />
        <Person look={GUARD} x={640} y={500} t={t} tea={0.2} smile={0.9} />
        <Person look={GUARD} x={800} y={500} t={t} pose="sit" tea={0.9} laugh={0.8} dir={-1} />
        <Person look={FRIEND} x={980} y={500} t={t} dir={-1} squint={0.5} smile={0.1} />
        {FAMILY.map((f, i) => <Person key={i} look={f.look} x={1160 + i * 120} y={500} t={t} sil={`url(#celf0a24ar)`} dir={-1} seed={i} />)}
        <rect x={0} y={560} width={1920} height={520} fill="#120c10" />
        {FAMILY.map((f, i) => <Person key={'r' + i} look={f.look} x={1160 + i * 120} y={1040} t={t} sil="#140d0c" rim="#ff9a3c" dir={1} seed={i} />)}
        <Fahman x={250} y={1040} h={440} t={t} pose="explain" sit chair />
        <Person look={FRIEND} x={520} y={1040} t={t} pose="walk" phase={t} walkBag="empty" dir={1} />
        <Bag x={760} y={1000} s={0.6} full t={t} />
        <Cow x={960} y={900} s={0.6} t={t} />
        <TeaGlass x={700} y={700} s={3} />
        
      </svg>
    </AbsoluteFill>
  );
};
