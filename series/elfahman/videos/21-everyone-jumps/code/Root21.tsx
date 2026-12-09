import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {Dig, DIG_DURATION_S} from '../../20-dig-through-earth/code/Dig';
import {Jumps, JUMPS_DURATION_S} from './Jumps';

// Episode 21 entry (kept inside the episode folder): #21 + video #20 (for the side-by-side layout / frame-0 checks).
export const Root21: React.FC = () => (
  <>
    <Composition id="Elfahman21Jumps" component={Jumps} durationInFrames={Math.round(JUMPS_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman20Dig" component={Dig} durationInFrames={Math.round(DIG_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
