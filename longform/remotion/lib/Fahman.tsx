// الفهمان cut-out (pose library from the Shorts kit, downscaled 50%): poses, lip flap from the voice level, blinks.
// The library is waist-up only, so he stands at the bottom frame edge (the frame cuts him at the hip).
import React from 'react';
import {Img, staticFile} from 'remotion';
import meta from '../../public/fahman/character.json';
import {blinkAt, clamp} from './core';

export type Pose = 'hero' | 'explain' | 'point_up' | 'shocked' | 'thinking' | 'worried';
const L = meta.layers as Record<string, {x: number; y: number; w: number; h: number}>;
const [CW, CH] = meta.canvas as [number, number];

const Layer: React.FC<{k: string}> = ({k}) => {
  const g = L[k];
  if (!g) return null;
  return <Img src={staticFile(`fahman/${k}.png`)} style={{position: 'absolute', left: g.x, top: g.y, width: g.w, height: g.h}} />;
};

// mouth 0 closed / 1 half / 2 open from the 30 fps level envelope, held at least 2 frames
export const mouthAt = (env: number[], frame: number) => {
  const v = Math.max(env[frame] ?? 0, env[frame + 1] ?? 0);
  return v > 0.6 ? 2 : v > 0.28 ? 1 : 0;
};

export const Fahman: React.FC<{
  pose: Pose; t: number; env: number[]; frame: number; x: number; height: number; enter?: number; talk?: boolean; flip?: boolean;
}> = ({pose, t, env, frame, x, height, enter = 1, talk = true, flip = false}) => {
  const s = height / CH;
  const m = talk ? mouthAt(env, frame) : 0;
  const mk = m === 2 ? '__mouth_open' : m === 1 ? '__mouth_half' : '';
  const breathe = Math.sin(t * 2 * Math.PI * 0.3);
  const rise = (1 - clamp(enter)) * height * 0.6;
  return (
    <div style={{position: 'absolute', left: x, top: 1080 - height + rise + 4, width: CW * s, height: CH * s, opacity: clamp(enter * 3),
      transform: `${flip ? 'scaleX(-1) ' : ''}scaleY(${1 + 0.006 * breathe})`, transformOrigin: '50% 100%',
      filter: 'drop-shadow(0 0 18px rgba(0,0,0,0.55))'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: CW, height: CH, transform: `scale(${s})`, transformOrigin: '0 0'}}>
        <Layer k={pose} />
        {mk && <Layer k={pose + mk} />}
        {blinkAt(t, 7) && <Layer k={`${pose}__blink`} />}
      </div>
    </div>
  );
};
