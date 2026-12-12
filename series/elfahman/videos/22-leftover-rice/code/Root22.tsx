import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {Jumps, JUMPS_DURATION_S} from '../../21-everyone-jumps/code/Jumps';
import {Rice, RICE_DURATION_S} from './Rice';
import {Thumb22} from './Thumb22';

// Episode 22 entry (kept inside the episode folder): #22 + video #21 (for the side-by-side layout / frame-0 checks).
export const Root22: React.FC = () => (
  <>
    <Composition id="Elfahman22Rice" component={Rice} durationInFrames={Math.round(RICE_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman22Thumb" component={Thumb22} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman21Jumps" component={Jumps} durationInFrames={Math.round(JUMPS_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
