import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {Gas, GAS_DURATION_S} from '../../23-gas-heater/code/Gas';
import {Hitch, THUMB_DURATION_S} from './Hitch';
import {Thumb24} from './Thumb24';

// Episode 24 entry (kept inside the episode folder): #24 + video #23 (for the side-by-side layout / frame-0 checks).
export const Root24: React.FC = () => (
  <>
    <Composition id="Elfahman24Hitch" component={Hitch} durationInFrames={Math.round(THUMB_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman24Thumb" component={Thumb24} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman23Gas" component={Gas} durationInFrames={Math.round(GAS_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
