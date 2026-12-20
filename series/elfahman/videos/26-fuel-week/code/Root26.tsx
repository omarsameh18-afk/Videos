import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {Hitch, THUMB_DURATION_S} from '../../24-hitchhiker-thumb/code/Hitch';
import {Fuel, FUEL_DURATION_S} from './Fuel';
import {Thumb26} from './Thumb26';
import {FuelV2, FUEL_V2_DURATION_S} from './FuelV2';

// Episode 26 entry (kept inside the episode folder): #26 + video #24 (for the side-by-side layout / frame-0 checks).
export const Root26: React.FC = () => (
  <>
    <Composition id="Elfahman26Fuel" component={Fuel} durationInFrames={Math.round(FUEL_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman26FuelV2" component={FuelV2} durationInFrames={Math.round(FUEL_V2_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman26Thumb" component={Thumb26} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman24Hitch" component={Hitch} durationInFrames={Math.round(THUMB_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
