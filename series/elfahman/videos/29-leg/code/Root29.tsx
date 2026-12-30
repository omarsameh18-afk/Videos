import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {LEG_DURATION_S, Leg} from './Leg';
import {Thumb29} from './Thumb29';
// Episode 29 entry (kept inside the episode folder): #29, a 30 fps preview of it, the thumbnail.
export const Root29: React.FC = () => (
  <>
    <Composition id="Elfahman29Leg" component={Leg} defaultProps={{bare: false}} durationInFrames={Math.round(LEG_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman29Preview" component={Leg} defaultProps={{bare: false}} durationInFrames={Math.round(LEG_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Elfahman29Thumb" component={Thumb29} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
