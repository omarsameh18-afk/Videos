import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {Rice, RICE_DURATION_S} from '../../22-leftover-rice/code/Rice';
import {Gas, GAS_DURATION_S} from './Gas';
import {Thumb23} from './Thumb23';

// Episode 23 entry (kept inside the episode folder): #23 + video #22 (for the side-by-side layout / frame-0 checks).
export const Root23: React.FC = () => (
  <>
    <Composition id="Elfahman23Gas" component={Gas} durationInFrames={Math.round(GAS_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman23Thumb" component={Thumb23} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman22Rice" component={Rice} durationInFrames={Math.round(RICE_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
