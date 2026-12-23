import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {FuelV2, FUEL_V2_DURATION_S} from '../../26-fuel-week/code/FuelV2';
import {KNUCKLES_DURATION_S, Knuckles} from './Knuckles';
import {Thumb27} from './Thumb27';

// Episode 27 entry (kept inside the episode folder): #27, a 30 fps preview of it, the thumbnail, and #26 v2 for the layout comparison.
export const Root27: React.FC = () => (
  <>
    <Composition id="Elfahman27Knuckles" component={Knuckles} defaultProps={{rest: false, bare: false}} durationInFrames={Math.round(KNUCKLES_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman27Preview" component={Knuckles} defaultProps={{rest: false, bare: false}} durationInFrames={Math.round(KNUCKLES_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Elfahman27Thumb" component={Thumb27} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman26FuelV2" component={FuelV2} durationInFrames={Math.round(FUEL_V2_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
